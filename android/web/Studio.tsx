import React, { useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Languages,
  MessagesSquare,
  AudioLines,
  PenLine,
  Repeat2,
  Mic,
  Layers,
  Play,
  Check,
  Clock3,
  Flame,
  Star,
  Settings,
  Target,
  BarChart3,
  Award,
  Headphones,
  ListChecks,
  X,
  Volume2,
  ArrowRight,
  Bookmark,
  type LucideIcon,
} from "lucide-react";
import { useApp, native, Mascot } from "./App";
import { program } from "./program";
import { bridgeProgram } from "./bridge-program";
import { stories } from "./stories";
import { Harbor, TileArt } from "./Artwork";

const tabs = ["dashboard", "stories", "practice", "vocabulary", "profile"];
const focused = [
  "story",
  "lesson",
  "bridge-lesson",
  "program",
  "ink-task",
  "quick",
];
export const isFocus = (page: string) => focused.includes(page);
export const isTab = (route: string) => tabs.includes(route);
export function TopBar({ route }: { route: string }) {
  const { state, go, t } = useApp();
  const standalone = !isTab(route) && state.profile.onboardingDone;
  return (
    <header className="hf-bar">
      <div>
        {standalone && (
          <button
            aria-label={t("Back", "Kembali")}
            className="hf-icon"
            onClick={() => window.handleAndroidBack?.()}
          >
            <ChevronLeft />
          </button>
        )}
        <button className="hf-logo" onClick={() => go("dashboard")}>
          <span lang="zh">汉</span>Hanyu<em>Flow</em>
        </button>
      </div>
      {state.profile.onboardingDone ? (
        <div className="hf-metrics">
          <button
            onClick={() => go("progress")}
            aria-label={
              state.streak + " " + t("days in a row", "hari beruntun")
            }
          >
            <Flame fill="#FF9E32" color="#FF8427" size={21} />
            {state.streak}
          </button>
          <button
            onClick={() => go("progress")}
            aria-label={state.points + " " + t("points", "poin")}
          >
            <Star fill="#FFCF47" color="#EDAB1A" size={20} />
            {state.points}
          </button>
        </div>
      ) : (
        <span className="hf-sub">
          {t("Offline lessons", "Belajar offline")}
        </span>
      )}
    </header>
  );
}

export function Navigation({ page }: { page: string }) {
  const { go, t, state } = useApp();
  const labels = [
    t("Learn", "Belajar"),
    t("Dialogues", "Dialog"),
    t("Practice", "Latihan"),
    t("Dictionary", "Kamus"),
    t("Profile", "Profil"),
  ];
  const icons = [BookOpen, MessagesSquare, AudioLines, Languages, UserIcon];
  const section =
    page === "profile" || page === "progress" || page === "settings"
      ? 4
      : page === "vocabulary" || page === "grammar"
        ? 3
        : [
              "practice",
              "review",
              "mistakes",
              "speaking",
              "record",
              "hanzi",
              "legacy-writing",
            ].includes(page)
          ? 2
          : page === "stories"
            ? 1
            : 0;
  const due =
    state.reviews.some((x) => x.due <= state.now) ||
    !!state.program.mistakesDue;
  return (
    <nav className="hf-nav" aria-label={t("Main navigation", "Navigasi utama")}>
      {tabs.map((tab, i) => {
        const Icon = icons[i];
        return (
          <button
            key={tab}
            onClick={() => go(tab)}
            aria-current={i === section ? "page" : undefined}
          >
            <span>
              <Icon size={23} strokeWidth={i === section ? 2.4 : 1.9} />
              {due && i === 2 && <i />}
            </span>
            {labels[i]}
          </button>
        );
      })}
    </nav>
  );
}
function UserIcon(props: { size: number; strokeWidth: number }) {
  return (
    <svg
      width={props.size}
      height={props.size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={props.strokeWidth}
      strokeLinecap="round"
    >
      <circle cx="12" cy="7.5" r="4.5" />
      <path d="M4 21v-1c0-7 16-7 16 0v1Z" />
    </svg>
  );
}
export function Welcome({
  start,
  custom,
}: {
  start: () => void;
  custom: () => void;
}) {
  const { t } = useApp();
  return (
    <section className="hf-welcome">
      <div>
        <Harbor />
        <Mascot />
      </div>
      <span className="hf-hello" lang="zh">
        你好！
      </span>
      <h1>
        {t(
          "Speak Mandarin from day one",
          "Ngobrol Mandarin sejak hari pertama",
        )}
      </h1>
      <p>
        {t(
          "Listen to real situations, try a reply and practice at your own pace. Your progress stays on this phone.",
          "Dengarkan percakapan, coba jawab sendiri, dan ulangi kapan saja. Progresmu tersimpan di HP ini.",
        )}
      </p>
      <button className="button full" onClick={start}>
        {t("Start now", "Mulai langsung")}
        <ArrowRight size={19} />
      </button>
      <button className="button ghost full" onClick={custom}>
        {t("Set my level & goal", "Atur level dan target")}
      </button>
    </section>
  );
}
type Row = {
  title: string;
  sub: string;
  path: string;
  done: boolean;
  active: boolean;
  art: number;
};
function useRows() {
  const { state, content, t, b } = useApp();
  const rows = program.courses.map((c, i) => {
    const runs = state.program.runs.filter((r) => r.course_id === c.id);
    return {
      title:
        [
          t("Pinyin basics", "Mengenal pinyin"),
          t("Four tones", "Empat nada"),
          t("Similar sounds", "Bunyi yang mirip"),
          t("Tone changes", "Perubahan nada"),
        ][i] || b(c.title),
      sub: c.speakText,
      path: "program/" + c.id,
      done: runs.some((r) => r.status === "DONE"),
      active: runs.some((r) => r.status === "ACTIVE"),
      art: [0, 5, 2, 4, 0, 5, 1, 3, 2, 4][i],
    };
  });
  const daily = bridgeProgram.lessons.map((c, i) => {
    const runs = state.bridge.runs.filter((r) => r.course_id === c.id);
    return {
      title: b(c.title),
      sub: b(bridgeProgram.units[Math.floor(i / 3)].title),
      path: "bridge-lesson/" + c.id,
      done: runs.some((r) => r.status === "DONE"),
      active: runs.some((r) => r.status === "ACTIVE"),
      art: [0, 4, 2, 1, 3, 5][Math.floor(i / 3)],
    };
  });
  const words = content.lessons.map((l, i) => {
    const p = state.progress.find((r) => r.lesson_id === l.id);
    return {
      title: b(l.title),
      sub: b(content.units.find((u) => u.id === l.unitId)!.title),
      path: "lesson/" + l.id,
      done: !!p?.completed_at,
      active: !!p && !p.completed_at,
      art: [0, 3, 5, 1, 4, 3, 2, 4, 0, 5][Math.floor(i / 3)],
    };
  });
  return { rows, daily, words };
}
function CourseRow({
  row,
  index,
  current,
}: {
  row: Row;
  index: number;
  current?: boolean;
}) {
  const { go, t } = useApp();
  return (
    <button
      className={"hf-course " + (current ? "is-next" : "")}
      onClick={() => go(row.path)}
    >
      <TileArt index={row.art} />
      <span className="hf-copy">
        <small>
          {t("Lesson", "Pelajaran")} {index + 1}
          {row.active && !row.done && " · " + t("In progress", "Berjalan")}
        </small>
        <strong>{row.title}</strong>
        <span>{row.sub}</span>
      </span>
      <span className={"hf-open " + (row.done ? "hf-done" : "")}>
        {row.done ? (
          <Check size={18} />
        ) : current ? (
          <Play size={15} fill="currentColor" />
        ) : (
          <ChevronRight size={20} />
        )}
      </span>
    </button>
  );
}
export function LearnHome({
  library,
  initial,
}: {
  library?: boolean;
  initial?: string;
}) {
  const { state, t, b, go } = useApp();
  const { rows, daily, words } = useRows();
  const all = [rows, daily, words];
  const candidates = all.flat();
  const next =
    candidates.find((x) => x.active && !x.done) ??
    candidates.find((x) => !x.done) ??
    rows[0];
  const auto = all.findIndex((group) => group.includes(next));
  const [track, setTrack] = useState(
    initial === "words"
      ? 2
      : initial === "daily"
        ? 1
        : initial === "core"
          ? 0
          : auto,
  );
  const tracks = [
    t("Basics", "Dasar"),
    t("Daily life", "Sehari-hari"),
    t("Vocabulary", "Kosakata"),
  ];
  const courses = all[track],
    done = courses.filter((x) => x.done).length;
  const focus =
    courses.find((x) => x.active && !x.done) ??
    courses.find((x) => !x.done) ??
    courses[0];
  const n = courses.indexOf(focus),
    start = library ? 0 : Math.min(n, Math.max(0, courses.length - 4));
  const activeStory =
    stories.find((x) => state.stories[x.id] && state.stories[x.id] < 5) ??
    stories.find((x) => !state.stories[x.id]) ??
    stories[0];
  const due = state.reviews.filter((x) => x.due <= state.now).length;
  return (
    <>
      {!library && (
        <section className="hf-hero">
          <Harbor />
          <Mascot />
          <div className="hf-caption">
            <span>
              {tracks[track]} <i /> {t("Lesson", "Pelajaran")} {n + 1}
            </span>
            <h1>{focus.title}</h1>
            <button onClick={() => go(focus.path)}>
              <Play size={14} fill="white" />
              {focus.done
                ? t("Review", "Ulangi")
                : focus.active || done
                  ? t("Continue", "Lanjut belajar")
                  : t("Start lesson", "Mulai belajar")}
            </button>
          </div>
        </section>
      )}
      {library ? (
        <>
          <h1>{t("All lessons", "Semua pelajaran")}</h1>
          <p>
            {t(
              "Pick a track and start anywhere.",
              "Pilih jalur dan mulai dari pelajaran mana pun.",
            )}
          </p>
        </>
      ) : (
        <div className="hf-shortcuts">
          {[
            [Headphones, t("Dialogue", "Dialog"), "stories"],
            [PenLine, t("Write", "Menulis"), "hanzi"],
            [Mic, t("Speak", "Bicara"), "speaking"],
            [Repeat2, t("Review", "Ulasan"), "review"],
          ].map(([Icon, title, link], i) => {
            const Glyph = Icon as LucideIcon;
            return (
              <button key={i} onClick={() => go(link as string)}>
                <span>
                  <Glyph size={22} />
                  {i === 3 && due > 0 && <b>{due}</b>}
                </span>
                {title as string}
              </button>
            );
          })}
        </div>
      )}
      {!library && (
        <div className="hf-section">
          <h2>{t("Learning path", "Jalur belajar")}</h2>
          <button
            onClick={() => go("learn/" + ["core", "daily", "words"][track])}
          >
            {t("View all", "Lihat semua")}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
      <div className="hf-segments">
        {tracks.map((x, i) => (
          <button
            key={x}
            aria-pressed={i === track}
            onClick={() => {
              setTrack(i);
              window.scrollTo(0, 0);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="hf-track">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuenow={done}
          aria-valuemax={courses.length}
          aria-label={tracks[track]}
        >
          <span style={{ width: (100 * done) / courses.length + "%" }} />
        </div>
        {done}/{courses.length} {t("done", "selesai")}
      </div>
      <div className="hf-list">
        {courses.slice(start, library ? undefined : start + 4).map((row, i) => (
          <CourseRow
            row={row}
            key={row.path}
            index={start + i}
            current={row === focus}
          />
        ))}
      </div>
      {library ? (
        <>
          <Menu
            title={t("Basics & checkpoints", "Dasar dan uji kemampuan")}
            icon={Award}
            path="academy"
          />
          <Menu
            title={t("Daily life & reading", "Percakapan dan bacaan")}
            icon={BookOpen}
            path="bridge"
          />
        </>
      ) : (
        <>
          <div className="hf-section">
            <h2>{t("Try a conversation", "Coba percakapan")}</h2>
          </div>
          <Menu
            icon={MessagesSquare}
            title={b(activeStory.title)}
            sub={b(activeStory.situation)}
            path={"story/" + activeStory.id}
          />
          <Menu
            title={t("Skill checks", "Uji kemampuan")}
            icon={ListChecks}
            path="academy"
          />
        </>
      )}
    </>
  );
}
function Menu({
  title,
  sub,
  icon: Icon,
  path,
}: {
  title: string;
  sub?: string;
  icon: LucideIcon;
  path: string;
}) {
  const { go } = useApp();
  return (
    <button className="hf-line" onClick={() => go(path)}>
      <span>
        <Icon size={21} />
      </span>
      <div>
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </div>
      <ChevronRight size={18} />
    </button>
  );
}
export function Practice() {
  const { state, t, go } = useApp();
  const due = state.reviews.filter((r) => r.due <= state.now).length;
  return (
    <>
      <h1>{t("Practice", "Latihan")}</h1>
      <div className="hf-banner">
        <div>
          <span>
            <Clock3 size={14} /> {t("3 min", "3 menit")}
          </span>
          <h2>
            {due
              ? due + " " + t("words due", "kata siap diulas")
              : t("Quick listening", "Tebak bunyi")}
          </h2>
          <p>
            {due
              ? t(
                  "Bring back words you learned earlier.",
                  "Ingat kembali kata yang pernah dipelajari.",
                )
              : t(
                  "Match five words to their meanings.",
                  "Cocokkan lima bunyi dengan artinya.",
                )}
          </p>
          <button
            className="button"
            onClick={() => go(due ? "review" : "quick")}
          >
            {t("Start", "Mulai")}
            <ArrowRight size={17} />
          </button>
        </div>
        <Mascot />
      </div>
      <div className="hf-section">
        <h2>{t("Focus on one skill", "Pilih keterampilan")}</h2>
      </div>
      <div className="hf-grid">
        {(
          [
            ["quick", Headphones, t("Listening", "Menyimak")],
            ["speaking", Mic, t("Speaking", "Bicara")],
            ["hanzi", PenLine, t("Writing", "Menulis")],
            ["grammar", BookOpen, t("Grammar", "Tata bahasa")],
          ] as const
        ).map(([route, Icon, title]) => (
          <button key={route} onClick={() => go(route)}>
            <Icon size={24} />
            {title}
          </button>
        ))}
      </div>
      <Menu
        icon={Layers}
        path="review"
        title={t("Flashcards", "Kartu ingatan")}
        sub={due + " " + t("due now", "kartu siap diulas")}
      />
      <Menu
        icon={Repeat2}
        path="mistakes"
        title={t("My mistakes", "Kesalahanku")}
        sub={
          state.program.mistakesDue +
          " " +
          t("ready to practice", "soal siap diulang")
        }
      />
      <Menu
        icon={ListChecks}
        path="academy"
        title={t("Foundation checks", "Tes dasar")}
      />
      <Menu
        icon={Award}
        path="bridge"
        title={t("Everyday checks & reading", "Tes dan bacaan sehari-hari")}
      />
    </>
  );
}
function shuffle<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function Quick() {
  const { content, go, t, b, notice } = useApp();
  function make() {
    const pool = content.words.filter((w) => !w.topic.startsWith("bridge-"));
    return shuffle(pool)
      .slice(0, 5)
      .map((word) => {
        const unique = new Map(
          shuffle(pool)
            .filter(
              (w) =>
                b(w.translation) !== b(word.translation) &&
                w.hanzi !== word.hanzi,
            )
            .map((w) => [b(w.translation), w]),
        );
        return {
          word,
          options: shuffle([word, ...Array.from(unique.values()).slice(0, 3)]),
        };
      });
  }
  const [round, setRound] = useState(make),
    [i, setI] = useState(0),
    [picked, setPicked] = useState(""),
    [score, setScore] = useState(0),
    [heard, setHeard] = useState(false);
  const current = round[i];
  function play(slow: boolean) {
    try {
      native("speak", { text: current.word.hanzi, slow });
      setHeard(true);
    } catch (e) {
      notice((e as Error).message);
    }
  }
  return (
    <div className="hf-quick">
      <div className="hf-section">
        <h2>{t("Quick listening", "Tebak bunyi")}</h2>
        <button onClick={() => go("practice")} aria-label={t("Close", "Tutup")}>
          <X />
        </button>
      </div>
      {!current ? (
        <div className="hf-result">
          <Mascot />
          <h1>
            {score}/5 {t("correct", "benar")}
          </h1>
          <p>{t("Your result for this round.", "Hasil latihan kali ini.")}</p>
          <button
            className="button full"
            onClick={() => {
              setI(0);
              setRound(make());
              setScore(0);
            }}
          >
            {t("New round", "Main lagi")}
          </button>
          <button className="button ghost full" onClick={() => go("practice")}>
            {t("Done", "Selesai")}
          </button>
        </div>
      ) : (
        <>
          <div className="hf-track">
            <div>
              <span style={{ width: (i + 1) * 20 + "%" }} />
            </div>
            {i + 1}/5
          </div>
          <h1>{t("What did you hear?", "Apa yang kamu dengar?")}</h1>
          <div className="hf-player">
            <button
              onClick={() => play(false)}
              aria-label={t("Listen", "Dengarkan")}
            >
              <Volume2 size={36} />
            </button>
            <button onClick={() => play(true)}>0.65×</button>
          </div>
          {current.options.map((o) => (
            <button
              className={
                "hf-option " +
                (picked
                  ? o.id === current.word.id
                    ? "right"
                    : picked === o.id
                      ? "wrong"
                      : ""
                  : "")
              }
              key={o.id}
              disabled={!heard || !!picked}
              onClick={() => {
                setPicked(o.id);
                if (o.id === current.word.id) setScore((x) => x + 1);
              }}
            >
              {b(o.translation)}
            </button>
          ))}
          {picked && (
            <div role="status" className="hf-hint">
              <strong>
                {current.word.hanzi} · {current.word.pinyin}
              </strong>
              <p>{b(current.word.translation)}</p>
              <button
                className="button full"
                onClick={() => {
                  native("audioStop");
                  setPicked("");
                  setHeard(false);
                  setI(i + 1);
                }}
              >
                {t("Continue", "Lanjut")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
export function Profile() {
  const { state, t } = useApp(),
    p = state.profile;
  const storyCount = Object.values(state.stories).filter((x) => x === 5).length;
  return (
    <>
      <div className="hf-profile">
        <Mascot />
        <div>
          <h1>{p.name}</h1>
          <span>
            {t("On this device", "Di perangkat ini")} · {p.dailyMinutes}{" "}
            {t("min/day", "menit/hari")}
          </span>
        </div>
      </div>
      <div className="hf-stats">
        {(
          [
            [Flame, t("Streak", "Hari beruntun"), state.streak],
            [Star, t("Points", "Poin"), state.points],
            [MessagesSquare, t("Dialogues", "Dialog selesai"), storyCount],
          ] as const
        ).map(([Icon, label, n]) => (
          <div key={label}>
            <Icon size={19} />
            <strong>{n}</strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <Menu
        icon={BarChart3}
        path="progress"
        title={t("My progress", "Progres saya")}
        sub={t(
          "Lessons, assessments and accuracy",
          "Pelajaran, tes, dan akurasi",
        )}
      />
      <Menu
        icon={Bookmark}
        path="vocabulary/favorite"
        title={t("Saved words", "Kata tersimpan")}
        sub={p.favorites.length + " " + t("words", "kata")}
      />
      <Menu
        icon={Target}
        path="settings"
        title={t("Daily goal", "Target harian")}
        sub={p.dailyMinutes + " " + t("minutes", "menit") + " · " + p.timezone}
      />
      <Menu
        icon={Settings}
        path="settings"
        title={t("Settings", "Pengaturan")}
        sub={t("Language, display and data", "Bahasa, tampilan, dan data")}
      />
      {p.placementScore !== undefined && (
        <p className="hf-sub">
          {t("Starting assessment", "Tes awal")} · {p.placementScore}/3
        </p>
      )}
    </>
  );
}
