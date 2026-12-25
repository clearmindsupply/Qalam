# TO-60 report: key field, CI sink grep, default network block, launcher, pause times

STATUS: DONE WITH LIMITS. All five items landed with tests that fail on d6b97e6 and pass at head. tsc, eslint,
prettier, vitest (859/859) and the build are green, and dist equals a fresh build at every commit. All 438 browser tests
in 23 spec files pass at head. Under load, 20 timing assertions failed on the first pass; reruns cleared them, and
d6b97e6 fails the same way at the same load. Limits: the launcher was checked by emulation, not on Windows. When no App
Paths value passes the new check, the by-name fallback the order keeps still runs whatever App Paths names, as before.

Branch wt/TO-60 from d6b97e6, 6 commits, head 6a43605, not pushed. .github/ and the worktree's program-file/ are
untouched. Evidence and tools are in reports/TO-60-data/ (README.md indexes them, PROGRESS.txt logs what ran when).
Host: 2 cores shared with two other seats, load 0.3 to 17 during the run, one host restart at about 04:03 UTC, no
synthetic load.

## Commits (oldest first)

- 8c46f38 chore(security): run CI's T-08 sink check in npm run check (SK3-02)
- 3f588aa feat(settings): show the pause times on Pause before checking (D-F16)
- e51a9e3 fix(security): keep the typed Claude key out of the page's HTML (SK3-01)
- 759df1c test(security): block the network by default in both test runners (SK3-03)
- b0dce5b fix(launcher): start the Edge App Paths names only if it is msedge.exe (RT-07)
- 6a43605 fix(settings): keep each pause time on one line at 390 px. My 390 px screenshot of E showed "Short (0.7" over
  "s)"; a no-break space fixes it.

## FILES

- src/screens/Settings.tsx
- src/main.test.ts
- src/test-setup.ts (new)
- src/test-setup.test.ts (new)
- vitest.config.ts
- playwright.config.ts
- tests/e2e/storage.spec.ts
- tests/e2e/network.spec.ts (new)
- tests/e2e/flow.spec.ts (the AF-5 settings test only)
- tools/check-sinks.mjs (new)
- package.json
- Open Qalam.cmd
- dist/index.html
- CHANGELOG.md
- CONTRIBUTING.md
- docs/features.md
- docs/data-and-privacy.md

## EVIDENCE per criterion

1. **A (SK3-01).** The key field is now uncontrolled. A ref and a layout effect set `el.value` from memory; there is no
   `value` or `defaultValue` prop.
   - New storage.spec test: types a dummy key, then checks it hidden, shown, hidden again, and after leaving Settings
     and coming back. In none of these does the key appear in the value attribute, `outerHTML`, `page.content()` or a
     CDP `Page.captureSnapshot` MHTML (quoted-printable decoded).
   - Head: passes (A/keytest-on-head.txt).
   - d6b97e6's dist: fails 13 assertions, every place in every state (A/keytest-on-base.txt). keyprobe-*.json agrees.
     On d6b97e6, the raw MHTML check alone missed the key because a soft line break split it; the decoded check
     caught it.
   - Key handling is otherwise unchanged: storage 9/9, freewrite 3/3, compose 4/4, retry 11/11.
2. **B (SK3-02).** src/main.test.ts:14 now uses `replaceChildren`.
   - `npm run check:sinks` (tools/check-sinks.mjs) runs first in `npm run check`. It searches all of src/ with CI's
     exact pattern, is written in Node so it also runs on Windows, and stops if CI's step stops holding that pattern.
   - Head: the script finds 0 sinks (rc 0), and CI's own grep returns rc 1, which passes.
   - d6b97e6: both report src/main.test.ts:14 and fail (B/sinks-head-vs-base.txt).
   - A planted sink stops `npm run check` before typecheck (B/check-stops-on-sink.txt).
3. **C (SK3-03).** No spec was edited.
   - Playwright: `use.proxy` is set to `http://127.0.0.1:9` in playwright.config.ts, and Playwright sends loopback
     through it as well. Every unmocked http(s) or ws request fails with ERR_PROXY_CONNECTION_FAILED, and route mocks
     answer first.
   - Vitest: src/test-setup.ts makes `fetch` reject and `XMLHttpRequest` and `WebSocket` throw. A test's own
     `vi.stubGlobal` still wins, and `vi.unstubAllGlobals` restores the refusing fetch.
   - Guard tests: network.spec 2/2 and test-setup.test 3/3 at head. On d6b97e6 the block tests fail because a local
     server answered 200 (C/*-guard-*).
   - A careless test that types a dummy key and clicks Test connection with no mock fails the run in both runners.
     The API request never left (C/*-unmocked-fails-run.txt).
   - Every spec passes; see Specs.
4. **D (RT-07).** Open Qalam.cmd now reads App Paths itself, HKLM first, then HKCU. It starts a value only if it is a
   full drive path whose file name is msedge.exe and the file exists. Otherwise it starts Edge by name, then falls back
   to the default browser, as before.
   - How this was checked without Windows (D/launcher-check.txt): static checks first (CRLF kept, nothing cmd would act
     on inside the PowerShell string, the same --app argument, every other line unchanged).
   - Then the PowerShell line of the head file and of d6b97e6's file ran under PowerShell 7.4.6 on Linux, with the
     registry, file system and Start-Process mocked, over 13 cases.
   - Wherever d6b97e6 opened Edge, head opens the same Edge with the same file URL.
   - Where HKLM names Edge and HKCU another exe, head opens HKLM's Edge.
5. **E (D-F16).** The labels "Short (0.7 s)", "Normal (1.2 s)" and "Long (2 s)" are built from `PAUSE_MS`, the same
   constant `boundaryPolicy` uses; no time is typed in Settings.tsx.
   - The note "Longer gives you more time to add dots and hamza." sits under the choice.
   - The AF-5 test checks the exact labels and checks them against the page's own `boundaryPolicy(p).pauseMs` (E/).
     E/ also has screenshots at 1368 and 390 px.
   - docs/features.md and the CHANGELOG (Unreleased) are updated.
6. **Checks and specs.**
   - At 6a43605: check:sinks, tsc, eslint . and prettier --check . all rc 0; vitest 859/859 (static-head.txt).
   - dist equals a fresh build at all 6 commits (distcheck.txt).
   - The storage, freewrite, compose, retry, words, writing and flow specs are green at --workers=1 in slices (Specs).

## Specs (--workers=1, slices, one browser lane at a time)

All 438 tests in 23 files pass at head (specs/h1-*, h2-*, plus reruns h1r-*, h2r-*, h1-flow-4b/4c and words in 3 shards).

The first pass ran at load 8.8 to 17 and had these failures:

- 20 flow tests failed, all on timing assertions: a word set within 400 ms, a wait line within its time, or an element
  that appeared too late. 14 passed on rerun at load 0.3 to 7.
- The other 6 (4 tests) passed twice each in back-to-back A/B runs at load 4.9 to 6.6. In the same runs d6b97e6 failed
  the لا هذا كتاب test 3 times in 4, at 400.2 to 406.6 ms (specs/ab-*).
- 4 other first-pass failures passed on rerun:
  - freewrite and writing: 30 s test timeouts.
  - recognize: a CPU-time limit (256.5 ms against 250); its 5 serial tests after it did not run.
  - wrote: the recognizer state was "silent", not "running", at pen-down.
- Some slices ran into my own 590 s per-slice cap. words was rerun in 3 shards. Flow shard 4's tests 7 and 8 were never
  reached, so they ran separately, and tests 1 to 6 again in full.

Slices before 6a43605 ran on dist 17f5e794. That dist differs from the final one only by the no-break space in the pause
labels.

## LIMITS

- **D.** Windows PowerShell 5.1 and cmd.exe were not run, only PowerShell 7 with mocks plus static checks. The mock
  assumes that starting msedge by name looks up App Paths HKCU first, then HKLM.
- **D residual.** When no App Paths value passes the check, the by-name fallback the order keeps lets Windows look up
  App Paths itself. An exe named there but refused by the check still opens, as on d6b97e6 (launcher-check cases 4 to
  8). The check closes the hostile-HKCU route only where HKLM names a real msedge.exe, which is the normal install.
  tools/windows/edge.go (the installer) still has no basename check; it was not in this order.
- **C.**
  - The block relies on nothing on 127.0.0.1:9 acting as an HTTP proxy.
  - A spec that sets its own proxy, or `PLAYWRIGHT_DISABLE_FORCED_CHROMIUM_PROXIED_LOOPBACK`, gets around it.
  - An unmocked request fails a test only when the test needs the reply, though it never leaves either way.
  - Vitest blocks fetch, XHR and WebSocket, not `node:http` or `net` imported directly.
- **A.** The MHTML snapshot stands in for Edge's Save as, Webpage, Single File, with Chrome standing in for Edge. Webpage,
  Complete was not tested.
- CI was not seen on the branch, since it is not pushed.

## NOT DONE

Nothing in the order. Not pushed, as instructed.

## Concerns for the PM

1. The launcher fallback: drop the by-name start when a value was refused, or try the Program Files paths first. Add
   the RT-07 basename and folder check to tools/windows/edge.go, the file RT-07 named.
2. The order said "after the registry lookup", but d6b97e6's launcher had none; it started Edge by name. I added the
   lookup, HKLM first.
3. The flow.spec 400 ms promises fail above about load 5 on this host on d6b97e6 as well, so expect reruns at load.
4. Files outside the order's list:
   - CONTRIBUTING.md: notes on check:sinks and the network block.
   - docs/data-and-privacy.md: one sentence.
   - CHANGELOG: a Fixed line for SK3-01.
   - The extra commit 6a43605.
   - Possible merge overlap with other orders on flow.spec's AF-5 test and Settings.tsx.
