import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildInkData } from "../android/web/ink-build";
import { markPinyin, vowelIndex } from "../android/web/ink-data";
import { bridgeAudioTexts } from "../android/web/bridge-program";
describe("bounded writing references and contextual speech", () => {
  it("places all tone marks including neutral, iu/ui and ü correctly", () => {
    for (const [raw, tone, marked] of [
      ["ma", 1, "mā"],
      ["ma", 2, "má"],
      ["ma", 3, "mǎ"],
      ["ma", 4, "mà"],
      ["ma", 0, "ma"],
      ["ma", 5, "ma"],
      ["hao", 3, "hǎo"],
      ["liu", 4, "liù"],
      ["gui", 4, "guì"],
      ["shui", 3, "shuǐ"],
      ["nü", 3, "nǚ"],
      ["nv", 3, "nǚ"],
      ["nu:", 3, "nǚ"],
      ["ou", 3, "ǒu"],
      ["xue", 2, "xué"],
      ["lü", 4, "lǜ"],
    ] as const)
      expect(markPinyin(raw, tone)).toBe(marked);
    expect(vowelIndex("hao", 3)).toBe(1);
    expect(vowelIndex("liu", 4)).toBe(2);
    expect(vowelIndex("gui", 4)).toBe(2);
    expect(vowelIndex("ma", 0)).toBe(-1);
  });
  it("has 12 pinned licensed originals with preserved path order and bounded median coordinates", () => {
    const d = buildInkData(),
      targets = d.targets.filter((t) => t.kind === "HANZI");
    expect(d.targets).toHaveLength(22);
    expect(targets).toHaveLength(12);
    const manifest = JSON.parse(
      readFileSync("android/handwriting/manifest.json", "utf8"),
    );
    expect(JSON.stringify(manifest)).toContain(
      "68d10a4b21150cae5e1ebbd223eed289cf32d90c",
    );
    expect(
      readFileSync("android/handwriting/vendor/ARPHICPL.TXT", "utf8"),
    ).toContain("ARPHIC");
    for (const target of targets) {
      if (!("character" in target)) throw Error("Hanzi required");
      const bytes = readFileSync(
        "android/handwriting/vendor/" + target.character + ".json",
      );
      const raw = JSON.parse(bytes.toString("utf8"));
      expect(target.reference).toEqual(raw.strokes);
      expect(target.paths.length).toBe(raw.medians.length);
      expect(JSON.stringify(manifest)).toContain(
        createHash("sha256").update(bytes).digest("hex"),
      );
      for (const stroke of target.paths)
        for (const [x, y] of stroke) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(1024);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(1024);
        }
      expect(target.meaning.en).not.toContain(target.character);
      expect(target.meaning.id).not.toContain(target.character);
    }
  });
  it("bundles every new playable utterance without synthesizing isolated polyphonic bridge words", () => {
    const manifest = JSON.parse(
      readFileSync("android/app/src/main/assets/audio/manifest.json", "utf8"),
    ) as { clips: { key: string; file: string }[] };
    const canonical = (s: string) =>
      s.normalize("NFKC").replace(/[\s。，！？,.!?、]/g, "");
    const texts = [
      ...bridgeAudioTexts,
      ...buildInkData().targets.flatMap((t) =>
        "audioText" in t ? [t.audioText] : [],
      ),
    ];
    for (const text of texts) {
      const c = manifest.clips.find((c) => c.key === canonical(text));
      expect(c, text).toBeTruthy();
      expect(
        readFileSync("android/app/src/main/assets/" + c!.file).length,
      ).toBeGreaterThan(1000);
    }
  });
});
