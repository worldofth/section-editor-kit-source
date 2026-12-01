# Documentation — skt-6.5-1: Tighten the commented-template convention

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-1`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** Tightening a convention has phrasing latitude — how sharply the keep/cut
  razor is drawn, which callout lines were quoted as the anti-example, whether the forbidden-forms
  list was reorganised vs the prompt's ordering. Record any wording departure from the prompt as a
  deviation (`pre_approved: true`, `budget_counted: false` — this is authoring latitude the prompt
  explicitly granted, not a runtime scope expansion).
- **Diagrams.** This task's `diagrams` array is empty (`[]`) — state that; no diagram evaluation.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6**
  ("terse header comments stay accurate without a checker") is already **Confirmed** (Phase 6). This
  task does NOT re-open it and closes no new row. Record the explicit disposition per the deviation
  template's "state the per-phase disposition even when no row closes" rule: A6 stays Confirmed; Phase
  6.5 is a voice-quality refinement layered on the already-confirmed accuracy — the convention now
  guards *voice* as well as *accuracy*, but that is a convention-doc improvement, not a new
  assumption. No other row is touched. Do not flip anything silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE
  (open)` markers; carry still-open notes forward.
- **Lessons.** The `lessons` array is `[]`. Name any universal lesson that was load-bearing
  (`handoff-runtime-read` if the generator runtime-read the live callout comment as the anti-example
  source).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
