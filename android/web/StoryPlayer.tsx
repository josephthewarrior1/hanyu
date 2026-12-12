import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  Volume2,
  Mic,
  Square,
  Trash2,
  X,
  RotateCcw,
} from "lucide-react";
import { useApp, Audio, Mascot, native } from "./App";
import { TileArt } from "./Artwork";
import { stories, type Story, type Line } from "./stories";

export function StoryList() {
  const { state, go, b, t } = useApp();
  const [theme, setTheme] = useState(-1);
  const topics = stories.filter((_, i) => i % 4 === 0).map((s) => b(s.theme));
  const finished = stories.filter((s) => state.stories[s.id] === 5).length;
  return (
    <>
      <h1>{t("Conversations", "Percakapan")}</h1>
      <p>
        {t(
          "Listen, understand, then take a part.",
          "Dengar, pahami, lalu ambil peran.",
        )}
      </p>
      <div className="hf-track">
        <div>
          <span style={{ width: (finished / stories.length) * 100 + "%" }} />
        </div>
        {finished}/{stories.length} {t("done", "selesai")}
      </div>
      <div className="hf-chips">
        {[t("All", "Semua"), ...topics].map((title, i) => (
          <button
            key={title}
            aria-pressed={theme === i - 1}
            onClick={(e) => {
              setTheme(i - 1);
              e.currentTarget.scrollIntoView({
                block: "nearest",
                inline: "center",
              });
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {topics.map((label, i) =>
        theme === -1 || theme === i ? (
          <section key={label}>
            <div className="hf-section">
              <h2>{label}</h2>
            </div>
            <div className="hf-list">
              {stories.slice(i * 4, i * 4 + 4).map((s, j) => {
                const step = state.stories[s.id] || 0;
                return (
                  <button
                    key={s.id}
                    className="hf-course"
                    onClick={() => go("story/" + s.id)}
                  >
                    {j === 0 ? (
                      <TileArt index={i} />
                    ) : (
                      <span className="hf-character" lang="zh">
                        {s.focus.text.slice(0, 1)}
                      </span>
                    )}
                    <span className="hf-copy">
                      <strong>{b(s.title)}</strong>
                      <span>
                        {s.focus.text} · {s.focus.pinyin}
                      </span>
                      {!!step && step < 5 && (
                        <small>
                          {step}/5 {t("steps", "tahap")}
                        </small>
                      )}
                    </span>
                    <span
                      className={"hf-open " + (step === 5 ? "hf-done" : "")}
                    >
                      {step === 5 ? (
                        <Check size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null,
      )}
    </>
  );
}
function Listen({ story }: { story: Story }) {
  const { t, b, notice, state } = useApp();
  const [pin, setPin] = useState(state.profile.pinyin),
    [translate, setTranslate] = useState(true),
    [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(-1);
  const line = useRef(-1);
  function stop() {
    line.current = -1;
    native("audioStop");
    setPlaying(-1);
  }
  function play(i: number) {
    line.current = i;
    setPlaying(i);
    try {
      native("speak", { text: story.turns[i].text, slow });
    } catch (e) {
      stop();
      notice((e as Error).message);
    }
  }
  useEffect(() => {
    const onAudio = (event: Event) => {
      const { type, data } = (event as CustomEvent).detail;
      const i = line.current;
      if (type !== "audio" || i === -1 || data.text !== story.turns[i]?.text)
        return;
      if (data.status === "ended" && i + 1 < story.turns.length) play(i + 1);
      else if (["ended", "stopped", "error"].includes(data.status)) {
        setPlaying(-1);
        line.current = -1;
        if (data.status === "error") notice(data.error);
      }
    };
    window.addEventListener("hanyu-native", onAudio);
    return () => window.removeEventListener("hanyu-native", onAudio);
  });
  return (
    <>
      <div className="hf-read">
        <button
          className="hf-listen"
          onClick={() => (playing >= 0 ? stop() : play(0))}
        >
          {playing >= 0 ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
          {playing >= 0 ? t("Stop", "Hentikan") : t("Play all", "Putar semua")}
        </button>
        <button
          onClick={() => {
            stop();
            setSlow(!slow);
          }}
        >
          {slow ? "0.65×" : "1×"}
        </button>
        <button aria-pressed={pin} onClick={() => setPin(!pin)}>
          Pinyin
        </button>
        <button
          aria-pressed={translate}
          onClick={() => setTranslate(!translate)}
        >
          {t("Meaning", "Arti")}
        </button>
      </div>
      {story.turns.map((l, i) => (
        <div
          key={i}
          className={
            "hf-turn " +
            (i % 2 ? "mine " : "") +
            (playing === i ? "playing" : "")
          }
        >
          <span>{i % 2 ? "B" : "A"}</span>
          <button
            onClick={() => {
              stop();
              native("speak", { text: l.text, slow });
            }}
          >
            <strong lang="zh">
              {l.text}
              <Volume2 size={17} />
            </strong>
            {pin && <span>{l.pinyin}</span>}
            {translate && <small>{b(l.meaning)}</small>}
          </button>
        </div>
      ))}
    </>
  );
}
function Phrase({ line }: { line: Line }) {
  const { b, state } = useApp();
  return (
    <div className="hf-phrase">
      <div>
        <strong lang="zh">{line.text}</strong>
        {state.profile.pinyin && <span>{line.pinyin}</span>}
        <p>{b(line.meaning)}</p>
      </div>
      <Audio text={line.text} />
    </div>
  );
}
function Rehearse({ story }: { story: Story }) {
  const { t, b, notice } = useApp();
  const [i, setI] = useState(1),
    [audio, setAudio] = useState("empty");
  const recording = audio === "recording";
  function act(method: string) {
    try {
      native(method);
    } catch (e) {
      notice((e as Error).message);
    }
  }
  useEffect(() => {
    const receive = (ev: Event) => {
      const event = (ev as CustomEvent).detail;
      if (event.type === "recording") setAudio(event.data.status);
    };
    window.addEventListener("hanyu-native", receive);
    return () => {
      window.removeEventListener("hanyu-native", receive);
      native("recordStop");
    };
  }, []);
  return (
    <>
      <h2>{t("You are speaker B", "Kamu jadi pembicara B")}</h2>
      <p>
        {t(
          "Listen to A and say your line. You can record and compare your voice with the example.",
          "Dengarkan A, lalu jawab. Kamu bisa merekam dan membandingkan suaramu dengan contoh.",
        )}
      </p>
      <div className="hf-segments">
        {story.turns
          .filter((_, j) => j % 2)
          .map((l, j) => (
            <button
              key={j}
              disabled={recording}
              aria-pressed={i === j * 2 + 1}
              onClick={() => {
                native("audioStop");
                setI(j * 2 + 1);
                setAudio("empty");
              }}
            >
              {t("Part", "Bagian")} {j + 1}
            </button>
          ))}
      </div>
      <div className="hf-role">
        <small>A · {b(story.turns[i - 1].meaning)}</small>
        <strong lang="zh">{story.turns[i - 1].text}</strong>
        <button
          disabled={recording}
          onClick={() => native("speak", { text: story.turns[i - 1].text })}
        >
          <Volume2 size={17} />
          {t("Play A", "Putar A")}
        </button>
      </div>
      <div className="hf-role mine">
        <small>B · {b(story.turns[i].meaning)}</small>
        <strong lang="zh">{story.turns[i].text}</strong>
        <span>{story.turns[i].pinyin}</span>
        <button
          disabled={recording}
          onClick={() => native("speak", { text: story.turns[i].text })}
        >
          <Volume2 size={17} />
          {t("Sample reply", "Contoh jawaban")}
        </button>
      </div>
      <button
        className="button ghost full"
        onClick={() => {
          if (!recording) native("audioStop");
          act(recording ? "recordStop" : "recordStart");
        }}
      >
        {recording ? <Square size={18} /> : <Mic size={18} />}
        {recording
          ? t("Stop recording", "Hentikan rekaman")
          : t("Record reply", "Rekam jawaban")}
      </button>
      {audio === "ready" && (
        <div className="hf-read">
          <button onClick={() => act("recordReplay")}>
            <Play size={15} />
            {t("My voice", "Suara saya")}
          </button>
          <button onClick={() => act("recordDelete")}>
            <Trash2 size={16} />
            {t("Delete", "Hapus")}
          </button>
        </div>
      )}
      <p className="hf-sub">
        {t(
          "Optional self-check. Audio stays on your device and is replaced by your next recording.",
          "Rekam untuk cek mandiri, tanpa skor pelafalan. Rekaman di HP diganti saat kamu merekam lagi.",
        )}
      </p>
    </>
  );
}
function scrambled(chunks: string[]) {
  const order = chunks.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.map((i) => chunks[i]).join("") === chunks.join(""))
    order.push(order.shift()!);
  return order;
}
export function StoryPlayer({ id }: { id: string }) {
  const { t, b, state, notice, go, refresh } = useApp();
  const pos = stories.findIndex((s) => s.id === id),
    s = stories[pos];
  const [stage, setStage] = useState(() =>
    state.stories[id] === 5 ? 0 : state.stories[id] || 0,
  );
  const [answer, setAnswer] = useState(-1),
    [tiles, setTiles] = useState<number[]>([]),
    [checked, setChecked] = useState(false);
  const [order] = useState(() => scrambled(s.assemble.chunks));
  const [points, setPoints] = useState(0);
  const chunks = tiles.map((i) => s.assemble.chunks[i]);
  const ok =
    stage === 2
      ? answer === s.correct
      : chunks.every((c, i) => c === s.assemble.chunks[i]) &&
        chunks.length === s.assemble.chunks.length;
  const exercise = stage === 2 || stage === 3;
  const labels = [
    t("Dialogue", "Dialog"),
    t("Pattern", "Pola"),
    t("Quiz", "Kuis"),
    t("Build", "Susun"),
    t("Speak", "Bicara"),
  ];
  function show(i: number) {
    native("audioStop");
    setStage(i);
    setChecked(false);
    setAnswer(-1);
    setTiles([]);
    window.scrollTo(0, 0);
  }
  function advance() {
    if (exercise && !checked) {
      setChecked(true);
      return;
    }
    if (exercise && !ok) {
      show(stage);
      return;
    }
    try {
      const result = native<{ step: number; points: number }>("storyStep", {
        id,
        stage,
        option: answer,
        chunks,
      });
      setPoints(result.points);
      refresh();
      show(stage + 1);
    } catch (e) {
      notice((e as Error).message);
    }
  }
  return (
    <section className="hf-story">
      <div className="hf-top">
        <button
          className="hf-icon"
          aria-label={t("Close", "Tutup")}
          onClick={() => go("stories")}
        >
          <X size={21} />
        </button>
        <div className="hf-steps">
          {labels.map((l, i) => (
            <div key={i} className={i <= stage ? "lit" : ""} />
          ))}
        </div>
        <strong>{Math.min(stage + 1, 5)}/5</strong>
      </div>
      {stage === 5 ? (
        <div className="hf-result">
          <Mascot mood="celebrate" />
          <h1>{t("Dialogue complete!", "Dialog selesai!")}</h1>
          <p>
            {b(s.title)}
            {points > 0 ? " · +" + points + " " + t("points", "poin") : ""}
          </p>
          <Phrase line={s.focus} />
          <button
            className="button full"
            onClick={() =>
              go(stories[pos + 1] ? "story/" + stories[pos + 1].id : "stories")
            }
          >
            {stories[pos + 1]
              ? t("Next dialogue", "Dialog selanjutnya")
              : t("All dialogues", "Semua dialog")}
            <ArrowRight size={18} />
          </button>
          <button className="button ghost full" onClick={() => show(0)}>
            <RotateCcw size={17} />
            {t("Practice again", "Latihan lagi")}
          </button>
        </div>
      ) : (
        <>
          <div className="hf-scene">
            <TileArt index={Math.floor(pos / 4)} />
            <div>
              <small>
                {b(s.theme)} · {labels[stage]}
              </small>
              <h1>{b(s.title)}</h1>
            </div>
          </div>
          {stage === 0 && (
            <>
              <p>{b(s.situation)}</p>
              <Listen story={s} />
            </>
          )}
          {stage === 1 && (
            <>
              <h2>{t("Key phrase", "Ungkapan penting")}</h2>
              <Phrase line={s.focus} />
              <div className="hf-hint">{b(s.tip)}</div>
              <h2>{t("Another example", "Contoh lain")}</h2>
              <Phrase line={s.example} />
            </>
          )}
          {stage === 2 && (
            <>
              <h2>{b(s.question)}</h2>
              <p>{t("Choose one answer.", "Pilih satu jawaban.")}</p>
              {s.options.map((opt, i) => (
                <button
                  key={i}
                  className={
                    "hf-option " +
                    (answer === i ? "picked " : "") +
                    (checked
                      ? i === s.correct
                        ? "right"
                        : answer === i
                          ? "wrong"
                          : ""
                      : "")
                  }
                  onClick={() => setAnswer(i)}
                  disabled={checked}
                >
                  <span>{"ABCD"[i]}</span>
                  {b(opt)}
                </button>
              ))}
            </>
          )}
          {stage === 3 && (
            <>
              <h2>{t("Rebuild B’s reply", "Susun jawaban B")}</h2>
              <p>{b(s.turns[s.assemble.turn].meaning)}</p>
              <div className="hf-tiles target">
                {tiles.length === 0 && (
                  <small>
                    {t(
                      "Tap words in the order you heard.",
                      "Ketuk kata sesuai urutan di dialog.",
                    )}
                  </small>
                )}
                {tiles.map((i) => (
                  <button
                    key={i}
                    disabled={checked}
                    onClick={() => setTiles(tiles.filter((j) => i !== j))}
                  >
                    {s.assemble.chunks[i]}
                  </button>
                ))}
              </div>
              <div className="hf-tiles">
                {order.map((i) => (
                  <button
                    key={i}
                    disabled={checked || tiles.includes(i)}
                    onClick={() => setTiles([...tiles, i])}
                  >
                    {s.assemble.chunks[i]}
                  </button>
                ))}
              </div>
              <button
                className="hf-skip"
                onClick={() => {
                  setTiles([]);
                  setChecked(false);
                }}
              >
                <RotateCcw size={14} />
                {t("Clear", "Kosongkan")}
              </button>
            </>
          )}
          {stage === 4 && <Rehearse story={s} />}
          {checked && (
            <div
              className={"hf-hint " + (ok ? "right" : "wrong")}
              role="status"
            >
              <strong>
                {ok ? t("Correct!", "Betul!") : t("Try again", "Coba lagi")}
              </strong>
              {stage === 2 ? (
                <p>{b(s.feedback)}</p>
              ) : (
                <Phrase line={s.turns[s.assemble.turn]} />
              )}
            </div>
          )}
          <div className="hf-footer">
            {stage > 0 && (
              <button
                aria-label={t("Previous", "Sebelumnya")}
                className="button ghost"
                onClick={() => show(stage - 1)}
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <button
              className="button full"
              disabled={
                (stage === 2 && answer < 0) ||
                (stage === 3 && tiles.length !== order.length)
              }
              onClick={advance}
            >
              {exercise && !checked
                ? t("Check answer", "Periksa jawaban")
                : exercise && !ok
                  ? t("Retry", "Coba lagi")
                  : stage === 4
                    ? t("Finish", "Selesai")
                    : t("Continue", "Lanjut")}
              <ArrowRight size={18} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
