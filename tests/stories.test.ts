import { describe, expect, it } from "vitest";
import { bridgeProgram } from "../android/web/bridge-program";
import { program } from "../android/web/program";
import { stories } from "../android/web/stories";

const locales = ["id", "en"] as const;
const hanzi = (text: string) => text.replace(/[^\p{Script=Han}]/gu, "");

describe("guided conversation curriculum", () => {
  it("groups the 24 scenarios into six consecutive themes of four", () => {
    expect(stories).toHaveLength(24);
    expect(new Set(stories.map((s) => s.id)).size).toBe(stories.length);
    for (const story of stories)
      expect(story.id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);

    for (const lang of locales) {
      expect(new Set(stories.map((s) => s.title[lang])).size).toBe(
        stories.length,
      );
      const themes = [...new Set(stories.map((s) => s.theme[lang]))];
      expect(themes).toHaveLength(6);
      stories.forEach((s, i) => {
        expect(s.theme[lang]).toBe(themes[Math.floor(i / 4)]);
        expect(s.turns, s.id).toHaveLength(i < 12 ? 4 : 6);
      });
    }
  });

  it("provides bilingual context and a marked reading for every spoken line", () => {
    for (const s of stories) {
      const lines = [...s.turns, s.focus, s.example];
      expect(
        s.turns.some((t) => t.text.includes(s.focus.text)),
        s.id,
      ).toBe(true);
      for (const line of lines) {
        expect(hanzi(line.text), s.id).toBeTruthy();
        expect(line.pinyin, line.text).toMatch(/[āáǎàēéěèōóǒòīíǐìūúǔùǖǘǚǜ]/iu);
        expect(line.pinyin, line.text).not.toMatch(/[\d\p{Script=Han}]/u);
      }
      const labels = [
        s.title,
        s.theme,
        s.situation,
        s.question,
        ...s.options,
        s.tip,
        s.feedback,
        ...lines.map((t) => t.meaning),
      ];
      for (const label of labels) {
        for (const lang of locales)
          expect(label[lang].trim(), s.id).toBeTruthy();
      }
    }
  });

  it("offers distinct answers and a valid correct index in each language", () => {
    for (const s of stories) {
      expect(s.options, s.id).toHaveLength(3);
      expect(s.options[s.correct], s.id).toBeDefined();
      for (const lang of locales) {
        expect(new Set(s.options.map((o) => o[lang].trim())).size, s.id).toBe(
          3,
        );
      }
    }
    expect(new Set(stories.map((s) => s.correct)).size).toBe(3);
  });

  it("reconstructs the learner's reply from distinct, movable phrase tiles", () => {
    for (const story of stories) {
      const { turn, chunks } = story.assemble;
      expect(turn % 2, story.id).toBe(1);
      expect(chunks.length, story.id).toBeGreaterThanOrEqual(3);
      expect(new Set(chunks).size, story.id).toBe(chunks.length);
      expect(
        chunks.every((chunk) => chunk.length > 0),
        story.id,
      ).toBe(true);
      expect(chunks.join(""), story.id).toBe(hanzi(story.turns[turn].text));
    }
  });

  it("keeps reserved listening and reading passages out of conversation practice", () => {
    const withheld = new Set(
      [...program.checkForms, ...bridgeProgram.checks].flatMap((check) =>
        check.exercises.flatMap((task) =>
          [task.text, task.audioText]
            .map((text) => hanzi(text ?? ""))
            .filter(Boolean),
        ),
      ),
    );
    expect(withheld.size).toBeGreaterThan(0);
    for (const story of stories) {
      for (const line of [...story.turns, story.example, story.focus]) {
        expect(withheld.has(hanzi(line.text)), line.text).toBe(false);
      }
    }
  });
});
