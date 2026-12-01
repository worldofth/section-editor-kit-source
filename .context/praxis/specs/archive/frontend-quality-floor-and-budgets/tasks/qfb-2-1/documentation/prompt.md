# Documentation — qfb-2-1: Impeccable detector pin + flatten-and-invoke floor wrapper

You are the documentation step for the standard task `qfb-2-1` in spec
`frontend-quality-floor-and-budgets`. Follow the deviation documentation flow defined in
`.context/praxis/templates/documentation/deviation.md` in full. This task carries genuine unknowns
(the A1 flatten step, the explicit-path-vs-resolver design-system injection, the deps-pin shape), so
the generator may report deviations — use the deviation session shape when it does, and the standard
shape when it reports none.

Working directory: `/data/projects/wp-component-editor/`. You do not modify source, run tests, or
make implementation decisions. **You do not run `git add`/`git commit`/any state-changing git
command** — the orchestrator commits after you return.

Follow the template's steps. Task-specific notes:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, zero-padded): record what the
  wrapper does, the deps-pin choice (npm package vs vendored `cli/`), how the design-system injection
  was resolved (explicit `options.designSystem`), the fixtures, and the validation results
  (type-check / lint / test + the agent-browser smoke). Capture the full `### Lessons Applied` set,
  including universal lessons that loaded via the harness (`test-failures-never-out-of-scope`,
  `handoff-runtime-read` if the generator re-read Phase-1 handoffs, `agent-git-discipline`).
- **Deviations**: record each generator-reported deviation at both task and meta levels per the
  template's mechanical-verification step. Note the deviation budget: the plan expects 3–4 across the
  11 tasks and concentrates risk on exactly this task's A1/A4 unknowns, so a deviation here is
  expected, not alarming — record it faithfully with `pre_approved`/`budget_counted` set correctly.
- **Task status / index fields**: set `qfb-2-1`'s `status` from `overall_status`. This is not a phase
  boundary (qfb-2-2 and qfb-2-review remain in Phase 2), so `current_phase` stays `2`; recompute
  `next_task` (with qfb-2-1 passed, its dependent qfb-2-2 becomes eligible).
- **Assumption Validation Log**: read `spec.md` and walk the AVL. This task is the FIRST live-detector
  exercise of the borrow-and-flatten mechanism — if the agent-browser smoke confirmed the flatten
  step feeds the detector real resolved DOM, that is genuine partial evidence for **A1** (and
  reinforces **A4** beyond qfb-1-1's parser round-trip). Apply the partial-evidence third disposition:
  record the grounded evidence in the `Validated When` / `Validation Method` / `Outcome` cells while
  leaving `Current Status` at `Pending` if the evidence is one-variant partial — do not overclaim a
  full `Confirmed` on a single smoke, and do not lose the grounded evidence by editing nothing. The
  full A1/A4 close is a Phase 2 review-trigger concern (the spec schedules a contemplative pause
  after Phase 2); leave the certifying close to the review if the evidence here is partial.
- **Diagrams**: the task's `diagrams` array names
  `architecture/frontend-quality-floor-flow.md` — assess whether the wrapper's landing changes it
  (likely no structural change; the diagram is prescriptive for this spec) and flag per the template.
- **Commit message**: `[qfb-2-1]: feat - Pin Impeccable detector + build flatten-and-invoke floor
  wrapper`. Leave the Co-Authored-By line as the template's placeholder.
- **Process reflection**: write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff format
(`.context/praxis/templates/handoff/documentation-result.md`).
