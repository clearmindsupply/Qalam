# TO-53 progress notes (seat's own working log; resume point after a host restart)

- 07:55Z dispatched; worktree /home/claude/wt/TO-53 at df97194.
- Findings so far:
  - A: demo.ts sorts main parts by right edge; hamza of أ is a "main" part right of the alif -> drawn first. Fix: ScriptConfig rule for marks written after their body (hamza, madda), Show me draws body, then its mark, then dots last (flow.spec handOrder is the same order).
  - B: 35 copy/trace items take a longer pool answer (أنا ...); answer line shows view.longest. Fix: line follows the item's own text (candidates[0]) while it is live.
  - C: same rule makes Listen and answer's line show the model (= the Hint's answer).
  - E: 40 Write parts not trace-copy-recall; review keys are content-based (itemKey), so reorder restarts nothing.
- 08:23Z item A committed 7edde73.
- 08:40Z items B and C committed bf8bce1; F coded, not yet tested.
- 09:05Z F 2e3fb66, G 76c3b50, H d017788 committed. Next: E (Write order), D (report: not reproduced), screenshots, full spec slices, report.
- 09:15Z E committed. Next: D report, screenshots, full slices, report.
- 09:20Z D test commit ae0859c. Next: screenshots, full slices, report.
- 09:23Z acceptance slices running: /home/claude/to53-scratch/accept.sh (then accept2.sh for the other specs whose Skip clicks moved to skipItem). Results in TO-53-data/acceptance/summary.txt; rerun the script after a restart, it skips slices with a .done marker.
- 10:58Z host restarted ~10:57Z; resuming acceptance slices from disk (course-writing-3, flow 1-6, answers, then accept2).
- 12:34Z all acceptance slices on disk; report final.
