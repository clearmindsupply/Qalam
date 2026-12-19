# TO-30D / DESIGN / Flow writing: interaction and visual spec        v1
Program: PATH, phase FLOW (Charter amendment A-3) | Class: HARDEN | Profile: PERSONAL | Model: opus | Burn: SURGE

1. SITUATION   Read CLAUDE.md, program-file/CHARTER.md (amendment A-3 and its acceptance AF-1 to AF-6),
               program-file/baseline/MER-02-design.md and MER-02-gamify-addendum.md (the house look, motion and
               the retry rules R-51, R-52, R-55), then src/exercises/WritingExercise.tsx, src/ink/InkPad.tsx,
               src/exercises/ExplainSlip.tsx, src/exercises/ui.tsx (CheckBar) and the .write-body, .pad,
               .answer-line and .aword rules in src/styles.css. Build and open the app to see today's sentence
               writing: `npm run build`, then open dist/index.html in the system Chrome (Playwright,
               CHROME_PATH=/usr/bin/google-chrome) at 1368x912 (Cal's Surface Pro in landscape, Edge, pen) and
               390x844. A course sentence item: start a lesson's written part from the path.
               Today: the pad is laid out for one word at a time; the learner writes it, presses Check word, the
               word is spoken and set in print in the answer line above the pad, and the pad clears for the next
               word. Cal wants it to work like OneNote's ink to text: "as I write one word, it checks it, and then
               it puts it into a text to font like format ... and then I'm able to keep writing, and ... it
               announces the word that was just written."
               TO-30 (ENGINEERING) builds from your spec. TO-28 (a spike, running now) decides the word-boundary
               thresholds (pause, gap, minimum size); treat them as parameters.
2. MISSION     Write the spec TO-30 builds flow writing from, so it feels like writing on a line in a notebook
               that types itself as you go, fits the house look, and keeps every retry rule.
3. EXECUTION   Decide and specify, with reasons:
               - The writing surface for a sentence: one continuous line (guides laid out for the whole sentence
                 or a fixed word size), where each word is written to the left of the last (RTL), and what happens
                 when the line fills (scroll, line feed, or the set words sliding up into the answer line).
               - Ink to print: how a right word's ink becomes printed Naskh in place (timing, easing, where the
                 print sits, how it then joins the answer line), and the reduced-motion version (instant).
               - The pen-up wait: whether any cue shows that a check is coming (a subtle progress mark under the
                 word, for example), and that it never distracts while writing.
               - A wrong word in flow: how it is marked in place, where the explain slip and the Try again, Show
                 answer, Skip word and Continue actions sit (today's CheckBar or inline), how a pen-down on the
                 pad starts the retry (as today in W1), and that the set words stay visible.
               - The Hint (Listen and answer items, field `hint`: English of one accepted answer) and Done (the
                 words set form a complete answer and a longer accepted answer is still possible): placement,
                 labels, states.
               - Check word (manual fallback) and the settings "Check words as I write" (on by default) and
                 pause Short, Normal, Long: labels and placement in Settings.
               - Speech: each set word is spoken as it is set; the whole sentence at the end, as today.
               - Screen-reader and keyboard behaviour (live region text for each set word and miss).
               - Layout at 1368x912 and at 760 px and under (390x844), within the R-61 limits.
               Make mockups as static HTML pages built from the app's own CSS variables and fonts (or annotated
               screenshots of the current app plus drawn overlays) for: writing word 2 with word 1 set, the
               ink-to-print moment, a miss (W1), the line-full case, Hint shown, Done offered. Screenshot each at
               both sizes. Copy follows CLAUDE.md: plain, direct, sentence case, no em dashes.
4. CONSTRAINTS No code changes to the app. Keep the house look (MER-02-design.md, Nunito UI, Naskh Arabic,
               existing colours); one memorable motion, not effects everywhere. Retry rules unchanged. No agents,
               no push.
5. DELIVERABLE /home/claude/qalam/program-file/baseline/MER-02-flow-design.md, mockups under
               /home/claude/qalam/program-file/baseline/flow/ (HTML and PNG screenshots).
6. ACCEPTANCE  1. Every bullet in section 3 decided, with its reason, in terms TO-30 can build directly (sizes,
                  timings, class names or states, copy).
               2. Mockup screenshots for the six states at 1368x912 and 390x844, opened and looked at.
               3. Copy rules met; retry rules R-51, R-52, R-55 shown unchanged in the miss flow.
               4. A short list of what the spec deliberately leaves to TO-28's thresholds.
7. REPORT      /home/claude/qalam/program-file/reports/TO-30D-report.md (STATUS, FILES, EVIDENCE, LIMITS, NOT DONE).
               Return only the status line, a one-line summary, and concerns. Do not dispatch agents.
