import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Check,
  Mic,
  Volume2,
  ArrowRight,
  RotateCcw,
  ChevronRight,
  BookOpen,
  MessageCircle,
  AudioLines,
  Headphones,
  PenLine,
  X,
  Lightbulb,
  LockKeyhole,
  RotateCw,
  CircleCheck,
  Trash2,
  Play,
  Square,
  ChevronDown,
  Layers3,
} from "lucide-react";
import {
  program,
  type Course,
  type Task,
  type Example,
  type Note,
} from "./program";
import { useApp, native, Mascot } from "./App";
import type { Word } from "../../src/lib/content";
type Run = {
  id: string;
  course_id: string;
  cursor: number;
  status: string;
  novel: number;
};
type Attempt = { exercise_order: number; correct: number; hint_used: number };
type Payload = { run: Run; course: Course; attempts: Attempt[] };
type Feedback = {
  correct: boolean;
  assisted: boolean;
  answer: string | string[];
  explanation: { id: string; en: string };
};
export type ProgramState = {
  version: string;
  runs: (Run & { accuracy: number | null; completed_at: number | null })[];
  completedCourses: number;
  skills: Record<string, { correct: number; total: number }>;
  forms: { id: string; seen: boolean; freshAllowed: boolean }[];
  masteryConfirmed: boolean;
  firstFreshPassAt: number | null;
  speakingAttempts: {
    id: string;
    phrase: string;
    duration_ms: number;
    self_check: string | null;
  }[];
  mistakesDue: number;
  pronunciationAssessed: false;
};

export function Academy() {
  const { state, t, b, go } = useApp(),
    p = state.program;
  return (
    <div className="ex-study">
      <div className="ex-overview">
        <div>
          <span className="ex-caption">
            <AudioLines size={16} />
            {t("Guided course", "Kursus dasar")}
          </span>
          <h1>{t("Sound & conversation", "Bunyi dan percakapan")}</h1>
          <p>
            {p.completedCourses}/{program.courses.length}{" "}
            {t("modules complete", "modul selesai")}
          </p>
          <div className="progress-track">
            <span
              style={{
                width:
                  (p.completedCourses / program.courses.length) * 100 + "%",
              }}
            />
          </div>
        </div>
        <Mascot />
      </div>
      <button className="ex-link" onClick={() => go("mistakes")}>
        <RotateCw />
        {t("Practice my mistakes", "Ulangi soal yang keliru")}
        <strong>{p.mistakesDue}</strong>
        <ChevronRight />
      </button>
      {["foundation", "practical"].map((section) => (
        <section key={section} className="ex-unit">
          <h2>
            {section === "foundation"
              ? t("Sound foundations", "Dasar pengucapan")
              : t("Daily conversations", "Percakapan sehari-hari")}
          </h2>
          {program.courses
            .filter((c) => c.section === section)
            .map((c) => (
              <CourseRow
                key={c.id}
                number={c.order}
                title={b(c.title)}
                count={c.exercises.length}
                runs={p.runs.filter((r) => r.course_id === c.id)}
                open={() => go("program/" + c.id)}
              />
            ))}
        </section>
      ))}
      <MasteryPanel />
      <section className="ex-unit">
        <h2>{t("More practice", "Latihan lainnya")}</h2>
        <button className="ex-link" onClick={() => go("bridge")}>
          <MessageCircle />
          {t("Open everyday situations", "Situasi sehari-hari")}
          <ChevronRight />
        </button>
        <button className="ex-link" onClick={() => go("hanzi")}>
          <PenLine />
          {t("Hanzi and pinyin finger writing", "Menulis Hanzi dan pinyin")}
          <ChevronRight />
        </button>
        <button className="ex-link" onClick={() => go("legacy")}>
          <Layers3 />
          {t("30 extra lessons", "30 pelajaran tambahan")}
          <ChevronRight />
        </button>
      </section>
      <details className="ex-note">
        <summary>{t("About this course", "Tentang kursus")}</summary>
        <p>{b(program.qualification)}</p>
      </details>
    </div>
  );
}

type ShortRun = { status: string; cursor: number };
export function CourseRow({
  number,
  title,
  count,
  runs,
  open,
}: {
  number: number;
  title: string;
  count: number;
  runs: ShortRun[];
  open: () => void;
}) {
  const { t } = useApp(),
    active = runs.find((r) => r.status === "ACTIVE"),
    done = runs.some((r) => r.status === "DONE");
  return (
    <button
      className={"academy-course ex-course " + (done ? "is-done" : "")}
      onClick={open}
    >
      <span>{done ? <Check size={18} /> : number}</span>
      <div>
        <strong>{title}</strong>
        <small>
          {active
            ? t("Resume", "Lanjutkan") + " · " + active.cursor + "/" + count
            : done
              ? t("Completed · Practice again", "Selesai · Ulangi")
              : count + " " + t("exercises", "soal")}
        </small>
      </div>
      <ChevronRight size={18} />
    </button>
  );
}
export function MasteryPanel() {
  const { state, t, go } = useApp(),
    p = state.program;
  return (
    <section className="ex-exam mastery-panel">
      <div className="ex-caption">
        <BookOpen size={16} />
        {t("Foundation check", "Tes dasar")}
      </div>
      <h2>
        {p.masteryConfirmed
          ? t("Follow-up passed", "Tes lanjutan lulus")
          : t("Skills at a glance", "Perkembanganmu")}
      </h2>
      <div className="skill-grid">
        {Object.entries(p.skills).map(([skill, v]) => (
          <div key={skill}>
            <strong>
              {v.total ? Math.round((v.correct / v.total) * 100) + "%" : "—"}
            </strong>
            <small>
              {skill === "recognition"
                ? t("Recognition", "Mengenali")
                : skill === "listening"
                  ? t("Listening", "Menyimak")
                  : t("Application", "Menerapkan")}
              <br />
              {v.correct}/{v.total}
            </small>
          </div>
        ))}
      </div>
      <p>
        {p.completedCourses < program.courses.length
          ? t(
              "Finish all ten modules to unlock the tests.",
              "Selesaikan sepuluh modul untuk membuka tes.",
            )
          : p.firstFreshPassAt && !p.masteryConfirmed
            ? t(
                "Open a new test on another study day at least 24 hours after passing.",
                "Buka tes baru pada hari belajar berikutnya, minimal 24 jam setelah lulus.",
              )
            : t(
                "Each test has ten questions. Only your first try on a new test counts.",
                "Tiap tes berisi sepuluh soal. Hanya percobaan pertama pada tes baru yang dinilai.",
              )}
      </p>
      <div className="ex-check-grid">
        {p.forms.map((f, i) => (
          <button
            className="button ghost"
            key={f.id}
            disabled={!f.freshAllowed}
            onClick={() => go("program/" + f.id)}
          >
            {!f.freshAllowed && <LockKeyhole size={14} />}
            {f.seen ? t("Repeat", "Ulang") : t("Test", "Tes")} {i + 1}
          </button>
        ))}
      </div>
      <details className="ex-note">
        <summary>{t("How scores work", "Cara menghitung skor")}</summary>
        <p>
          {t(
            "These skills use first answers from the first completed run of each module. Hints and provisional tone items earn no credit. The mixed test requires 80% without help, twice on different new tests at least 24 hours apart, on different study days. Opening counts as seeing a test. The three tests can be repeated for practice.",
            "Skor keterampilan memakai jawaban pertama di modul yang pertama kali diselesaikan. Soal nada sementara dikecualikan. Jawaban dengan bantuan tidak mendapat nilai. Capai 80% tanpa bantuan pada dua tes baru yang berbeda, di hari berbeda dengan jeda minimal 24 jam. Membuka tes langsung mencatatnya sebagai sudah dilihat. Ketiga tes bisa diulang untuk latihan.",
          )}
        </p>
        <p>
          {p.speakingAttempts.length}{" "}
          {t(
            "recordings · pronunciation is self-reviewed",
            "rekaman · pelafalan diperiksa sendiri",
          )}
        </p>
      </details>
    </section>
  );
}
export function Speaker({
  text,
  onPlayed,
}: {
  text: string;
  onPlayed?: () => void;
}) {
  const { t, notice } = useApp();
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const listener = (event: Event) => {
      const e = (event as CustomEvent).detail;
      if (e.type !== "audio" || e.data.text !== text) return;
      setActive(
        e.data.status === "playing" && e.data.isPlaying
          ? e.data.speed < 0.8
            ? 0.65
            : 1
          : null,
      );
      if (e.data.status === "ended") onPlayed?.();
      if (e.data.status === "error")
        notice(
          t(
            "Could not play the clip. Please try again.",
            "Audio belum bisa diputar. Coba lagi.",
          ),
        );
    };
    window.addEventListener("hanyu-native", listener);
    return () => window.removeEventListener("hanyu-native", listener);
  }, [text, onPlayed, notice, t]);
  return (
    <div className="ex-audio">
      {[1, 0.65].map((speed) => (
        <button
          key={speed}
          className={"ex-sound " + (active === speed ? "is-playing" : "")}
          aria-label={
            speed === 1
              ? t("Play sample", "Putar contoh")
              : t("Play sample slowly", "Putar contoh perlahan")
          }
          aria-pressed={active === speed}
          onClick={() => native("speak", { text, slow: speed !== 1 })}
        >
          {active === speed ? (
            <AudioLines size={20} />
          ) : speed === 1 ? (
            <Volume2 size={20} />
          ) : (
            "0.65×"
          )}
        </button>
      ))}
    </div>
  );
}
export function LineCard({
  line,
  speaker,
  record = false,
}: {
  line: Example;
  speaker?: string;
  record?: boolean;
}) {
  const { t, b, go, state } = useApp();
  return (
    <div className={"ex-sample " + (speaker === "B" ? "is-reply" : "")}>
      {speaker && <small>{speaker}</small>}
      <div>
        <strong lang="zh-CN" className="hanzi">
          {line.text}
        </strong>
        {state.profile.pinyin && <p className="ex-pinyin">{line.pinyin}</p>}
        {line.spoken && (
          <p>
            {t("In speech", "Saat diucapkan")} · {line.spoken}
          </p>
        )}
        <p>{b(line.meaning)}</p>
        <div className="ex-tools">
          <Speaker text={line.text} />
          {record && (
            <button
              className="text-link"
              onClick={() => go("record/" + encodeURIComponent(line.text))}
            >
              <Mic size={16} />
              {t("Record", "Rekam")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export function WordDeck({ words }: { words: Word[] }) {
  const { b, t, state } = useApp();
  return (
    <div className="ex-worddeck">
      {words.map((w) => (
        <details className="ex-word" key={w.id}>
          <summary>
            <strong className="hanzi">{w.hanzi}</strong>
            <span>
              {state.profile.pinyin && <small>{w.pinyin}</small>}
              {b(w.translation)}
            </span>
            <ChevronDown size={16} />
          </summary>
          <LineCard
            line={{
              text: w.sample,
              pinyin: w.samplePinyin,
              meaning: w.sampleTranslation,
            }}
          />
        </details>
      ))}
      {!words.length && (
        <p>
          {t(
            "No terms for this lesson yet.",
            "Belum ada kosakata untuk pelajaran ini.",
          )}
        </p>
      )}
    </div>
  );
}

// Shared lesson reader. Loading a tab never opens an assessment or records an answer.
export function StudyReader({
  notes,
  words,
  dialogues,
  foundation = false,
  record = false,
  tones = false,
}: {
  notes: Note[];
  words: string[];
  dialogues: Example[][];
  foundation?: boolean;
  record?: boolean;
  tones?: boolean;
}) {
  const { content, t, b } = useApp();
  const [tab, setTab] = useState("notes");
  const terms = content.words.filter((w) => words.includes(w.id));
  const tabs = [
    { id: "notes", title: t("Patterns", "Pola"), icon: BookOpen },
    ...(terms.length
      ? [{ id: "words", title: t("Words", "Kata"), icon: Layers3 }]
      : []),
    ...(dialogues.length
      ? [
          {
            id: "dialogue",
            title: t("Dialogue", "Dialog"),
            icon: MessageCircle,
          },
        ]
      : []),
  ];
  return (
    <div className="ex-reader">
      {tabs.length > 1 && (
        <div
          className="ex-tabs"
          role="group"
          aria-label={t("Study material", "Materi belajar")}
        >
          {tabs.map(({ id, title, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                native("audioStop");
                setTab(id);
              }}
              aria-pressed={tab === id}
            >
              <Icon size={16} />
              {title}
            </button>
          ))}
        </div>
      )}
      {tab === "notes" && (
        <>
          {foundation && (
            <details className="ex-note">
              <summary>
                {t(
                  "Initials and common finals chart",
                  "Tabel bunyi awal dan akhir",
                )}
              </summary>
              <h3>{t("21 initial spellings", "21 bunyi awal")}</h3>
              <p>{program.initials.join(" · ")}</p>
              <h3>{t("Common finals", "Bunyi akhir umum")}</h3>
              <p>{program.finals.join(" · ")}</p>
              <small>
                {t(
                  "The letters y and w help with spelling. Only some combinations occur.",
                  "Huruf y dan w membantu penulisan. Hanya beberapa kombinasi yang digunakan.",
                )}
              </small>
            </details>
          )}
          {notes.map((n, i) => (
            <article className="ex-pattern" key={i}>
              <h2>{b(n.title)}</h2>
              {tones && i === 0 ? (
                <>
                  <div className="ex-tones">
                    {[
                      "M6 6 H56",
                      "M6 28 L56 6",
                      "M6 18 Q23 46 56 9",
                      "M6 6 L56 30",
                    ].map((d, j) => (
                      <button
                        key={d}
                        onClick={() =>
                          native("speak", { text: n.examples[j].text })
                        }
                      >
                        <svg viewBox="0 0 62 36" aria-hidden="true">
                          <path
                            d={d}
                            stroke="currentColor"
                            strokeWidth={4}
                            fill="none"
                            strokeLinecap="round"
                          />
                        </svg>
                        <strong>{n.examples[j].pinyin}</strong>
                        <Volume2 size={15} />
                      </button>
                    ))}
                  </div>
                  <p>
                    {t(
                      "Tap to compare the four tones. The third often stays low in connected speech.",
                      "Ketuk untuk membandingkan empat nada. Saat berbicara, nada ketiga sering tetap rendah.",
                    )}
                  </p>
                </>
              ) : (
                <p>{spaced(b(n.body))}</p>
              )}
              {n.examples.map((x, j) => (
                <LineCard key={j} line={x} />
              ))}
            </article>
          ))}
        </>
      )}
      {tab === "words" && <WordDeck words={terms} />}
      {tab === "dialogue" &&
        dialogues.map((d, i) => (
          <article key={i} className="ex-dialogue">
            <h2>
              {t("Dialogue", "Dialog")} {i + 1}
            </h2>
            {d.map((x, j) => (
              <LineCard
                key={j}
                line={x}
                speaker={j % 2 ? "B" : "A"}
                record={record}
              />
            ))}
          </article>
        ))}
    </div>
  );
}

type Exercise = Omit<Task, "skill">;
function spaced(text: string) {
  return text.replace(/(nada|tone|berarti|is)([1-5])/gi, "$1 $2");
}

// Give the learner a way back into a task without exposing its answer key.
export function StudyHint({ task, notes }: { task: Exercise; notes: Note[] }) {
  const { t, b } = useApp();
  const hintRef = useRef<HTMLElement>(null);
  useEffect(() => {
    hintRef.current?.scrollIntoView({ block: "center" });
  }, []);
  const guidance =
    task.type === "listen"
      ? t(
          "Play the clip at 0.65×. Listen for the word that sets the options apart.",
          "Putar pada 0.65×. Cari bunyi atau kata yang membedakan setiap pilihan.",
        )
      : task.type === "ordering"
        ? t(
            "Start with the smallest units, then combine them in the order you would say them.",
            "Gabungkan bagian terkecil dahulu, lalu susun sesuai urutan saat diucapkan.",
          )
        : task.type === "recall"
          ? t(
              "Say it first. Write the words in the same order, checking each tone.",
              "Ucapkan dulu. Tulis kata sesuai urutannya, lalu periksa setiap nada.",
            )
          : b(task.hint);
  return (
    <aside ref={hintRef} className="ex-pattern" role="status">
      <span className="ex-caption">
        <Lightbulb size={16} />
        {t("Hint used", "Dengan bantuan")}
      </span>
      <p>{guidance}</p>
      {notes.map((note, i) => (
        <details className="ex-note" key={i}>
          <summary>{b(note.title)}</summary>
          <p>{spaced(b(note.body))}</p>
        </details>
      ))}
    </aside>
  );
}

export function readyToCheck(task: Exercise, answer: string | string[]) {
  if (typeof answer === "string") return Boolean(answer.trim());
  return answer.length === task.options.length && answer.every(Boolean);
}
// Keep labels and action keys separate. A stable permutation avoids a changing layout during typing.
function shuffled(options: string[], key: string) {
  const list = options.map((value, index) => ({ value, index }));
  let hash = 731;
  for (const c of key) hash = (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0;
  for (let i = list.length - 1; i > 0; i--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((hash / 4294967296) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function TaskView({
  task: e,
  answer,
  setAnswer,
  disabled,
  played,
  setPlayed,
  revealed,
}: {
  task: Exercise;
  answer: string | string[];
  setAnswer: (a: string | string[]) => void;
  disabled: boolean;
  played: boolean;
  setPlayed: (v: boolean) => void;
  revealed: boolean;
}) {
  const { t, b, content } = useApp();
  const label = (value: string) =>
    e.labels?.[value]
      ? b(e.labels[value])
      : e.type === "matching"
        ? b(content.words.find((w) => w.id === value)!.translation)
        : value;
  const options = shuffled(e.options, e.id + e.prompt.en);
  return (
    <div className="ex-question">
      <h1>{spaced(b(e.prompt))}</h1>
      {e.audioText && (
        <div className="ex-cue">
          {e.type === "listen" && (
            <div className="ex-listen">
              <Headphones size={24} />
              {Array.from({ length: 20 }, (_, i) => (
                <i
                  key={i}
                  style={{ height: 9 + ((7 * i * i + 11 * i) % 23) + "px" }}
                />
              ))}
              {played && <CircleCheck size={19} />}
            </div>
          )}
          {e.type !== "listen" && e.text && (
            <span className="hanzi">{e.text}</span>
          )}
          <Speaker text={e.audioText} onPlayed={() => setPlayed(true)} />
        </div>
      )}
      {!e.audioText && e.text && <p className="hanzi ex-cue">{e.text}</p>}
      {e.type === "listen" && !played && !revealed && (
        <p className="ex-sub">
          {t(
            "Listen to the full clip before checking.",
            "Dengarkan sampai selesai sebelum memeriksa jawaban.",
          )}
        </p>
      )}
      {e.type === "listen" && revealed && (
        <p className="hanzi ex-cue">{e.audioText}</p>
      )}
      {e.provisional && (
        <p className="ex-sub">
          {t(
            "Synthetic audio for practice. Tone exercises do not affect skill scores.",
            "Audio sintetis untuk latihan. Soal nada tidak memengaruhi skor keterampilan.",
          )}
        </p>
      )}
      {e.type === "recall" || e.type === "blank" ? (
        <label>
          {t("Your answer", "Jawabanmu")}
          <input
            aria-label={t("Typed response", "Jawaban ketik")}
            value={typeof answer === "string" ? answer : ""}
            disabled={disabled}
            onChange={(ev) => setAnswer(ev.target.value)}
            placeholder={t("Type here", "Ketik di sini")}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <small>
            {t(
              "Use a form taught in this lesson. Only preset answers can be checked.",
              "Gunakan pola di pelajaran ini. Sistem hanya memeriksa jawaban yang terdaftar.",
            )}
          </small>
        </label>
      ) : e.type === "ordering" ? (
        <>
          <div className="sentence-builder">
            {Array.isArray(answer) &&
              answer.map((v, i) => (
                <button
                  key={v}
                  disabled={disabled}
                  onClick={() => setAnswer(answer.filter((_, j) => j !== i))}
                >
                  {v.slice(v.indexOf(":") + 1)}
                </button>
              ))}
            {!answer.length && (
              <small>
                {t("Tap the pieces in order", "Ketuk potongan sesuai urutan")}
              </small>
            )}
          </div>
          <div className="token-list">
            {options.map(({ value: word, index: i }) => (
              <button
                className="token"
                key={i}
                disabled={
                  disabled ||
                  (Array.isArray(answer) && answer.includes(i + ":" + word))
                }
                onClick={() =>
                  setAnswer([
                    ...(Array.isArray(answer) ? answer : []),
                    i + ":" + word,
                  ])
                }
              >
                {word}
              </button>
            ))}
          </div>
        </>
      ) : e.type === "matching" ? (
        <div className="matching">
          {e.options.map((id, i) => (
            <label key={id}>
              <span className="hanzi">
                {content.words.find((w) => w.id === id)?.hanzi}
              </span>
              <select
                aria-label={t("Match", "Pasangan") + " " + (i + 1)}
                value={Array.isArray(answer) ? (answer[i] ?? "") : ""}
                disabled={disabled}
                onChange={(ev) => {
                  const next = e.options.map((_, j) =>
                    Array.isArray(answer) ? (answer[j] ?? "") : "",
                  );
                  next[i] = ev.target.value;
                  setAnswer(next);
                }}
              >
                <option value="">—</option>
                {options.map(({ value: v }) => (
                  <option key={v} value={v}>
                    {label(v)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : (
        <div
          className="answer-options"
          role="radiogroup"
          aria-label={t("Program answers", "Pilihan jawaban")}
        >
          {options.map(({ value: o }, i) => (
            <button
              role="radio"
              aria-checked={answer === o}
              className={"answer-option " + (answer === o ? "selected" : "")}
              key={i}
              disabled={disabled}
              onClick={() => setAnswer(o)}
            >
              <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
              {label(o)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AnswerSheet({
  task,
  feedback,
  retry,
  next,
  finish = false,
  bridge = false,
}: {
  task: Exercise;
  feedback: Feedback;
  retry: () => void;
  next: () => void;
  finish?: boolean;
  bridge?: boolean;
}) {
  const { t, b } = useApp();
  const display = (value: string) =>
    task.labels?.[value] ? b(task.labels[value]) : value;
  return (
    <div
      className={
        "ex-sheet feedback feedback-sheet " +
        (feedback.correct ? "correct" : "incorrect")
      }
      role="status"
    >
      <strong>
        {feedback.correct ? <CircleCheck size={22} /> : <Lightbulb size={22} />}
        {feedback.correct
          ? bridge
            ? t("Answer matches", "Benar!")
            : t("Correct", "Benar!")
          : t("Review this pattern", "Perhatikan polanya")}
      </strong>
      {!feedback.correct && (
        <p className="ex-solution">
          {Array.isArray(feedback.answer)
            ? feedback.answer.map(display).join(" · ")
            : display(feedback.answer)}
        </p>
      )}
      <p>{spaced(b(feedback.explanation))}</p>
      {feedback.assisted && (
        <small>{t("Assisted answer", "Dengan bantuan")}</small>
      )}
      <div className="row">
        {!feedback.correct && (
          <button className="button ghost" onClick={retry}>
            {t("Retry", "Ulangi")}
          </button>
        )}
        <button className="button" onClick={next}>
          {finish ? t("Finish module", "Selesai") : t("Continue", "Lanjut")}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
export function ProgramRunner({ id }: { id: string }) {
  const { t, b, go, refresh, notice } = useApp();
  const [data, setData] = useState<Payload | null>(null),
    [started, setStarted] = useState(false),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState<string | string[]>(""),
    [feedback, setFeedback] = useState<Feedback | null>(null),
    [result, setResult] = useState<{
      accuracy: number;
      unhintedAccuracy: number;
      points: number;
      novel: boolean;
      isCheck: boolean;
    } | null>(null),
    [played, setPlayed] = useState(false),
    [revealed, setRevealed] = useState(false),
    [hint, setHint] = useState(false),
    [error, setError] = useState("");
  const pending = useRef<string | null>(null);
  const load = useCallback(
    (restart = false) => {
      try {
        const next = native<Payload>("programStart", { id, restart });
        setData(next);
        pending.current = null;
        setStarted(next.run.cursor > 0);
        setIndex(Math.min(next.run.cursor, next.course.exercises.length - 1));
        setResult(null);
        setFeedback(null);
        setAnswer("");
        setPlayed(false);
        setRevealed(false);
        setHint(false);
        setError("");
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [id],
  );
  useEffect(() => {
    load();
  }, [load]);
  if (error)
    return (
      <>
        <h1>{t("Study checkpoint", "Jeda belajar")}</h1>
        <p role="status">{error}</p>
        <button className="button" onClick={() => go("learn")}>
          {t("Back to guided learning", "Kembali ke belajar terbimbing")}
        </button>
      </>
    );
  if (!data) return <p>{t("Loading guided module…", "Memuat modul…")}</p>;
  const c = data.course,
    e = c.exercises[index],
    check = c.section === "check";
  function move(n: number) {
    native("audioStop");
    setIndex(n);
    setAnswer("");
    setFeedback(null);
    setHint(false);
    setRevealed(false);
    setPlayed(false);
    pending.current = null;
    window.scrollTo(0, 0);
  }
  function showHelp(kind: string) {
    try {
      native("programHelp", { runId: data!.run.id, order: index, kind });
      if (kind === "REVEAL") setRevealed(true);
      else setHint(true);
    } catch (e) {
      notice((e as Error).message);
    }
  }
  function submit() {
    try {
      const value =
        e.type === "ordering" && Array.isArray(answer)
          ? answer.map((v) => v.slice(v.indexOf(":") + 1))
          : answer;
      pending.current ??= native<string>("uuid");
      const f = native<Feedback>("programAttempt", {
        runId: data!.run.id,
        order: index,
        answer: value,
        eventId: pending.current,
      });
      setFeedback(f);
      pending.current = null;
    } catch (err) {
      notice((err as Error).message);
    }
  }
  function next() {
    if (index < c.exercises.length - 1) {
      move(index + 1);
      return;
    }
    try {
      window.scrollTo(0, 0);
      setResult(native("programComplete", { runId: data!.run.id }));
      refresh();
    } catch (err) {
      notice((err as Error).message);
      const updated = native<Payload>("programStart", { id });
      setData(updated);
      const wrong = c.exercises.findIndex(
        (_, i) =>
          updated.attempts.filter((a) => a.exercise_order === i).at(-1)
            ?.correct !== 1,
      );
      if (wrong >= 0) move(wrong);
    }
  }

  if (result)
    return (
      <section className="ex-study completion">
        <Mascot mood="celebrate" />
        <h1>{t("Practice recorded", "Latihan selesai!")}</h1>
        <p>{b(c.title)}</p>
        <div className="completion-stats">
          <div>
            <strong>{result.accuracy}%</strong>
            <small>{t("First attempt", "Jawaban awal")}</small>
          </div>
          <div>
            <strong>{result.unhintedAccuracy}%</strong>
            <small>{t("Without help", "Tanpa bantuan")}</small>
          </div>
          <div>
            <strong>+{result.points}</strong>
            <small>{t("Points", "Poin")}</small>
          </div>
        </div>
        <p>
          {check
            ? result.novel
              ? result.unhintedAccuracy >= 80
                ? t(
                    "You passed this test. Check your progress for the next review date.",
                    "Kamu lulus tes ini. Cek halaman progres untuk jadwal berikutnya.",
                  )
                : t(
                    "Try the patterns again before taking a new test.",
                    "Ulangi polanya sebelum mencoba tes baru.",
                  )
              : t(
                  "Repeat practice. Your first result is saved.",
                  "Latihan ulang. Skor awal tetap tersimpan.",
                )
            : t(
                "Your first answers are saved. Try saying the example aloud.",
                "Jawaban awal tersimpan. Coba ucapkan contoh dengan lantang.",
              )}
        </p>
        {c.speakText && (
          <button
            className="button full"
            onClick={() => go("record/" + encodeURIComponent(c.speakText))}
          >
            <Mic size={17} />
            {t("Listen, record and compare", "Dengar, rekam, bandingkan")}
          </button>
        )}
        <button className="button ghost full" onClick={() => go("learn")}>
          {t("Return to path", "Kembali ke jalur")}
        </button>
        <button
          className="text-link"
          onClick={() => {
            load(true);
            setStarted(false);
            window.scrollTo(0, 0);
          }}
        >
          <RotateCcw size={16} />
          {t("Repeat", "Ulangi")}
        </button>
      </section>
    );
  return (
    <section className="ex-study lesson-page">
      <header className="lesson-header">
        <button
          className="icon-button"
          aria-label={t("Leave program", "Keluar program")}
          onClick={() => go("learn")}
        >
          <X size={20} />
        </button>
        <div className="progress-track">
          <span
            style={{
              width:
                (started
                  ? ((index + Number(!!feedback)) / c.exercises.length) * 100
                  : 0) + "%",
            }}
          />
        </div>
        <small>
          {started ? index + 1 : 0}/{c.exercises.length}
        </small>
      </header>
      {!started ? (
        <div className="lesson-intro">
          <span className="ex-caption">
            <BookOpen size={17} />
            {check
              ? t("Mixed test", "Tes gabungan")
              : c.section === "foundation"
                ? t("Sounds", "Pengucapan")
                : t("Practice", "Latihan")}{" "}
            · {c.exercises.length} {t("questions", "soal")}
          </span>
          <h1>{b(c.title)}</h1>
          {check ? (
            <p>
              {t(
                "This test is now marked as opened. Your first unassisted answers count toward the score.",
                "Tes ini tercatat sudah dibuka. Skor dihitung dari jawaban pertama tanpa bantuan.",
              )}
            </p>
          ) : (
            <StudyReader
              notes={c.notes}
              words={c.vocabulary}
              dialogues={c.dialogues}
              foundation={c.section === "foundation"}
              tones={c.id === "sound-2"}
            />
          )}
          <div className="ex-bottom">
            <button
              className="button full"
              onClick={() => {
                setStarted(true);
                move(0);
              }}
            >
              {check
                ? t("Start test", "Mulai tes")
                : t("Start varied practice", "Mulai latihan")}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      ) : (
        <div className="exercise program-exercise">
          <span className="ex-caption">
            {e.skill === "recognition"
              ? t("Recognition", "Pengenalan")
              : e.skill === "listening"
                ? t("Listening", "Menyimak")
                : t("Use the pattern", "Terapkan pola")}{" "}
            · {b(c.title)}
          </span>
          <TaskView
            task={e}
            answer={answer}
            setAnswer={setAnswer}
            disabled={Boolean(feedback)}
            played={played}
            setPlayed={setPlayed}
            revealed={revealed}
          />
          {!feedback && (
            <div className="ex-tools">
              {e.hint && !hint && (
                <button className="text-link" onClick={() => showHelp("HINT")}>
                  <Lightbulb size={16} />
                  {t("Use a hint (assisted)", "Petunjuk")}
                </button>
              )}
              {e.type === "listen" && !revealed && (
                <button
                  className="text-link"
                  onClick={() => showHelp("REVEAL")}
                >
                  {t("Show transcript", "Lihat teks")}
                </button>
              )}
            </div>
          )}
          {hint && !feedback && <StudyHint task={e} notes={c.notes} />}
          {check && (
            <p className="ex-sub">
              {t(
                "Only first attempts without hints or transcripts count.",
                "Hanya jawaban awal tanpa petunjuk atau teks yang dihitung.",
              )}
            </p>
          )}
          {feedback ? (
            <AnswerSheet
              task={e}
              feedback={feedback}
              retry={() => {
                setFeedback(null);
                setAnswer("");
              }}
              next={next}
              finish={index === c.exercises.length - 1}
            />
          ) : (
            <div className="ex-bottom">
              <button
                className="button full"
                disabled={
                  !readyToCheck(e, answer) || (e.type === "listen" && !played)
                }
                onClick={submit}
              >
                {t("Check response", "Periksa jawaban")}
                <Check size={18} />
              </button>
              {data.run.cursor === c.exercises.length &&
                index === c.exercises.length - 1 && (
                  <button className="button ghost full" onClick={next}>
                    {t("Finish saved run", "Selesaikan sesi tersimpan")}
                  </button>
                )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
export function Mistakes() {
  const { t, b, refresh, notice } = useApp();
  const [queue, setQueue] = useState<{
      now: number;
      items: {
        item_key: string;
        due: number;
        title: { id: string; en: string };
        task: Task;
      }[];
    }>(() => native("programMistakes")),
    [answer, setAnswer] = useState<string | string[]>(""),
    [feedback, setFeedback] = useState<Feedback | null>(null),
    [played, setPlayed] = useState(false);
  const item = queue.items.find((i) => i.due <= queue.now);
  function submit() {
    if (!item) return;
    try {
      const value =
        item.task.type === "ordering" && Array.isArray(answer)
          ? answer.map((v) => v.slice(v.indexOf(":") + 1))
          : answer;
      setFeedback(
        native("programPractice", {
          key: item.item_key,
          answer: value,
          eventId: native("uuid"),
        }),
      );
      refresh();
    } catch (e) {
      notice((e as Error).message);
    }
  }
  return (
    <div className="ex-study">
      <span className="ex-caption">
        <RotateCcw size={16} />
        {t("Review", "Ulasan")}
      </span>
      <h1>{t("Try again", "Coba lagi")}</h1>
      <p>
        {t(
          "Correct answers come back tomorrow. Missed questions return in 10 minutes.",
          "Soal yang benar kembali besok. Soal yang belum tepat kembali dalam 10 menit.",
        )}
      </p>
      {item ? (
        <section className="ex-mistakes">
          <h2>{b(item.title)}</h2>
          <TaskView
            task={item.task}
            answer={answer}
            setAnswer={setAnswer}
            disabled={Boolean(feedback)}
            played={played}
            setPlayed={setPlayed}
            revealed={false}
          />
          {feedback ? (
            <div className="notice">
              <strong>
                {feedback.correct
                  ? t("Correct", "Benar")
                  : t("Review the explanation", "Cermati penjelasan")}
              </strong>
              <p>{spaced(b(feedback.explanation))}</p>
              <button
                className="button"
                onClick={() => {
                  setQueue(native("programMistakes"));
                  window.scrollTo(0, 0);
                  setAnswer("");
                  setFeedback(null);
                  setPlayed(false);
                }}
              >
                {t("Next due item", "Soal siap berikutnya")}
              </button>
            </div>
          ) : (
            <button
              className="button full"
              disabled={
                !readyToCheck(item.task, answer) ||
                (item.task.type === "listen" && !played)
              }
              onClick={submit}
            >
              {t("Check practice", "Periksa latihan")}
            </button>
          )}
        </section>
      ) : (
        <div className="empty">
          <h2>{t("No mistakes due now", "Semua sudah diulas")}</h2>
          <p>
            {queue.items.length}{" "}
            {t(
              "items tracked for later retrieval",
              "soal dijadwalkan untuk diulas lagi",
            )}
          </p>
        </div>
      )}
    </div>
  );
}

export function GuidedRecording({ phrase }: { phrase: string }) {
  const { t, refresh, notice } = useApp();
  const [status, setStatus] = useState("empty"),
    [attempt, setAttempt] = useState<string | null>(null),
    [duration, setDuration] = useState(0),
    [choice, setChoice] = useState("");
  useEffect(() => {
    const listener = (ev: Event) => {
      const e = (ev as CustomEvent).detail;
      if (e.type === "recording") {
        setStatus(e.data.status);
        setDuration(e.data.durationMs || 0);
        setAttempt(e.data.practice?.id ?? null);
        setChoice("");
        if (e.data.practice?.id) refresh();
      }
    };
    window.addEventListener("hanyu-native", listener);
    return () => {
      window.removeEventListener("hanyu-native", listener);
      native("recordStop");
    };
  }, [refresh, phrase]);
  function action(method: string, data = {}) {
    try {
      native(method, data);
      return true;
    } catch (e) {
      notice((e as Error).message);
      return false;
    }
  }
  const recording = status === "recording";
  return (
    <section className="ex-study ex-record">
      <span className="ex-caption">
        <Mic size={17} />
        {t("Speaking practice", "Latihan bicara")}
      </span>
      <h1>{t("Listen and repeat", "Dengarkan dan tirukan")}</h1>
      <p>
        {t(
          "Listen at both speeds. Record yourself, then compare your tones and rhythm.",
          "Dengarkan dengan dua kecepatan. Rekam suaramu, lalu bandingkan nada dan iramanya.",
        )}
      </p>
      <article className="ex-pattern">
        <p className="hanzi medium">{phrase}</p>
        {!recording && <Speaker text={phrase} />}
        <button
          className="button full"
          onClick={() =>
            action(recording ? "recordStop" : "recordStart", { phrase })
          }
        >
          {recording ? <Square size={17} /> : <Mic size={18} />}
          {recording
            ? t("Stop recording", "Hentikan rekaman")
            : t("Record a self-check", "Rekam suaramu")}
        </button>
        {recording && (
          <p role="status">
            {t("Recording up to 60 seconds…", "Merekam hingga 60 detik…")}
          </p>
        )}
        {status === "ready" && (
          <>
            <div className="ex-tools">
              <button
                className="text-link"
                onClick={() => action("recordReplay")}
              >
                <Play size={17} />
                {t("Replay my voice", "Putar suaraku")}
              </button>
              <button
                className="text-link"
                onClick={() => action("recordReplay", { slow: true })}
              >
                0.65×
              </button>
              <button
                className="text-link"
                aria-label={t("Delete audio", "Hapus audio")}
                onClick={() => action("recordDelete")}
              >
                <Trash2 size={17} />
              </button>
            </div>
            <small>
              {(duration / 1000).toFixed(1)} {t("seconds", "detik")}
            </small>
          </>
        )}
      </article>
      {attempt && (
        <div className="ex-pattern program-self-check">
          <h2>{t("How did you sound?", "Bagaimana menurutmu?")}</h2>
          <div className="row">
            {[
              ["NOT_YET", t("Needs practice", "Perlu latihan")],
              ["SIMILAR", t("Sounds similar", "Mirip")],
              ["UNSURE", t("Unsure", "Belum yakin")],
            ].map(([value, label]) => (
              <button
                key={value}
                aria-pressed={choice === value}
                className="button ghost"
                onClick={() => {
                  if (action("speakingSelfCheck", { id: attempt, value })) {
                    setChoice(value);
                    refresh();
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="ex-sub">
        {t(
          "Only you rate your pronunciation. Audio stays on this phone and is replaced when you record again.",
          "Kamu menilai pelafalan sendiri. Audio tersimpan di ponsel dan diganti saat merekam lagi.",
        )}
      </p>
    </section>
  );
}
