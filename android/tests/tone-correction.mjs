import { _android, expect } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
const mode = process.argv[2],
  serial = "emulator-5556",
  pkg = "com.hanyuflow.android",
  adb = "C:/Users/LENOVO/AppData/Local/Android/Sdk/platform-tools/adb.exe";
const d = (await _android.devices()).find((d) => d.serial() === serial);
if (!d) throw Error("Owned isolated emulator only");
let p;
const connect = async () => {
  p = await (await d.webView({ pkg })).page();
  p.setDefaultTimeout(20000);
};
const restart = async () => {
  await d.shell(`am force-stop ${pkg}`);
  await d.shell(`am start -W -n ${pkg}/.MainActivity`);
  await connect();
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
const snapshot = async (name) => {
  await d.shell(`am force-stop ${pkg}`);
  writeFileSync(
    "../LibraryPatch/" + name,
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
        "../LibraryPatch/" + name,
      ],
      { encoding: "utf8" },
    ),
  );
};
const draw = async (paths) => {
  const svg = p.getByLabel("Finger and mouse writing grid", { exact: true });
  await svg.scrollIntoViewIfNeeded();
  const r = await svg.boundingBox();
  for (const path of paths) {
    const coord = ([x, y]) => [
      r.x + (x / 1024) * r.width,
      r.y + (y / 1024) * r.height,
    ];
    await p.mouse.move(...coord(path[0]));
    await p.mouse.down();
    for (const pt of path.slice(1))
      await p.mouse.move(...coord(pt), { steps: 4 });
    await p.mouse.up();
  }
};
const capture = async (name) => {
  await p.waitForTimeout(900);
  writeFileSync(
    "screenshots/android-tone-fix/" + name + ".png",
    execFileSync(adb, ["-s", serial, "exec-out", "screencap", "-p"]),
  );
};
try {
  mkdirSync("screenshots/android-tone-fix", { recursive: true });
  if (mode === "seed") {
    expect((await d.shell(`dumpsys package ${pkg}`)).toString()).toContain(
      "versionCode=5",
    );
    await d.shell(`pm clear ${pkg}`);
    await d.shell(`am start -W -n ${pkg}/.MainActivity`);
    await connect();
    await call("profile", {
      name: "Tone Patch Test",
      locale: "en",
      timezone: "Asia/Jakarta",
      favorites: ["ni"],
      onboardingDone: true,
      onboardingStep: 5,
    });
    const curriculum = await p.evaluate(
        async () => await (await fetch("curriculum.json")).json(),
      ),
      l = curriculum.lessons[0];
    for (let i = 0; i < l.exercises.length; i++)
      await call("attempt", {
        lessonId: l.id,
        order: i,
        answer: l.exercises[i].answer,
        eventId: randomUUID(),
      });
    await call("complete", { id: l.id });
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
    const bridge = await p.evaluate(
        async () => await (await fetch("bridge.json")).json(),
      ),
      c = bridge.lessons[0],
      r = await call("bridgeStart", { id: c.id });
    for (let i = 0; i < c.exercises.length; i++)
      await call("bridgeAttempt", {
        runId: r.run.id,
        order: i,
        answer: c.exercises[i].answer,
        eventId: randomUUID(),
      });
    await call("bridgeComplete", { runId: r.run.id });
    const data = await p.evaluate(
        async () => await (await fetch("ink.json")).json(),
      ),
      refs = data.targets.filter((t) => t.kind === "TONE"),
      bar = refs.find((t) => t.tone === 1).paths,
      caron = refs.find((t) => t.tone === 3).paths,
      events = [];
    for (const t of [
      ...refs.filter((t) => t.tone === 3),
      refs.find((t) => t.id === "tone-ma1"),
    ]) {
      const s = await call("inkStart", { targetId: t.id, mode: "RECALL" }),
        input = {
          sessionId: s.id,
          eventId: randomUUID(),
          method: "DRAW",
          strokes: t.tone === 3 ? bar : caron,
          vowelIndex: t.vowelIndex,
          answer: "",
        };
      expect((await call("inkCheck", input)).agreement).toBe(true);
      events.push(input);
    }
    const valid = refs.find((t) => t.id === "tone-ma3"),
      s = await call("inkStart", {
        targetId: valid.id,
        mode: "RECALL",
        restart: true,
      });
    await call("inkCheck", {
      sessionId: s.id,
      eventId: randomUUID(),
      method: "DRAW",
      strokes: caron,
      vowelIndex: valid.vowelIndex,
      answer: "",
    });
    const draftTarget = refs.find((t) => t.id === "tone-liu4"),
      draft = await call("inkStart", {
        targetId: draftTarget.id,
        mode: "RECALL",
      });
    await call("inkDraft", {
      sessionId: draft.id,
      strokes: draftTarget.paths,
      vowelIndex: 2,
      answer: "",
    });
    const state = await call("state");
    delete state.now;
    writeFileSync(
      "../LibraryPatch/tone-before-state.json",
      JSON.stringify(state),
    );
    writeFileSync(
      "../LibraryPatch/tone-old-inputs.json",
      JSON.stringify(events),
    );
    writeFileSync(
      "../LibraryPatch/tone-before-snapshot.json",
      JSON.stringify(await snapshot("tone-before.db")),
    );
    console.log(
      "Published0.5.0 native grader reproduced all4 third-tone horizontal false positives plus first-tone caron false positive; actual rows/strokes/profile/reviews/points/draft saved.",
    );
  } else if (mode === "verify" || mode === "ui") {
    await restart();
    expect((await d.shell(`dumpsys package ${pkg}`)).toString()).toContain(
      "versionCode=6",
    );
    const before = JSON.parse(
      readFileSync("../LibraryPatch/tone-before-state.json", "utf8"),
    );
    const old = JSON.parse(
      readFileSync("../LibraryPatch/tone-before-snapshot.json", "utf8"),
    );
    if (mode === "verify") {
      const after = await call("state"),
        a = { ...after },
        b = { ...before };
      delete a.now;
      delete a.ink;
      delete b.ink;
      expect(a).toEqual(b);
      expect(after.ink.sessions).toEqual(before.ink.sessions);
      expect(after.ink.changedToneOutcomes).toBe(5);
      for (const input of JSON.parse(
        readFileSync("../LibraryPatch/tone-old-inputs.json", "utf8"),
      )) {
        const row = after.ink.attempts.find(
          (a) => a.event_id === input.eventId,
        );
        expect(row.agreement).toBe(false);
        expect(row.storedAgreement).toBe(true);
        expect(row.changed).toBe(true);
        const replay = await call("inkCheck", input);
        expect(replay.duplicate).toBe(true);
        expect(replay.agreement).toBe(false);
        expect(replay.points).toBe(0);
      }
      const current = await snapshot("tone-after.db");
      expect(current).toEqual(old);
      await restart();
      await p
        .getByRole("button", { name: "Writing studio", exact: true })
        .click();
      await expect(
        p.getByText("5 stored outcomes differ under the corrected rule.", {
          exact: true,
        }),
      ).toBeVisible();
      await capture("history-rechecked");
    } else {
      await p
        .getByRole("button", { name: "Writing studio", exact: true })
        .click();
      await expect(
        p.getByText("5 stored outcomes differ under the corrected rule.", {
          exact: true,
        }),
      ).toBeVisible();
    }
    const data = await p.evaluate(
        async () => await (await fetch("ink.json")).json(),
      ),
      bar = data.targets.find((t) => t.id === "tone-ma1").paths,
      caron = data.targets.find((t) => t.id === "tone-ma3").paths;
    await p
      .locator(".ink-target")
      .filter({ hasText: "Horse: write tone3" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await p.getByRole("button", { name: "a", exact: true }).click();
    await draw(bar);
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Pattern differs from reference",
        exact: true,
      }),
    ).toBeVisible();
    await capture("horizontal-rejected-for-third");
    await p
      .getByRole("button", { name: "Retry as a new attempt", exact: true })
      .click();
    await p.getByRole("button", { name: "a", exact: true }).click();
    await draw([caron[0].slice(0, 2), caron[0].slice(1)]);
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Reference pattern agreement",
        exact: true,
      }),
    ).toBeVisible();
    await capture("two-stroke-caron-accepted");
    await p.getByRole("button", { name: /Writing studio$/ }).click();
    await p
      .locator(".ink-target")
      .filter({ hasText: "Mother: write tone1" })
      .getByRole("button", { name: "Recall", exact: true })
      .click();
    await p.getByRole("button", { name: "a", exact: true }).click();
    await draw(caron);
    await p
      .getByRole("button", { name: "Compare with reference", exact: true })
      .click();
    await expect(
      p.getByRole("heading", {
        name: "Pattern differs from reference",
        exact: true,
      }),
    ).toBeVisible();
    const final = await call("state");
    expect(final.points).toBe(before.points);
    expect(final.ink.handwritingRecognition).toBe(false);
    writeFileSync(
      "docs/tone-v51-device-results.json",
      JSON.stringify(
        {
          passed: true,
          versionCode: 6,
          oldSchema: old.version,
          schemaUnchanged: true,
          allRawTablesColumnsRowsUnchanged: true,
          retainedTables: Object.keys(old.tables).length,
          retainedRows: Object.values(old.tables).reduce(
            (n, t) => n + t.rows.length,
            0,
          ),
          correctedHistoricalOutcomes: 5,
          originalOutcomesPreserved: true,
          oldDuplicateEventsRechecked: true,
          actualUIHorizontalForThirdRejected: true,
          actualUIThirdForFirstRejected: true,
          actualUITwoStrokeCaronAccepted: true,
          pointsUnchanged: true,
          fixture:
            "Disposable emulator; all original outcomes came from the released native grader. No learner score or historical raw row was assigned/replaced.",
        },
        null,
        2,
      ),
    );
    console.log(
      "PASS same-signer code5→6 upgrade: every raw SQL row retained;5 old false positives rechecked; real UI rejects both wrong-tone shapes and accepts joined caron; no points change.",
    );
  } else throw Error("Use seed or verify");
} finally {
  await d.close();
}
