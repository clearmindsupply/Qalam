# TO-60 data

Evidence for TO-60 (key field, CI sink grep, default network block, launcher, pause times). The report is
`../TO-60-report.md`; `PROGRESS.txt` logs what ran when, including the host restart at about 04:03 UTC. Host: 2 cores
shared with two other seats, no synthetic load (R-132); each spec file records the load at its start and end.

BASE runs use `/tmp/to60base-run`, a `git archive` of d6b97e6 (its playwright and vitest configs and its committed dist,
35f17015) with `node_modules` linked, and only the head spec named in each file copied in.

- `A/` SK3-01. `keyprobe.mjs` types a dummy key into Settings and reports, as booleans, whether the field's value
  attribute, `outerHTML`, `page.content()` and a CDP `Page.captureSnapshot` MHTML (quoted-printable decoded) hold it,
  hidden, shown and hidden again: `keyprobe-head.json`, `keyprobe-base.json`. `keytest-on-head.txt` and
  `keytest-on-base.txt`: the new storage.spec test on head's and d6b97e6's dist. `storage-head.txt`: storage.spec whole.
- `B/` SK3-02. `sinks-head-vs-base.txt`: `tools/check-sinks.mjs` and CI's own grep at head and on d6b97e6's src.
  `check-stops-on-sink.txt`: `npm run check` with a planted sink stops at its first step; the drift guard.
- `C/` SK3-03. Guard tests at head and on d6b97e6 (`pw-guard-*`, `vitest-guard-*`); a careless test that types a
  dummy key and clicks Test connection with no mock fails the run (`pw-unmocked-fails-run.txt`,
  `vitest-unmocked-fails-run.txt`); `vitest-all-head.txt` at 759df1c.
- `D/` RT-07. `launcher-check.mjs` with `mocks.ps1`: static checks, then the PowerShell line of head's and d6b97e6's
  `Open Qalam.cmd` run under PowerShell 7.4.6 (Linux) with the registry, file system and Start-Process mocked, over 13
  cases: `launcher-check.txt`.
- `E/` D-F16. AF-5 runs, `shot.mjs` and the Settings screenshots at 1368 and 390 px.
- `distcheck.txt`: every commit's committed dist against a fresh `vite build` of that commit's tree (`tools/distcheck.sh`).
- `static-head.txt`: check:sinks, tsc, eslint, prettier and vitest at 6a43605.
- `specs/`: spec slices (`tools/specs.sh`, `h1-*` and `h2-*`), reruns of failed tests (`tools/rerun.sh`, `h1r-*`), and
  the A/B timing runs on head and d6b97e6 back to back (`tools/ab.sh`, `ab-*`).
