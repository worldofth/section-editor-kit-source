# Documentation — qfb-2-2: wire the detector floor into the design-route Phase 3 gate

You are the documentation step for the standard task `qfb-2-2` in spec
`frontend-quality-floor-and-budgets`. Follow the deviation documentation flow defined in
`.context/praxis/templates/documentation/deviation.md` in full. The generator autonomously switches
to the deviation session shape if it reported a deviation; use the standard shape if it reported none.

Working directory: `/data/projects/wp-component-editor/`. You do not modify source, run tests, or make
implementation decisions. **You do not run `git add`/`git commit`/any state-changing git command** —
the orchestrator commits after you return.

Follow the template's steps. Task-specific notes:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, zero-padded): record what was wired
  into the Phase 3 gate (the per-variant floor call, surfaced-before-judgement, sharpens-not-gates),
  the behavioural-validation outcome and the live agent-browser road-test result, and the
  no-source-regression `npm run test` confirmation. Capture the full `### Lessons Applied` set
  including universals loaded via the harness (`conversational-skill-validation-discipline`,
  `handoff-runtime-read` — the generator re-read qfb-2-1's handoff to match the wrapper contract —
  `spec-assumption-verification`, `test-failures-never-out-of-scope`, `agent-git-discipline`).
- **Task status / index fields**: set `qfb-2-2`'s `status`. This is NOT a phase boundary
  (qfb-2-review remains); `current_phase` stays `2`; recompute `next_task` (with qfb-2-1 and qfb-2-2
  passed, the phase's remaining pending task with satisfied dependencies is `qfb-2-review`).
- **Assumption Validation Log**: read `spec.md` and walk the AVL. This task exercises A1 (the
  flatten-and-invoke at the live gate) and A4 (parser coexistence through the wired call) a second
  time, now at the route seam. Apply the partial-evidence third disposition — record the grounded
  evidence from the road-test in the `Validated When` / `Validation Method` / `Outcome` cells while
  leaving `Current Status` at `Pending` if the evidence is one-variant partial. The spec schedules a
  contemplative pause / review-trigger after Phase 2 to reality-test borrow-and-flatten (A1, A4) — the
  certifying close belongs to qfb-2-review, not here; do not overclaim `Confirmed`.
- **Diagrams**: the task's `diagrams` array names `architecture/frontend-quality-floor-flow.md` and
  `architecture/frontend-framework-flow.md`. Assess whether wiring the floor into the Phase 3 gate
  changes either (the quality-floor flow is prescriptive for this spec; the framework flow depicts the
  design route at a high level — likely no edit, but assess and flag per the template).
- **Commit message**: `[qfb-2-2]: feat - Wire detector floor into design-route Phase 3 gate`. Leave
  the Co-Authored-By line as the template's placeholder.
- **Process reflection**: write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff format
(`.context/praxis/templates/handoff/documentation-result.md`).
