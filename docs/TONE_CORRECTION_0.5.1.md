# Tone-mark correction:0.5.1/code6

Independent audit found a material defect in0.5.0: the general geometry tolerance accepted a canonical horizontal first-tone mark for third tone, and a canonical third-tone caron for first tone. This was reproduced with the published source under Java21 and with the released native APK for all four third-tone targets and `ma1`. The previous tone-writing outcomes should not be treated as reliable evidence of correct mark shape.

## Corrected behavior

TONE/DRAW submissions now use `InkRules.toneAgrees`, separate from Hanzi geometry. First tone requires a near-horizontal path with limited curvature; second/fourth require opposite endpoint slopes and limited backtracking; third requires an interior lower vertex, meaningful descent/ascent and two legs. Neutral requires no mark. Placement/size guidance remains, and the selected vowel must still match. Third tone accepts one connected stroke or two joined strokes with a small gap. Ambiguous shallow marks and reversed/extra strokes are rejected. This is approximate geometry with possible false positives/negatives, not handwriting recognition, phonetic analysis or assessed proficiency.

Hanzi tolerances and data, vocabulary, curriculum, audio, SRS, points and speaking behavior are unchanged. No further curriculum work or GitHub push was performed.

## Historical records

Schema remains3; **no historical SQL row is rewritten**. Saved `ink_attempts` contain stroke coordinates, vowel choice and a session linking to the unchanged target ID. For known tone targets with valid data, current summary/duplicate feedback can deterministically recompute shape agreement. `ink.attempts.agreement` is the corrected current result; `storedAgreement` preserves the submission result, with `recalculated`, `changed` and `ruleVersion=tone-shape-v2`. The UI reports how many stored outcomes differ. New submissions store results from the corrected rule.

Exports retain raw submission history under `inkData.ink_attempts` and explain its meaning. The same export's `ink.attempts` summary supplies current rechecked outcomes. This safely re-evaluates this bounded mark geometry only; it cannot reconstruct linguistic proficiency, pronunciation or drawings never saved. Unknown targets/malformed data return no current agreement and an unavailable count rather than pretending an old result remains valid. Non-drawing spelling and Hanzi outcomes retain their existing rule.

## Actual verification

- 24 Java unit tests pass, including a25-pair canonical matrix of tones0–4 (self-match only), one/two-stroke carons, small join gap, noisy/curved/offset valid marks, shallow/ambiguous/reversed/extra-stroke negatives and existing rules.
- 31 native SQLite/decoder tests pass in16.622 seconds. All10 actual tone targets are checked against all5 canonical marks (50 combinations), alongside vowel placement, neutral, history/idempotency/data preservation, Hanzi/alternative practice and unchanged learning rules. All371 existing clips decode.
- 40 Vitest content/engine tests, typecheck, ESLint, Android asset bundling, APK/test APK build and Android lint passed. Android lint has0 errors and1 tool-version advisory.
- Actual released0.5.0 generated five false-positive outcomes; same-signer code5→6 upgrade retained all25 tables/61 rows and schema3 exactly, including original agreements, strokes, drafts, profile/favorites, lesson/review progress and points. Corrected summaries/replayed event IDs reject the five wrong shapes while retaining stored results. No historical point change.
- Actual offline WebView mouse UI rejects horizontal for third tone and caron for first, while accepting a two-stroke caron. One UI run was interrupted by the emulator's automatic System WebView package update (`killDueToPackageUpdate` in its system log); the remaining UI checks were rerun offline. This was not counted as a passing interrupted run.

Evidence: `tone-v51-reproduction.txt`, `tone-v51-device-results.json`, `tone-v51-upgrade-results.json`, `tone-v51-native-test-output.txt`; source regression suites and `android/tests/tone-correction.mjs`; screenshots in `screenshots/android-tone-fix`. Fixture rows are disposable test data, not actual learner achievements. No physical digitizer/acoustic or qualified human linguistic validation is claimed.

Existing certificate SHA256: `6670d93c8556b701b6d7f38eeeab82dce13943f4bb3ffdebb8a6de28eb22420a`. Final APK SHA256: `e6d304573862689dd7f10b6975f6bac236c991f7b158ff59775c0968e921b3af`. Install over the existing app; do not uninstall/clear data. No new key/account/paid service.
