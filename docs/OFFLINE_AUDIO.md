# Bundled Mandarin audio · Android

All 538 distinct shipped Mandarin utterances are generated once on the developer's CPU and packaged inside the APK. Installation needs no voice pack, key, account or network. The recordings are generated in advance. Playing or repeating them does not score the learner’s pronunciation.

## Conversations

The 24 scenes have 120 turns, 24 focus phrases and 24 examples. They add 167 distinct M4A files. The focus phrase 右边 reuses an existing clip. The 371 files from Android 0.5.1 retain their original SHA-256 checksums.

- Speaker A starts the conversation. All 60 A turns use Mandarin voice `zm_009`, speaker ID 58.
- Speaker B, the focus phrases and examples use `zf_001`, speaker ID 3. These account for 107 new clips and one reused clip.
- The `speaker`, `speakerId` and `modelSha256` fields on each clip identify its source. The old model checksum begins with `acc4adc1`. The same distribution URL supplied a newer ONNX export for these scenes, checksum `99db0bc8fd0c5033d249fe922db16768b71b4a6b26cfd93d206fbf66c76efb5f`. The new voice bank SHA-256 is `e64a5a581d8c2a350d848f51c3121657cd83aa07ed6109172177345874a7244c`. Speaker indices were checked against the new ONNX metadata.
- The generator reads `android/audio/story-pronunciations.txt` alongside the model lexicon. Nine contextual rules cover 13 new clips, including 得去 (děi qù), 没收到 (méi shōudào) and spoken tone changes for 一. The displayed pinyin preserves the dictionary tone yī. Each affected file records a `phraseSha256` hash for its applicable rules.
- Local checks decode all 538 AAC files with FFmpeg, measure signal strength and duration, and match checksums. `tests/audio.test.ts` also checks every conversation turn’s assigned voice, the inventory and lookup keys. A device test for Android MediaPlayer lives in `BundledSpeechDeviceTest.java`. These automated checks cannot establish naturalness, tone accuracy or physical speaker quality.

## Provenance

- Model: **Kokoro-82M-v1.1-zh**, official author [hexgrad model card](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh).
- ONNX distribution: **kokoro-multi-lang-v1_1**, downloaded from the official [sherpa-onnx release](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2).
- Runtime: **sherpa-onnx 1.13.8**, CPU, two threads. [Official configuration and speaker mapping](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html).
- The model runs at normal speed and produces 24 kHz mono PCM. FFmpeg encodes AAC at a target 64 kbps in M4A containers.
- Model checksum and each delivered clip's SHA-256, duration, sample rate and size are in `android/app/src/main/assets/audio/manifest.json`. Measurement report is in `android/audio/generation-report.json`.
- The generator processes Chinese text with punctuation. The original course uses contextual examples for polyphonic words. Generated phonetic samples are excluded from mastery evidence.

The model/Chinese voice collection and sherpa-onnx runtime are distributed under Apache 2.0. Their source license is retained in `android/audio/licenses/`; the model card credits LongMaoData for the Chinese voice recordings. This records the generators' licenses and provenance; it does **not** label generated audio as Apache-licensed merely because the model is, or promise exclusive copyright. No commercial API or per-clip charge was used. FFmpeg is a local build tool and is not bundled. Neither the 326 MB neural model, runtime wheels, eSpeak data nor signing secrets are in the APK/source archive.

## Packaging

The original 371 clips are in `android/app/src/main/assets/audio/`. The 167 additional clips are stored in `android/audio/dialogues.zip`. The Gradle task `expandDialogues` extracts them into the generated assets directory before packaging. Both sets share one manifest. The APK contains individual M4A files. JavaScript tests and the asset builder read the same archive with `android/audio/files.ts`.

## Playback

`BundledSpeech` looks up a normalized Mandarin key and plays the local asset using Android `MediaPlayer`. All M4A assets remain uncompressed in the APK for file-descriptor playback. Slow mode uses 0.65× playback speed with pitch 1.0. Normal/slow buttons show native playback events; navigation, recording, app pause and replacement playback stop/release the previous clip. Missing clips and codec failures report an error rather than pretending to play.

## Rebuild

1. Run `npm ci` and `npm run android:audio-texts` in HanyuFlow.
2. In a separate virtual environment install `sherpa-onnx==1.13.8` and `soundfile`; install FFmpeg. Download/extract the official ONNX model above outside the project.
3. For additions, run `python android/audio/generate.py --missing --model <model-directory> --wav-dir <temporary-wav-directory>`. Existing keys, texts, voices and hashes must match. Use an empty WAV directory when changing model files. Omit `--missing` only to regenerate the entire catalog.
4. Run `npm run android:assets`, then the documented Gradle build.

The generator rejects empty/non-finite/clipped source waveforms and decodes every encoded M4A for signal checks. It writes deterministic text IDs and hashes; different runtime revisions can yield different audio. Audio coverage is checked during asset bundling and on the Android decoder. The original curriculum and generated pronunciation still await a qualified Mandarin speaker's linguistic review. No human review, native-speaker recording or clinical/objective pronunciation quality claim is made. The automated environment cannot listen acoustically to a phone speaker.

## Pinyin mascot

`android/mascot/pinyin.png` is an original transparent raster image produced by built-in imagegen for this update: a blue dumpling dragon with cream horns and coral scarf. It is not the Duo owl or another brand asset. The same image is animated with gentle breathing, a success bounce and supportive nod; `prefers-reduced-motion` disables these and the confetti/transition effects. Answer-card concept pictures use the device's bundled emoji artwork, mapped to the actual curriculum labels, rather than claiming a new bespoke drawing for every word.
