import { _android, expect } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const serial = "emulator-5556",
  pkg = "com.hanyuflow.android",
  adb = "C:/Users/LENOVO/AppData/Local/Android/Sdk/platform-tools/adb.exe";
const d = (await _android.devices()).find((d) => d.serial() === serial);
if (!d) throw Error("Owned emulator only");
let p;
const connect = async () => {
  p = await (await d.webView({ pkg })).page();
  p.setDefaultTimeout(20000);
};
const call = (method, data = {}) =>
  p.evaluate(
    ({ method, data }) => {
      const r = JSON.parse(
        window.HanyuNative.request(method, JSON.stringify(data)),
      );
      if (r.error) throw Error(r.error);
      return r.data;
    },
    { method, data },
  );
try {
  await d.shell(`am force-stop ${pkg}`);
  await d.shell(`am start -W -n ${pkg}/.MainActivity`);
  await connect();
  expect((await d.shell(`dumpsys package ${pkg}`)).toString()).toContain(
    "versionCode=5",
  );
  const before = JSON.parse(
      readFileSync("../LibraryPatch/everyday-before-state.json", "utf8"),
    ),
    after = await call("state"),
    legacy = { ...after };
  delete legacy.now;
  delete legacy.bridge;
  delete legacy.ink;
  expect(legacy).toEqual(before);
  expect(after.bridge.completedLessons).toBe(0);
  expect(after.ink.attempts).toHaveLength(0);
  await d.shell(`am force-stop ${pkg}`);
  writeFileSync(
    "../LibraryPatch/everyday-after.db",
    execFileSync(adb, [
      "-s",
      serial,
      "exec-out",
      "run-as",
      pkg,
      "cat",
      "databases/hanyuflow-device.db",
    ]),
  );
  const snapshot = JSON.parse(
      execFileSync(
        "python",
        [
          "android/tests/correction-fixture.py",
          "snapshot",
          "../LibraryPatch/everyday-after.db",
        ],
        { encoding: "utf8" },
      ),
    ),
    old = JSON.parse(
      readFileSync("../LibraryPatch/everyday-before-snapshot.json", "utf8"),
    );
  expect(old.version).toBe(2);
  expect(snapshot.version).toBe(3);
  for (const [name, rows] of Object.entries(old.tables))
    expect(snapshot.tables[name], name).toEqual(rows);
  const report = {
    passed: true,
    beforeSchema: 2,
    afterSchema: 3,
    oldTables: Object.keys(old.tables).length,
    oldRows: Object.values(old.tables).reduce((n, t) => n + t.rows.length, 0),
    allOldTableColumnsAndRowsEqual: true,
    finalBinary: true,
    candidateSha256: createHash("sha256")
      .update(readFileSync("android/app/build/outputs/apk/debug/app-debug.apk"))
      .digest("hex"),
    fixture:
      "Actual released0.4.1 native-graded disposable fixture; final export-fix APK installed with -r, no data clearing between versions.",
  };
  writeFileSync(
    "docs/android-everyday-upgrade-results.json",
    JSON.stringify(report, null, 2),
  );
  await d.shell(`am start -W -n ${pkg}/.MainActivity`);
  await connect();
  await p.getByRole("button", { name: "Learn", exact: true }).click();
  await p
    .getByRole("button", { name: "Open everyday situations", exact: true })
    .click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(900);
  writeFileSync(
    "screenshots/android-everyday/course.png",
    execFileSync(adb, ["-s", serial, "exec-out", "screencap", "-p"]),
  );
  await p
    .getByRole("button", {
      name: "Finger writing: Hanzi and tone marks",
      exact: true,
    })
    .click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(900);
  writeFileSync(
    "screenshots/android-everyday/writing-hub.png",
    execFileSync(adb, ["-s", serial, "exec-out", "screencap", "-p"]),
  );
  console.log(JSON.stringify(report));
} finally {
  await d.close();
}
