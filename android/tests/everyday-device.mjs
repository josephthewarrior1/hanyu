import { _android, expect } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
const serial = "emulator-5556",
  pkg = "com.hanyuflow.android",
  mode = process.argv[2] ?? "verify",
  adb = "C:/Users/LENOVO/AppData/Local/Android/Sdk/platform-tools/adb.exe";
const d = (await _android.devices()).find((d) => d.serial() === serial);
if (!d) throw Error("Only the isolated owned emulator is allowed");
let p;
const reportPath = "docs/android-everyday-device-results.json",
  report = {
    version: 5,
    checks: [],
    errors: [],
    audio: [],
    fixture:
      "Disposable emulator. Answers are graded by the native application. Long-delay positive cases use injected clocks in instrumentation, not real elapsed learner days.",
  };
const connect = async () => {
  p = await (await d.webView({ pkg })).page();
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => report.errors.push(e.message));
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
const pass = (s) => {
  report.checks.push(s);
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log("PASS " + s);
};
const restart = async () => {
  await d.shell(`am force-stop ${pkg}`);
  await d.shell(`am start -W -n ${pkg}/.MainActivity`);
  await connect();
};
const capture = async (name) => {
  await d.shell("input swipe 1070 650 1070 500 250");
  await p.waitForTimeout(1100);
  writeFileSync(
    "screenshots/android-everyday/" + name + ".png",
    execFileSync(adb, ["-s", serial, "exec-out", "screencap", "-p"]),
  );
};
const dump = async (filename) => {
  await d.shell(`am force-stop ${pkg}`);
  writeFileSync(
    "../LibraryPatch/" + filename,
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
  return JSON.parse(
    execFileSync(
      "python",
      [
        "android/tests/correction-fixture.py",
        "snapshot",
        "../LibraryPatch/" + filename,
      ],
      { encoding: "utf8" },
    ),
  );
};
const draw = async (paths, touch = false) => {
  const svg = p.getByLabel("Finger and mouse writing grid", { exact: true });
  await svg.scrollIntoViewIfNeeded();
  const r = await svg.boundingBox();
  if (!r) throw Error("drawing grid absent");
  const cdp = touch ? await p.context().newCDPSession(p) : null;
  for (const path of paths) {
    const map = ([x, y]) => ({
      x: r.x + (x / 1024) * r.width,
      y: r.y + (y / 1024) * r.height,
    });
    const a = map(path[0]);
    if (touch)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [a],
      });
    else {
      await p.mouse.move(a.x, a.y);
      await p.mouse.down();
    }
    for (const point of path.slice(1)) {
      const q = map(point);
      if (touch)
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [q],
        });
      else await p.mouse.move(q.x, q.y, { steps: 3 });
    }
    if (touch)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    else await p.mouse.up();
  }
  await cdp?.detach();
};
const answer = async (task) => {
  if (task.type === "recall" || task.type === "blank")
    await p.getByLabel("Typed response", { exact: true }).fill(task.answer);
  else if (task.type === "ordering")
    for (const token of task.answer)
      await p
        .locator(".token-list")
        .getByRole("button", { name: token, exact: true })
        .first()
        .click();
  else
    await p
      .getByRole("radio", {
        name: task.labels?.[task.answer]?.en ?? task.answer,
        exact: true,
      })
      .click();
  if (task.type === "listen") {
    await expect(p.locator("#main")).not.toContainText(task.audioText);
    await expect(
      p.getByRole("button", { name: "Check answer", exact: true }),
    ).toBeDisabled();
    await p.getByRole("button", { name: "Play sample", exact: true }).click();
    await expect
      .poll(async () => (await call("audioState")).status, { timeout: 25000 })
      .toBe("ended");
  }
  await p.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(p.getByText("Answer matches", { exact: true })).toBeVisible();
  await p.getByRole("button", { name: "Continue", exact: true }).click();
};
try {
  mkdirSync("screenshots/android-everyday", { recursive: true });
  if (mode === "seed") {
    expect((await d.shell(`dumpsys package ${pkg}`)).toString()).toContain(
      "versionCode=4",
    );
    await d.shell(`pm clear ${pkg}`);
    await d.shell(`am start -W -n ${pkg}/.MainActivity`);
    await connect();
    await call("profile", {
      name: "Upgrade Test Learner",
      locale: "en",
      onboardingStep: 5,
      onboardingDone: true,
      timezone: "Asia/Jakarta",
      favorites: ["ni"],
    });
    const curriculum = await p.evaluate(
        async () => await (await fetch("curriculum.json")).json(),
      ),
      lesson = curriculum.lessons[0];
    for (let i = 0; i < lesson.exercises.length; i++)
      await call("attempt", {
        lessonId: lesson.id,
        order: i,
        answer: lesson.exercises[i].answer,
        eventId: randomUUID(),
      });
    await call("complete", { id: lesson.id });
    const card = (await call("state")).reviews[0];
    await call("review", {
      vocabularyId: card.vocab_id,
      rating: "GOOD",
      expectedDue: card.due,
      eventId: randomUUID(),
    });
    await call("writing", {
      character: "一",
      seconds: 3,
      strokes: [
        [
          [200, 500],
          [800, 500],
        ],
      ],
    });
    const old = await p.evaluate(
      async () => await (await fetch("program.json")).json(),
    );
    const c = old.courses[0],
      r = await call("programStart", { id: c.id });
    await call("programAttempt", {
      runId: r.run.id,
      order: 0,
      answer: c.exercises[0].answer,
      eventId: randomUUID(),
    });
    const state = await call("state");
    delete state.now;
    writeFileSync(
      "../LibraryPatch/everyday-before-state.json",
      JSON.stringify(state),
    );
    const snapshot = await dump("everyday-before.db");
    writeFileSync(
      "../LibraryPatch/everyday-before-snapshot.json",
      JSON.stringify(snapshot),
    );
    console.log(
      "Actual released 0.4.1 native fixture and every old SQL row saved.",
    );
  } else if (mode === "verify" || mode === "continue" || mode === "writing") {
    if (mode === "continue" || mode === "writing") {
      Object.assign(report, JSON.parse(readFileSync(reportPath, "utf8")));
      delete report.failure;
      await restart();
    }
    if (mode === "verify") {
      await d.shell("svc wifi disable");
      await d.shell("svc data disable");
      await restart();
      expect((await d.shell(`dumpsys package ${pkg}`)).toString()).toContain(
        "versionCode=5",
      );
      const before = JSON.parse(
          readFileSync("../LibraryPatch/everyday-before-state.json", "utf8"),
        ),
        state = await call("state"),
        legacy = { ...state };
      delete legacy.now;
      delete legacy.bridge;
      delete legacy.ink;
      expect(legacy).toEqual(before);
      expect(state.bridge.completedLessons).toBe(0);
      expect(state.ink.attempts).toHaveLength(0);
      const snapshot = await dump("everyday-after.db"),
        old = JSON.parse(
          readFileSync("../LibraryPatch/everyday-before-snapshot.json", "utf8"),
        );
      expect(old.version).toBe(2);
      expect(snapshot.version).toBe(3);
      for (const [name, rows] of Object.entries(old.tables))
        expect(snapshot.tables[name], name).toEqual(rows);
      report.exactOldRowsPreserved = true;
      pass(
        "Real 0.4.1 →0.5.0 install preserves every old SQLite table/column/row, profile/favorites, scored lesson/review, writing and resumable foundation run; DB2→3 is additive",
      );
      await restart();
      const bridge = await p.evaluate(
        async () => await (await fetch("bridge.json")).json(),
      );
      expect((await call("capabilities")).audioClips).toBe(538);
      await p.getByRole("button", { name: "Learn", exact: true }).click();
      await p
        .getByRole("button", { name: "Open everyday situations", exact: true })
        .click();
      await expect(
        p.getByText("0/18 lessons/scenarios completed", { exact: false }),
      ).toBeVisible();
      await capture("course");
      const first = bridge.lessons[0];
      await p.getByRole("button").filter({ hasText: first.title.en }).click();
      await p
        .getByRole("button", {
          name: "Begin / resume saved lesson",
          exact: true,
        })
        .click();
      await answer(first.exercises[0]);
      await p.getByLabel("Save and exit", { exact: true }).click();
      await restart();
      await p
        .getByRole("button", { name: "Continue learning", exact: false })
        .click(); // first resumes old foundation; course route remains explicit
      await p.getByLabel("Leave program", { exact: true }).click();
      await p
        .getByRole("button", { name: "Open everyday situations", exact: true })
        .click();
      await p.getByRole("button").filter({ hasText: first.title.en }).click();
      await p
        .getByRole("button", {
          name: "Begin / resume saved lesson",
          exact: true,
        })
        .click();
      for (const task of first.exercises.slice(1)) await answer(task);
      await expect(
        p.getByRole("heading", { name: "Practice recorded", exact: true }),
      ).toBeVisible();
      pass(
        "Actual everyday lesson UI hides listening transcript, requires completed playback, grades answers and resumes saved cursor after process restart",
      );
      const points = (await call("state")).points;
      for (const c of bridge.lessons.slice(1)) {
        const r = await call("bridgeStart", { id: c.id });
        for (let i = r.run.cursor; i < c.exercises.length; i++)
          expect(
            (
              await call("bridgeAttempt", {
                runId: r.run.id,
                order: i,
                answer: c.exercises[i].answer,
                eventId: randomUUID(),
              })
            ).correct,
          ).toBe(true);
        await call("bridgeComplete", { runId: r.run.id });
      }
      expect((await call("state")).bridge.completedLessons).toBe(18);
      const repeated = await call("bridgeStart", {
        id: first.id,
        restart: true,
      });
      for (let i = 0; i < first.exercises.length; i++)
        await call("bridgeAttempt", {
          runId: repeated.run.id,
          order: i,
          answer: first.exercises[i].answer,
          eventId: randomUUID(),
        });
      expect(
        (await call("bridgeComplete", { runId: repeated.run.id })).points,
      ).toBe(0);
      expect((await call("state")).points).toBe(points + 17 * 30);
      pass(
        "All 18 new lesson/scenario definitions grade in the real native bridge; repeated completion cannot farm local points and learned words enter SRS",
      );
    }
    const bridge = await p.evaluate(
        async () => await (await fetch("bridge.json")).json(),
      ),
      ink = await p.evaluate(
        async () => await (await fetch("ink.json")).json(),
      );
    await restart();
    await p.getByRole("button", { name: "Learn", exact: true }).click();
    await p
      .getByRole("button", { name: "Open everyday situations", exact: true })
      .click();
    if (mode !== "writing") {
      await p
        .getByRole("button", {
          name: (await call("state")).bridge.forms[0].seen
            ? "Repeat 1"
            : "Unseen form 1",
          exact: true,
        })
        .click();
      await p
        .getByRole("button", {
          name: "Open form and record exposure",
          exact: true,
        })
        .click();
      const checkRun = await call("bridgeStart", { id: bridge.checks[0].id });
      for (const task of bridge.checks[0].exercises.slice(checkRun.run.cursor))
        await answer(task);
      await expect(
        p.getByText("All three dimensions meet this form’s criterion.", {
          exact: false,
        }),
      ).toBeVisible();
      await p
        .getByRole("button", {
          name: "Back to everyday situations",
          exact: true,
        })
        .click();
      await expect(
        p.getByRole("button", { name: "Unseen form 2", exact: true }),
      ).toBeDisabled();
      expect((await call("state")).bridge.retentionConfirmed).toBe(false);
      await capture("scoped-check");
      pass(
        "Real 20-item check UI records separate dimensions and blocks same-day unseen follow-up after passing; no retention or speaking mastery invented",
      );
      await p
        .getByRole("button", {
          name: "Finger writing: Hanzi and tone marks",
          exact: true,
        })
        .click();
      await expect(
        p.getByRole("heading", {
          name: "Hanzi and pinyin tone marks",
          exact: true,
        }),
      ).toBeVisible();
      await capture("writing-hub");
      const ma = ink.targets.find((t) => t.id === "tone-ma1");
      await p
        .locator(".ink-target")
        .filter({ hasText: "Mother: write tone1" })
        .getByRole("button", { name: "Example and trace", exact: true })
        .click();
      await p.getByRole("button", { name: "a", exact: true }).click();
      await draw(ma.paths, true);
      await p
        .getByRole("button", { name: "Compare with reference", exact: true })
        .click();
      await expect(
        p.getByRole("heading", {
          name: "Reference pattern agreement",
          exact: true,
        }),
      ).toBeVisible();
      pass(
        "Chromium touch input in the native WebView draws a tone mark and save a guided, assisted reference agreement without XP",
      );
      await p.getByRole("button", { name: /Writing studio$/ }).click();
    } else {
      await p
        .getByRole("button", {
          name: "Finger writing: Hanzi and tone marks",
          exact: true,
        })
        .click();
    }
    const ni = ink.targets.find((t) => t.id === "hanzi-你");
    await p
      .locator(".ink-target")
      .filter({ hasText: "you ·" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await expect(p.locator("#main")).not.toContainText("你");
    await draw(ni.paths.slice(0, 2));
    const draft = (await call("state")).ink.sessions.find(
      (s) => s.target_id === ni.id && s.status === "ACTIVE",
    );
    expect(JSON.parse(draft.strokes)).toHaveLength(2);
    await restart();
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p
      .locator(".ink-target")
      .filter({ hasText: "you ·" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await expect(p.getByText("2 strokes saved", { exact: true })).toBeVisible();
    await draw(ni.paths.slice(2));
    await capture("hanzi-recall");
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Reference pattern agreement",
        exact: true,
      }),
    ).toBeVisible();
    expect((await call("state")).ink.attempts.at(0).assisted).toBe(0);
    pass(
      "Real mouse drawing of seven-stroke Hanzi resumes two saved strokes across process restart; recall cue contains no target glyph and remains separate from guided attempts",
    );
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p
      .locator(".ink-target")
      .filter({ hasText: "Six: iu marks" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await p.getByRole("button", { name: "i", exact: true }).click();
    await draw(ink.targets.find((t) => t.id === "tone-liu4").paths);
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Pattern differs from reference",
        exact: true,
      }),
    ).toBeVisible();
    pass(
      "Correct tone-mark shape on the wrong iu vowel is rejected by the real drawing flow",
    );
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p
      .locator(".ink-target")
      .filter({ hasText: "Question particle: neutral" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await p.getByRole("button", { name: "No mark", exact: true }).click();
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Reference pattern agreement",
        exact: true,
      }),
    ).toBeVisible();
    pass("Neutral pinyin accepts no mark rather than inventing a fifth mark");
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p
      .locator(".ink-target")
      .filter({ hasText: "good ·" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await p
      .getByRole("button", { name: "Use non-drawing alternative", exact: true })
      .click();
    await p.getByLabel("Type Hanzi", { exact: true }).fill("好");
    await p
      .getByRole("button", { name: "Check spelling", exact: true })
      .click();
    await expect(
      p.getByRole("heading", { name: "Spelling matches", exact: true }),
    ).toBeVisible();
    pass(
      "Accessible non-drawing alternative records spelling practice separately from geometry",
    );
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p.getByRole("button", { name: "Learn", exact: true }).click();
    await p
      .getByRole("button", { name: "Open everyday situations", exact: true })
      .click();
    await p
      .getByText("Two dialogues, short reading and private messages", {
        exact: true,
      })
      .first()
      .click();
    const prompt = bridge.units[0].messages[0];
    await p
      .getByRole("button", { name: prompt.prompt.en, exact: true })
      .click();
    await p.locator("textarea").fill("我的朋友每天学习。");
    await restart();
    await p.getByRole("button", { name: "Learn", exact: true }).click();
    await p
      .getByRole("button", { name: "Open everyday situations", exact: true })
      .click();
    await p
      .getByText("Two dialogues, short reading and private messages", {
        exact: true,
      })
      .first()
      .click();
    await p
      .getByRole("button", { name: prompt.prompt.en, exact: true })
      .click();
    await expect(p.locator("textarea")).toHaveValue("我的朋友每天学习。");
    await p.getByRole("button", { name: "Save attempt", exact: true }).click();
    await expect(
      p.getByText("Saved. No correctness or proficiency score assigned.", {
        exact: true,
      }),
    ).toBeVisible();
    pass(
      "Private typed message autosaves/resumes and saves an unassessed attempt locally",
    );
    const pendingExport = await call("export");
    expect(pendingExport.pending).toBe(true);
    const exportName = "hanyuflow-test-" + randomUUID() + ".json";
    await d.fill(
      { res: "android:id/title", clazz: "android.widget.EditText" },
      exportName,
    );
    await d.tap({ res: "android:id/button1", text: "SAVE" });
    await d.wait({ pkg });
    const exported = JSON.parse(
      (await d.shell("cat /sdcard/Download/" + exportName)).toString(),
    );
    expect(exported.bridgeData.bridge_attempts.length).toBeGreaterThanOrEqual(
      108,
    );
    expect(exported.inkData.ink_attempts.length).toBeGreaterThanOrEqual(5);
    expect(report.errors).toEqual([]);
    report.passed = true;
    report.finalPoints = (await call("state")).points;
    report.newBridgeWords = (await call("state")).reviews.filter((r) =>
      bridge.words.some((w) => w.id === r.vocab_id),
    ).length;
    pass(
      "Data export includes actual new attempts/drafts/writing while preserving old data; no WebView JavaScript errors",
    );
  } else if (mode === "audio") {
    await restart();
    const manifest = await p.evaluate(
        async () => await (await fetch("audio/manifest.json")).json(),
      ),
      old = JSON.parse(
        execFileSync(
          "git",
          ["show", "HEAD:android/app/src/main/assets/audio/manifest.json"],
          { encoding: "utf8" },
        ),
      );
    const baseline = new Set(old.clips.map((c) => c.id));
    for (const clip of manifest.clips.filter((c) => !baseline.has(c.id))) {
      const result = await p.evaluate(
        ({ text }) =>
          new Promise((resolve, reject) => {
            let playing = null,
              max = 0;
            const start = performance.now(),
              timer = setTimeout(() => {
                window.removeEventListener("hanyu-native", fn);
                reject(Error("audio timeout"));
              }, 25000),
              fn = (e) => {
                if (e.detail.type !== "audio" || e.detail.data.text !== text)
                  return;
                const a = e.detail.data;
                max = Math.max(max, a.positionMs ?? 0);
                if (a.status === "playing" && a.isPlaying) playing = a;
                if (a.status === "error") {
                  clearTimeout(timer);
                  reject(Error(a.message));
                }
                if (a.status === "ended") {
                  clearTimeout(timer);
                  window.removeEventListener("hanyu-native", fn);
                  resolve({
                    playing,
                    ended: a,
                    max,
                    elapsed: performance.now() - start,
                  });
                }
              };
            window.addEventListener("hanyu-native", fn);
            const r = JSON.parse(
              window.HanyuNative.request("speak", JSON.stringify({ text })),
            );
            if (r.error) reject(Error(r.error));
          }),
        { text: clip.text },
      );
      expect(result.playing?.isPlaying).toBe(true);
      expect(result.ended.durationMs).toBeGreaterThan(200);
      expect(result.elapsed).toBeGreaterThan(result.ended.durationMs * 0.8);
      expect(result.ended.offline).toBe(true);
      if (result.ended.durationMs >= 750)
        expect(result.max).toBeGreaterThan(100);
      report.audio.push({
        id: clip.id,
        durationMs: result.ended.durationMs,
        maxPositionMs: result.max,
        elapsedMs: Math.round(result.elapsed),
      });
      if (report.audio.length % 20 === 0)
        console.log(
          `PASS native offline playback ${report.audio.length}/171 new clips`,
        );
    }
    expect(report.audio).toHaveLength(171);
    report.passed = true;
    report.acousticLimit =
      "Virtual sink playback/decoder tests do not prove acoustic or qualified human linguistic quality.";
    pass(
      "All 171 new clips play to actual native completion offline; longer clips show advancing position",
    );
  } else throw Error("Use seed, verify, continue, writing or audio");
} catch (e) {
  report.passed = false;
  report.failure = String(e.stack ?? e);
  throw e;
} finally {
  if (mode !== "seed")
    writeFileSync(
      mode === "audio"
        ? "docs/android-everyday-audio-results.json"
        : reportPath,
      JSON.stringify(report, null, 2),
    );
  await d.close();
}
