# 04 Workflow

As of test build 4, `feat/full-course` at 83b1301. The README and `docs/` citations, and the dev server note, are as of `wt/FLOW` (TO-39).

## Branches and pull requests

- `main` is always releasable. Never commit to it directly; every change arrives through a pull request that passes CI and is squash-merged with the PR title as a Conventional Commit (CLAUDE.md; CONTRIBUTING.md).
- Branch prefixes: `feat/`, `fix/`, `content/` (lessons, words, audio, vowelled spellings), `test/`, `docs/`, `chore/` (tooling, dependencies, CI), `refactor/`. Commits are `type(scope): summary`, one logical change each; types match the prefixes, plus `perf` (CONTRIBUTING.md).
- Commits made by Claude end with the `Co-Authored-By` and `Claude-Session` lines the session supplies (git log).
- Every behavior change comes with a test; a bug fix starts with a test that fails without it. Add a CHANGELOG.md entry under Unreleased for anything a learner would notice (CONTRIBUTING.md; CLAUDE.md).
- Scorer changes keep tests/e2e/scorer.spec.ts passing; change its thresholds only on purpose and say why in the PR. Tests never call the real Claude API; they mock `https://api.anthropic.com/v1/messages` (CLAUDE.md).
- Never commit API keys or `.env` files (CONTRIBUTING.md, Secrets).
- Program PATH works on `feat/full-course`. Draft PR #14 ("feat: full Al-Kitaab course as a Duolingo-style path (draft)") is open from `feat/full-course` to `main` at 83b1301. Nothing merges to `main` until Cal has tested (R-05, R-31).

## Checks

- `npm run check` runs typecheck, lint, format check, unit tests, build, and browser tests, in that order (package.json). Run it before pushing (CLAUDE.md).
- In the cloud workspace browser tests use the system Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`, or the full `CHROME_PATH=/usr/bin/google-chrome npm run check` (CLAUDE.md; CHARTER.md, AC-1).
- Browser tests open the built `dist/index.html` from disk, so build first (playwright.config.ts). Run one module's scorer test with `npx playwright test tests/e2e/course-writing.spec.ts -g "<module title>"` (CONTENT-STANDARD.md, section 5).
- The build machine has 2 cores. A browser-test timeout while many seats run is not a failure if the same test passes alone or in CI (R-22).
- Rebuild and commit `dist/index.html` with every source change; CI fails if it is stale (CLAUDE.md).

## CI

.github/workflows/ci.yml runs on pushes to `main` and on pull requests, with `contents: read`, checkout without persisted credentials (RT-05), and older runs on the same ref cancelled.

| Job                            | What it runs                                                                                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lint, types, unit tests, build | `npm ci`, typecheck, lint, format check, unit tests, build; fails if `dist/` differs from the commit; fails on an HTML injection sink in src/ (T-08); best-effort upload |
| Installer tests                | Go 1.24.7: `go test ./...` in tools/windows, then `go vet` for Windows amd64 and arm64                                                                                   |
| Browser tests                  | After the first job: Playwright Chromium, build, `npm run test:e2e`; uploads the report on failure, best effort                                                          |

Dependabot opens weekly grouped npm and GitHub Actions updates (.github/dependabot.yml). The dev-tool major updates wait for TO-25 (R-38, R-64).

## Program PATH: Task Orders, worktrees and IV&V

- The PM writes a Task Order in program-file/task-orders/ and dispatches one seat for it. Agent worktree isolation was denied, so the PM makes git worktrees by hand at `/home/claude/wt/TO-NN` on branches `wt/TO-NN`, with `node_modules` linked (LEDGER.md, 2026-12-06 19:21).
- A seat runs every command and commits in its own worktree, never in `/home/claude/qalam`. Seats do not push, open PRs, or dispatch agents. Content seats own one lesson file and one vocab file (CONTENT-STANDARD.md, sections 4 and 6).
- Every Task Order is gated by IV&V: a fresh agent that gets the order, the deliverable and the report, not the PM's reasoning; it recomputes numbers and runs what runs. Verdicts are PASS, PASS WITH FINDINGS (MINOR only), FAIL, or CANNOT VERIFY; a FAIL sends the seat a fix round (IVV-PROTOCOL.md, section 08). High-stakes work, such as the installer and the Claude key, also gets a second independent IV&V (TO-06, TO-19 and TO-24 in LEDGER.md).
- Seat reports go to program-file/reports/, IV&V records to program-file/verification/, every event to LEDGER.md, and PM rulings to DECISIONS.md.
- The PM, or an integration seat (TO-16, TO-22), merges closed worktrees into `feat/full-course`, then pushes it, which runs CI on PR #14 (LEDGER.md: CI lines for builds 1 to 3).

## Test builds

Cal's rule (R-31): each time a cleared chunk lands on `feat/full-course`, the PM cuts a numbered test build, v0.2.0-test.N, and sends Cal `Qalam.html` and both installers in chat. UI comes first.

1. `feat/full-course` passes `npm run check` on a quiet host. Pushing it runs CI on PR #14, which can finish after the build is sent (build 3: released at ledger 19:25, CI green at 20:20).
2. `npm run build:windows` (with `-- --ci` for a release build, which runs `npm ci` first) writes `Qalam-Setup-x64.exe`, `Qalam-Setup-arm64.exe`, `Qalam.html` and `SHA256SUMS.txt` into `dist-windows/`, which is not committed (tools/windows/README.md; tools/build-windows.mjs).
3. The PM writes a read-me for the build (what is new, before you install, install, check these first, known limits, SHA-256 of each file) and sends it with the three files in chat. GitHub release creation is blocked for this session type, so no tag or GitHub release is made (LEDGER.md, 2026-12-07 02:05; README.md, Install on Windows). In the cloud workspace each build's files and read-me are in `/home/claude/out/v0.2.0-test.N/`.
4. The ledger records `BUILD-N | PM | RELEASED` with the commit, the first 8 hex digits of each hash, and the source fingerprint Settings shows.
5. Cal installs and tests. Fixes ship as the next build. After his test pass, PR #14 goes to `main`, and the CONTRIBUTING.md release steps (version, tag, GitHub release) apply.

## The Windows installer

- Built in Go with the HTML embedded. Unsigned, so Edge and SmartScreen warn; if Smart App Control blocks it, `Qalam.html` is the fallback (R-11). Both x64 and ARM64 ship because the Surface may be ARM64; only x64 can be smoke-tested under Wine (R-11).
- Writes `%LOCALAPPDATA%\Qalam\Qalam.html` and `Qalam.lnk` in the Start menu and on the Desktop, opening Edge in app mode. No admin rights, no network, no registry writes. A re-run replaces only `Qalam.html` (docs/install-windows.md, What the installer does and Update).
- Pins the Edge profile Edge used last, read from `Local State`, else `Default`, as one quoted argument (R-16 revised, R-18). Edge is looked up in HKLM App Paths, then HKCU, then the default install folders (R-41).
- One short success message; `--quiet` and `--no-ui` suppress it. Without Edge it writes the file, opens it in the default browser, makes no shortcuts, and exits 3 (R-15).
- Progress lives in Edge, not in the install folder. Before an update, Save my progress in Settings (R-10; README.md, Install on Windows; docs/install-windows.md, Update).

## The Surface

- **R-26.** When the Surface is connected through the Claude desktop app, copy `dist/index.html` and other changed files to Cal's Qalam project folder as changes land, never `.github/`. When it is not connected, he installs from the GitHub release once one exists (R-26; CLAUDE.md). Until then, he installs the test build files sent in chat.
- **From the repo folder.** `Open Qalam.cmd` opens `dist/index.html` in its own Edge window, with no install and no internet, and always opens whatever is in `dist/` (README.md, Open it now; Open Qalam.cmd).
- **Pen check** shows pointer type, pressure, tilt, eraser end and sample rate (docs/features.md, Writing pad).
- **S-1**, the one-time Surface check, has not been run: confirm progress carries over from `Open Qalam.cmd` to the installed app, and probe whether Edge keys file:// storage by path (program-file/baseline/MER-02-security.md, section 03, Surface check).
- To develop on the Surface: Node 20 or newer, the Windows ARM64 build from nodejs.org (README.md, Develop). Until the toolchain upgrade that R-81 schedules after test build 5, do not run `npm run dev` on Windows; build and open `dist/index.html` instead (CONTRIBUTING.md, Do not run the dev server on Windows yet; R-86). `window.__qalam` in the Edge console (F12) exposes scorer and recognizer hooks.
