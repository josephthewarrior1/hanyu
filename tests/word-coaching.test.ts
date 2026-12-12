import { describe, expect, it } from "vitest";
import { lessonDrafts, words } from "../src/lib/content";
import { wordCoaching } from "../src/lib/word-coaching";

describe("coaching for the original word pairs", () => {
  it("preserves every learner's lesson key with no orphaned notes", () => {
    expect(lessonDrafts).toHaveLength(30);
    expect(Object.keys(wordCoaching).sort()).toEqual(
      lessonDrafts.map((l) => l.id).sort(),
    );
  });

  for (const locale of ["id", "en"] as const) {
    it(`offers a distinct short ${locale} title and explains both words in every lesson`, () => {
      const titles = new Set<string>();
      for (const lesson of lessonDrafts) {
        const { title, tip } = wordCoaching[lesson.id];
        const label = title[locale].trim();
        const note = tip[locale].trim();
        expect(label.length, lesson.id).toBeGreaterThan(0);
        expect(label.length, lesson.id).toBeLessThanOrEqual(24);
        expect(label).toBe(lesson.title[locale]);
        expect(note).toBe(lesson.objective[locale]);
        titles.add(label);
        expect(note.length, lesson.id).toBeLessThanOrEqual(120);
        const pair = words.filter((w) => lesson.vocabulary.includes(w.id));
        expect(pair, lesson.id).toHaveLength(2);
        for (const word of pair) expect(note, lesson.id).toContain(word.hanzi);
      }
      expect(titles.size).toBe(lessonDrafts.length);
    });
  }
});
