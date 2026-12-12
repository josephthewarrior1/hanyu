import { _android, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const pkg = "com.hanyuflow.android",
  serial = "emulator-5556";
const d = (await _android.devices()).find((d) => d.serial() === serial);
if (!d) throw Error("Only the owned test emulator is allowed");
try {
  await d.shell(`am start -W -n ${pkg}/.MainActivity`);
  const p = await (await d.webView({ pkg })).page();
  const response = await p.evaluate(() =>
    JSON.parse(window.HanyuNative.request("export", "{}")),
  );
  expect(response.data.pending).toBe(true);
  const file = "hanyuflow-export-recovery-" + randomUUID() + ".json";
  await d.fill(
    { res: "android:id/title", clazz: "android.widget.EditText" },
    file,
  );
  const priorPid = (await d.shell(`pidof ${pkg}`)).toString().trim();
  expect(priorPid).not.toBe("");
  await d.shell(`am kill ${pkg}`);
  await expect
    .poll(async () => (await d.shell(`pidof ${pkg}`)).toString().trim(), {
      timeout: 10000,
    })
    .toBe("");
  await d.tap({ res: "android:id/button1", text: "SAVE" });
  let data, bytes;
  await expect
    .poll(
      async () => {
        try {
          bytes = await d.shell("cat /sdcard/Download/" + file);
          data = JSON.parse(bytes.toString());
          return !!data.bridgeData && !!data.inkData;
        } catch {
          return false;
        }
      },
      { timeout: 30000 },
    )
    .toBe(true);
  const restoredPid = (await d.shell(`pidof ${pkg}`)).toString().trim();
  expect(restoredPid).not.toBe(priorPid);
  expect(data.bridgeData.bridge_attempts.length).toBeGreaterThanOrEqual(108);
  expect(data.inkData.ink_attempts.length).toBeGreaterThanOrEqual(5);
  const report = {
    passed: true,
    actualFilePicker: true,
    backgroundProcessKilled: true,
    activityRestored: true,
    bytes: bytes.length,
    bridgeAttempts: data.bridgeData.bridge_attempts.length,
    inkAttempts: data.inkData.ink_attempts.length,
    unassessedWriting: !data.ink.proficiencyAssessed,
  };
  writeFileSync(
    "docs/android-everyday-export-results.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report));
} finally {
  await d.close();
}
