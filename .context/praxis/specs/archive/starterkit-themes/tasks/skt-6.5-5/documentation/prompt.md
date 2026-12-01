# Documentation — skt-6.5-5: Rewrite sections 10-12 + cta header comments (both themes)

You are the documentation step. Follow the standard documentation template at
`.context/praxis/templates/documentation/standard.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-5`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **This is the heaviest cluster** (callout, related-articles, find-us) and applies the settled voice.
  Low deviation is still expected, but the callout rewrite may involve judgment (how to render the
  three-field set tersely); record any voice-latitude departure per the deviation shape. If the
  generator altered markup, moved an out-of-scope file, or disturbed callout's comment→body boundary,
  record it plainly.
- **Diagrams.** Empty (`[]`) — state that.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6** is
  already **Confirmed**. Record: no row closes this phase; A6 stays Confirmed; voice refined without
  accuracy regression. You may note that the callout over-narrated comment (the anti-example named in
  skt-6.5-1) is now resolved in place. Do not flip any row silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE
  (open)` markers; carry still-open notes forward.
- **Lessons.** `[cross-source-schema-parity]` — confirm the Blade/classic comments converged on
  identical content across all four sections (esp. callout's `$instance['values'][...]` rule and the
  four related-articles relational shapes). Name any load-bearing universal lesson
  (`handoff-runtime-read`; `test-failures-never-out-of-scope` if a gate caught something fixed
  in-iteration).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
