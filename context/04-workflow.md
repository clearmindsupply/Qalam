# 04 Workflow

As of 2026-12-06.

## Branches and pull requests

- `main` is always releasable. Never commit to it directly; every change arrives through a pull request that passes CI, and is squash-merged with the PR title as a Conventional Commit (CLAUDE.md; CONTRIBUTING.md).
- Branch prefixes: `feat/` (new behavior learners see), `fix/`, `content/` (lessons, words, audio, vowelled spellings), `test/`, `docs/`, `chore/` (tooling, dependencies, CI), `refactor/` (CONTRIBUTING.md, Branches).
- Commits: `type(scope): summary`, for example `fix(wordbank): drop tiles where the gap was shown`. Types match the prefixes, plus `perf`. One logical change per commit (CONTRIBUTING.md, Commits).
- Commits made by Claude end with the `Co-Authored-By` and `Claude-Session` lines the session supplies (git log, every commit since 9c8243b).
- Fill in the PR template (.github/pull_request_template.md).
- Every behavior change comes with a test; a bug fix starts with a test that fails without it (CONTRIBUTING.md, Tests).
- Add a CHANGELOG.md entry under Unreleased for anything a learner would notice (CLAUDE.md).
- Scorer changes keep tests/e2e/scorer.spec.ts passing; change its thresholds only on purpose and say why in the PR (CLAUDE.md).
- Tests never call the real Claude API; they mock `https://api.anthropic.com/v1/messages` (CLAUDE.md).
- Never commit API keys or `.env` files (CONTRIBUTING.md, Secrets; .gitignore has `.env*`).
- The PR that started the program, #12, merged as b2bc183 after green CI (program-file/LEDGER.md, 19:02).

## Checks

- `npm run check` runs typecheck, lint, format check, unit tests, build, and browser tests, in that order (package.json). Run it before pushing (CLAUDE.md).
- In this cloud workspace, browser tests use the system Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run check` (CLAUDE.md; playwright.config.ts reads `CHROME_PATH`).
- Single steps: `npm run typecheck`, `npm run lint`, `npm run format:check` (fix with `npm run format`), `npm test`, `npm run build`, `npm run test:e2e` (CONTRIBUTING.md).
- Browser tests open the built `dist/index.html` from disk at 1440 by 960, so build first (playwright.config.ts).
- The build machine has 2 cores. A browser-test timeout while many seats run is not counted as a failure if the same test passes alone or in CI (DECISIONS.md R-22).

## CI

.github/workflows/ci.yml runs on pushes to `main` and on pull requests, with `contents: read` permissions.

- Job `checks`: `npm ci`, typecheck, lint, format check, unit tests, build, then fails if `dist/` differs from the commit ("Committed build matches the source"). It uploads `dist/index.html` as an artifact for 7 days, best effort.
- Job `e2e` (after `checks`): installs Playwright Chromium, builds, runs the browser tests, and uploads the report on failure for 14 days, best effort.
- Dependabot opens weekly grouped npm updates and GitHub Actions updates (.github/dependabot.yml).

## The committed build

`dist/index.html` is committed so the app runs from a fresh clone without Node. Rebuild with `npm run build` and commit it with every source change; CI fails if it is stale (CONTRIBUTING.md; CLAUDE.md). PATH content seats rebuild and commit `dist/index.html` last (program-file/CONTENT-STANDARD.md, section 5).

## Versions and releases

- Semantic Versioning; before 1.0, minor versions may change behavior (CONTRIBUTING.md).
- To release: `npm version minor --no-git-tag-version` (or `patch`), move the Unreleased notes under the new version, and merge that PR. Then tag `main` with `git tag -a vX.Y.Z -m "vX.Y.Z"`, push the tag, and create a GitHub release with `dist/index.html` attached (CONTRIBUTING.md).
- Current: 0.1.0, tag `v0.1.0` on 0038e84 (package.json; git tag).

## Windows installer path (in progress, TO-06, unmerged)

The repo is private, so an app or installer cannot fetch releases without a token, and no token ships. The installer carries the HTML inside it; to update, Cal downloads the newer installer from the release page in Edge, signed in to GitHub, and runs it (DECISIONS.md R-05).

- `npm run build:windows` (tools/build-windows.mjs) builds `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe` in Go with the HTML embedded, plus `Qalam.html` and `SHA256SUMS.txt`, into `dist-windows/`, which is not committed (wt/TO-06 README.md and package.json; program-file/reports/TO-06-report.md).
- Both architectures ship because the Surface may be ARM64; only x64 can be smoke-tested under Wine (R-11).
- The installer writes `%LOCALAPPDATA%\Qalam\Qalam.html` and `Qalam.lnk` in the Start menu and on the Desktop, opening Edge in app mode. No admin rights, no network, no registry writes. A re-run replaces only `Qalam.html` (wt/TO-06 README.md, "Install on Windows").
- The shortcuts pin the Edge profile Edge used last, read from `Local State`, else `Default`, so they open the profile that holds Cal's progress (R-16 revised; profile argument quoted per R-18).
- One short success message; `--quiet` and `--no-ui` suppress it. If Edge is missing it opens the file in the default browser, makes no shortcuts, and exits 3 (R-15).
- Unsigned, so Edge and SmartScreen warn on each new file. If Smart App Control blocks it, `Qalam.html` from the same release is the fallback (R-11, AR-5).
- Planned release: pre-release `v0.2.0-test.1` on `feat/full-course` with the installers and `Qalam.html`; the new build stays on that branch until Cal tests it (CHARTER.md D8; R-05).
- State: IV&V round 1 failed; fix round 1 done (338b49c); IV&V round 2 under way (LEDGER.md, 20:32 to 20:55).

## The Surface: sync and install

- **Working rule: keep the Surface copy current.** Cal's stated preference: "update on device version as you make changes" (said in the PATH session, relayed by the PM to TO-14 on 2026-12-06). When the Surface is connected through the Claude desktop app, sync `dist/index.html`, and the other files that changed, to his Qalam project folder on the Surface as changes land. Never sync `.github/`. When the Surface is not connected, Cal installs from the GitHub release instead (the installer or `Qalam.html`, see the installer section above).
- Today: the Surface runs the repo's committed `dist/index.html`. `Open Qalam.cmd` opens it in its own Edge window (`msedge --app=`), with no install and no internet. It always opens whatever is in `dist/`, so after a merge, pull the repo on the Surface and reopen (README.md, "Open it on the Surface" and Develop; Open Qalam.cmd).
- Pen check confirms the pen is coming through: pointer type, pressure, tilt, eraser end, sample rate (README.md).
- Progress lives in Edge on that device. Clearing site data or moving to another browser starts it empty (README.md, Known limits). Whether Edge keeps it across file paths is unconfirmed, which is why Settings gains progress export and import (R-10; in progress in TO-05).
- After the installer ships, follow the install and update steps and the Surface test plan in program-file/baseline/MER-02-user.md, sections 01 and 05. Two known gaps in that plan, R3-2 and R3-3, go into the release docs (R-18).
- To develop on the Surface: Node 20 or newer, the Windows ARM64 build from nodejs.org (README.md, Develop).
- `window.__qalam` in the Edge console (F12) exposes scorer hooks for tuning (README.md).

## Worktrees (program PATH)

- Agent worktree isolation was denied, so the PM creates git worktrees by hand at `/home/claude/wt/TO-NN` on branches `wt/TO-NN`, with `node_modules` linked (LEDGER.md, 19:21).
- A seat runs every command and commits in its own worktree, never in `/home/claude/qalam`. Seats do not push, open PRs, or dispatch agents; the PM merges (Task Orders; CONTENT-STANDARD.md, section 6).
- Each content seat owns its lesson file and one vocab file, to keep parallel edits apart; the PM resolves small conflicts in `vocab.ts` and `index.ts` (CHARTER.md, section 9; CONTENT-STANDARD.md, section 4).
- Read program-file documents from `/home/claude/qalam/program-file/`, the live copy; a worktree holds the committed snapshot from its branch point.
- Every Task Order is gated by IV&V (CHARTER.md, section 8). Seat reports go to `program-file/reports/`, IV&V records to `program-file/verification/`, and each event to `LEDGER.md`.
- In the main clone, the local `main` ref is at be6ba7f, behind `origin/main` (b2bc183). Compare against `origin/main` or `feat/full-course`.
