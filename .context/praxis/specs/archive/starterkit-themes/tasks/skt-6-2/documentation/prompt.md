# Documentation — skt-6-2: Classic PHP templates for sections 1-3

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6-2`, phase 6. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** Icon reconciliations (mirroring the Sage side), the showreel oembed
  resolution approach, any stored-shape correction discovered via the parity cross-check, and
  any in-scope preview/plugin bug fix surfaced when the per-section classic-branch fragment path
  first runs live (this cluster is its first real exercise). Record each per the canonical
  per-task deviation shape; mark TS-touching fixes and confirm the bundle rebuild. Update the
  meta `deviation_tracking` block if the count changed.
- **Diagrams.** This task's `diagrams` array is empty (`[]`) — no diagram evaluation needed;
  state that.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. This
  cluster contributes partial evidence to **A3** (two-theme parity — the classic mirror of the
  first three sections now exists to diff against the Sage twins; full closure spans skt-6-2 …
  skt-6-5) and **A6** (terse header comments accurate across BOTH engines — the dual-engine
  crucible A6 was waiting for). Record grounded partial evidence; do not flip either row to
  Confirmed on three sections alone (both close when all twelve classic templates are authored
  and reviewed at skt-6-review). If evidence doesn't support a change, note it in the AVL notes
  block.
- **Open coordination notes.** Sweep the Phase 6 progress sessions (and any carried forward) for
  `COORDINATION-NOTE (open)` markers; carry still-open notes forward.
- **Lessons.** The `lessons` array is `[cross-source-schema-parity]`. Run the lesson-alignment
  check (prescribed vs self-reported vs deliverable evidence): the generator handoff must carry
  the candidate/decision/reason parity table, and the templates' field access must match the
  shapes the table claims it mirrored from the Sage twins + verified against the React
  components. Name any universal lesson that was load-bearing (`handoff-runtime-read` for the
  Sage-twin reads; `discovery-first`/`bundle-rebuild-precondition` if an in-scope fix landed;
  `test-failures-never-out-of-scope`/`premium-suite-default-test` if the conditional php-test
  gate ran).

Do not modify source, run tests, or run git commands. Write the session file first, then update
the index.
