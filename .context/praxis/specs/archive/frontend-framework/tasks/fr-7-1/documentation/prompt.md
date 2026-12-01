# Documentation — fr-7-1: the `library` route SKILL

You are the documentation step for fr-7-1. Follow `.context/praxis/templates/documentation/deviation.md` in full — this task uses the **deviation** variant (not `standard`) because the generator resolved genuine planner-delegated latitude (the suggestion-surface shape re-derived from the brand orchestrator, the element-contract shape, the pin-grouping approach, and the route's write-scope resolution). Record those as the deviation narrative the variant expects.

Key context for this task:

- **Spec path**: `.context/praxis/specs/frontend-framework`. **Task**: fr-7-1. **Title**: "Author .frameworks/frontend/routes/library/SKILL.md — suggestion-driven browse/reuse of pins (brownfield path)". Deliverable: one portable markdown SKILL, `.frameworks/frontend/routes/library/SKILL.md`. `validations: []` (no code build) — ground the progress entry in `git status` / `git diff --stat`, not in test output.
- **Deviations**: the generator's `pre_approved: true`, `budget_counted: false` latitude resolutions (suggestion-surface shape, element-contract shape, pin-grouping approach, write-scope resolution) do NOT increment the deviation meta-counter — they are descriptive audit trail. Record them in the session and confirm the `deviations` array in `tasks/index.yaml` reflects them. Do not increment `meta.deviation_tracking.current_count` for `budget_counted: false` entries.
- **Lessons applied**: record `cross-source-schema-parity` in the session's `### Lessons Applied` and the index `lessons_applied` — how the four-way parity directive + pin sentence + runtime re-read + self-grep realised it (the library SKILL is the 4th of 4 parity sources).

## Assumption Validation Log audit — A1 gets its final route-seam data point (this phase)

Perform an AVL audit against `.context/praxis/specs/frontend-framework/spec.md` as an explicit checklist (not a contemplative pass). This is the injected AVL step for this task: `documentation/deviation.md`'s AVL handling applies, and A1 is the row this phase advances.

- **A1 (route decomposition — sitemap/wireframe/design/library + init is the right split).** fr-7-1 authors the **library** route — the **last** of the five route/init seams the spec set out to build. With library authored, all five seams (init, sitemap, wireframe, design, library) have been exercised at the authoring level with no merge/split pressure observed. This is a substantial new data point that continues A1's partial support. But **do NOT flip A1 to `Confirmed`**: the AVL row itself names the outstanding evidence — "a real non-fixture dogfood run remains." Authoring the library route on top of fixtures is not the same as running a full sitemap→design→library descent on a real target. State the disposition explicitly: A1 receives its final route-seam authoring data point from Phase 7 and stays **partial/open** pending a real dogfood run; the last seam is now exercised but the end-to-end real run is still owed. If the evidence genuinely supports only a partial-support note (the expected case), leave `Current Status` as-is with an updated `Validated When` / `Validation Method` / `Outcome` reflecting the library-seam data point — do not over-claim. A2/A3/A4/A5/A6/A7 remain as-is for this task (A4/A6/A7 are the design-route rows the fr-6 steps already dispositioned; A2 wireframe; A3/A5 already Confirmed). The **fr-7-review** documentation step is the natural closer for this phase's AVL disposition — your job here is the initial partial-evidence write for A1; if you edit any AVL row, run the mandatory `git diff -- spec.md` verification to confirm the edit landed.

## Diagrams

The task's `diagrams` array carries `architecture/frontend-framework-flow.md`. Evaluate it: the library route is the last route in the framework flow the diagram depicts, and the diagram was authored knowing all five routes. Assess whether authoring the library SKILL changes what the diagram shows. In the expected case the diagram already depicts the library route and needs **no** per-task edit — the diagram's status flip to `implemented` is the **full-spec review** (fr-review-full) job at spec close, not this task's. Only make a direct `/mermaid-diagram update` if the authored route materially diverges from the depicted flow; when uncertain, flag via `update-status … outdated` rather than editing. Do not flip the diagram's status to `implemented` here.

## Coordination notes

Grep the fr-7-1 progress session and handoffs for any `COORDINATION-NOTE (open):` markers the generator/evaluator deferred out of scope. Register any per the deviation template's carry-forward discipline; if none, state so.

## Status, next task, commit

- Set fr-7-1 `status: passed` (or `failed` per `overall_status` / `task_status_intent`). Update `current_phase` to 7 if higher than current. Recompute `next_task` per the priority order: with fr-7-1 passed, the next pending task with satisfied dependencies is **fr-7-review** (phase 7 review; depends on `[fr-7-1]`). Set `next_task: fr-7-review`. (fr-7-review's folder is already authored by create-next-tasks.)
- Commit message: `[fr-7-1]: docs - author library route SKILL + pin-schema parity` (type `docs` — markdown/reference deliverable, no code). Leave the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder. Do NOT run `git add` / `git commit` — the orchestrator commits after you return.

Write a process reflection to `handoffs/process-reflection-documentation.md`, and return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`).
