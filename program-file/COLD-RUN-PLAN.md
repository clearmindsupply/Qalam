# Wave 3 close-out plan: cold run, blind council, FINAL IV&V, test build 5

Written 2026-12-22 by the PM under the standing loop (R-92); restored 2026-12-23 after the environment replacement. Starts when TO-42C closes and is merged (done: 614f1f6, R-137). Charter A3.2 step 7 and A3.5 wave 3.

## 1. Cold run (USER seat, opus, fresh agent, no build context): TO-51, dispatched from 614f1f6

The seat gets only the README, docs/ and the built dist/index.html at the pushed head. It does not read program-file/, src/ or the tests.

- Opens the app from disk in the system Chrome at 1368x912 (the Surface's size) and at 390x844, the way the README says to.
- Walks, as a new learner, one Alif Baa unit and one lesson from each Al-Kitaab part through every part: New words, Write, Drag and drop, Listen and write, All together, Write about it. Then Today, Review, Keep writing and Settings (Check words as I write on and off; pause Short, Normal and Long), and backup and restore.
- Writes with synthetic pen ink drawn from the course's own letter shapes at the print's width and at 0.7 and 1.3 of it, and with a slow writer's stroke order (dots after the body).
- Reports every point of friction: anything unclear, slow, wrong, or that a learner would not know how to do from the screen alone.
- Measures in the app, idle and at the load that occurs (R-132: no synthetic load), with uptime on each figure:
  - the wrong-word cost on the sentence line (a sample of wrong words written and followed at once);
  - R-87's next-word split (400 ms);
  - G1's time on a single-word pad and how often its 400 ms budget runs out (TO-42C);
  - the time to a first miss mark;
  - the first-word wait (2.1 s).
- Lists the measures that only Cal's own ink can settle, for the test-build checklist in section 4.

## 2. Blind council and security skim

- Two seats that did not build the flow line review it as Artifact A and Artifact B with author names stripped. DESIGN covers what the learner sees and hears. USER covers the cold-run walk against the charter's AF-1 to AF-9.
- SECURITY skims for: no new network calls beyond the Claude API path the app already has; the API key never written to backup, logs or dist; the mock of https://api.anthropic.com/v1/messages in every test.
- The PM rules on each point, either accepting it or sending it to a fix order.

## 2a. Council 3 fixes before test build 5 (R-152, R-153)

- TO-57 (the ك dot at 390 and the last-letter hint), then TO-58 (sentence line engine), then TO-61 (grading feedback and the single-word slip).
- TO-59 (natural answers and the XP docs) and TO-60 (security and settings) run alongside, on disjoint files.
- Section 3 starts when all five have closed.

## 3. FINAL IV&V (fresh opus agent)

- Audits the whole program against AF-1 to AF-10 and the AT criteria in CHARTER.md, every open ruling, and every stated limit (CHANGELOG Known limits; R-119, R-127, R-131, R-137 costs).
- Writes verification/FINAL-ivv.md.
- The Build Brief (BRIEF.md) opens with the PM override R-120, flagged, then the parked items and limits, and a note that R-92 to R-129 are reconstructed (DECISIONS.md, 2026-12-23).

## 4. Test build 5

- Built from the pushed head. dist/index.html is reproducible (two byte-identical builds). The Windows package is built with `npm run build:windows` if it runs on this host; otherwise the reason is stated.
- Delivery to Cal:
  - **If the Surface is connected through the Claude desktop app:** copy dist/index.html and the other changed files to the owner's project folder (R-26), staging each existing file first and checking it matches the last synced commit. Never copy .github/ or program-file/.
  - **If it is not connected:** GitHub release creation is blocked for this session type, so the build goes to Cal as a file card he can download. The CLAUDE.md release line is still an open offer to Cal.
- A one-page test checklist for Cal (PDF) lists:
  - the owner-ink measures from section 1;
  - the Known limits to watch for;
  - the narrow and wide word cases, with where they occur.
- PR #14 stays a draft. Nothing merges to main until Cal tests and approves.

## 5. After test build 5

- R-81 toolchain upgrade, in its own chore order. It must show that the scorer specs and dist behave the same.
- R-89 code-quality part 2: Q-02, Q-05 and Q-10 refactors, plus the two absolute-time tests this host cannot meet (recognize.spec:490, flow.spec:1952; R-134, R-137).
- An engine order for whichever early or wide-word cuts show up in Cal's ink (R-131 list: الثاني, المدارس, عنده, الأطفال, هناك, عندي, يستفيدون, الدرس, الموضوع, أذاكر).
- In the same engine order: the sentence line's settle after a miss found while writing (R-149: a gap over 0.6 s between strokes makes the next stroke Try again, the same on 580cb56) and N-2 (after B's cut shows a miss partway through the next word, hold its later strokes for the full pause; pin a next word written body first with a 0.8 s rest before its dots).
- Host-limited timing tests for the R-89 order also include padgate.spec:416 and flow.spec:1202 (R-149).
- In the same engine order: a cheaper fit for the shorter word in TO-56's last-letter check (R-151 MINOR-1, about 70 ms on the sentence line), measured on the Surface after Cal feels it.
- In the same order (R-155): the launcher tries the Program Files msedge.exe paths before its by-name fallback, and tools/windows/edge.go gets a basename check (RT-07).
- A layout order from council 3 (R-153): D-F6 and D-F7 at 390, D-F13, D-F15 and U-12 (the portrait pad), Done as the primary button, and U-11 (Skip labels).
- A content pass for R-132's held items: الرأيين, محاميا, قصيرا, and سنتين after قبل.
