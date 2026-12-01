# Documentation — skt-6-3: Classic PHP templates for sections 4-6

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6-3`, phase 6. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** Icon reconciliations (mirroring the Sage side), any stored-shape
  correction discovered via the parity cross-check (esp. the team `values`-nesting or the
  pricing nested-list shape), and any in-scope preview/plugin bug fix. Record each per the
  canonical per-task deviation shape; mark TS-touching fixes and confirm the bundle rebuild.
  Update the meta `deviation_tracking` block if the count changed.
- **Diagrams.** `diagrams` array is empty (`[]`) — state that no diagram evaluation is needed.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. This
  cluster adds partial evidence to **A3** (two-theme parity) and **A6** (dual-engine comment
  accuracy); record grounded partial evidence, do not flip either to Confirmed (both close at
  skt-6-review across all twelve classic templates). Note decisions in the AVL notes block if
  evidence doesn't support a change.
- **Open coordination notes.** Sweep Phase 6 progress sessions for `COORDINATION-NOTE (open)`
  markers; carry still-open notes forward.
- **Lessons.** The `lessons` array is `[cross-source-schema-parity]`. Run the lesson-alignment
  check: the handoff must carry the parity table, and the templates' field access (esp. team's
  `$member['values'][...]`) must match the shapes it claims to have mirrored from the Sage twins
  + verified against the React components. Name any universal lesson that was load-bearing
  (`handoff-runtime-read`; `discovery-first`/`bundle-rebuild-precondition` if an in-scope fix
  landed; `test-failures-never-out-of-scope`/`premium-suite-default-test` if the conditional
  php-test gate ran).

Do not modify source, run tests, or run git commands. Write the session file first, then update
the index.
