import { bi } from "../../src/lib/content";
export const toneExamples = [
  {
    id: "tone-ma1",
    base: "ma",
    tone: 1,
    hanzi: "妈",
    meaning: bi("Mother: write tone1", "Ibu: tulis nada1"),
  },
  {
    id: "tone-ma2",
    base: "ma",
    tone: 2,
    hanzi: "麻",
    meaning: bi("Hemp: write tone2", "Rami: tulis nada2"),
  },
  {
    id: "tone-ma3",
    base: "ma",
    tone: 3,
    hanzi: "马",
    meaning: bi("Horse: write tone3", "Kuda: tulis nada3"),
  },
  {
    id: "tone-ma4",
    base: "ma",
    tone: 4,
    hanzi: "骂",
    meaning: bi("Scold: write tone4", "Memarahi: tulis nada4"),
  },
  {
    id: "tone-ma0",
    base: "ma",
    tone: 0,
    hanzi: "吗",
    meaning: bi(
      "Question particle: neutral, no mark",
      "Partikel tanya: netral, tanpa tanda",
    ),
  },
  {
    id: "tone-hao3",
    base: "hao",
    tone: 3,
    hanzi: "好",
    meaning: bi("Good: vowel placement", "Baik: penempatan tanda"),
  },
  {
    id: "tone-liu4",
    base: "liu",
    tone: 4,
    hanzi: "六",
    meaning: bi(
      "Six: iu marks the last vowel",
      "Enam: iu bertanda pada vokal terakhir",
    ),
  },
  {
    id: "tone-gui4",
    base: "gui",
    tone: 4,
    hanzi: "贵",
    meaning: bi(
      "Expensive: ui marks the last vowel",
      "Mahal: ui bertanda pada vokal terakhir",
    ),
  },
  {
    id: "tone-shui3",
    base: "shui",
    tone: 3,
    hanzi: "水",
    meaning: bi("Water: ui placement", "Air: penempatan ui"),
  },
  {
    id: "tone-nv3",
    base: "nü",
    tone: 3,
    hanzi: "女",
    meaning: bi(
      "Woman: ü stays distinct from u",
      "Perempuan: ü berbeda dari u",
    ),
  },
];
export const hanziExamples = [
  ["一", "yī", "one", "satu"],
  ["二", "èr", "two", "dua"],
  ["三", "sān", "three", "tiga"],
  ["十", "shí", "ten", "sepuluh"],
  ["你", "nǐ", "you", "kamu"],
  ["好", "hǎo", "good", "baik"],
  ["我", "wǒ", "I/me", "saya"],
  ["人", "rén", "person", "orang"],
  ["大", "dà", "big (shopping unit)", "besar (unit belanja)"],
  ["小", "xiǎo", "small (shopping unit)", "kecil (unit belanja)"],
  ["中", "zhōng", "middle", "tengah"],
  ["口", "kǒu", "mouth / entrance component", "mulut / unsur pintu masuk"],
].map(([character, pinyin, en, id]) => ({
  id: "hanzi-" + character,
  character,
  pinyin,
  meaning: bi(en, id),
}));
export function vowelIndex(raw: string, tone: number) {
  const base = raw.toLowerCase().replace("u:", "ü").replace("v", "ü");
  if (tone === 0 || tone === 5) return -1;
  for (const vowel of ["a", "o", "e"])
    if (base.includes(vowel)) return base.indexOf(vowel);
  for (let i = base.length - 1; i >= 0; i--)
    if ("iuü".includes(base[i])) return i;
  throw new Error("No pinyin vowel");
}
export function markPinyin(raw: string, tone: number) {
  const base = raw.toLowerCase().replace("u:", "ü").replace("v", "ü"),
    at = vowelIndex(base, tone);
  if (at < 0) return base;
  const forms: Record<string, string[]> = {
    a: ["ā", "á", "ǎ", "à"],
    o: ["ō", "ó", "ǒ", "ò"],
    e: ["ē", "é", "ě", "è"],
    i: ["ī", "í", "ǐ", "ì"],
    u: ["ū", "ú", "ǔ", "ù"],
    ü: ["ǖ", "ǘ", "ǚ", "ǜ"],
  };
  return base.slice(0, at) + forms[base[at]][tone - 1] + base.slice(at + 1);
}
export const markPaths: Record<number, number[][][]> = {
  0: [],
  1: [
    [
      [200, 500],
      [800, 500],
    ],
  ],
  2: [
    [
      [250, 700],
      [750, 300],
    ],
  ],
  3: [
    [
      [200, 350],
      [500, 750],
      [800, 350],
    ],
  ],
  4: [
    [
      [250, 300],
      [750, 700],
    ],
  ],
};
export const inkQualification = bi(
  "Drawing checks compare approximate geometry with a reference. They can reject valid handwriting or accept a rough imitation; this is not full handwriting recognition or verified proficiency. Guided and recalled attempts are saved separately.",
  "Pemeriksaan gambar membandingkan geometri perkiraan dengan acuan. Tulisan sah bisa ditolak atau tiruan kasar diterima; ini bukan pengenalan tulisan penuh atau kemampuan terverifikasi. Percobaan dengan panduan dan dari ingatan disimpan terpisah.",
);
