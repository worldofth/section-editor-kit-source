# Documentation — skt-6.5-2: Rewrite sections 1-3 header comments (both themes)

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-2`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** This is the worked-exemplar cluster — the generator makes the concrete
  voice decisions the rest of the phase inherits (how terse, how to phrase the compound-shape
  threading and the `$instance['values'][...]` access rule, how to render the oembed/degrading-icon
  notes). Record these as deviations (`pre_approved: true`, `budget_counted: false` — exemplar-voice
  latitude the prompt granted, not a runtime scope expansion). If the generator moved any file it was
  not scoped to, or altered markup, that is a `false`/`budget_counted: true` deviation to record
  plainly.
- **Diagrams.** Empty (`[]`) — state that; no diagram evaluation.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6** is
  already **Confirmed**. Record the explicit disposition: no row closes this phase; A6 stays Confirmed;
  this cluster is a voice-quality refinement that did NOT regress accuracy (the rewritten comments
  carry the same field/shape/threading facts). You may record grounded partial evidence in the A6
  Outcome/notes that the teaching voice held for the first three sections without any accuracy loss —
  but do not change A6's status. Do not flip any row silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE
  (open)` markers; carry still-open notes forward.
- **Lessons.** The `lessons` array is `[cross-source-schema-parity]`. Run the lesson-alignment check:
  the generator handoff must show the Blade and classic comment for each of the three sections
  converged on identical field/shape/threading content, and the evaluator's Blade/classic parity check
  must confirm it. Name any universal lesson that was load-bearing (`handoff-runtime-read` for reading
  the live templates + vocabulary; `test-failures-never-out-of-scope` if the residual-narration grep
  or php -l gate caught anything and it was fixed in-iteration).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
