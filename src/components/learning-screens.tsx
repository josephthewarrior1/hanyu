"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  Check,
  Flame,
  Layers,
  BookOpen,
  Clock,
  X,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { useApp, useData } from "./context";
import { Loading, ErrorBox, AudioButton } from "./ui";
import { api, uid } from "@/lib/client";
import type {
  Dashboard as DashboardData,
  Unit,
  Lesson,
  Exercise,
  Attempt,
  Bi,
} from "@/lib/types";
import {
  ChevronRight,
  LockKeyhole,
  Mic,
  PenLine,
  Languages,
  Target,
  Play,
} from "lucide-react";
import { Landscape } from "./landscape";

function ErrorOrLoading({ error }: { error: string }) {
  return error ? <ErrorBox message={error} /> : <Loading />;
}

function firstAvailable(units: Unit[], nextId?: string | null) {
  const all = units.flatMap((u) => u.lessons).filter((l) => l.versions.length);
  const done = new Set(
    all.filter((l) => l.versions[0].progress[0]?.completedAt).map((l) => l.id),
  );
  const open = all.filter(
    (l) =>
      !done.has(l.id) && l.prerequisites.every((r) => done.has(r.requiredId)),
  );
  const next =
    open.find((l) => l.id === nextId) ??
    open.find((l) => l.versions[0].progress.length) ??
    open[0];
  return {
    next,
    done,
    unit: units.find((u) => u.lessons.some((l) => l.id === next?.id)),
  };
}

export function Dashboard() {
  const { user, t, b } = useApp();
  const { data, error } = useData<DashboardData>("dashboard");
  const { data: units, error: unitError } = useData<Unit[]>("curriculum");
  if (!data || !units) return <ErrorOrLoading error={error || unitError} />;
  const { next, unit } = firstAvailable(units, data.nextLesson);
  const goalXp = Math.max(20, user!.profile.dailyMinutes * 4);
  const percent = Math.min(100, Math.round((data.todayXp / goalXp) * 100));
  const practice = [
    {
      href: "/review",
      icon: Layers,
      title: t("Review", "Ulangi"),
      sub: t(`${data.due} due`, `${data.due} kata`),
    },
    {
      href: "/speaking",
      icon: Mic,
      title: t("Speak", "Bicara"),
      sub: t("Dialogue", "Dialog"),
    },
    { href: "/hanzi", icon: PenLine, title: t("Write", "Tulis"), sub: "Hanzi" },
    {
      href: "/grammar",
      icon: Languages,
      title: t("Grammar", "Pola"),
      sub: t("Patterns", "Kalimat"),
    },
  ];
  return (
    <div id="main" className="today">
      <div className="page-heading">
        <div>
          <span className="eyebrow">{t("Today", "Hari ini")}</span>
          <h1>
            {t(
              `Hello, ${user?.name.split(" ")[0]}.`,
              `Halo, ${user?.name.split(" ")[0]}.`,
            )}
          </h1>
        </div>
        <Link className="streak-pill" href="/progress">
          <Flame size={19} />
          {data.streak} {t("day streak", "hari beruntun")}
        </Link>
      </div>
      <section className="study-next">
        <Landscape />
        <div>
          <span className="eyebrow">
            {unit
              ? `Unit ${unit.order} · ${b(unit.title)}`
              : t("Mandarin basics", "Mandarin dasar")}
          </span>
          <h2>
            {next
              ? b(next.versions[0].title)
              : t("Explore your lessons", "Jelajahi pelajaranmu")}
          </h2>
          {next && (
            <p>
              <Clock size={15} />
              {next.versions[0].estimatedMinutes} {t("min", "menit")}{" "}
              <span>·</span> {t("Lesson", "Pelajaran")} {next.order}
            </p>
          )}
          <Link
            className="button"
            href={next ? `/lesson/${next.id}` : "/learn"}
          >
            {t("Continue learning", "Lanjut belajar")} <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <div className="study-status">
        <Link href="/settings">
          <Target size={21} />
          <span>{t("Daily goal", "Target hari ini")}</span>
          <strong>
            {data.todayXp}
            <small> / {goalXp} XP</small>
          </strong>
          <div
            className="progress-track"
            role="progressbar"
            aria-label={t("Daily goal", "Target hari ini")}
            aria-valuenow={percent}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
        </Link>
        <Link href="/progress">
          <BookOpen size={21} />
          <span>{t("Lessons", "Pelajaran")}</span>
          <strong>
            {data.completed}
            <small> / {data.totalLessons}</small>
          </strong>
        </Link>
        <Link href="/achievements">
          <Trophy size={21} />
          <span>{t("Total XP", "Total XP")}</span>
          <strong>{data.xp}</strong>
        </Link>
      </div>
      <div className="section-heading">
        <h2>{t("Quick practice", "Latihan singkat")}</h2>
        <Link href="/vocabulary">
          {t("All words", "Semua kata")} <ChevronRight size={15} />
        </Link>
      </div>
      <div className="practice-links">
        {practice.map(({ href, icon: Icon, title, sub }) => (
          <Link key={href} href={href}>
            <span>
              <Icon size={24} />
            </span>
            <strong>{title}</strong>
            <small>{sub}</small>
          </Link>
        ))}
      </div>
      <div className="dashboard-grid">
        <div>
          <div className="section-heading">
            <h2>{t("Learning path", "Jalur belajar")}</h2>
            <Link href="/learn">
              {t("All units", "Semua unit")} <ChevronRight size={15} />
            </Link>
          </div>
          <Roadmap
            data={units}
            unitId={unit?.id ?? units[0]?.id}
            activeId={next?.id}
          />
        </div>
        <div>
          <div className="section-heading">
            <h2>{t("Last 7 days", "7 hari terakhir")}</h2>
            <Link href="/progress">
              {t("Details", "Detail")} <ChevronRight size={15} />
            </Link>
          </div>
          <section className="card week-study">
            <strong>{data.chart.reduce((sum, d) => sum + d.xp, 0)} XP</strong>
            <div
              className="weekly-chart"
              aria-label={t("Weekly XP chart", "Grafik XP mingguan")}
            >
              {data.chart.map((d) => (
                <div key={d.day}>
                  <small>{d.xp || ""}</small>
                  <span
                    style={{
                      height: `${d.xp ? Math.max(8, (d.xp / Math.max(...data.chart.map((v) => v.xp), 1)) * 90) : 4}px`,
                    }}
                  />
                  <label>
                    {new Date(d.day + "T12:00:00Z").toLocaleDateString(
                      user!.profile.locale,
                      { weekday: "short", timeZone: "UTC" },
                    )}
                  </label>
                </div>
              ))}
            </div>
            <Link href="/settings" className="text-link">
              <Clock size={17} />
              {user!.profile.dailyMinutes} {t("minutes a day", "menit sehari")}{" "}
              <ChevronRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function Roadmap({
  data,
  unitId,
  activeId,
}: {
  data: Unit[];
  unitId?: string;
  activeId?: string;
}) {
  const { t, b } = useApp();
  const [filter, setFilter] = useState("all");
  const { next, done } = firstAvailable(data, activeId);
  const units = data.filter(
    (u) =>
      (!unitId || u.id === unitId) && u.lessons.some((l) => l.versions.length),
  );
  const visible = units.filter((u) => {
    const lessons = u.lessons.filter((l) => l.versions.length);
    const finished = lessons.every((l) => done.has(l.id));
    return filter === "all" || (filter === "complete" ? finished : !finished);
  });
  return (
    <>
      {!unitId && (
        <div className="lesson-filter">
          {[
            ["all", t("All units", "Semua unit")],
            ["open", t("To finish", "Belum selesai")],
            ["complete", t("Completed", "Selesai")],
          ].map(([id, title]) => (
            <button
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      {!visible.length && (
        <p className="notice">
          {t("No units here yet.", "Belum ada unit di sini.")}
        </p>
      )}
      <div className={unitId ? "unit-lessons" : "roadmap"}>
        {visible.map((u) => {
          const lessons = u.lessons.filter((l) => l.versions.length);
          const count = lessons.filter((l) => done.has(l.id)).length;
          return (
            <article key={u.id} className="unit-card">
              <div className="unit-top">
                <span lang="zh-CN" className="unit-glyph">
                  {u.icon}
                </span>
                <div>
                  <small>Unit {u.order}</small>
                  <h2>
                    <Link href={`/learn/${u.id}`}>{b(u.title)}</Link>
                  </h2>
                </div>
                <span className="unit-count">
                  {count} / {lessons.length}
                </span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${(100 * count) / lessons.length}%` }} />
              </div>
              <div className="lesson-list">
                {lessons.map((l) => {
                  const v = l.versions[0],
                    p = v.progress[0];
                  const finished = done.has(l.id);
                  const locked = l.prerequisites.some(
                    (r) => !done.has(r.requiredId),
                  );
                  const current = l.id === next?.id;
                  const row = (
                    <>
                      <span
                        className={
                          finished ? "lesson-dot complete" : "lesson-dot"
                        }
                      >
                        {finished ? (
                          <Check size={17} />
                        ) : locked ? (
                          <LockKeyhole size={15} />
                        ) : current ? (
                          <Play fill="currentColor" size={14} />
                        ) : (
                          l.order
                        )}
                      </span>
                      <span>
                        <strong>{b(v.title)}</strong>
                        <small>
                          {v.estimatedMinutes} {t("min", "menit")}
                          {finished && p?.accuracy != null
                            ? ` · ${p.accuracy}%`
                            : p && !finished
                              ? " · " + t("Resume", "Lanjutkan")
                              : ""}
                          {locked &&
                            " · " +
                              t(
                                "Prerequisite required",
                                "Selesaikan prasyarat",
                              )}
                        </small>
                      </span>
                      {!locked && <ChevronRight size={18} />}
                    </>
                  );
                  return locked ? (
                    <div
                      key={l.id}
                      className="lesson-link"
                      aria-disabled="true"
                    >
                      {row}
                    </div>
                  ) : (
                    <Link
                      key={l.id}
                      href={`/lesson/${l.id}`}
                      className={
                        current ? "lesson-link current" : "lesson-link"
                      }
                    >
                      {row}
                    </Link>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function Learn({ unitId }: { unitId?: string }) {
  const { t, b } = useApp();
  const { data, error } = useData<Unit[]>("curriculum");
  if (!data) return <ErrorOrLoading error={error} />;
  const unit = data.find((u) => u.id === unitId);
  return (
    <div id="main">
      <div className="page-heading">
        <div>
          {unitId && (
            <Link className="text-link" href="/learn">
              ← {t("All units", "Semua unit")}
            </Link>
          )}
          <span className="eyebrow">{t("Beginner", "Pemula")}</span>
          <h1>
            {unit ? b(unit.title) : t("Your Mandarin path", "Jalur Mandarinmu")}
          </h1>
          <p>
            {unit
              ? b(unit.description)
              : t(
                  "Pick a topic or follow the suggested lesson.",
                  "Pilih topik atau mulai dari pelajaran yang disarankan.",
                )}
          </p>
        </div>
        <Link className="button ghost" href="/grammar">
          {t("Grammar library", "Tata bahasa")}
        </Link>
      </div>
      <Roadmap data={data} unitId={unitId} />
    </div>
  );
}
type Feedback = {
  correct: boolean;
  explanation: Bi;
  answer: string | string[];
  cursor: number;
};
type Result = {
  accuracy: number;
  mastery?: number;
  xp: number;
  words: number;
  duplicate: boolean;
};
export function LessonPlayer({ id }: { id: string }) {
  const router = useRouter();
  const { t, b, user } = useApp();
  const { data, error: loadError } = useData<Lesson>("lessons/" + id);
  const [materials, setMaterials] = useState("words");
  const [reviewing, setReviewing] = useState(false);
  const [pinyin, setPinyin] = useState(user?.profile.pinyin ?? true);
  const [started, setStarted] = useState(false),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState<string | string[]>(""),
    [feedback, setFeedback] = useState<Feedback | null>(null),
    [result, setResult] = useState<Result | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [hint, setHint] = useState(false),
    [attempts, setAttempts] = useState<Attempt[]>([]);
  const pending = useRef<{ eventId: string; payload: string } | null>(null);
  const feedbackPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (feedback) feedbackPanel.current?.scrollIntoView({ block: "nearest" });
    else window.scrollTo(0, 0);
  }, [feedback, started, index, result, reviewing]);
  useEffect(() => {
    if (data) {
      setIndex(Math.min(data.progress.cursor, data.exercises.length - 1));
      setStarted(data.progress.cursor > 0);
      setAttempts(data.progress.attempts);
      if (data.progress.completedAt)
        void api<Result>(`lessons/${id}/complete`, {})
          .then(setResult)
          .catch((e) => setError(e.message));
    }
  }, [data, id]);
  if (!data)
    return (
      <main id="main" className="lesson-page">
        <ErrorBox message={loadError} />
        <Loading />
      </main>
    );
  const e = data.exercises[index];
  const vocab = data.vocabulary.map((v) => v.vocabulary);
  const label = (value: string) =>
    vocab
      .find((w) => w.id === value)
      ?.translations.find((v) => v.locale === user!.profile.locale)?.text ??
    data.exercises.flatMap((e) => e.options).find((o) => o.text === value)
      ?.display?.[user!.profile.locale] ??
    value;
  async function check() {
    setBusy(true);
    setError("");
    try {
      const submitted =
        e.type === "ordering" && Array.isArray(answer)
          ? answer.map((v) => v.split(":").slice(1).join(":"))
          : answer;
      const payload = JSON.stringify(submitted);
      if (!pending.current || pending.current.payload !== payload)
        pending.current = { eventId: uid(), payload };
      const response = await api<Feedback>(`lessons/${id}/attempt`, {
        exerciseId: e.id,
        answer: submitted,
        eventId: pending.current.eventId,
      });
      pending.current = null;
      setFeedback(response);
      setAttempts((prev) => [
        ...prev,
        {
          exerciseId: e.id,
          answer: submitted,
          correct: response.correct,
          attemptNo: prev.filter((a) => a.exerciseId === e.id).length + 1,
        },
      ]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function move(next: number) {
    setIndex(next);
    setAnswer("");
    setFeedback(null);
    setHint(false);
    setError("");
    pending.current = null;
  }
  async function next() {
    if (index < data!.exercises.length - 1) {
      move(index + 1);
      return;
    }
    setBusy(true);
    try {
      setResult(await api<Result>(`lessons/${id}/complete`, {}));
    } catch (err) {
      setError((err as Error).message);
      const wrong = data!.exercises.findIndex(
        (ex) => !attempts.filter((a) => a.exerciseId === ex.id).at(-1)?.correct,
      );
      if (wrong >= 0) {
        setIndex(wrong);
        setAnswer("");
        setFeedback(null);
        setHint(false);
      }
    } finally {
      setBusy(false);
    }
  }
  const close = () => {
    if (
      result ||
      confirm(
        t(
          "Leave this lesson? Your saved answers will be here when you return.",
          "Keluar dari pelajaran? Jawaban tersimpan dapat dilanjutkan nanti.",
        ),
      )
    )
      router.push("/learn");
  };
  if (result && !reviewing)
    return (
      <main id="main" className="lesson-page completion">
        <span className="completion-medal">
          <Trophy size={48} />
        </span>
        <span className="eyebrow">{t("Lesson complete", "Hasil belajar")}</span>
        <h1>{t("You made room for progress.", "Pelajaran selesai!")}</h1>
        <p>{b(data.title)}</p>
        <div className="completion-stats">
          <div>
            <strong>{result.accuracy}%</strong>
            <small>{t("First-try accuracy", "Akurasi jawaban pertama")}</small>
          </div>
          <div>
            <strong>{result.xp} XP</strong>
            <small>
              {t(
                result.duplicate ? "Already awarded" : "Server verified",
                result.duplicate ? "Sudah diberikan" : "Diverifikasi server",
              )}
            </small>
          </div>
          <div>
            <strong>{result.words}</strong>
            <small>
              {t("Words in your review library", "Kata di pustaka review")}
            </small>
          </div>
        </div>
        <p>
          {t(
            "Tap a word to hear it again or revisit the lesson notes.",
            "Ketuk kata untuk mendengarkannya lagi atau buka kembali catatan pelajaran.",
          )}
        </p>
        <div className="word-chips">
          {vocab.map((w) => (
            <Link key={w.id} href={`/vocabulary/${w.id}`}>
              {w.hanzi} · {w.pinyin}
            </Link>
          ))}
        </div>
        <div className="row">
          <Link className="button" href="/dashboard">
            {t("Back to today", "Kembali ke hari ini")}
            <ArrowRight size={18} />
          </Link>
          <Link className="button ghost" href="/review">
            {t("Review these words", "Review kata ini")}
          </Link>
        </div>
        <button
          className="text-link"
          onClick={() => {
            setMaterials("words");
            setReviewing(true);
          }}
        >
          <BookOpen size={17} />
          {t("Open lesson notes", "Buka catatan pelajaran")}
        </button>
        <div className="completion-mistakes">
          {attempts
            .filter((a) => a.attemptNo === 1 && !a.correct)
            .map((a) => (
              <p key={a.exerciseId}>
                {t("Practice again", "Latih kembali")}:{" "}
                {b(data.exercises.find((e) => e.id === a.exerciseId)?.prompt)}
              </p>
            ))}
        </div>
      </main>
    );
  return (
    <main id="main" className="lesson-page">
      <header className="lesson-header">
        <button
          className="icon-button"
          onClick={close}
          aria-label={t("Close lesson", "Tutup pelajaran")}
        >
          <X />
        </button>
        <div className="progress-track">
          <span
            style={{
              width: `${reviewing || result ? 100 : started ? ((index + (feedback ? 1 : 0)) / data.exercises.length) * 100 : 0}%`,
            }}
          />
        </div>
        <small>
          {started ? index + 1 : 0} / {data.exercises.length}
        </small>
      </header>
      {!started || reviewing ? (
        <section className="lesson-intro">
          <span className="eyebrow">
            {t("Lesson notes", "Catatan pelajaran")}
          </span>
          <h1>{b(data.title)}</h1>
          <p>{b(data.objective)}</p>
          <span className="tag">
            <Clock size={14} />
            {data.estimatedMinutes} {t("minutes", "menit")} · {data.threshold}%{" "}
            {t("mastery threshold", "batas penguasaan")}
          </span>
          <div className="lesson-filter">
            {[
              ["words", t("Words", "Kosakata")],
              ...(data.grammar.length
                ? [["grammar", t("Grammar", "Tata bahasa")]]
                : []),
              ...(data.dialogues.length
                ? [["dialogue", t("Dialogue", "Dialog")]]
                : []),
            ].map(([id, label]) => (
              <button
                key={id}
                aria-pressed={materials === id}
                onClick={() => setMaterials(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="toggle-label">
            {t("Show pinyin", "Tampilkan pinyin")}
            <input
              type="checkbox"
              checked={pinyin}
              onChange={(ev) => setPinyin(ev.target.checked)}
            />
          </label>
          {materials === "words" && (
            <div className="intro-words">
              {vocab.map((w) => (
                <article className="card" key={w.id}>
                  <div className="section-heading">
                    <span className="hanzi medium">{w.hanzi}</span>
                    <AudioButton text={w.hanzi} />
                  </div>
                  {pinyin && <p className="pinyin">{w.pinyin}</p>}
                  <strong>{label(w.id)}</strong>
                  <p className="hanzi">{w.sample}</p>
                  {pinyin && <small>{w.samplePinyin}</small>}
                  <p>{b(w.sampleTranslation)}</p>
                  <AudioButton text={w.sample} slow />
                </article>
              ))}
            </div>
          )}
          {materials === "grammar" &&
            data.grammar.map((g) => (
              <div className="notice" key={g.grammar.id}>
                <div>
                  <strong>{g.grammar.pattern}</strong>
                  <p>{b(g.grammar.explanation)}</p>
                  {g.grammar.examples.map((sample, index) => (
                    <article key={index}>
                      <p lang="zh-CN" className="hanzi">
                        {sample.hanzi}
                      </p>
                      {pinyin && <p className="pinyin">{sample.pinyin}</p>}
                      <p>{b(sample.translation)}</p>
                      <AudioButton text={sample.hanzi} />
                    </article>
                  ))}
                </div>
              </div>
            ))}
          {materials === "dialogue" &&
            data.dialogues.map((d, i) => (
              <div key={i} className="dialogue-lines">
                {d.lines.map((l, j) => (
                  <article key={j}>
                    <small>{l.speaker}</small>
                    <b className="hanzi" lang="zh-CN">
                      {l.hanzi}
                    </b>
                    {pinyin && <p className="pinyin">{l.pinyin}</p>}
                    <p>{b(l.translation)}</p>
                    <div className="row">
                      <AudioButton text={l.hanzi} />
                      <AudioButton text={l.hanzi} slow />
                    </div>
                  </article>
                ))}
              </div>
            ))}
          <button
            className="button full"
            onClick={() => {
              if (reviewing) {
                setReviewing(false);
                return;
              }
              setStarted(true);
              move(0);
            }}
          >
            {reviewing
              ? t("Back to results", "Kembali ke hasil")
              : t("Start practice", "Mulai latihan")}
            <ArrowRight size={18} />
          </button>
          <small className="muted">
            {t(
              "Audio uses an installed Mandarin device voice; availability varies.",
              "Audio menggunakan suara Mandarin perangkat; ketersediaan berbeda.",
            )}
          </small>
        </section>
      ) : (
        <section className="exercise">
          <span className="eyebrow">
            {t(
              e.type,
              (
                {
                  choice: "Arti kata",
                  pinyin: "Pinyin",
                  character: "Hanzi",
                  ordering: "Urutan kata",
                  blank: "Isian",
                  matching: "Pasangan",
                  dialogue: "Dialog",
                } as Record<string, string>
              )[e.type] ?? e.type,
            )}{" "}
            · {b(data.title)}
          </span>
          <h1>{b(e.prompt)}</h1>
          {e.hanzi && (
            <div className="exercise-hanzi">
              <span className="hanzi large">{e.hanzi}</span>
              <AudioButton text={e.hanzi} />
            </div>
          )}
          {pinyin && e.pinyin && e.type !== "pinyin" && (
            <p className="pinyin">{e.pinyin}</p>
          )}
          <ExerciseInput
            e={e}
            answer={answer}
            setAnswer={setAnswer}
            disabled={Boolean(feedback) || busy}
            label={label}
            vocab={vocab}
          />
          {!feedback && (
            <button className="text-link" onClick={() => setHint(!hint)}>
              {t("Need a hint?", "Butuh petunjuk?")}
            </button>
          )}
          {hint && <p className="notice">{b(e.hint)}</p>}
          <ErrorBox message={error} />
          {feedback ? (
            <div
              ref={feedbackPanel}
              className={
                feedback.correct ? "feedback correct" : "feedback incorrect"
              }
              role="status"
            >
              <strong>
                {feedback.correct
                  ? t("That’s right!", "Benar!")
                  : t(
                      "A useful mistake. Try again.",
                      "Kesalahan yang berguna. Coba lagi.",
                    )}
              </strong>
              <p>{b(feedback.explanation)}</p>
              {!feedback.correct && (
                <p>
                  {t("Answer", "Jawaban")}:{" "}
                  {Array.isArray(feedback.answer)
                    ? feedback.answer.map(label).join(" · ")
                    : label(feedback.answer)}
                </p>
              )}
              <div className="row">
                {!feedback.correct && (
                  <button
                    className="button ghost"
                    onClick={() => {
                      setFeedback(null);
                      setAnswer("");
                      setError("");
                    }}
                  >
                    <RotateCcw size={17} />
                    {t("Retry", "Ulangi")}
                  </button>
                )}
                <button
                  className="button"
                  disabled={busy}
                  onClick={() => void next()}
                >
                  {index === data.exercises.length - 1
                    ? t("Finish lesson", "Selesaikan pelajaran")
                    : t("Continue", "Lanjut")}
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ) : (
            <button
              className="button full"
              disabled={
                busy ||
                (typeof answer === "string"
                  ? !answer.trim()
                  : !answer.length ||
                    (e.type === "matching" &&
                      (answer.length !== e.options.length ||
                        answer.some((value) => !value))))
              }
              onClick={() => void check()}
            >
              {busy
                ? t("Checking…", "Memeriksa…")
                : t("Check answer", "Periksa jawaban")}
              <Check size={18} />
            </button>
          )}
        </section>
      )}
    </main>
  );
}
function ExerciseInput({
  e,
  answer,
  setAnswer,
  disabled,
  label,
  vocab,
}: {
  e: Exercise;
  answer: string | string[];
  setAnswer: (v: string | string[]) => void;
  disabled: boolean;
  label: (v: string) => string;
  vocab: Lesson["vocabulary"][number]["vocabulary"][];
}) {
  const { t } = useApp();
  const ordered = [...e.options].sort(
    (a, b) =>
      ((a.order * 7 + e.order * 3) % 11) - ((b.order * 7 + e.order * 3) % 11),
  );
  if (e.type === "blank")
    return (
      <label>
        {t("Your answer in Hanzi", "Jawaban dalam Hanzi")}
        <input
          autoFocus
          value={typeof answer === "string" ? answer : ""}
          onChange={(ev) => setAnswer(ev.target.value)}
          disabled={disabled}
          maxLength={1000}
        />
      </label>
    );
  if (e.type === "ordering") {
    const indices = Array.isArray(answer)
      ? answer.map((v) => Number(v.split(":")[0]))
      : [];
    const selected = Array.isArray(answer) ? answer : [];
    return (
      <div>
        <div className="sentence-builder" aria-label="Your sentence">
          {selected.map((token, i) => (
            <button
              key={i}
              disabled={disabled}
              onClick={() =>
                setAnswer(selected.filter((_, j) => j !== i).map((v) => v))
              }
            >
              {token.split(":").slice(1).join(":")}
            </button>
          ))}
          {selected.length === 0 && (
            <span>{t("Tap words in order", "Ketuk kata sesuai urutan")}</span>
          )}
        </div>
        <div className="token-list">
          {ordered.map((o) => (
            <button
              key={o.id}
              className="token"
              disabled={disabled || indices.includes(o.order)}
              onClick={() => setAnswer([...selected, `${o.order}:${o.text}`])}
            >
              {o.text}
            </button>
          ))}
        </div>
        <button
          className="text-link"
          disabled={disabled}
          onClick={() => setAnswer([])}
        >
          {t("Clear sentence", "Hapus kalimat")}
        </button>
      </div>
    );
  }
  if (e.type === "matching") {
    const values = Array.isArray(answer) ? answer : [];
    return (
      <div className="matching">
        {e.options.map((o, i) => (
          <label key={o.id}>
            <span className="hanzi">
              {o.hanzi ?? vocab.find((v) => v.id === o.text)?.hanzi ?? o.text}
            </span>
            <select
              disabled={disabled}
              value={values[i] ?? ""}
              onChange={(ev) => {
                const next = e.options.map((_, j) => values[j] ?? "");
                next[i] = ev.target.value;
                setAnswer(next);
              }}
            >
              <option value="">{t("Choose meaning", "Pilih arti")}</option>
              {ordered.map((choice) => (
                <option key={choice.id} value={choice.text}>
                  {label(choice.text)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    );
  }
  return (
    <div
      className="answer-options"
      role="radiogroup"
      aria-label={t("Answer options", "Pilihan jawaban")}
    >
      {ordered.map((o, i) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={answer === o.text}
          disabled={disabled}
          className={
            answer === o.text ? "answer-option selected" : "answer-option"
          }
          onClick={() => setAnswer(o.text)}
        >
          <span className="option-letter">{String.fromCharCode(65 + i)}</span>
          <span
            className={
              ["character", "dialogue"].includes(e.type) ? "hanzi" : ""
            }
          >
            {e.type === "choice" ? label(o.text) : o.text}
          </span>
          {answer === o.text && <Check size={18} />}
        </button>
      ))}
    </div>
  );
}
