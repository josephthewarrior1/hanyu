"""Rebuild shipped speech locally. Needs sherpa-onnx==1.13.8, soundfile, ffmpeg.
Download the official kokoro-multi-lang-v1_1 model separately; never bundle it.
Use --missing to retain existing verified clips and their per-build provenance.
Do not mix voice/model revisions in a scratch WAV directory.
"""
import argparse, hashlib, json, subprocess, time, tempfile, zipfile
from pathlib import Path
import numpy as np
import sherpa_onnx
import soundfile as sf

p=argparse.ArgumentParser()
p.add_argument('--model',type=Path,required=True)
p.add_argument('--limit',type=int,default=0)
p.add_argument('--missing',action='store_true',help='Keep matching, checksum-verified packaged audio')
p.add_argument('--wav-dir',type=Path,required=True)
a=p.parse_args()
root=Path(__file__).resolve().parents[2]
items=json.loads((root/'android/audio/utterances.json').read_text('utf8'))['utterances']
output=root/'android/app/src/main/assets/audio'
output.mkdir(parents=True,exist_ok=True)
a.wav_dir.mkdir(parents=True,exist_ok=True)
m=a.model.resolve()
# Extra phrase readings disambiguate polyphones and common spoken 一 changes.
lexicon=root/'android/audio/story-pronunciations.txt'
overrides=lexicon.read_text('utf8').splitlines()
config=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=str(m/'model.onnx'),voices=str(m/'voices.bin'),tokens=str(m/'tokens.txt'),data_dir=str(m/'espeak-ng-data'),lexicon=f"{m/'lexicon-us-en.txt'},{m/'lexicon-zh.txt'},{lexicon}"),num_threads=2,provider='cpu'))
if not config.validate():raise ValueError('Invalid local model configuration')
tts=sherpa_onnx.OfflineTts(config)
print(f'Model loaded: {tts.num_speakers} speakers, {tts.sample_rate}Hz',flush=True)
def speaker_for(u):
    # Reused keys stay with their original voice. Story A starts each scene.
    first=u['uses'][0]
    if first.startswith('story:') and ':turn-' in first and int(first.split(':turn-')[1]) % 2 == 0:
        return 58, 'zm_009'
    return 3, 'zf_001'

model_sha=hashlib.sha256((m/'model.onnx').read_bytes()).hexdigest()
voices_sha=hashlib.sha256((m/'voices.bin').read_bytes()).hexdigest()
pack=root/'android/audio/dialogues.zip'
scratch=tempfile.TemporaryDirectory()
def clip_path(u):
    directory=Path(scratch.name) if u['uses'][0].startswith('story:') else output
    return directory/(u['id']+'.m4a')
if a.missing:
    with zipfile.ZipFile(pack) as z:
        for u in items:
            path=clip_path(u)
            if path.parent!=output and ('audio/'+path.name) in z.namelist():
                path.write_bytes(z.read('audio/'+path.name))
previous={}
if a.missing:
    if a.limit: raise ValueError('--limit and --missing cannot be combined')
    original=json.loads((output/'manifest.json').read_text('utf8'))
    previous={clip['id']:clip for clip in original['clips']}
    if previous.keys()-{u['id'] for u in items}:
        raise ValueError('Existing clips would be orphaned. Reconcile utterances first.')
metrics=[]
retained=0
start=time.monotonic()
for i,u in enumerate(items[:a.limit] if a.limit else items):
    began=time.monotonic()
    sid,voice=speaker_for(u)
    matches=[line for line in overrides if line and line.split()[0] in u['text']]
    hint_sha=hashlib.sha256(('\n'.join(matches)).encode('utf8')).hexdigest() if matches else ''
    if u['id'] in previous:
        old=previous[u['id']]
        if old['text'] != u['text'] or old['key'] != u['key'] or old.get('speakerId', original['speakerId']) != sid:
            raise ValueError('Text or voice changed for '+u['id'])
        path=clip_path(u)
        if hashlib.sha256(path.read_bytes()).hexdigest() != old['sha256']:
            raise ValueError('Checksum mismatch for '+u['id'])
        if old.get('phraseSha256') and old['phraseSha256'] != hint_sha:
            raise ValueError('Phrase pronunciation changed for '+u['id'])
        saved={**old,**u}
        saved.setdefault('modelSha256',original['modelSha256'])
        if 'voicesSha256' in original and saved['modelSha256']==original['modelSha256']:
            saved.setdefault('voicesSha256',original['voicesSha256'])
        saved.setdefault('speaker',voice)
        saved.setdefault('speakerId',sid)
        metrics.append(saved)
        retained+=1
        continue
    wav=a.wav_dir/(u['id']+'-'+voice+'-'+model_sha[:12]+hint_sha[:12]+'.wav')
    if wav.exists():samples,sr=sf.read(wav,dtype='float32')
    else:
        result=tts.generate(text=u['text'],sid=sid,speed=1.0)
        samples=np.asarray(result.samples,dtype=np.float32);sr=result.sample_rate
        if samples.size<sr*.2 or not np.isfinite(samples).all() or np.max(np.abs(samples))<.005:raise ValueError('Empty/invalid speech '+u['id'])
        sf.write(wav,samples,sr,subtype='PCM_16')
    peak=float(np.max(np.abs(samples)));rms=float(np.sqrt(np.mean(samples*samples)))
    if peak>=.9999:raise ValueError('Clipping '+u['id'])
    clip=clip_path(u)
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(wav),'-c:a','aac','-b:a','64k','-ar','24000','-ac','1','-movflags','+faststart',str(clip)],check=True)
    decoded=subprocess.run(['ffmpeg','-v','error','-i',str(clip),'-f','f32le','-acodec','pcm_f32le','-'],check=True,capture_output=True).stdout
    decode=np.frombuffer(decoded,dtype='<f4')
    if decode.size<sr*.2 or float(np.max(np.abs(decode)))<.005:raise ValueError('Encoded clip empty '+u['id'])
    metrics.append({**u,'speaker':voice,'speakerId':sid,'modelSha256':model_sha,'voicesSha256':voices_sha,'file':'audio/'+clip.name,'durationMs':round(samples.size/sr*1000),'sampleRate':sr,'peak':round(peak,5),'rms':round(rms,5),'clippedSamples':int(np.sum(np.abs(samples)>=.9999)),'sha256':hashlib.sha256(clip.read_bytes()).hexdigest(),'bytes':clip.stat().st_size})
    if hint_sha: metrics[-1]['phraseSha256']=hint_sha
    print(f'{i+1}/{a.limit or len(items)} {u["id"]} {samples.size/sr:.2f}s rendered in {time.monotonic()-began:.2f}s',flush=True)
if a.limit:
    print('Partial run. No manifests or dialogue archive written.')
    raise SystemExit(0)
with zipfile.ZipFile(pack.with_suffix('.zip.tmp'),'w',zipfile.ZIP_STORED) as z:
    for file in sorted(Path(scratch.name).glob('*.m4a')):
        z.write(file,'audio/'+file.name)
pack.with_suffix('.zip.tmp').replace(pack)
manifest={'version':1,'language':'zh-CN','generated':True,'model':'Kokoro-82M-v1.1-zh / sherpa-onnx kokoro-multi-lang-v1_1','runtime':'sherpa-onnx 1.13.8','speaker':'zf_001','speakerId':3,'generationSpeed':1.0,'generationProvider':'CPU offline','modelSource':'https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh','onnxSource':'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2','modelSha256':model_sha,'voicesSha256':voices_sha,'speakerMap':{'3':'zf_001','58':'zm_009'},'clips':metrics}
(output/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf8')
(root/'android/audio/generation-report.json').write_text(json.dumps({'total':len(metrics),'retained':retained,'generated':len(metrics)-retained,'elapsedSeconds':round(time.monotonic()-start,2),'metrics':metrics},ensure_ascii=False,indent=2),'utf8')
print(f'Done: {len(metrics)} clips / {sum(x["bytes"] for x in metrics)} bytes / {time.monotonic()-start:.1f}s',flush=True)
