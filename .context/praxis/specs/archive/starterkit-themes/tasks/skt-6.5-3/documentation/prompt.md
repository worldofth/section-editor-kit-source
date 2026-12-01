# Documentation — skt-6.5-3: Rewrite sections 4-6 header comments (both themes)

You are the documentation step. Follow the standard documentation template at
`.context/praxis/templates/documentation/standard.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-3`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **This cluster applies the settled exemplar voice** (skt-6.5-2), so low deviation is expected. If
  the generator did deviate (altered markup, moved a file it was not scoped to, or departed from the
  exemplar voice), record it per the deviation shape even though the base template is `standard.md`;
  otherwise record "no deviation".
- **Diagrams.** Empty (`[]`) — state that; no diagram evaluation.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6** is
  already **Confirmed**. Record the explicit disposition: no row closes this phase; A6 stays Confirmed;
  this cluster refined voice without regressing accuracy. Do not flip any row silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE
  (open)` markers; carry still-open notes forward.
- **Lessons.** The `lessons` array is `[cross-source-schema-parity]`. Confirm the generator handoff +
  evaluator parity check show the Blade and classic comments for each section converged on identical
  content. Name any universal lesson that was load-bearing (`handoff-runtime-read`;
  `test-failures-never-out-of-scope` if the grep/php -l gate caught anything fixed in-iteration).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
