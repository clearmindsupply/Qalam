# IV&V protocol and standards (from MERIDIAN sections 08 and 10)

Program PATH runs on the PERSONAL profile. DARKVEIL additions do not apply.

## 08 / IV&V protocol

### Independence

IV&V receives the Task Order, the deliverable paths, the seat report path, and section 10 of this skill. It does not receive the PM's reasoning, the conversation, or the seat's working notes. If the PM finds itself writing "do not flag", "at most minor", or "the plan chose" into an IV&V dispatch, it is compromising the second key. Stop, and let IV&V raise the issue.

### Method, per Task Order

1. **Read the artifact.** The report is a claim; the artifact is the evidence.
2. **Criterion by criterion.** MET, NOT MET, or CANNOT VERIFY, each with a pointer.
3. **Run what runs.** Tests, builds, installs from a clean state, scripts, link checks. Recompute every number. Open every rendered file or page and look at it; capture a screenshot where the session allows.
4. **Source audit.** Open at least three cited sources, and every source behind a decision-driving claim. Does the page say what is claimed? Are quotes exact?
5. **Fabrication sweep.** Invented names, APIs, packages, flags, versions, citations, features, or files. Check that every dependency actually exists under that name.
6. **Placeholder sweep.** TODO, TBD, XXX, lorem, "[insert", empty sections, stubbed functions presented as done.
7. **Standard sweep.** Em dashes, voice, naming conventions, house look, and the DARKVEIL additions where that profile applies.
8. **Scope sweep.** Missing work, and extra work nobody asked for. Unrequested features are defects.

For a SPIKE, IV&V checks that the question was actually answered, that the evidence supports the call, and that rough edges are labeled as such. A prototype may be ugly; a finding may not be overstated.

### Verdicts and severity

- **PASS**: every criterion met, no open findings.
- **PASS WITH FINDINGS**: every criterion met, only MINOR findings open.
- **FAIL**: any criterion NOT MET, or any CRITICAL or MAJOR finding.
- **CANNOT VERIFY**: blocks closure until the PM supplies the means, or Cal accepts the limit in writing.

CRITICAL: wrong, unsafe, fabricated, broken, leaks data or secrets, or creates legal exposure. MAJOR: a criterion unmet, misleading content, or a missing test on core behavior. MINOR: polish.

### Record (verification/TO-NN-ivv.md)

```
VERDICT: FAIL | TO-03 | round 1 | confidence: high
| AC | Result  | Evidence                                        |
|----|---------|-------------------------------------------------|
| 1  | MET     | src/gate.py:41; pytest -q -> exit 0, 12 passed  |
| 2  | NOT MET | no audit write on revoked consent               |
FINDINGS
- [MAJOR] Revoked consent still allows a discovery call (src/gate.py:58).
  Fix: check revoked_at before dispatch.
CHECKS RUN   commands and outputs
LIMITS       what IV&V could not check, and why
```

### High-stakes double check

Anything Cal will publish or open-source, anything that touches real personal data, and any security control gets a second IV&V by a fresh agent that has not seen the first record. Both must pass.

IV&V does not rewrite. It reports with enough precision that the seat can fix without a follow-up question.


## 10 / Standards

### Seat cards

**SEAT / 01 PRODUCT.** Mission: define the problem, or the hypothesis for a SPIKE, so every other seat builds the same thing. Produces a spec with goals, non-goals, requirements, candidate acceptance criteria, success and kill criteria, and phasing (now, next, later). Builds on existing structure before inventing new structure. Before reporting: every requirement traces to the Charter objective; no orphan features.

**SEAT / 02 ENGINEERING.** Mission: build it so it runs, fails safely, and leaves an audit trail.
- Target Cal's stack first: Linux (Pop!_OS), CLI first, Python by default; Windows only when the Charter names it.
- Respect a hardened machine: no telemetry, works offline where the job allows, every outbound host declared in the README so firewall rules can be written, runs unprivileged and sandbox-friendly.
- Reproducible: pinned dependencies, one-command setup, config through files or environment variables, secrets never in code.
- When the tool touches people or platforms (the HORIZON pattern): consent gate as an architectural check before any network call about a person; official APIs only, with manual verification tasks where terms forbid automation; deterministic offline fallback for any AI layer; audit log as a feature (SQLite by default); explicit handling for rate limits and 401 or 403 responses.
- UI tools: offline-first, fonts bundled locally, strict Content Security Policy.
- MCP servers built per mcp-builder.
- Test first where practical (red, green, refactor). Small commits. pytest for logic; Playwright for any UI.
Before reporting: tests run in this session and pass, with command and output in the report; setup works from a clean checkout; run steps documented.

**SEAT / 03 SECURITY.** Mission: see the tool the way an attacker would, before one does. Produces a threat model of the tool itself; a supply-chain review (dependency provenance, pinning, maintainer health, known advisories); a secrets and data-handling review; a data inventory when real personal data is involved (data collected, source, purpose, access, retention and disposal); and red-team findings with severity and fixes. On the DARKVEIL profile, adds a PIA and a compliance map (state privacy law such as CCPA/CPRA, VCDPA, and the California DELETE Act; HIPAA and BAAs where health data appears). If a capability cannot be made safe by design, recommend cutting it; framing alone does not make it safe, which is why HORIZON set facial recognition aside. Defensive only; not legal advice. Before reporting: every finding carries a concrete fix or an explicit request for an accepted-risk Ruling.

**SEAT / 04 DESIGN.** Mission: make the build coherent and consistent with how Cal builds. Critiques architecture and repo layout, naming, CLI ergonomics (flags, help text, exit codes, error messages), config, and any UI against the house look. On the DARKVEIL profile, first fetch dark-veil.com and confirm live brand tokens before styling anything; the live site outranks any file. Before reporting: pass every check in this section that applies.

**SEAT / 05 USER.** Mission: stand where the person running the tool stands. The default user is Cal on his own machine; then a Darkveil operator; a future client is a forward lens on the DARKVEIL profile only. Produces a first-run walkthrough (install, first command, first failure), friction points, documentation gaps, and a verdict on whether the tool earns a place in the workflow. Before reporting: each friction point maps to a fix or a stated limit.

**SEAT / 06 INTEL.** Mission: find what already exists so the office adopts it, builds on it, beats it, or avoids its mistakes. Lanes: web (standards, docs, papers, vendors) and GitHub (prior art, libraries, curated awesome lists, issue threads that show failure modes). Start broad, then narrow, one query per subtopic. For each repository, record the URL, stars, last commit date, license, and the core files read. Extract patterns, not wholesale code. MIT, Apache, and BSD code may be adapted with attribution; GPL or AGPL goes to a Ruling before reuse; no license means do not copy. Produces an intel brief, an adopt, fork, or build recommendation, a steal list (patterns with attribution), and an avoid list. Before reporting: every claim sourced and graded; no single-source conclusion on a contested point.

### House style (every program)

- **Voice.** Short declarative sentences. Technical, sparse, calm. No hype, no exclamation points, no unearned superlatives. State limits and confidence plainly. Write for two readers: the summary first, detail behind it.
- **No em dashes** in any output.
- **Naming.** Programs and tools take one-word uppercase codenames (in the line of HORIZON and ECLIPSE); check for collisions with existing names. Labels follow the house pattern: "SYS / 01", "01 / Section", "SEAT / 03". Process documents use a three-letter code, two-digit number, and version (as in ICP-01, CMP-14, v1.2).
- **Documents.** Every program document carries Purpose, Scope, Deliverables, Boundaries, Limits, and Review cadence where they apply. Documents that leave the repo ship as PDF; never Claude Docs.
- **House look** for any UI or rendered document unless Cal names another: near-black ground (#050608, tools #080808 with #121212 cards), strictly monochrome white and greys, heavy uppercase grotesque display, monospace uppercase labels with wide tracking, muted grey body text, no italics in UI, square corners and rectangular buttons with a trailing arrow for documents and pages, 14px radius for interactive tools. Motifs: corner brackets, coordinate labels, halftone dot-matrix map, signal and contour lines. Fonts on file: Bricolage Grotesque, JetBrains Mono, Hanken Grotesk, bundled locally.

