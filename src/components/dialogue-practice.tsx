"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  RotateCcw,
  Check,
  ChevronRight,
  Headphones,
  MessageCircle,
} from "lucide-react";
import { stories, type Story } from "../../android/web/stories";
import { useApp } from "./context";
import { AudioButton } from "./ui";

export function DialogueLibrary() {
  const { b, t } = useApp();
  const [topic, setTopic] = useState("");
  const themes = Array.from(
    new Map(stories.map((story) => [story.theme.en, story.theme])).values(),
  );
  return (
    <section className="dialogue-library">
      <div className="section-heading">
        <h2>{t("Guided dialogues", "Dialog terpandu")}</h2>
        <select
          aria-label={t("Dialogue topic", "Topik dialog")}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="">{t("All topics", "Semua topik")}</option>
          {themes.map((theme) => (
            <option key={theme.en} value={theme.en}>
              {b(theme)}
            </option>
          ))}
        </select>
      </div>
      <div className="dialogues">
        {stories
          .filter((story) => !topic || story.theme.en === topic)
          .map((s) => (
            <Link key={s.id} href={`/speaking/story-${s.id}`}>
              <span className="tag">{b(s.theme)}</span>
              <h3>{b(s.title)}</h3>
              <p>{b(s.situation)}</p>
              <small>
                <MessageCircle size={15} />
                {s.turns.length} {t("lines", "baris")}
                <ChevronRight size={16} />
              </small>
            </Link>
          ))}
      </div>
    </section>
  );
}

export function DialoguePractice({
  story,
  recorder,
}: {
  story: Story;
  recorder: React.ReactNode;
}) {
  const { t, b, user } = useApp();
  const [pinyin, setPinyin] = useState(user?.profile.pinyin ?? true);
  const [translation, setTranslation] = useState(true);
  const [listenOnly, setListenOnly] = useState(false);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [tokens, setTokens] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const { chunks, turn } = story.assemble;
  const assembled = tokens.map((i) => chunks[i]).join("");
  const correct = assembled === chunks.join("");
  const next = stories[stories.indexOf(story) + 1];
  function move(to: number) {
    setStep(to);
    window.scrollTo(0, 0);
  }
  return (
    <div id="main" className="dialogue-practice">
      <Link className="text-link" href="/speaking">
        ← {t("All dialogues", "Semua dialog")}
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{b(story.theme)}</span>
          <h1>{b(story.title)}</h1>
          <p>{b(story.situation)}</p>
        </div>
        <span className="tag">{step + 1} / 4</span>
      </div>
      <div className="progress-track">
        <span style={{ width: `${25 * (step + 1)}%` }} />
      </div>
      <section hidden={step !== 0}>
        <div className="lesson-filter">
          <button
            aria-pressed={listenOnly}
            onClick={() => setListenOnly(!listenOnly)}
          >
            <Headphones size={16} />
            {t("Audio only", "Hanya audio")}
          </button>
          <button
            aria-pressed={pinyin}
            disabled={listenOnly}
            onClick={() => setPinyin(!pinyin)}
          >
            Pinyin
          </button>
          <button
            aria-pressed={translation}
            disabled={listenOnly}
            onClick={() => setTranslation(!translation)}
          >
            {t("Meaning", "Arti")}
          </button>
        </div>
        <p>
          {t(
            "Read B’s part aloud. Try the recorder below to check your delivery.",
            "Baca bagian B dengan suara lantang. Rekam lalu dengarkan lagi pelafalanmu.",
          )}
        </p>
        <div className="dialogue-lines">
          {story.turns.map((line, i) => (
            <article key={i}>
              <small>
                {i % 2
                  ? t("B · You", "B · Kamu")
                  : t("A · Partner", "A · Teman")}
              </small>
              {!listenOnly && (
                <>
                  <b lang="zh-CN" className="hanzi">
                    {line.text}
                  </b>
                  {pinyin && <p className="pinyin">{line.pinyin}</p>}
                  {translation && <p>{b(line.meaning)}</p>}
                </>
              )}
              <div className="row">
                <AudioButton text={line.text} />
                <AudioButton text={line.text} slow />
              </div>
            </article>
          ))}
        </div>
        <button className="button full" onClick={() => move(1)}>
          {t("Check understanding", "Cek pemahaman")}
          <ArrowRight size={18} />
        </button>
      </section>
      {step === 1 && (
        <section className="card" aria-live="polite">
          <h2>{b(story.question)}</h2>
          <div className="answer-options">
            {story.options.map((opt, i) => (
              <button
                key={i}
                className={"answer-option" + (choice === i ? " selected" : "")}
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + i)}
                </span>
                {b(opt)}
              </button>
            ))}
          </div>
          {choice !== null && (
            <div
              role="status"
              className={choice === story.correct ? "notice" : "notice error"}
            >
              {choice === story.correct
                ? b(story.feedback)
                : t(
                    "Listen to the dialogue again or choose a different answer.",
                    "Dengarkan lagi dialognya atau coba jawaban lain.",
                  )}
            </div>
          )}
          <div className="row">
            <button className="button ghost" onClick={() => move(0)}>
              {t("Dialogue", "Dialog")}
            </button>
            <button
              className="button"
              disabled={choice !== story.correct}
              onClick={() => move(2)}
            >
              {t("Build a reply", "Susun jawaban")}
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}
      {step === 2 && (
        <section className="card">
          <span className="eyebrow">{t("Build a reply", "Susun jawaban")}</span>
          <h2>{b(story.turns[turn].meaning)}</h2>
          <AudioButton text={story.turns[turn].text} />
          <div className="sentence-builder">
            {!tokens.length && (
              <span>{t("Tap words in order", "Ketuk kata sesuai urutan")}</span>
            )}
            {tokens.map((i) => (
              <button
                key={i}
                disabled={checked && correct}
                onClick={() => {
                  setChecked(false);
                  setTokens(tokens.filter((x) => x !== i));
                }}
              >
                {chunks[i]}
              </button>
            ))}
          </div>
          <div className="token-list">
            {chunks
              .map((_, i) => (i + 1) % chunks.length)
              .map((i) => (
                <button
                  className="token"
                  key={i}
                  disabled={tokens.includes(i)}
                  onClick={() => {
                    setTokens([...tokens, i]);
                    setChecked(false);
                  }}
                >
                  {chunks[i]}
                </button>
              ))}
          </div>
          {checked && (
            <p role="status" className={correct ? "notice" : "notice error"}>
              {correct
                ? story.turns[turn].text
                : t(
                    "Tap a word in your reply to remove it. Try another order.",
                    "Ketuk kata di jawabanmu untuk melepasnya. Coba urutan lain.",
                  )}
            </p>
          )}
          <div className="row">
            <button
              className="button ghost"
              onClick={() => {
                setChecked(false);
                setTokens([]);
              }}
            >
              <RotateCcw size={16} />
              {t("Reset", "Ulang")}
            </button>
            {checked && correct ? (
              <button className="button" onClick={() => move(3)}>
                {t("Study the phrase", "Pelajari frasa")}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="button"
                disabled={tokens.length !== chunks.length}
                onClick={() => setChecked(true)}
              >
                {t("Check", "Periksa")}
                <Check size={16} />
              </button>
            )}
          </div>
        </section>
      )}
      {step === 3 && (
        <section className="card">
          <span className="eyebrow">
            {t("Dialogue complete", "Dialog selesai")}
          </span>
          <h2 className="hanzi medium">{story.focus.text}</h2>
          <p className="pinyin">{story.focus.pinyin}</p>
          <strong>{b(story.focus.meaning)}</strong>
          <p>{b(story.tip)}</p>
          <div className="grammar-example">
            <strong className="hanzi">{story.example.text}</strong>
            <p className="pinyin">{story.example.pinyin}</p>
            <p>{b(story.example.meaning)}</p>
            <AudioButton text={story.example.text} />
          </div>
          <div className="row">
            <button
              className="button ghost"
              onClick={() => {
                setTokens([]);
                setChecked(false);
                setChoice(null);
                move(0);
              }}
            >
              {t("Repeat", "Ulangi")}
            </button>
            <Link
              className="button"
              href={next ? `/speaking/story-${next.id}` : "/speaking"}
            >
              {next
                ? t("Next dialogue", "Dialog berikutnya")
                : t("All dialogues", "Semua dialog")}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}
      <div className="practice-recorder">{recorder}</div>
      <small className="muted">
        {t(
          "This is self-practice. No XP or grades are recorded.",
          "Latihan mandiri ini tidak menyimpan nilai atau XP.",
        )}
      </small>
    </div>
  );
}
