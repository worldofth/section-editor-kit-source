# Documentation — skt-6.5-6: Sweep the non-section comment surfaces (both themes)

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6.5-6`, phase 6.5. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** The keep-vs-cut judgment across heterogeneous infra surfaces (which
  technical prose is load-bearing vs archaeology — e.g. how much of `render.php`'s docblock to keep,
  whether a class-name reference in `header.php` earns its place as a teaching note) is genuine
  latitude. Record judgment calls as deviations (`pre_approved: true`, `budget_counted: false`). If the
  generator changed executable code, a helper body, or YAML data, or commented a CLEAN file, record it
  plainly as a real deviation.
- **Diagrams.** Empty (`[]`) — state that.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. **A6** is
  already **Confirmed**. Record: no row closes this phase; A6 stays Confirmed; the non-section surfaces
  now match the section comments' teaching voice, completing the phase's voice pass. Do not flip any row
  silently.
- **Open coordination notes.** Sweep the Phase 6 / 6.5 progress sessions for `COORDINATION-NOTE (open)`
  markers; carry still-open notes forward. (This is the last standard task before the phase review, so
  a clean carry-forward matters.)
- **Lessons.** `[cross-source-schema-parity]` — confirm the mirrored infra surfaces (the two
  `helpers.php`; the render-loop teaching note) converged where behaviour is shared. Name any
  load-bearing universal lesson (`handoff-runtime-read`; `test-failures-never-out-of-scope` if the
  grep/php -l gate caught anything fixed in-iteration).

Do not modify source, run tests, or run git commands. Write the session file first, then update the
index.
