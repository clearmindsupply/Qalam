# Qalam: notes for Claude

Pen-first Arabic writing app (React, TypeScript, Vite), built to one self-contained `dist/index.html` that the owner opens from disk in Edge on a Surface Pro. See README.md for features and CONTRIBUTING.md for the workflow.

## Workflow

- Never commit to `main`. Branch with a Conventional Commit prefix (`feat/`, `fix/`, `content/`, `test/`, `docs/`, `chore/`, `refactor/`), open a PR, squash-merge after CI passes.
- Run `npm run check` before pushing. It runs typecheck, lint, format check, unit tests, build, and browser tests.
- Rebuild and commit `dist/index.html` with every source change; CI fails if it is stale.
- Add an entry under Unreleased in CHANGELOG.md for anything a learner would notice.
- Browser tests here use the system Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.
- Surface sync (ruling R-26): when the Surface is connected through the Claude desktop app, copy `dist/index.html` and other changed files to the owner's project folder as changes land, never `.github/`; when it is not connected, the owner installs from the GitHub release.

## Conventions

- Writing-system details belong in a `ScriptConfig` (`src/script/`), not in engine code.
- Anything spoken goes through `src/audio/speech.ts`: single letters by name, Arabic words from vowelled text (`src/content/vocalized.ts` or a `say` field).
- Scorer changes must keep `tests/e2e/scorer.spec.ts` passing; adjust its thresholds only deliberately and say why in the PR.
- Tests never call the real Claude API; mock `https://api.anthropic.com/v1/messages`.
- User-facing text: plain, direct, sentence case, no em dashes.
