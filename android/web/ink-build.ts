import { readFileSync } from "node:fs";
import {
  toneExamples,
  hanziExamples,
  markPaths,
  markPinyin,
  vowelIndex,
  inkQualification,
} from "./ink-data";
export function buildInkData() {
  const source = JSON.parse(
    readFileSync("android/handwriting/manifest.json", "utf8"),
  );
  const samples = [
    "一杯茶。",
    "二十块。",
    "三个人。",
    "十块钱。",
    "你好。",
    "你好。",
    "我叫安娜。",
    "三个人。",
    "这个比那个大。",
    "那件衣服更小。",
    "我学习中文。",
    "我们在学校门口见面。",
  ];
  const hanzi = hanziExamples.map((e, i) => {
    const d = JSON.parse(
      readFileSync(
        "android/handwriting/vendor/" + e.character + ".json",
        "utf8",
      ),
    );
    return {
      ...e,
      kind: "HANZI",
      answer: e.character,
      audioText: samples[i],
      reference: d.strokes,
      paths: d.medians.map((s: number[][]) => s.map(([x, y]) => [x, 900 - y])),
      vowelIndex: -1,
    };
  });
  const tones = toneExamples.map((e) => ({
    ...e,
    kind: "TONE",
    pinyin: e.base + e.tone,
    answer: markPinyin(e.base, e.tone),
    paths: markPaths[e.tone],
    vowelIndex: vowelIndex(e.base, e.tone),
    choices: [...new Set([0, 1, 2, 3, 4].map((t) => markPinyin(e.base, t)))],
  }));
  return {
    version: "original-writing-practice-0.1",
    qualification: inkQualification,
    modificationNotice:
      "2026-10-13: combined 12 unmodified Arphic-derived stroke paths with app metadata; medians use the documented display-coordinate transform. Derived graphic data remains under APL; separate Latin mark patterns are original CC0. Raw selected data and unmodified license are supplied.",
    source,
    targets: [...hanzi, ...tones],
  };
}
