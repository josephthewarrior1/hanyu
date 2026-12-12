# Android 0.5.0 verification

Final local validation passed on2026-10-14. APK0.5.0/code5 uses the existing signer and additive SQLite schema3. Library replacement confirmation is recorded separately in the delivery receipt.

Windows Node20.20.2/JBR21, compile/target36/min26, isolated Pixel8 emulator (`emulator-5556`, Android17/API37). No physical phone, acoustic-quality or human linguistic assessment is claimed.

Completed checks on the implemented source/candidate:

| Check | Actual result |
| --- | --- |
| TypeScript / ESLint | Passed |
| Vitest |40 passed:23 engine,4 providers,6 original program,4 everyday content,3 writing/audio content |
| Web production build | Passed |
| Android Gradle build / lint | Passed;0 lint errors,1 tool-version advisory |
| Java unit tests |20 passed |
| Native SQLite / decoder instrumentation |29 passed in23.899 seconds; includes all371 M4A clips decoded by Android MediaPlayer |
| Curriculum/SRS | All18 new lessons actually graded by native bridge;103 new entries inserted into review queue; repeated completion gives0 new points |
| Delayed evidence | Negative weak-listening/assisted/early-opened/reused/revision cases and positive next-day/week cases passed with injected clocks; no real elapsed learner-day claim |
| UI | Actual lesson playback gating/resume,20-item check, touch tone mark, seven-stroke mouse Hanzi draft/restart/recall, wrong iu placement, neutral/no-mark, non-drawing alternative and private message draft/save checked |
| Export recovery | Background app process deliberately killed while native file picker stayed open; restored Activity wrote144272 bytes with108 bridge attempts and6 writing attempts; no handwriting/proficiency score |
| Existing data | Initial candidate preserved every column/row of15 old SQLite tables/21 fixture rows across schema2→3; same exact final binary recheck also passed |
| Audio bytes | Existing200 clips retained byte-for-byte;371 clips generated and signal-checked,all171 additional clips played to actual native completion offline |

Evidence: `android-everyday-native-test-output.txt`, `android-everyday-upgrade-results.json`, `android-everyday-export-results.json`, `android-everyday-device-results.json` and the audio report which records171 completed clips. Earlier full PWA database/browser/security checks remain recorded in `VERIFICATION.md`; this Android work does not claim new physical-phone server verification.

The test harness originally used a5-second audio timeout, looked for a back button without its arrow, kept stale test UI state after native-only setup, and scrolled through the canvas while taking a screenshot. Those test issues were repaired without changing grading thresholds or first-attempt evidence. The rejected extra-stroke attempt remains in the disposable fixture. The export test also exposed an app lifecycle defect: its transient JSON could become empty. The native save callback now rebuilds the payload from persisted SQLite, and the process-death regression passes.

Signing certificate SHA256 remains `6670d93c8556b701b6d7f38eeeab82dce13943f4bb3ffdebb8a6de28eb22420a`; no new key was created/exported. Original generated content/speech await qualified human review. Fixed-grid drawing agreement is approximate, open messages and recordings remain unassessed, and four new forms are finite. No intermediate/expert, official HSK/CEFR, fluency or production-readiness guarantee.

Final APK:10162626 bytes; SHA256 `60e55feb14555d2f193a68ada09e93a14dcf495ba7795932fa364c564a35cc9a`. All171 playback checks completed with no WebView JavaScript errors. Final15-table/21-row upgrade comparison matches the exact APK hash.
