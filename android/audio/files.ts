import { readFileSync, readdirSync } from "node:fs";
import { unzipSync } from "fflate";

// The old course has individual clips. Each dialogue pack is checked offline
// and unpacked into the same asset tree by Gradle at APK build time.
const base = "android/app/src/main/assets/";
const pack = unzipSync(readFileSync("android/audio/dialogues.zip"));
const original = readdirSync(base + "audio")
  .filter((f) => f.endsWith(".m4a"))
  .map((f) => "audio/" + f);
export const audioFiles = [...original, ...Object.keys(pack)];
export const audioBytes = (file: string) => {
  if (!/^audio\/[0-9a-f]{16}\.m4a$/.test(file))
    throw Error("Invalid audio path " + file);
  return pack[file] ? Buffer.from(pack[file]) : readFileSync(base + file);
};
