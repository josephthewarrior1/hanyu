import React, { useEffect, useRef, useState } from "react";
import { useApp, native } from "./App";
import type { Bilingual } from "../../src/lib/content";
import {
  RotateCcw,
  PenLine,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Play,
  Pause,
  Eye,
  ArrowLeft,
  CheckCircle,
  ArrowRight,
  Keyboard,
} from "lucide-react";
type Point = [number, number];
type Target = {
  id: string;
  kind: "HANZI" | "TONE";
  character?: string;
  pinyin: string;
  meaning: Bilingual;
  answer: string;
  reference?: string[];
  paths: Point[][];
  base?: string;
  tone?: number;
  vowelIndex: number;
  choices?: string[];
  audioText?: string;
};
type InkData = {
  qualification: Bilingual;
  modificationNotice: string;
  source: { commit: string };
  targets: Target[];
};
type Session = {
  id: string;
  target_id: string;
  mode: "GUIDED" | "RECALL";
  assisted: number;
  status: string;
  strokes: string;
  vowel_index: number;
  answer: string;
};
type Attempt = {
  event_id: string;
  target_id: string;
  method: "DRAW" | "NONDRAW";
  mode: string;
  assisted: number;
  agreement: boolean | null;
  storedAgreement: boolean;
  created_at: number;
};
export type InkState = {
  sessions: Session[];
  attempts: Attempt[];
  changedToneOutcomes: number;
  unavailableOutcomes: number;
  toneRuleVersion: string;
  handwritingRecognition: false;
  proficiencyAssessed: false;
};
let cached: Promise<InkData> | undefined;
function useInk() {
  const [data, set] = useState<InkData | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    cached ??= fetch("ink.json").then((r) => {
      if (!r.ok) throw Error("Writing references unavailable");
      return r.json();
    });
    void cached.then(set).catch((e) => {
      cached = undefined;
      setError(e.message);
    });
  }, []);
  return { data, error };
}
function Credit() {
  const { t } = useApp();
  const [license, set] = useState("");
  return (
    <details
      className="ex-note"
      onToggle={(e) => {
        if (e.currentTarget.open && !license)
          void fetch("handwriting/ARPHICPL.TXT")
            .then((r) => r.text())
            .then(set)
            .catch(() =>
              set(t("License unavailable", "Lisensi belum tersedia")),
            );
      }}
    >
      <summary>
        {t("Stroke-order data and license", "Data urutan guratan dan lisensi")}
      </summary>
      <p>
        {t(
          "12 selected Hanzi from hanzi-writer-data, derived from Make Me a Hanzi and Arphic fonts. Arphic Public License applies to these paths. Raw data and license are included. Original Latin tone-mark patterns: CC0. These references have not received a qualified human review in this app.",
          "12 Hanzi pilihan dari hanzi-writer-data, berasal dari Make Me a Hanzi dan font Arphic. Jalur ini memakai Arphic Public License. Data asli dan lisensi disertakan. Pola tanda nada Latin asli: CC0. Acuan belum ditinjau ahli manusia dalam aplikasi ini.",
        )}
      </p>
      <a
        href="https://github.com/chanind/hanzi-writer-data/tree/68d10a4b21150cae5e1ebbd223eed289cf32d90c"
        rel="noreferrer"
      >
        {t("Pinned source", "Sumber versi tetap")}
      </a>
      <pre className="ink-license">{license}</pre>
    </details>
  );
}
export function InkHub() {
  const { state, t, b, go } = useApp(),
    { data, error } = useInk();
  const [kind, setKind] = useState<"TONE" | "HANZI">(() =>
    state.ink.sessions
      .find((s) => s.status === "ACTIVE")
      ?.target_id.startsWith("tone-")
      ? "TONE"
      : "HANZI",
  );
  const [selection, setSelection] = useState(
    () => state.ink.sessions.find((s) => s.status === "ACTIVE")?.target_id,
  );
  if (!data)
    return (
      <p role="status">
        {error || t("Loading writing practice", "Memuat latihan menulis")}
      </p>
    );
  const drawing = state.ink.attempts.filter((a) => a.method === "DRAW"),
    recall = drawing.filter((a) => a.mode === "RECALL" && !a.assisted);
  const targets = data.targets.filter((e) => e.kind === kind),
    focus = targets.find((x) => x.id === selection) ?? targets[0];
  const drafts = state.ink.sessions.filter(
    (s) => s.status === "ACTIVE" && s.target_id === focus.id,
  );
  const done = new Set(
    drawing.filter((a) => a.agreement).map((a) => a.target_id),
  );
  return (
    <section className="ex-study ex-ink">
      <span className="ex-caption">
        <PenLine size={16} />
        {t("Writing studio", "Latihan menulis")}
      </span>
      <h1>{t("Hanzi and pinyin tone marks", "Hanzi dan tanda nada")}</h1>
      <p>
        {drawing.length} {t("writing attempts", "latihan menulis")} ·{" "}
        {recall.length} {t("from memory", "dari ingatan")}
      </p>
      <div
        className="ex-tabs"
        role="group"
        aria-label={t("Writing mode", "Mode menulis")}
      >
        {(["HANZI", "TONE"] as const).map((k) => (
          <button
            key={k}
            aria-pressed={kind === k}
            onClick={() => {
              setKind(k);
              setSelection(
                state.ink.sessions.find(
                  (s) =>
                    s.status === "ACTIVE" &&
                    s.target_id.startsWith(k.toLowerCase() + "-"),
                )?.target_id,
              );
            }}
          >
            {k === "HANZI" ? "Hanzi" : t("Tones", "Nada")} ·{" "}
            {data.targets.filter((x) => x.kind === k).length}
          </button>
        ))}
      </div>
      <div className="ex-gallery">
        {targets.map((e) => (
          <button
            key={e.id}
            aria-pressed={focus.id === e.id}
            onClick={() => setSelection(e.id)}
          >
            <strong className="hanzi">{e.answer}</strong>
            <small>{e.pinyin}</small>
            {done.has(e.id) && (
              <CheckCircle size={13} aria-label={t("Matched", "Cocok")} />
            )}
          </button>
        ))}
      </div>
      <article className="ex-pattern ink-target">
        <div className="ex-focus">
          <strong className="hanzi">{focus.answer}</strong>
          <div>
            <b>{focus.pinyin}</b>
            <p>{b(focus.meaning).replace(/(nada|tone)(\d)/gi, "$1 $2")}</p>
          </div>
        </div>
        <p className="ex-sub">
          {t(
            "Trace the example, then try it on an empty grid. Your drafts stay on this phone.",
            "Jiplak contoh, lalu coba tulis di kotak kosong. Draf tersimpan di ponsel ini.",
          )}
        </p>
        {(["GUIDED", "RECALL"] as const).map((m) => (
          <button
            key={m}
            className={"button full " + (m === "GUIDED" ? "" : "ghost")}
            onClick={() => go("ink-task/" + focus.id + "~" + m)}
          >
            {m === "GUIDED" ? <PenLine size={17} /> : <RotateCcw size={17} />}
            {drafts.some((d) => d.mode === m)
              ? m === "GUIDED"
                ? t("Resume tracing", "Lanjutkan menjiplak")
                : t("Resume recall", "Lanjutkan dari ingatan")
              : m === "GUIDED"
                ? t("Example and trace", "Lihat dan jiplak")
                : t("Recall", "Tulis dari ingatan")}
          </button>
        ))}
      </article>
      {(state.ink.changedToneOutcomes > 0 ||
        state.ink.unavailableOutcomes > 0) && (
        <p className="ex-sub" role="status">
          {t("Rechecked tone drawings", "Pemeriksaan ulang nada")} ·{" "}
          {state.ink.changedToneOutcomes} {t("changed", "berubah")},{" "}
          {state.ink.unavailableOutcomes}{" "}
          {t("unavailable", "belum bisa diperiksa")}.{" "}
          {t(
            "Your original history is saved.",
            "Riwayat asli tetap tersimpan.",
          )}
        </p>
      )}
      <button className="ex-link" onClick={() => go("legacy-writing")}>
        <PenLine />
        {t("Number guides and history", "Panduan angka dan riwayat")}
        <ChevronRight />
      </button>
      <details className="ex-note">
        <summary>
          {t("How strokes are compared", "Cara guratan diperiksa")}
        </summary>
        <p>{b(data.qualification)}</p>
      </details>
      <Credit />
    </section>
  );
}
export function InkTask({ id }: { id: string }) {
  const { t, b, go, refresh, notice } = useApp(),
    { data, error } = useInk(),
    [targetId, modeRaw] = id.split("~"),
    mode = modeRaw === "RECALL" ? "RECALL" : "GUIDED";
  const target = data?.targets.find((t) => t.id === targetId);
  const [session, setSession] = useState<Session | null>(null),
    [strokes, setStrokes] = useState<Point[][]>([]),
    [active, setActive] = useState<Point[]>([]),
    [vowel, setVowel] = useState(-1),
    [answer, setAnswer] = useState(""),
    [revealed, setRevealed] = useState(false),
    [step, setStep] = useState(0),
    [demo, setDemo] = useState(false),
    [alternative, setAlternative] = useState(false),
    [result, setResult] = useState<{
      agreement: boolean;
      method: string;
      assisted: boolean;
      answer: string;
    } | null>(null),
    [err, setErr] = useState("");
  const drawing = useRef<Point[]>([]),
    pointer = useRef<number | null>(null),
    event = useRef<string | null>(null);
  function load(restart = false) {
    try {
      const s = native<Session>("inkStart", { targetId, mode, restart });
      setSession(s);
      setStrokes(JSON.parse(s.strokes));
      setActive([]);
      drawing.current = [];
      setVowel(s.vowel_index);
      setAnswer(s.answer);
      setAlternative(Boolean(s.answer) && JSON.parse(s.strokes).length === 0);
      pointer.current = null;
      window.scrollTo(0, 0);
      setRevealed(s.assisted === 1 && mode === "RECALL");
      setResult(null);
      setDemo(false);
      setStep(0);
      event.current = null;
      setErr("");
    } catch (e) {
      setErr((e as Error).message);
    }
  }
  // A new route resumes only its own target/mode; no session is silently replaced.
  useEffect(() => {
    load();
  }, [targetId, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!demo || !target) return;
    const timer = window.setInterval(
      () =>
        setStep((s) => {
          if (s >= target.paths.length - 1) {
            setDemo(false);
            return s;
          }
          return s + 1;
        }),
      950,
    );
    return () => clearInterval(timer);
  }, [demo, target]);
  const reference = mode === "GUIDED" || revealed;
  function save(s: Point[][], at = vowel, a = answer) {
    if (!session || result) return;
    try {
      native("inkDraft", {
        sessionId: session.id,
        strokes: s,
        vowelIndex: at,
        answer: a,
      });
    } catch (e) {
      notice((e as Error).message);
    }
  }
  function coord(e: React.PointerEvent<SVGSVGElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1024, ((e.clientX - r.left) / r.width) * 1024)),
      Math.max(0, Math.min(1024, ((e.clientY - r.top) / r.height) * 1024)),
    ];
  }
  function end(e: React.PointerEvent<SVGSVGElement>) {
    if (pointer.current !== e.pointerId) return;
    const point = coord(e);
    if (drawing.current.length < 500) drawing.current.push(point);
    const next = [...strokes, drawing.current];
    setStrokes(next);
    setActive([]);
    drawing.current = [];
    pointer.current = null;
    save(next);
  }
  function submit() {
    try {
      event.current ??= native<string>("uuid");
      setResult(
        native("inkCheck", {
          sessionId: session!.id,
          eventId: event.current,
          method: alternative ? "NONDRAW" : "DRAW",
          strokes,
          vowelIndex: vowel,
          answer,
        }),
      );
      event.current = null;
      setDemo(false);
      refresh();
      window.requestAnimationFrame(() =>
        document
          .getElementById("ink-outcome")
          ?.scrollIntoView({ block: "center" }),
      );
    } catch (e) {
      notice((e as Error).message);
    }
  }
  if (!data || !target || !session)
    return (
      <p role="status">
        {error ||
          err ||
          t(
            "Loading saved writing practice",
            "Memuat latihan menulis tersimpan",
          )}
      </p>
    );

  const group = data.targets.filter((x) => x.kind === target.kind);
  const following = group[group.indexOf(target) + 1];
  return (
    <section className="ex-study ex-ink ex-ink-task">
      <button className="text-link" onClick={() => go("hanzi")}>
        <ArrowLeft size={17} />
        {t("Writing studio", "Latihan menulis")}
      </button>
      <div className="ex-ink-head">
        <h1>
          {mode === "RECALL"
            ? t("Write from memory", "Tulis dari ingatan")
            : target.kind === "TONE"
              ? t("Trace the tone mark", "Jiplak tanda nada")
              : t("Trace the character", "Jiplak Hanzi")}
        </h1>
        <button
          className="text-link"
          disabled={!!result}
          onClick={() => setAlternative(!alternative)}
        >
          {alternative ? <PenLine size={16} /> : <Keyboard size={18} />}
          {alternative ? t("Draw", "Tulis") : t("Type", "Ketik")}
        </button>
      </div>
      <p>
        {b(target.meaning).replace(/(nada|tone)(\d)/gi, "$1 $2")} ·{" "}
        <b>
          {target.kind === "HANZI"
            ? target.pinyin
            : target.pinyin.replace(/(\d)/, " $1")}
        </b>
      </p>
      {reference && (
        <div className="ex-guide">
          <div className="ex-guide-row">
            {target.paths.length > 0 ? (
              <svg
                viewBox="0 0 1024 1024"
                className="ink-example"
                aria-label={t("Stroke-order reference", "Acuan urutan guratan")}
              >
                {target.reference && (
                  <g
                    transform="scale(1,-1) translate(0,-900)"
                    opacity=".18"
                    fill="var(--ink)"
                  >
                    {target.reference.map((d, i) => (
                      <path d={d} key={i} />
                    ))}
                  </g>
                )}
                {target.paths.slice(0, step + 1).map((path, i) => (
                  <g key={i}>
                    <polyline
                      className={demo && i === step ? "ex-draw" : ""}
                      pathLength={1}
                      points={path.map((p) => p.join(",")).join(" ")}
                      fill="none"
                      stroke={i === step ? "var(--blue)" : "#889bb6"}
                      strokeWidth="26"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={path[0][0]}
                      cy={path[0][1]}
                      r="30"
                      fill="var(--blue)"
                    />
                    <text
                      x={path[0][0]}
                      y={path[0][1] + 12}
                      textAnchor="middle"
                      fontSize="36"
                      fill="white"
                    >
                      {i + 1}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <strong className="hanzi large">{target.answer}</strong>
            )}
            <div>
              <b>
                {target.kind === "TONE"
                  ? target.answer
                  : target.pinyin + " · " + target.answer}
              </b>
              <p>
                {target.kind === "TONE"
                  ? target.tone === 0
                    ? t(
                        "For neutral tone, choose “No mark” and leave the grid blank.",
                        "Untuk nada netral, pilih “Tanpa tanda” dan biarkan kotak kosong.",
                      )
                    : t(
                        "Choose a vowel, then trace the mark. For iu or ui, use the last vowel.",
                        "Pilih vokal dan jiplak tandanya. Untuk iu atau ui, pilih vokal terakhir.",
                      )
                  : t(
                      "Start each stroke at the dot. Follow the order and direction.",
                      "Mulai dari titik. Ikuti urutan dan arah guratan.",
                    )}
              </p>
            </div>
          </div>
          {target.paths.length > 0 && (
            <div className="ex-demo">
              <button
                aria-label={t("Previous stroke", "Guratan sebelumnya")}
                disabled={step === 0}
                onClick={() => {
                  setDemo(false);
                  setStep(step - 1);
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                {step + 1}/{target.paths.length}
              </span>
              <button
                aria-label={t("Next stroke", "Guratan berikutnya")}
                disabled={step >= target.paths.length - 1}
                onClick={() => {
                  setDemo(false);
                  setStep(step + 1);
                }}
              >
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => {
                  if (!demo && step === target.paths.length - 1) setStep(0);
                  setDemo(!demo);
                }}
              >
                {demo ? <Pause size={15} /> : <Play size={15} />}
                {demo ? t("Pause", "Jeda") : t("Play sequence", "Putar")}
              </button>
            </div>
          )}
        </div>
      )}
      {!reference && !result && (
        <button
          className="text-link"
          onClick={() => {
            try {
              native("inkHelp", { sessionId: session.id });
              setRevealed(true);
            } catch (e) {
              notice((e as Error).message);
            }
          }}
        >
          <Eye size={16} />
          {t("Show guide (assisted)", "Lihat contoh (dibantu)")}
        </button>
      )}
      {alternative ? (
        <label>
          {t(
            "Choose or type the correct spelling",
            "Pilih atau ketik ejaan yang benar",
          )}
          {target.kind === "TONE" ? (
            <div className="answer-options ex-choice">
              {target.choices?.map((c) => (
                <button
                  className={
                    "answer-option " + (answer === c ? "selected" : "")
                  }
                  disabled={!!result}
                  key={c}
                  onClick={() => {
                    setAnswer(c);
                    native("inkHelp", { sessionId: session.id });
                    save(strokes, vowel, c);
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <input
              aria-label={t("Type Hanzi", "Ketik Hanzi")}
              disabled={!!result}
              value={answer}
              maxLength={60}
              onChange={(e) => {
                setAnswer(e.target.value);
                save(strokes, vowel, e.target.value);
              }}
            />
          )}
        </label>
      ) : (
        <>
          {target.kind === "TONE" && (
            <div
              className="ink-vowels"
              role="group"
              aria-label={t("Select marked vowel", "Pilih vokal bertanda")}
            >
              {[...(target.base ?? "")].map((c, i) => (
                <button
                  aria-pressed={vowel === i}
                  disabled={!!result || !"aoeiuü".includes(c)}
                  className={"button ghost " + (vowel === i ? "selected" : "")}
                  key={i}
                  onClick={() => {
                    setVowel(i);
                    save(strokes, i);
                  }}
                >
                  {c}
                </button>
              ))}
              <button
                className={"button ghost " + (vowel === -1 ? "selected" : "")}
                disabled={!!result}
                onClick={() => {
                  setVowel(-1);
                  save(strokes, -1);
                }}
              >
                {t("No mark", "Tanpa tanda")}
              </button>
            </div>
          )}
          <svg
            viewBox="0 0 1024 1024"
            className="ink-canvas"
            role="img"
            aria-label={t(
              "Finger and mouse writing grid",
              "Kotak menulis jari dan mouse",
            )}
            onPointerDown={(e) => {
              if (result || strokes.length >= 40 || pointer.current !== null)
                return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = e.pointerId;
              drawing.current = [coord(e)];
              setActive(drawing.current);
            }}
            onPointerMove={(e) => {
              if (pointer.current !== e.pointerId) return;
              const p = coord(e),
                last = drawing.current.at(-1)!;
              if (
                drawing.current.length < 499 &&
                Math.hypot(p[0] - last[0], p[1] - last[1]) >= 7
              ) {
                drawing.current = [...drawing.current, p];
                setActive(drawing.current);
              }
            }}
            onPointerUp={end}
            onPointerCancel={(e) => {
              if (pointer.current === e.pointerId) {
                pointer.current = null;
                drawing.current = [];
                setActive([]);
              }
            }}
          >
            <rect width="1024" height="1024" fill="var(--card)" />
            <path
              d="M512 0V1024M0 512H1024M0 0L1024 1024M1024 0L0 1024"
              stroke="var(--muted)"
              opacity=".5"
              strokeWidth="3"
              strokeDasharray="12 12"
            />
            {reference &&
              target.paths.map((path, i) => (
                <polyline
                  key={"ref" + i}
                  points={path.map((p) => p.join(",")).join(" ")}
                  fill="none"
                  stroke="var(--blue)"
                  opacity={i === strokes.length ? ".38" : ".16"}
                  strokeWidth="35"
                  strokeLinecap="round"
                />
              ))}
            {reference && target.paths[strokes.length] && !result && (
              <circle
                cx={target.paths[strokes.length][0][0]}
                cy={target.paths[strokes.length][0][1]}
                r={18}
                fill="var(--blue)"
              />
            )}
            {[...strokes, active].map((path, i) => (
              <polyline
                key={i}
                points={path.map((p) => p.join(",")).join(" ")}
                fill="none"
                stroke="var(--ink)"
                strokeWidth="23"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          <div className="ex-actions">
            <span>
              {strokes.length} {t("strokes saved", "guratan tersimpan")}
            </span>
            <button
              className="text-link"
              aria-label={t("Undo stroke", "Batalkan guratan")}
              disabled={!!result || !strokes.length}
              onClick={() => {
                const s = strokes.slice(0, -1);
                setStrokes(s);
                save(s);
              }}
            >
              <RotateCcw size={18} />
            </button>
            <button
              className="text-link"
              aria-label={t("Erase", "Hapus gambar")}
              disabled={!!result || !strokes.length}
              onClick={() => {
                setStrokes([]);
                save([]);
              }}
            >
              <Eraser size={18} />
            </button>
          </div>
        </>
      )}
      {!result ? (
        <button
          className="button full"
          disabled={
            alternative
              ? !answer.trim()
              : !strokes.length && target.paths.length > 0
          }
          onClick={submit}
        >
          {alternative
            ? t("Check spelling", "Periksa ejaan")
            : t("Compare with reference", "Periksa guratan")}
        </button>
      ) : (
        <div className="ex-pattern" id="ink-outcome" role="status">
          <h2>
            {result.method === "NONDRAW"
              ? result.agreement
                ? t("Spelling matches", "Ejaan cocok")
                : t("Spelling differs", "Ejaan berbeda")
              : result.agreement
                ? t("Reference pattern agreement", "Guratanmu cocok!")
                : t("Pattern differs from reference", "Coba ikuti contoh lagi")}
          </h2>
          <p className="hanzi large">{result.answer}</p>
          <p>
            {result.assisted
              ? t(
                  "Guided / revealed attempt",
                  "Percobaan dengan panduan / acuan dibuka",
                )
              : t(
                  "Recall without revealing reference",
                  "Percobaan ingatan tanpa membuka acuan",
                )}
          </p>
          <p>
            {t(
              "Shape matching is approximate. This activity does not award a score or XP.",
              "Pemeriksaan bentuk hanya perkiraan. Latihan ini tidak memberi skor atau XP.",
            )}
          </p>
          <button className="button full" onClick={() => load(true)}>
            {t("Retry as a new attempt", "Coba lagi")}
          </button>
          <button
            className="button ghost full"
            onClick={() =>
              go(
                "ink-task/" +
                  targetId +
                  "~" +
                  (mode === "GUIDED" ? "RECALL" : "GUIDED"),
              )
            }
          >
            {mode === "GUIDED"
              ? t("Try recall", "Coba dari ingatan")
              : t("Study example", "Pelajari contoh")}
          </button>
          {following && (
            <button
              className="text-link"
              onClick={() => go("ink-task/" + following.id + "~" + mode)}
            >
              {t("Next exercise", "Berikutnya")}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      )}
      <p className="ex-sub">
        {t(
          "Drawing checks compare the shape and order of your strokes. Results are approximate.",
          "Hasil perbandingan bentuk dan urutan guratan bisa keliru.",
        )}
      </p>
      <Credit />
    </section>
  );
}
