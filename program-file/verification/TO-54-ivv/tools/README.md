# IV&V TO-54 tools

Run from a folder whose node_modules resolves playwright-core (the IV&V run linked /home/claude/wt/FLOW/node_modules).
Apps: /tmp/ivv54apps/head.html (87c496b's dist) and base.html (580cb56's dist); trace-*.html are scratch builds from
mktrace.sh. Outputs go to verification/TO-54-ivv/.

- ink.mjs: the IV&V ink (window.__ivv.line and .pad), from window.__qalam.skeletonStrokes at 3x with missing or short
  parts repaired from getRefInfo's font components; INK_SPLIT writes each skeleton piece as its own stroke.
- lib.mjs: headless Chrome, a silent speech engine, real pen events through CDP, the page probe.
- probe.mjs <head|base|path> <WxH> <chain|restchain|wrongnext|wrongrest|firstrest> <pause> <koff> <out> <route>...
  Env: ONLY (sentence regex), FORCE_N and FORCE_K (seed and width of one item), ALT (another accepted answer to write),
  TRACE (dump the traced build's decision log), SHOT (screenshot on a miss), INK_SPLIT.
- gpad.mjs: item G's pad probe. asum.py, msum.py, gsum.py, d2set.py: summaries.
- static.sh, distcheck.sh, pins.sh, mutpins.sh, mkmut.sh, mktrace.sh, specs.sh: checks, pins, mutations, slices.
- q*.sh: the run queues as used. ivv237.spec.ts.txt: course.spec:237 with the decision-log dumps (F-2).
