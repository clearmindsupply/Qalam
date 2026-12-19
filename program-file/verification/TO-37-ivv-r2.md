VERDICT: PASS WITH FINDINGS | TO-37 | round 2 | confidence: high

Deliverable: commits f7d611d and f7abd7f on wt/TO-37 (worktree /home/claude/wt/TO-37), on top of round 1's bdc412f. Scope: round 1 findings F-1 to F-4, plus everything the two commits touched: native/.gitignore, native/capacitor.config.ts, docs/platforms.md, src/platform/voices.ts, src/platform/voices.test.ts and dist/index.html. IV&V changed nothing in the worktree: before and after, `git status --porcelain` was empty, HEAD was f7abd7f and no Capacitor sysconfig existed. Temporary files were removed.

Summary: all four round 1 findings are closed. Typecheck, lint and format pass, as do the unit tests (358, two of them new). dist is reproducible and differs from e31bc34 and from bdc412f in the source fingerprint only. The sync check passes. One new MINOR is open: the new text offers keystore.properties as a place for signing passwords, but nothing in the generated project reads that file yet.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | Unchanged from round 1 apart from voices.ts, where only the doc comment changed (lines 16-20). voices.test.ts gains two tests. src/platform: 59 tests pass. |
| 2 | MET | native/package.json, the lockfile and android/ and ios/ are unchanged since bdc412f. capacitor.config.ts gains only a comment. `npm --prefix native run sync` exits 0, with dist and both copies at 74c8eca6...0add. |
| 3 | MET | Two builds are byte-identical. `cmp -l` gives 6 differing bytes against e31bc34 and 6 against bdc412f, all inside the token `Z5="85eda53"` at offset 914749. The size is unchanged at 1,006,781. The committed dist matches the build (`git status` is clean after building). .github, tools and the root package files are unchanged since bdc412f. |
| 4 | MET | The doc changes close F-1 to F-4 (below). The sections, the checklist and the README link are as in round 1. |
| 5 | MET | typecheck, lint and format:check exit 0. `npm test`: 34 files, 358 tests, exit 0. The browser specs were not re-run, because nothing they load changed apart from the fingerprint. |

ROUND 1 FINDINGS
- F-1: CLOSED. native/.gitignore:16-24 adds `*.p8` and `keystore.properties` to the signing block. `git check-ignore` now ignores AuthKey_ABC123.p8, App/AuthKey_XYZ.p8, android/keystore.properties, android/app/keystore.properties, *.jks, *.keystore, *.p12, *.mobileprovision and local.properties. It does not ignore capacitor.config.ts, package.json, sync.mjs, app/build.gradle or gradle.properties, and no tracked file under native/ matches an ignore rule. capacitor.config.ts:21-24 and docs:47 say to keep keystorePassword and keystoreAliasPassword out of the committed config. The flags they name exist in Capacitor 8.7.1 (cli dist/index.js:103, 106: `--keystorepass`, `--keystorealiaspass`). See R2-1 for the keystore.properties half.
- F-2: CLOSED. docs:29 now says native/ is not part of the two builds, and that CI lints and format-checks capacitor.config.ts, sync.mjs and package.json while installing, syncing and building nothing in native/. This matches ci.yml:29-30 and round 1's eslint and Prettier file checks.
- F-3: CLOSED. A bullet in the Android next steps (docs:106) names `android:allowBackup="true"`. It lists what the WebView storage holds (not the key), presents keeping or excluding it as a decision tied to K6, and labels it a reading of defaults, not tested. iPhone and iPad step 4 (docs:116) states the iCloud and computer backup default and ties it to the same decision.
- F-4: CLOSED. The voices.ts doc comment (16-20), the docs voices bullet (27) and K5c (163) state that an Arabic-script or differently spelled Apple name gets no gender and falls back safely. K5c now records each device's plugin voice names and checks their genders against the table, so the report's "K5 covers it" now holds. The new tests cover "Majed (محسن)" and "Laila (استثنائي)" as matches, and "ماجد", "ليلى" and "Maged" as undefined, through both findArabicVoice and withGender.

FINDINGS
- [MINOR] R2-1. keystore.properties is offered as a working option when it is not one yet. capacitor.config.ts:22-24 and docs:47 offer it as the alternative to the command-line flags ("or keep them in a keystore.properties file"). But nothing in the generated project or in Capacitor reads that file: the 8.7.1 CLI has no reference to it, and native/android/app/build.gradle has no signingConfigs. Gradle uses it only after app/build.gradle is changed to load it, which is Android's documented pattern. Someone following the text as written gets a build that is not signed. Nothing leaks, because the file is ignored.
  Fix: in both places, add "after app/build.gradle is changed to load it into a signingConfig (Android's app signing guide)", or drop the alternative and keep the flags.

CHECKS RUN   (in /home/claude/wt/TO-37)
- `git log bdc412f..HEAD`: f7d611d (native/.gitignore, native/capacitor.config.ts) and f7abd7f (dist/index.html, docs/platforms.md, voices.ts, voices.test.ts). Both are Conventional Commits with both trailer lines.
- `git check-ignore -q` on the 14 sample paths listed under F-1. Also checked every tracked file under native/ with `git check-ignore --no-index`: none matches.
- In the Capacitor CLI (grep in native/node_modules/@capacitor/cli/dist): `--keystorepass` and `--keystorealiaspass` options present; no reference to keystore.properties.
- `npm run typecheck`, `lint`, `format:check`: exit 0, 0, 0 ("All matched files use Prettier code style!").
- `npm test`: exit 0, 34 files, 358 tests (voices.test.ts 16).
- `npm run build` twice: exit 0 both times, cmp identical, sha256 74c8eca694eadcc5d91e83da0a31a31a099526ce0aecadba60dc0de92b470add. `cmp -l` against e31bc34 and against bdc412f: offsets 914754-914760 only (the fingerprint digits). word-diff shows `Z5="d8fdd70"` changed to `Z5="85eda53"`.
- `npm --prefix native run sync`: exit 0, all three hashes equal. `git status` clean afterwards.
- Sweep of the changed files: no U+2014 or U+2013; no TODO, TBD, XXX, FIXME, lorem or "[insert". `git diff --stat bdc412f..HEAD` on .github, tools, the root package files, native/android, native/ios, native/package.json, the native lockfile, src/audio, src/core, README.md, eslint.config.js and .prettierignore is empty.

LIMITS
- As in round 1: no device and no Gradle or Xcode run. The backup text is labelled as a reading of the platform defaults.
- The browser specs and `build:windows` were not re-run. The only change that reaches dist is the fingerprint, and round 1 ran both on the same inputs.
