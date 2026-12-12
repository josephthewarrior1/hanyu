import { createHash } from "node:crypto";
import { audioBytes, audioFiles } from "../android/audio/files";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { stories } from "../android/web/stories";

type Clip = {
  id: string;
  text: string;
  key: string;
  file: string;
  bytes: number;
  durationMs: number;
  sha256: string;
  modelSha256: string;
  speakerId: number;
  speaker: string;
  uses: string[];
};

const assets = "android/app/src/main/assets/";
const { clips } = JSON.parse(
  readFileSync(assets + "audio/manifest.json", "utf8"),
) as { clips: Clip[] };
const byKey = new Map(clips.map((clip) => [clip.key, clip]));
const canonical = (s: string) =>
  s.normalize("NFKC").replace(/[\s。，！？,.!?、]/g, "");
const sha = (input: Buffer | string) =>
  createHash("sha256").update(input).digest("hex");

describe("offline speech", () => {
  it("ships exactly the indexed AAC files with expected keys and hashes", () => {
    const { utterances } = JSON.parse(
      readFileSync("android/audio/utterances.json", "utf8"),
    );
    expect(
      clips.map(({ id, key, text, uses }) => ({ id, key, text, uses })),
    ).toEqual(utterances);
    expect(byKey.size).toEqual(clips.length);
    expect([...audioFiles].sort()).toEqual(
      clips.map((clip) => clip.file).sort(),
    );
    for (const clip of clips) {
      expect(clip.key).toBe(canonical(clip.text));
      expect(clip.id).toBe(sha(clip.key).slice(0, 16));
      expect(clip.file).toBe("audio/" + clip.id + ".m4a");
      const data = audioBytes(clip.file);
      expect(data.length).toBe(clip.bytes);
      expect(data.toString("ascii", 4, 8)).toBe("ftyp");
      expect(sha(data)).toBe(clip.sha256);
      expect(clip.modelSha256).toMatch(/^[0-9a-f]{64}$/);
      expect(clip.durationMs).toBeGreaterThan(200);
    }
  });

  it("covers both conversation roles, focus phrases and examples", () => {
    const audio = (text: string, use: string) => {
      const clip = byKey.get(canonical(text));
      expect(clip?.uses, text).toContain(use);
      return clip!;
    };
    for (const scene of stories) {
      const key = "story:" + scene.id + ":";
      scene.turns.forEach(({ text }, index) => {
        const clip = audio(text, key + "turn-" + index);
        expect([clip.speakerId, clip.speaker], text).toEqual(
          index % 2 === 0 ? [58, "zm_009"] : [3, "zf_001"],
        );
      });
      audio(scene.focus.text, key + "focus");
      audio(scene.example.text, key + "example");
    }
  });
});
