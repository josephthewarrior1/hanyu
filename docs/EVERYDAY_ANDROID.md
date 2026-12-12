# Everyday situations and finger writing — 0.5.0

Local validation is complete:40 Vitest,20 Java unit and29 native integration tests passed, as did typecheck/lint/web and Android builds,171 new offline playback checks and the exact final-APK old-data upgrade. See ANDROID_VERIFICATION_V5.md for evidence and limits.

## Bounded learning package

Six original units cover routines/people; date/time/place; travel/directions; food/preferences; shopping/comparisons/quantities; a recent event/problem and asking for help. Each has two instructional lessons and one cumulative scenario: 18 lessons, 84 tasks, 12 dialogue variants of four to six turns, six short readings and 12 optional private-message prompts. There are 103 new unique entries/chunks, combined with the existing 82 entries into a 185-entry library. These counts are not claims of 185 distinct lexical words or complete Mandarin coverage.

Learn → Open everyday situations opens the package. Completion seeds its words into the existing local spaced-review queue. New-entry vocabulary controls play the contextual example sentence, avoiding isolated polyphonic-word synthesis. Native Java grades the declared responses; retries preserve first attempts, and each guided lesson awards local practice points at most once. Check forms and writing/messages/recordings award no points.

The new SQLite schema 3 adds `bridge_*` and `ink_*` tables. The old profile, favorites, attempts, progress, review schedules/logs, points, numeric writing and foundation/check history remain intact. This is local device evidence, separate from the optional server and server-verified XP.

## Delayed evidence

Four held-out forms contain 20 items each: 10 listening, five reading and five controlled production. Every dimension separately requires at least 80% first-attempt unhinted answers. Raw aggregate accuracy is shown but cannot compensate for weak listening. Reveals/hints remain assisted after retry.

Opening a form records whole-form and every-item exposure immediately; each actual attempt has its own timestamp. An abandoned, opened or completed form is seen, even across revisions of its stable ID. Repeats are practice only. Evidence uses the current content version.

After an initial qualifying fresh form, a distinct unseen form must **start** at least 24 hours later and on a later profile-calendar day. A third distinct unseen form must start at least seven days after the first pass **and** at least 24 hours/on a later day after the qualifying follow-up. Finishing an early-opened form late cannot satisfy these conditions. Four forms are finite; after exhausting them, new forms are needed for fresh evidence. This is a scoped app criterion, not certification, an expert level or proof of general fluency.

## Finger/mouse writing

Writing studio supplies 12 Hanzi: 一、二、三、十、你、好、我、人、大、小、中、口. The guided screen shows the glyph, stroke sequence and starting point; its grid supplies faint reference paths. Recall begins with a blank grid and a meaning/pinyin cue, without the target glyph. Revealing the reference records assistance. The original four numeric geometric guides and old writing history remain separately accessible.

Ten pinyin examples cover the four marks, neutral/no mark, a/o/e priority, `iu`/`ui` placement and distinct `ü`: mā, má, mǎ, mà, ma, hǎo, liù, guì, shuǐ, nǚ. Choose the vowel and draw its mark in the grid; neutral has no fifth mark. Undo, erase, retry and saved stroke drafts work with pointer events for finger/mouse. Stroke-end saving resumes the same target/mode. Separate non-drawing spelling practice supports keyboard/accessibility use. Tone choices in that alternative count as assisted.

The matcher compares fixed-grid stroke count/order, direction/endpoints and resampled geometry. Third-tone carons may use one connected stroke or two joined strokes. Results are labeled **reference pattern agreement** or **spelling matches**. This is approximate geometry with possible false positives/negatives, not full handwriting recognition or a proficiency score. Guided, revealed, recalled and non-drawing attempts remain distinct, with no XP.

The Hanzi paths/medians are pinned unmodified selections from [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data/tree/68d10a4b21150cae5e1ebbd223eed289cf32d90c), derived from Make Me A Hanzi/Arphic fonts. Arphic Public License, copyright, raw selected data, checksums and modification notice are supplied in source and APK. The UI exposes license/provenance. Original Latin mark patterns are CC0; the app code remains MIT. Display converts source `[x,y]` to `[x,900-y]`, preserving original stroke order.

## Privacy and limits

Private message drafts/attempts and optional recordings are local. Messages are not semantically assessed; recordings are attempted/self-check practice with no assessed pronunciation. No handwriting API, account, live AI, paid service or external upload is added. Cloud AI/email/billing/assessment remain unconfigured without approved credentials.

All content and 371 shipped speech clips are original/generated drafts checked for software/content consistency. The existing 200 audio files are retained byte-for-byte; 171 additional context clips were generated locally with the existing Kokoro/sherpa-onnx runtime. Model/runtime weights are excluded. Qualified human linguistic/acoustic review remains absent. Emulator playback/codec/input tests do not verify a physical phone speaker or digitizer.

Longer unscripted conversation, extensive reading/writing, broader vocabulary, qualified human speaking review and intermediate/expert certification remain beyond this package. The 30 earlier template lessons, ten foundation/practical modules and three older mixed forms remain available. See `EVERYDAY_PACKAGE_SCOPE.md`, `OFFLINE_AUDIO.md` and the verification records for precise coverage.

## Reproduce checks

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run android:assets`, then Gradle `assembleDebug testDebugUnitTest lintDebug assembleDebugAndroidTest` with the installed JBR21/Android SDK and existing debug keystore. Build refuses to silently create a new signing key.

`android/tests/everyday-device.mjs` uses only `emulator-5556`. `seed` records a disposable released 0.4.1 fixture; install the candidate with `adb -s emulator-5556 install -r ...`; `verify` compares every old table/column/row and plays the new flow. `continue` resumes the same active assessment after a test interruption. `audio` plays all new clips. Never point these fixture tests at a user phone. Native instrumented tests cover clock-injected next-day/week positive and negative cases; these are simulations, not actual elapsed learner study.
