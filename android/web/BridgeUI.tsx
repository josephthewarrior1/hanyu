import React, { useState, useRef } from "react";
import { useApp, native, Mascot } from "./App";
import { bridgeProgram } from "./bridge-program";
import type { BridgeLesson } from "./bridge";
import {
  StudyReader,
  StudyHint,
  CourseRow,
  AnswerSheet,
  LineCard,
  WordDeck,
  TaskView,
  readyToCheck,
} from "./ProgramUI";
export type BridgeState = {
  version: string;
  completedLessons: number;
  runs: {
    id: string;
    course_id: string;
    status: string;
    kind: string;
    cursor: number;
    scores: string | null;
  }[];
  forms: {
    id: string;
    seen: boolean;
    available: boolean;
    firstExposedAt: number | null;
  }[];
  retentionConfirmed: boolean;
  weeklyConfirmed: boolean;
  firstPassAt: number | null;
  nextDayAt: number | null;
  weekAt: number | null;
  drafts: { prompt_id: string; body: string }[];
  messages: { prompt_id: string; body: string; created_at: number }[];
  speakingAttempts: {
    id: string;
    phrase: string;
    duration_ms: number;
    self_check: string | null;
  }[];
};
type Scores = Record<
  string,
  { correct: number; unhintedCorrect: number; total: number }
>;
type Payload = {
  run: { id: string; cursor: number; novel: number };
  course: BridgeLesson;
  attempts: { exercise_order: number; correct: number }[];
};
type Result = {
  accuracy: number;
  points: number;
  novel: boolean;
  passed: boolean;
  scores: Scores;
};
type Feedback = {
  correct: boolean;
  assisted: boolean;
  answer: string | string[];
  explanation: { en: string; id: string };
};
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  LockKeyhole,
  BookOpen,
  MessageCircle,
  CalendarClock,
  MapPin,
  Soup,
  ShoppingBag,
  HelpingHand,
  Sun,
  Lightbulb,
  Mic,
  PenLine,
  X,
} from "lucide-react";
export function BridgeEvidence() {
  const { state, t, go } = useApp(),
    s = state.bridge;
  const last = [...s.runs]
    .reverse()
    .find((r) => r.status === "DONE" && r.kind === "CHECK");
  const due = s.retentionConfirmed ? s.weekAt : s.nextDayAt;
  return (
    <section className="ex-exam">
      <span className="ex-caption">
        <BookOpen size={16} />
        {t("Everyday Mandarin", "Mandarin sehari-hari")}
      </span>
      <h2>{t("Skill check", "Tes keterampilan")}</h2>
      {last?.scores && <ScoreGrid scores={JSON.parse(last.scores)} />}
      <p>
        {s.completedLessons < bridgeProgram.lessons.length
          ? t(
              "Finish all 18 lessons to unlock these tests.",
              "Selesaikan 18 pelajaran untuk membuka tes ini.",
            )
          : s.weeklyConfirmed
            ? t("You passed the weekly follow-up.", "Kamu lulus tes mingguan.")
            : s.retentionConfirmed
              ? t(
                  "You passed the next-day check. The weekly test is next.",
                  "Kamu lulus tes hari berikutnya. Lanjut ke tes mingguan.",
                )
              : s.firstPassAt
                ? t(
                    "First test passed. Take the next test on another study day.",
                    "Tes pertama lulus. Ambil tes berikutnya pada hari belajar yang berbeda.",
                  )
                : t(
                    "Score at least 80% in listening, reading and sentence building.",
                    "Capai minimal 80% untuk menyimak, membaca, dan menyusun kalimat.",
                  )}
      </p>
      {!!due && !s.weeklyConfirmed && (
        <p>
          {t("Next test from", "Tes berikutnya mulai")}{" "}
          {new Date(due).toLocaleString(
            state.profile.locale === "id" ? "id-ID" : "en-GB",
            { timeZone: state.profile.timezone },
          )}
        </p>
      )}
      <div className="ex-check-grid">
        {s.forms.map((f, i) => (
          <button
            className="button ghost"
            key={f.id}
            disabled={!f.available}
            onClick={() => go("bridge-lesson/" + f.id)}
          >
            {!f.available && <LockKeyhole size={14} />}
            {f.seen ? t("Repeat", "Ulang") : t("Test", "Tes")} {i + 1}
          </button>
        ))}
      </div>
      <details className="ex-note">
        <summary>{t("Test rules", "Aturan tes")}</summary>
        <p>
          {t(
            "Each test has 10 listening, 5 reading and 5 sentence tasks. You need 80% in each skill on your first try without help. Recordings and free writing are for self-review.",
            "Tiap tes berisi 10 soal menyimak, 5 soal membaca, dan 5 soal menyusun kalimat. Capai 80% per keterampilan pada percobaan pertama tanpa bantuan. Rekaman dan tulisan bebas bisa ditinjau sendiri.",
          )}
        </p>
        <p>
          {t(
            "There are four tests. Open a different one at least 24 hours after passing, on a later study day. Take another one at least seven days after your first pass and a day after your second. Previously opened tests are for practice only.",
            "Tersedia empat tes. Buka tes baru pada hari berbeda minimal 24 jam setelah lulus. Tes mingguan dapat dibuka tujuh hari setelah lulus tes pertama dan minimal 24 jam pada hari berbeda setelah lulus tes kedua. Tes yang sudah dibuka bisa diulang untuk latihan.",
          )}
        </p>
      </details>
    </section>
  );
}
function ScoreGrid({ scores }: { scores: Scores }) {
  const { t } = useApp();
  return (
    <div className="skill-grid">
      {Object.entries(scores).map(([k, s]) => (
        <div key={k}>
          <strong>{Math.round((s.unhintedCorrect * 100) / s.total)}%</strong>
          <small>
            {k === "listening"
              ? t("Listening", "Dengar")
              : k === "reading"
                ? t("Reading", "Baca")
                : k === "production"
                  ? t("Sentences", "Kalimat")
                  : t("Recognition", "Pengenalan")}{" "}
            · {s.unhintedCorrect}/{s.total}
          </small>
        </div>
      ))}
    </div>
  );
}
export function BridgeHub() {
  const { state, t, b, go } = useApp();
  const icons = [Sun, CalendarClock, MapPin, Soup, ShoppingBag, HelpingHand];
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      bridgeProgram.units.findIndex((u) =>
        u.lessons.some(
          (l) =>
            !state.bridge.runs.some(
              (r) => r.course_id === l.id && r.status === "DONE",
            ),
        ),
      ),
    ),
  );
  const unit = bridgeProgram.units[current],
    Icon = icons[current];
  return (
    <div className="ex-study">
      <div className="ex-overview">
        <div>
          <span className="ex-caption">
            <MessageCircle size={16} />
            {t("Real-life Mandarin", "Mandarin praktis")}
          </span>
          <h1>{b(bridgeProgram.title)}</h1>
          <p>
            {state.bridge.completedLessons}/{bridgeProgram.lessons.length}{" "}
            {t("lessons complete", "pelajaran selesai")}
          </p>
          <div className="progress-track">
            <span
              style={{
                width:
                  (state.bridge.completedLessons /
                    bridgeProgram.lessons.length) *
                    100 +
                  "%",
              }}
            />
          </div>
        </div>
        <Mascot />
      </div>
      <div
        className="ex-units"
        role="group"
        aria-label={t("Choose unit", "Pilih unit")}
      >
        {bridgeProgram.units.map((u, i) => (
          <button
            key={u.id}
            aria-pressed={current === i}
            aria-label={b(u.title)}
            onClick={() => {
              native("audioStop");
              setCurrent(i);
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <section className="ex-unit bridge-unit" key={unit.id}>
        <h2>
          <Icon size={20} />
          {b(unit.title)}
        </h2>
        <p>{b(unit.goal)}</p>
        {unit.lessons.map((l, i) => (
          <CourseRow
            key={l.id}
            number={i + 1}
            title={b(l.title)}
            count={l.exercises.length}
            runs={state.bridge.runs.filter((r) => r.course_id === l.id)}
            open={() => go("bridge-lesson/" + l.id)}
          />
        ))}
      </section>
      <div key={"extras" + current}>
        <details className="ex-note">
          <summary>
            {t("Conversations and reading", "Dialog dan bacaan")}
          </summary>
          {unit.dialogues.map((d, i) => (
            <article className="ex-dialogue" key={d.id}>
              <h3>
                {t("Dialogue", "Dialog")} {i + 1}
              </h3>
              {d.turns.map((v, i) => (
                <LineCard key={i} line={v} record speaker={i % 2 ? "B" : "A"} />
              ))}
            </article>
          ))}
          <h3>{t("Short reading", "Bacaan pendek")}</h3>
          <LineCard line={unit.reading} />
        </details>
        <details className="ex-note">
          <summary>
            {t("Vocabulary in context", "Kosakata dalam konteks")} ·{" "}
            {unit.words.length}
          </summary>
          <WordDeck words={unit.words} />
        </details>
        <details className="ex-note">
          <summary>
            {t("Practice writing a message", "Latihan menulis pesan")}
          </summary>
          {unit.messages.map((m) => (
            <button
              className="ex-link"
              key={m.id}
              onClick={() => go("bridge-message/" + m.id)}
            >
              <MessageCircle />
              {b(m.prompt)}
              <ChevronRight />
            </button>
          ))}
        </details>
      </div>
      <button className="ex-link" onClick={() => go("hanzi")}>
        <PenLine />
        {t("Hanzi and tone marks", "Hanzi dan tanda nada")}
        <ChevronRight />
      </button>
      <BridgeEvidence />
      <details className="ex-note">
        <summary>{t("About this course", "Tentang kursus")}</summary>
        <p>{b(bridgeProgram.qualification)}</p>
      </details>
      <button className="text-link" onClick={() => go("learn")}>
        <ArrowLeft size={16} />
        {t("Back to learning", "Kembali belajar")}
      </button>
    </div>
  );
}
export function BridgeRunner({ id }: { id: string }) {
  const { t, b, go, refresh, notice, state } = useApp(),
    c = [...bridgeProgram.lessons, ...bridgeProgram.checks].find(
      (c) => c.id === id,
    );
  const [data, setData] = useState<Payload | null>(null),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState<string | string[]>(""),
    [feedback, setFeedback] = useState<Feedback | null>(null),
    [result, setResult] = useState<Result | null>(null),
    [played, setPlayed] = useState(false),
    [revealed, setRevealed] = useState(false),
    [hint, setHint] = useState(false),
    [error, setError] = useState("");
  const event = useRef<string | null>(null);
  function start(restart = false) {
    try {
      const p = native<Payload>("bridgeStart", { id, restart });
      setData(p);
      setIndex(Math.min(p.run.cursor, p.course.exercises.length - 1));
      setResult(null);
      setFeedback(null);
      setAnswer("");
      setError("");
      setPlayed(false);
      setHint(false);
      setRevealed(false);
      event.current = null;
      refresh();
      window.scrollTo(0, 0);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function move(n: number) {
    native("audioStop");
    setIndex(n);
    setAnswer("");
    setFeedback(null);
    setPlayed(false);
    setHint(false);
    setRevealed(false);
    event.current = null;
    window.scrollTo(0, 0);
  }
  if (!c) return <p>{t("Lesson not found", "Pelajaran tidak ditemukan")}</p>;
  const e = c.exercises[index],
    check = c.kind === "check";
  function help(kind: string) {
    try {
      native("bridgeHelp", { runId: data!.run.id, order: index, kind });
      if (kind === "REVEAL") setRevealed(true);
      else setHint(true);
    } catch (e) {
      notice((e as Error).message);
    }
  }
  function submit() {
    try {
      event.current ??= native<string>("uuid");
      const value =
        e.type === "ordering" && Array.isArray(answer)
          ? answer.map((v) => v.slice(v.indexOf(":") + 1))
          : answer;
      setFeedback(
        native("bridgeAttempt", {
          runId: data!.run.id,
          order: index,
          eventId: event.current,
          answer: value,
        }),
      );
      event.current = null;
    } catch (e) {
      notice((e as Error).message);
    }
  }
  function finish() {
    try {
      window.scrollTo(0, 0);
      setResult(native("bridgeComplete", { runId: data!.run.id }));
      refresh();
    } catch (err) {
      notice((err as Error).message);
      const p = native<Payload>("bridgeStart", { id });
      setData(p);
      const wrong = c!.exercises.findIndex(
        (_, i) =>
          p.attempts.filter((a) => a.exercise_order === i).at(-1)?.correct !==
          1,
      );
      if (wrong >= 0) move(wrong);
    }
  }

  const unit = bridgeProgram.units.find((u) => u.id === c.unitId);
  const dialogues =
    unit?.dialogues
      .filter((d) => c.dialogueIds.includes(d.id))
      .map((d) => d.turns) ?? [];
  if (result)
    return (
      <section className="ex-study completion">
        <Mascot mood="celebrate" />
        <h1>{t("Practice recorded", "Latihan selesai!")}</h1>
        <p>{b(c.title)}</p>
        <ScoreGrid scores={result.scores} />
        <p>
          {result.accuracy}%{" "}
          {t("correct on the first try", "benar pada percobaan awal")} · +
          {result.points} {t("points", "poin")}
        </p>
        <p>
          {check
            ? result.novel
              ? result.passed
                ? t(
                    "You passed all three skills. Check your progress for the next test.",
                    "Kamu lulus di ketiga keterampilan. Cek progres untuk jadwal tes berikutnya.",
                  )
                : t(
                    "Some skills need more practice. Repeat this test before opening a new one.",
                    "Ada keterampilan yang perlu diasah. Ulangi tes ini sebelum membuka tes baru.",
                  )
              : t(
                  "Repeat practice. Your first result is saved.",
                  "Latihan ulang. Skor awal tetap tersimpan.",
                )
            : t(
                "Skill scores count first tries without help.",
                "Skor keterampilan menghitung jawaban pertama tanpa bantuan.",
              )}
        </p>
        <button className="button full" onClick={() => go("bridge")}>
          {t("Back to everyday situations", "Kembali ke daftar pelajaran")}
        </button>
        {!check && (
          <button
            className="button ghost full"
            onClick={() => go("record/" + encodeURIComponent(c.speakText))}
          >
            <Mic size={16} />
            {t("Record yourself", "Rekam suaramu")}
          </button>
        )}
        <button className="text-link" onClick={() => start(true)}>
          {t("Repeat practice", "Ulangi latihan")}
        </button>
      </section>
    );
  if (!data)
    return (
      <section className="ex-study lesson-page">
        <button className="text-link" onClick={() => go("bridge")}>
          <ArrowLeft size={16} />
          {t("Back", "Kembali")}
        </button>
        <div className="lesson-intro">
          <span className="ex-caption">
            <BookOpen size={16} />
            {!check && unit
              ? b(unit.title)
              : t("Skill check", "Tes keterampilan")}{" "}
            · {c.exercises.length} {t("questions", "soal")}
          </span>
          <h1>{b(c.title)}</h1>
          {error && <p role="alert">{error}</p>}
          {check ? (
            <p>
              {t(
                "Starting marks the full test as seen. Only your first answers without help count. If you are not ready, come back later.",
                "Saat kamu mulai, semua soal tes dianggap sudah dilihat. Hanya jawaban pertama tanpa bantuan yang dihitung. Kalau belum siap, kembali lagi nanti.",
              )}
            </p>
          ) : (
            <>
              <p>{b(c.goal)}</p>
              <StudyReader
                notes={c.notes}
                words={c.vocabulary}
                dialogues={dialogues}
                record
              />
            </>
          )}
          <div className="ex-bottom">
            <button className="button full" onClick={() => start()}>
              {state.bridge.runs.some(
                (r) => r.course_id === id && r.status === "ACTIVE",
              )
                ? t("Resume", "Lanjutkan")
                : check
                  ? t("Start test", "Mulai tes")
                  : t("Start practice", "Mulai latihan")}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>
    );
  return (
    <section className="ex-study lesson-page">
      <header className="lesson-header">
        <button
          className="icon-button"
          aria-label={t("Save and exit", "Simpan dan keluar")}
          onClick={() => go("bridge")}
        >
          <X size={20} />
        </button>
        <div className="progress-track">
          <span
            style={{
              width:
                ((index + Number(!!feedback)) / c.exercises.length) * 100 + "%",
            }}
          />
        </div>
        <small>
          {index + 1}/{c.exercises.length}
        </small>
      </header>
      <div className="exercise program-exercise">
        <span className="ex-caption">{b(c.title)}</span>
        <TaskView
          task={e}
          answer={answer}
          setAnswer={setAnswer}
          disabled={!!feedback}
          played={played}
          setPlayed={setPlayed}
          revealed={revealed}
        />
        {feedback ? (
          <AnswerSheet
            bridge
            task={e}
            feedback={feedback}
            retry={() => {
              setFeedback(null);
              setAnswer("");
            }}
            next={() =>
              index < c.exercises.length - 1 ? move(index + 1) : finish()
            }
          />
        ) : (
          <>
            <div className="ex-tools">
              {e.hint && !hint && (
                <button className="text-link" onClick={() => help("HINT")}>
                  <Lightbulb size={16} />
                  {t("Hint", "Petunjuk")}
                </button>
              )}
              {e.type === "listen" && !revealed && (
                <button className="text-link" onClick={() => help("REVEAL")}>
                  {t("Show transcript", "Lihat teks")}
                </button>
              )}
            </div>
            {hint && e.hint && <StudyHint task={e} notes={c.notes} />}
            {check && (
              <p className="ex-sub">
                {t(
                  "Only first answers without hints or transcripts count.",
                  "Hanya jawaban awal tanpa petunjuk atau teks yang dihitung.",
                )}
              </p>
            )}
            <div className="ex-bottom">
              <button
                className="button full"
                disabled={
                  !readyToCheck(e, answer) ||
                  (e.type === "listen" && !played && !revealed)
                }
                onClick={submit}
              >
                {t("Check answer", "Periksa jawaban")}
                <Check size={18} />
              </button>
              {data.run.cursor === c.exercises.length &&
                index === c.exercises.length - 1 && (
                  <button className="button ghost full" onClick={finish}>
                    {t("Finish saved run", "Selesaikan sesi tersimpan")}
                  </button>
                )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
export function BridgeMessage({ id }: { id: string }) {
  const { state, t, b, go, refresh, notice } = useApp(),
    p = bridgeProgram.units.flatMap((u) => u.messages).find((p) => p.id === id);
  const [body, setBody] = useState(
      state.bridge.drafts.find((d) => d.prompt_id === id)?.body ?? "",
    ),
    [saved, setSaved] = useState(false),
    [show, setShow] = useState(false);
  if (!p) return <p>{t("Prompt not found", "Prompt tidak ditemukan")}</p>;
  return (
    <div className="ex-study ex-message">
      <h1>{t("Write a message", "Tulis pesan")}</h1>
      <p>{b(p.prompt)}</p>
      <p className="ex-sub">
        {t(
          "Your message stays on this device. It isn't sent or graded.",
          "Pesan disimpan di perangkat ini tanpa dikirim atau dinilai.",
        )}
      </p>
      <label>
        {t(
          "Your draft (saved on this device)",
          "Drafmu (tersimpan di perangkat ini)",
        )}
        <textarea
          value={body}
          maxLength={2000}
          onChange={(e) => {
            const v = e.target.value;
            setBody(v);
            try {
              native("bridgeDraft", { promptId: id, body: v });
            } catch (e) {
              notice((e as Error).message);
            }
            setSaved(false);
          }}
          rows={4}
        />
      </label>
      <button
        className="button"
        disabled={saved || body.trim().length < 2}
        onClick={() => {
          try {
            native("bridgeMessage", {
              promptId: id,
              body,
              eventId: native("uuid"),
            });
            setSaved(true);
            refresh();
          } catch (e) {
            notice((e as Error).message);
          }
        }}
      >
        {t("Save attempt", "Simpan percobaan")}
      </button>
      {saved && (
        <p role="status">
          {t("Saved on this device.", "Tersimpan di perangkat ini.")}
        </p>
      )}
      <button className="button ghost" onClick={() => setShow(!show)}>
        {t("See example", "Lihat contoh")}
      </button>
      {show && (
        <div className="ex-pattern">
          <p className="hanzi">{p.example.text}</p>
          <p>{p.example.pinyin}</p>
          <p>{b(p.example.meaning)}</p>
        </div>
      )}
      {state.bridge.messages.some((m) => m.prompt_id === id) && (
        <h2>{t("Saved messages", "Pesan tersimpan")}</h2>
      )}
      {state.bridge.messages
        .filter((m) => m.prompt_id === id)
        .slice(0, 5)
        .map((m, i) => (
          <p key={i}>
            {new Date(m.created_at).toLocaleString()} · {m.body}
          </p>
        ))}
      <button className="button ghost" onClick={() => go("bridge")}>
        {t("Back to course", "Kembali ke kursus")}
      </button>
    </div>
  );
}
