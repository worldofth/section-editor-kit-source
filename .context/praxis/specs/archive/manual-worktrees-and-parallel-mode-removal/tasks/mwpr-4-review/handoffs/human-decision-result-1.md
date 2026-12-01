# Phase 4 Human Decision — mwpr-4-review

Decision recorded: 2026-05-13.

## Decision 1: Code Findings — REQUEST_CHANGES

Scope: fix **M1, M2, L1**; skip **L2**.

### M1 — Vestigial "Sequential" framing (FIX)

Six surgical edits across two files (one phrase or one heading each, following the SC6-M1 pattern from mwpr-4-1 iteration 2):

- `.frameworks/praxis/routes/work-next/SKILL.md:130` — "override the normal **sequential** flow" → "override the normal flow".
- `.frameworks/praxis/routes/work-next/SKILL.md:200` — "After all pipeline steps complete successfully **(sequential mode)**:" → drop the parenthetical entirely.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:22` — drop the "**sequential**" qualifier from "sequential pipeline dispatch" in the intro paragraph.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:76` — `GO_SEQUENTIAL["Enter sequential mode"]` → neutral label (e.g., `"Begin pipeline"`), OR drop the node if M2's restructure collapses the subgraph.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:86-87` — `%% ── Sequential Pipeline ──` comment + `["Sequential Pipeline Execution"]` subgraph title → drop "Sequential" qualifier in both.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:130-131` — `%% ── Sequential Task Completion ──` comment + `["Sequential Task Completion"]` subgraph title → drop "Sequential" qualifier in both.

### M2 — `exec_mode` no-op decision subgraph (FIX)

The subgraph at lines 72-81 makes no decision: every branch terminates at `GO_SEQUENTIAL`. Restructure per the reviewer's option (a) or (b):

- **Option (a)** — collapse `exec_mode` into `task_selection` (rename to "Retry Check + Phase Scan"), eliminating the false mode-decision framing entirely.
- **Option (b)** — reshape to show what the phase scan actually does post-parallel-mode (pre-checks dependencies for the next pending task, since `next_task` may not be set).

Reviewer recommends addressing M1 + M2 together. Generator chooses the option; document rationale.

### L1 — Deviation-tracking convention clarification (FIX)

`tasks/index.yaml:169` shows `mwpr-4-1` with `deviations: []` while session-007 narrates 4 iteration-1 + 1 iteration-2 deviations. The `meta.deviation_tracking.current_count: 5` and `tasks_with_deviations: [mwpr-2-1]` may now be stale.

Action: add a one-line clarification in the spec's deviation-tracking convention (either in `spec.md` or as a note in the `tasks/index.yaml` `meta.deviation_tracking` block) stating which deviations count for the running counters (e.g., "only deviations that survive into the final state and represent plan-deviation at task-status level — iteration scope-revision deviations resolved in the same task do not count"). No counter changes required.

### L2 — Cosmetic complexity narrative (SKIP)

Session-007's "complexity actual: 2 iterations" annotation vs the unchanged `complexity: 1hr` is cosmetic; praxis convention is to keep estimated complexity stable as a forecasting record. No action.

## Decision 2: Lessons — APPROVE NO CHANGES

The review's Section 2 explicitly records no new lessons, no weight adjustments, no deprecations, no merges. The three prescribed lesson applications (`handoff-runtime-read` × 2 in mwpr-4-1 and mwpr-4-2; `sweep-table-in-handoff` in mwpr-4-1) were all confirmed in code evidence. No lesson-index edits required.

## Decision 3: Template Catalogue — APPROVE ALL 5 RECOMMENDATIONS

Apply all five recommendations as written:

- **R1** (priority: medium) — Add "Cold-read pre-flight" subsection to `.context/praxis/templates/generator/praxis-route-update.md` between Sections-To-TOUCH enumeration and cut-application step. Carries the (a)/(b)/(c) hit-classification framing from the recommendation.
- **R2** (priority: low) — Add "Static Context File Strategy" subsection to BOTH `.context/praxis/templates/generator/praxis-route-update.md` AND `.context/praxis/templates/generator/skill-implementation.md`. Cite the mwpr-4-1 and mwpr-4-2 two-file patterns as canonical examples.
- **R3** (priority: low) — Add "Variant: delete-md-then-edit-index" subsection to `.context/praxis/templates/generator/skill-implementation.md` covering inverse-direction lesson-deletion with reverse-order intra-file discipline.
- **R4** (priority: low) — Add "Substring-match classification" callout to `.context/praxis/templates/generator/lesson-deletion-checklist.md` (or consolidated under skill-implementation.md per R3 landing). Notes that variant-suffix substring hits in retained lesson detail files are expected Archive hits.
- **R5** (priority: low) — Update `.context/praxis/templates/generator/praxis-route-update.md`'s cut-list template to require a per-identifier "subgraph source" annotation for Mermaid-diagram class-assignment delete entries.

## Routing for review-fix

The review-fix step should apply:
- **Code remediation**: M1 (six edits) + M2 (subgraph restructure, generator-chosen option) + L1 (convention clarification).
- **Lesson index edits**: NONE.
- **Template catalogue updates**: R1 + R2 + R3 + R4 + R5.

After review-fix, the documentation step runs and is the single writer of `mwpr-4-review` status to `tasks/index.yaml` (set to `passed`) and the progress session to `progress/index.yaml`.
