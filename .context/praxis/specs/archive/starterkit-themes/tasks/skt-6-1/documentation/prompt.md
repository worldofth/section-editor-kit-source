# Documentation — skt-6-1: Scaffold the classic PHP starter-kit theme + preview conformance

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full — it defines every step
(progress session, progress index, task status/index fields, deviation recording at task +
meta level, diagram evaluation, commit message, process reflection, output format). This
prompt names only the task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6-1`, phase 6. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect (this is the phase's deviation-heavy crucible).** The generator was
  asked to record: the theme name (pinned default `fieldwork-classic` — a divergence is a
  deviation), the `site/.gitignore` negation for the new theme (`pre_approved: true`,
  `budget_counted: false`, infrastructure precedent), the shipped-assets/sprite-commit
  decision (design choice), the static-map + icon helper design choices, and — the load-
  bearing set — **every in-scope plugin/preview bug fix** surfaced by the live conformance
  test (`discovery-first-scope-expansion-vs-phase-boundary-deferral`). Record each per the
  canonical per-task deviation shape with its trigger and scope boundary. Bounded/forced
  infrastructure fixes are `budget_counted: false`; a genuine runtime scope expansion is
  `budget_counted: true`. A high deviation count here is expected and correct — do not
  under-report to keep the number low. Update the meta-level `deviation_tracking` block in
  `tasks/index.yaml` (`current_count`, `tasks_with_deviations`) accordingly, and note whether
  the running count is tracking the plan's "weighted toward Phase 6" budget.

- **TypeScript-touching fixes.** If any deviation touched `.ts`/`.tsx`, confirm the session
  records that the bundle was rebuilt (`build:free`/`build:premium`) before the browser re-
  check, per `bundle-rebuild-precondition-for-typescript-regressions` — including the
  deterministic-hash sub-case if the rebuilt chunk was byte-identical.

- **Diagrams.** This task's `diagrams` array is
  `[architecture/overall-architecture.md, preview/live-update-cycle.md]`. Evaluate both: the
  two-theme render contract is now realised on the classic side (a second engine with its own
  visible plain-PHP loop), and the classic live-preview path has been exercised end-to-end for
  the first time. Make a direct additive update if minor; flag `outdated` if the change is
  structural. Do not skip this step.

- **Assumption Validation Log.** The spec has an AVL (`### Assumption Validation Log` in
  `spec.md`). Preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it. skt-6-1 is
  the live crucible for several rows — record each from the evaluator's conformance evidence,
  and after any narrated row edit run `git diff -- spec.md` to confirm it landed:
  - **A1** ("render-mode selected by an explicit theme-registered filter without regressing the
    Sage path") → Phase 3 advanced it structurally; this task is its live closure. Move toward
    **Confirmed** if the classic theme's filter registration flips preview to the classic path
    live AND the Sage path is unregressed (the plugin's Sage-path PHPUnit suites stayed green).
    State the evidence; do not overclaim if only partially exercised.
  - **A2** ("`realpath()`-under-theme-base gate is sufficient traversal hardening") → this task
    is its live closure — move toward **Confirmed** if the evaluator confirmed traversal
    attempts are rejected against the live include path. State the vectors checked.
  - **A5** ("shipping pre-compiled Tailwind assets makes the classic theme build-optional") →
    this task's direct crucible — **Confirmed** if the theme rendered from shipped/committed
    assets with no build step; otherwise record what was missing and leave Pending.
  - **A3** ("two themes stay in parity via parallel hand-authoring") → the classic theme now
    exists to diff against the Sage half, but A3 is a two-theme property whose full closure
    spans the section tasks (skt-6-2 … skt-6-5). Record grounded partial evidence (scaffold +
    render loop + helpers mirror `fieldwork`) and leave `Current Status: Pending`.
  - **A6** ("terse header comments stay accurate without a checker") → not exercised by the
    scaffold (no section templates yet); leave as-is with a note that Phase 6's section tasks
    are its dual-engine crucible.
  If a row's evidence does not support a change, record the decision in the Assumption Log
  notes block rather than flipping silently.

- **Open coordination notes.** Sweep the Phase 6 progress sessions (and any carried from Phase
  5) for `COORDINATION-NOTE (open)` markers and carry still-open notes forward.

- **Lessons.** The `lessons` array is
  `[section-callsites-must-mirror-reconciliations-recursive-descent,
  discovery-first-scope-expansion-vs-phase-boundary-deferral,
  bundle-rebuild-precondition-for-typescript-regressions,
  live-user-reproductions-belong-to-agent-browser-not-playwright]`. Run the lesson-alignment
  check (prescribed vs self-reported vs deliverable evidence) for each and record concrete
  evidence: where the recursive descent was mirrored, each discovery-first in-scope fix, any
  bundle rebuild, and that agent-browser (not Playwright) was the gate. Also name any universal
  lesson that was load-bearing (`test-failures-never-out-of-scope` if php-test gated the pass,
  `premium-suite-default-test` if both suites ran, `handoff-runtime-read` if the generator
  re-located seams by structure).

Do not modify source, run tests, or run git commands. Write the session file first, then
update the index.
