VERDICT: PASS WITH FINDINGS | TO-52 | round 2 (fix round 1, R-143) | confidence: high

Deliverable: wt/TO-52 7bd95ff..ba1c095 (5cecbd9, 802cb2d, ba1c095), worktree /home/claude/wt/TO-52. Checked against R-143, round 1's findings (verification/TO-52-ivv.md) and the FIX ROUND 1 section of reports/TO-52-report.md, which was read as a claim. Every result below was produced in this run. Data: verification/TO-52-r2-ivv/ (JSON and JSONL per check, specs/, shots/, tools/).

All seven round 1 findings are fixed. Credit now follows the items through TO-53's real reorder in all 363 cases tried, where 7bd95ff's places credit another item in 153 of them. Each new pin fails on the defect it names: M6 for F-1, M7 for F-4, and M8 and 7bd95ff for F-7. Static checks, both builds and all 73 browser tests in the seven specs pass. Two new findings, both MINOR. A replay of a finished Today, with every item skipped, says "Today is not done yet" under a card that says "Done for today." A leftover rule from the places era drops written credit when a later build changes a part's total.

## Round 1 findings

| Finding | Result | Evidence |
|---|---|---|
| F-1 Keep writing's positive count | FIXED | gamify.spec Keep writing writes one word with the pen after the skips and expects "Keep writing: 1 written", the praise word and keep.items 1. Round 1's M6 re-run on ba1c095 (KeepRunner.tsx:159 and :194 add 0) fails it at "Keep writing: 1 written" (M6.txt). gamify 8/8 on ba1c095. |
| F-2 older copy strips the record | FIXED | CHANGELOG Known limits and features.md Gamify name it. The statement is true: in df97194 only recordPart and Load progress call saveProgress, so an older copy strips the record when it finishes a part, as the line says (round 1 A-downgrade.jsonl shows the effect). |
| F-3 places, not items | FIXED | A part's record holds review keys (progress.ts, App.tsx:166-175, badges.ts:146-155, stored.ts:130-134). Details below. |
| F-4 two loosened assertions | FIXED | (a) xp.spec pins "41 of 120 XP" and, with the face held to 96 px, "41/120 XP", both exact. M7 (the chooser never picks the short form) fails the second (M7-short.txt). The hold is a fair pin, see below. (b) today.test pins [4, 6, 1] and the full card text; today.spec uses `${s.review}` and `${s.writing}`. The stated reason is true. In `todaySet`, 5 due tap checks plus a card and a check give 5 pen items against 7 others, so one tap item steps aside. Without the card's place it would be 6 against 6 and all 5 would stay. |
| F-5 README overstated | FIXED | README Across the app: "From this version on ... Parts you finished before this version still count as they did". True: a record with no list counts all 7 sentences of m1-l2 Write, and a skipped replay keeps 7 (F3-head-records.json `none`, `noneThenReplaySkipped`). |
| F-6 Keep writing +5 | FIXED | The CHANGELOG gives Keep writing only the praise word. True: KeepRunner never calls `rewardFinish`; only parts, rounds and Today do (App.tsx:61, :179). |
| F-7 skipped Today counted as done | FIXED (see N-1) | App.tsx:100 marks Today done only when `run.answered > 0`. Built app, 1368x912 and 390x844, a new learner and a learner with progress (F7-head.jsonl, shots F7-head-*). Every item skipped: the summary is "Today: every item skipped", has no praise word, says "Every item was skipped, so there is no XP this time, and Today is not done yet.", and gives +0. The stored day stays `done: false`. The card keeps "Today", the same counts and Start today, and so does a reload. The same session (same keys) starts again. One answer, then skips: "Today complete" with the praise word, the card shows "Today: done" / "Done for today.", and so does a reload. On 7bd95ff the same steps give "Today complete" and a done card (F7-base.jsonl). The pin fails on 7bd95ff (pin-F7-on-7bd95ff.txt, at the heading). M8, which marks a skipped Today done but keeps the new heading, fails the pin at the card (`today-card is-done`, M8-todaydone.txt). So the pin holds the behavior, not only the wording. |

### F-3 in detail

- **TO-53's real reorder.** TO-53 at 26a42a0 reorders 38 Write parts (m1-l1..l5, ak1-c1..c13, ak2-l1..l10, ak3-l1..l10). Each part's multiset of review keys is the same, and no key in the course changes (cmp.py over both trees' `itemKey` dumps). TO-53's claim holds. No letters unit is reordered.
- **Model.** I made a tree of ba1c095 code with TO-53's seven course files (alkitaab1a..3b, module1) and another of 7bd95ff code with the same files. For each of the 38 parts, a record was written through the real `recordPart` in ba1c095's item order and read back through `loadProgress`. ba1c095 stores keys, as App maps the Runner's places. 7bd95ff stores places, as its App did. There were 363 records: each writing item alone, trace only, and all but the trace.
  - ba1c095 code: `writtenIn` on TO-53's order credits exactly the written items in 363 of 363, and Sentences written is right in 363 of 363 (F3-reorder-keys.json).
  - 7bd95ff code: another item is credited in 153 of 363 (F3-reorder-places.json). For example, m1-l1 "one@0" wrote the long copy, and the trace السلام عليكم was credited. Sentences written happens to stay right, because TO-53 swaps a sentence for a sentence.
- **Records on head** (F3-head-records.json, F3-app-head.jsonl):
  - A 7bd95ff-style list of places loads as `wrote: []`: nothing written, Sentences written 0, no letters badge for ab-u2. A later replay that writes one item gives `[key]`, count 1.
  - A record with no list counts every writing item, 7 of 7. A replay keeps it.
  - Backup load gives `[]` for places and no list for none.
  - A list mixing keys and a number is read as nothing written.
  - All of this is what the report claims. Every writing key in the course passes `cleanWrote` (none has a control character; the longest is 130 characters).
- **Other readers of the record.** `writtenIn` (by key) and its two callers `sentencesWritten` and `lettersWritten`, `cleanWrote` (stored.ts, backup.ts) and `mergeWrote`. The Runner still reports places, and its only consumer, App, maps them to keys from the same `partSet` the Runner ran. No debug hook, stat or screen reads `wrote` otherwise. One position-era rule is left in `recordPart`/`mergeWrote`: N-2.

### F-4: the 96 px face

The chooser (StatsBar.tsx:238-245) compares the ghost "120 of 120 XP" with the face's `clientWidth` less its padding. The hold narrows exactly that input, so it drives the same branch a narrower bar would. The long-form assertion before it guards the other side, and M7 shows the pin catches a chooser that never shortens.

The seat's measurement is confirmed and holds wider: in a real lesson bar the drawer is 170 px at every width from 320 to 412 px (179 px at 111 XP). That leaves 150 px of room for a 101 px text, so the short form never shows there (F4-head.jsonl). It is reachable only by the hold. features.md states it as a condition ("when the long form would not fit"), which stays true.

## New findings

- [MINOR] N-1. A replay of a finished Today, with every item skipped, says Today is not done. App.tsx:104 passes `skipped={TODAY_NOT_DONE}` whatever the day's state. After Today is done (one answer), Practice again on the card or on the summary, then skipping every item, gives "Today: every item skipped" / "... and Today is not done yet." The card then says "Today: done" / "Done for today." (F7R-head.jsonl: 1368 and 390 from the card, 1368 from the summary; shots F7R-head-1368-summary-replay-skipped.jpg, F7S-head-1368-summary-replay-skipped.jpg). The stored state is right and the card is right. Only the sentence is false, on a replay path. That is why this is MINOR, like round 1's F-7. `today` is memoized when the route opens, so `today.done` alone would still be stale after the summary's Practice again.
  Fix: choose the prop from the live store at render, for example `const day = useToday(); ... skipped={day?.day === today.day && day.done ? { title: 'Today: every item skipped', note: NOTHING_ANSWERED } : TODAY_NOT_DONE}`. Pin it in today.spec: answer one, finish, Practice again (card and summary), skip all, and expect no "not done yet".

- [MINOR] N-2. A changed total still resets the written record, a rule from the places era. `recordPart` passes `prev` to `mergeWrote` only when `prev.total === total` (progress.ts:89-92). With places, that was needed. With keys it is not, since `writtenIn` already ignores keys a part no longer holds. If a later build changes a Write part's total, the next replay drops every keyed credit: m1-l2 Write goes from 7 to 0 after a replay that writes nothing. A record from before this version becomes only that run's items: 7 to 1 (F3-head-records.json `keyedTotalChange`, `legacyTotalChange`). That contradicts the CHANGELOG's "replaying it never lowers your counts". It is an undercount, never an overcount, and earned badge levels stay. No build in hand changes a total: TO-53 keeps every Write part's keys and length.
  Fix: in `recordPart`, merge with `prev` whenever `prev.wrote` is a list, whatever the total. Leave a record with no list as it is on a total change too, as at the same total. Pin both in badges.test with a replay at `total + 1`.

## Observations (no finding)

- Three New words parts hold the same writing item twice (m1-l1, m1-l2 and m1-l4 words-1: the Copy of كيف حالك, ما اسمك and من أين أنت, once for each of two cards). With keys, writing one credits both. Nothing reads written credit in New words parts: `isSentence` excludes them and letter badges read Write parts only. So no count changes. A future reader of those records should know.
- B flash: `skippedAll` now comes from `answeredN`, which is state set in the same handler as `answers.current`. By reading the code, the summary's first frame already knows. I did not re-measure frames.
- The skipped Today summary still offers "Practice again" beside Continue and Keep writing, which reads oddly for a session that is not done. This is wording only.

## CHECKS RUN

- Clean copy: `git -C /home/claude/wt/TO-52 archive ba1c095 | tar -x -C /tmp/ivv52r2`, node_modules linked to wt/FLOW. The base is the same for 7bd95ff (/tmp/ivv52r2-base, committed dist f90474b2..., round 1's head).
- `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` reported "All matched files use Prettier code style!"; `npx vitest run` gave 64 files, 841 passed (static-*.txt).
- `npm run build` twice on ba1c095: f0617ac0f327750b... both times, equal to `git show ba1c095:dist/index.html`. A fresh build of 5cecbd9 gives cf55093b56eb9b02..., equal to its committed dist. 802cb2d touches only tests/e2e/gamify.spec.ts, and its dist is 5cecbd9's (build.txt). R-129 holds: 5cecbd9 and ba1c095 touch src/ and commit dist; 802cb2d touches no src/.
- Browser specs on ba1c095, `CHROME_PATH=/usr/bin/google-chrome npx playwright test <spec> --workers=1 --shard=k/n` (specs/*.txt), 1-minute load 4.5 to 9.0 with another verifier's browser tests running, no synthetic load: today 8/8, xp 17/17, gamify 8/8, celebrate 10/10, storage 8/8, course 19/19, words 13/13. No failures, so no timing re-runs were needed.
- Pins:
  - head's today.spec on 7bd95ff's dist: the F-7 test and the new learner test fail (pin-F7-on-7bd95ff.txt).
  - Mutations on scratch copies of ba1c095, built with `vite build`, one test each: M6 fails gamify Keep writing; M7 (`setShort(false && ...)`) fails xp 390 drawer at "41/120 XP"; M8 (always `markTodayDone`) fails today F-7 at the card (M6.txt, M7-short.txt, M8-todaydone.txt).
- Scenarios on the built dist from disk, Chromium headless through Playwright with the specs' fake voices and all http(s) blocked (tools/ivv-r2.spec.ts): F-7 at 1368x912 and 390x844 on head and 7bd95ff, the F-7 replay (N-1), F-4 drawer widths from 320 to 412, and F-3 stored lists in the app. Unit models: tools/ivv-f3.test.ts (TO-53 reorder, two merged trees) and tools/ivv-head.test.ts (old and odd records on head).
- Scope:
  - `git diff 7bd95ff..ba1c095` touches none of WritingExercise.tsx, FlowLayer.tsx, src/writing/, alkitaab*.ts, alifbaa.ts, vocab*.ts, module1.ts, scorer.spec, .github or program-file.
  - Both trailers are on all three commits (`git interpret-trailers --parse`).
  - No remote ref contains 5cecbd9, 802cb2d or ba1c095, and wt/TO-52 has no upstream.
  - User-facing text added: sentence case, no em or en dashes in any added line outside dist.

## LIMITS

- This is not Edge on the Surface: Chromium headless on Linux with stand-in voices. Today's one answer is the specs' `answerOne` (a short pen stroke), which counts as an answer whether it passes or not.
- Spec timing is at the load that occurred (4.5 to 9.0 on 2 cores, shared). R-132 forbids generating load.
- The TO-53 model uses TO-53's course data in ba1c095 and 7bd95ff code, not a real merge. R-143 has TO-53 re-run badges.test, today and gamify at its merge.
- The B flash was not re-measured.
- Scratch copies (/tmp/ivv52r2, -base, -53, -m, -mb, -h, -c1, -m6, -m7, -m8, -tools) were deleted at the end. The tools and course key dumps are kept in verification/TO-52-r2-ivv/tools/. Shots: 61 JPEGs, 2.8 MB, in verification/TO-52-r2-ivv/shots/.
