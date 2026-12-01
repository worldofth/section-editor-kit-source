# Documentation — skt-6.5-4: Rewrite sections 7-9 header comments (both themes)

You are the documentation step. Follow the standard documentation template at
`.context/praxis/templates/documentation/standard.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-4`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **This cluster applies the settled exemplar voice**, so low deviation is expected. Record any real
  deviation (altered markup, out-of-scope file, exemplar-voice departure) per the deviation shape;
  otherwise record "no deviation".
- **Diagrams.** Empty (`[]`) — state that.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6** is
  already **Confirmed**. Record: no row closes this phase; A6 stays Confirmed; voice refined without
  accuracy regression. Do not flip any row silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE
  (open)` markers; carry still-open notes forward.
- **Lessons.** `[cross-source-schema-parity]` — confirm the Blade/classic comments converged on
  identical content (esp. faq tabs-nesting and event date-range). Name any load-bearing universal
  lesson (`handoff-runtime-read`; `test-failures-never-out-of-scope` if a gate caught something fixed
  in-iteration).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
