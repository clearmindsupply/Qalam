# TO-03 report / SECURITY

## STATUS

COMPLETE. MER-02 is delivered with all 7 sections. 24 threats each have a fix, a ruling request, or both. There are 20 installer requirements (IN-01 to IN-20), each tagged S, W, or B; S-1 is a one-time Surface check. Release, CI, and docs requirements are REL-01 to REL-09 and DOC-01 to DOC-07. The content IP rule is P1 to P8 with a three-question line test; the IV&V method is M1 to M5. Nine accepted risks need a Ruling (AR-1 to AR-9).

## FILES

- /home/claude/qalam/program-file/baseline/MER-02-security.md (deliverable)
- /home/claude/qalam/program-file/reports/TO-03-report.md (this report)

Nothing outside program-file/ was modified.

## EVIDENCE

- Storage keys:
  - src/core/settings.ts:23
  - src/course/progress.ts:16
  - src/course/review.ts:13
  - src/ai/profile.ts:27
  - src/ai/practice.ts:4
  - src/ai/claude.ts:34-36, 53-58 (key in localStorage, remember defaults to true)
- Only network call: src/ai/claude.ts:25, 141, to api.anthropic.com.
- No HTML sinks: no `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, or `new Function` in src/. No `import.meta.env` or `process.env` in src/ or vite.config.ts.
- dist/index.html has one `sk-ant-` match, and it is the Settings placeholder `sk-ant-api…` (src/screens/Settings.tsx:45). The secret-scan regex in IN-13 and REL-09 skips it.
- The e2e test mocks the API (tests/e2e/freewrite.spec.ts:4, 51).
- ci.yml: `permissions: contents: read`, actions pinned by tag (`@v4`), committed-build check present. dependabot.yml covers github-actions.
- `.nvmrc` holds `22`, not an exact version.
- Toolchain: go1.24.7 linux/amd64; x86_64-w64-mingw32-gcc 13-win32. Wine and osslsigncode are not installed.
- Content: a naive grep for مها hits only inside رحمها (src/course/alkitaab1.ts:575, 610; src/course/vocab.ts:316). The current content has no book character; the cast includes Omar (alkitaab1.ts:14).

## SOURCES

- Microsoft Smart App Control FAQ, https://support.microsoft.com/windows/smart-app-control-faq-285ea03d-fa88-4d56-882e-6698afdb7003. Unsigned apps are treated as untrusted, and "There is currently no way to bypass Smart App Control protection for individual apps."
- Chromium blink-dev, "Intent to Implement and Ship: Treat file:// URLS as having unique origin" (Feb 2015), https://groups.google.com/a/chromium.org/g/blink-dev/c/--KjSROtcMQ/m/C7Ce13NRnRgJ. The thread asks what happens to localStorage and gets no answer, so the storage behavior is left to S-1.
- Repo files listed in MER-02's header.

## LIMITS

- The file:// localStorage keying in Edge is unconfirmed. S-1 on the Surface settles it, along with whether progress carries over from `Open Qalam.cmd`.
- With no Wine on the host, W tests need Wine installed or fall back to S and B.
- No Windows machine was used, so prompt wording is described, not quoted.
- Not legal advice.

## NOT DONE

- No Wine run and no prototype installer; that is INFRA's job under D7.
- No review of existing lesson text for IP beyond the name grep. M2 to M4 were not run on the current modules.
- No check of GitHub plan support for artifact attestations on private repos (AR-6).

## CONCERNS FOR PM

1. T-12: the D6 version stamp conflicts with ci.yml's committed-build check if the committed `dist/index.html` embeds HEAD's own SHA or the build time. ENGINEERING and INFRA need one mechanism: release-only stamping from the tagged commit (REL-04).
2. T-15 and AR-3: the Surface is likely ARM64 (README points Cal to the ARM64 Node build). An amd64 exe needs Windows 11; confirm with Cal.
3. T-14: Smart App Control, if on, blocks the unsigned exe with no per-app override. The README fallback (DOC-04) is required.
4. P2 (every `words` key must appear in that lesson's own text) together with AC-3 (18 or more words per lesson) means content seats must write dialogues and sentences that use all 18 words. This should go into the content TOs.
