# Contributing

## Branches

`main` is always releasable. Nothing is pushed to it directly; every change arrives through a pull request that passes CI.

Work on a short-lived branch named for the kind of change:

| Prefix      | For                                       |
| ----------- | ----------------------------------------- |
| `feat/`     | new behavior learners can see             |
| `fix/`      | a bug fix                                 |
| `content/`  | lessons, words, audio, vowelled spellings |
| `test/`     | tests only                                |
| `docs/`     | documentation only                        |
| `chore/`    | tooling, dependencies, CI                 |
| `refactor/` | code changes with no behavior change      |

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, for example `fix(wordbank): drop tiles where the gap was shown` or `feat(scorer): check hamza placement`. Types match the branch prefixes above, plus `perf`. Keep one logical change per commit.

## Pull requests

1. Open a PR into `main` and fill in the template.
2. CI must pass: types, lint, formatting, unit tests, build, the committed build check, and browser tests.
3. Squash-merge, keeping the PR title as a Conventional Commit.

## Checks

Run everything CI runs with one command:

```
npm run check
```

Or individually: `npm run typecheck`, `npm run lint`, `npm run format:check` (fix with `npm run format`), `npm test`, `npm run build`, `npm run test:e2e`.

Browser tests need a Chromium. `npx playwright install chromium` downloads one; or point `CHROME_PATH` at an installed Chrome or Edge.

### Do not run the dev server on Windows yet

`npm run dev` on the Surface, or on any Windows machine, is exposed to a command injection flaw in the open-in-editor endpoint that vite 5.4 serves from launch-editor ([GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm), high). Until the toolchain upgrade that ruling R-81 schedules after FLOW merges, run the dev server only on Linux or macOS. On Windows, use `npm run build` and open `dist/index.html`; builds, tests and the built app are not affected. The upgrade target is vitest 4.1.12 with vite 7.3.7 or later.

## Tests

- **Unit tests** (`src/**/*.test.ts`, Vitest, jsdom): pure logic such as speech rules, the API client, the audit parser, the writing profile, image sizing, raster helpers.
- **Browser tests** (`tests/e2e`, Playwright): anything that needs a real canvas or real pointer input. They open the built `dist/index.html` from disk, the same way the app runs on the Surface, and drive it with pen events (pressure, pointer type pen), touch, mouse, and keyboard.
  - `scorer.spec.ts` pins handwriting scoring: correct writing must pass, wrong dots and look-alike letters must fail. Change these numbers only on purpose.
  - The Claude API is always mocked in tests; no test needs a key or the network.
  - Speech is captured by a fake voice, so tests assert exactly what would be spoken.

Every behavior change comes with a test. A bug fix starts with a test that fails without the fix.

## The built app

`dist/index.html` is committed so the app runs from a fresh clone on a machine without Node. Rebuild it with `npm run build` and commit it alongside source changes. CI fails if it does not match the source.

## Versions and releases

Versions follow [Semantic Versioning](https://semver.org/). Before 1.0, minor versions may change behavior.

1. Add changes under **Unreleased** in `CHANGELOG.md` as you go.
2. To release: `npm version minor --no-git-tag-version` (or `patch`), move the Unreleased notes under the new version, and merge that PR.
3. Tag `main`: `git tag -a vX.Y.Z -m "vX.Y.Z" && git push origin vX.Y.Z`, then create a GitHub release with `dist/index.html` attached.

## Secrets

Never commit API keys or `.env` files. The app keeps the Claude API key only in the browser on the device where it was entered.
