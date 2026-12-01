# Documentation — ifm-2-1: InactiveFieldsPanel

You are the documentation step in the ifm-2-1 task pipeline. The generator has completed (with at least one expected deviation — see below) and the evaluator has returned a verdict. Your job is to record the outcome: write a progress session, update the progress index, update task status in the task index, record deviations, evaluate the task's diagram, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`, `git push`). The orchestrator handles all commits after this step returns.

This prompt adapts `templates/documentation/deviation.md`. Deviation is expected here because the task explicitly left two design decisions to the generator (the render-site corrections from project-plan.md and the new context method for per-section delete), both flagged in `generator/integration-sites.md` and the generator's prompt.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-2-1`
- `task_title`: "InactiveFieldsPanel — per-section + top-level surface with copy + delete actions"
- `task_complexity`: 4hr
- `generator_summary`: from the generator-result handoff
- `deviation_details`: from the generator-result handoff's Deviations section
- `evaluator_results`: pass/fail per check + Playwright dispatch result + qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: this task's prescribed lessons list (empty in the global index for ifm-2-1; universal lessons load via the harness)
- `diagrams`: this task's diagrams array — `architecture/overall-architecture.md` (from the global tasks index)

## Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST be written to the spec's `progress/` directory — never to `/tmp/` or anywhere else.

Use the **deviation session template** from `.context/praxis/templates/session.md`. Include:

- Brief overview of what was built (the InactiveFieldsPanel component, its two integration sites, the new data-layer recipe, the new context method, the Playwright spec).
- `### Deviations from Plan` section explaining:
  - The project plan named `ComponentCard.tsx` and `App.tsx` as integration sites; the generator integrated into `ComponentBody.tsx` and `TopLevelFields.tsx` instead. Note this was pre-approved at task-creation time via `generator/integration-sites.md`.
  - The generator added a new `removeSectionLostValue` context method and a corresponding `removeSectionLostValueWithPatches` data-layer recipe (not in the plan). Note this was an in-scope scope expansion driven by `data-layer-context-flow` (weight 5): per-section delete must flow through the patch/history pipeline so undo/redo observes it.
  - Any other deviations the generator reported (run `git status` and `git diff --stat` to ground your description in the actual diff).
- `### Disposition Shifts` section noting reinforced patterns (data-layer-context-flow validated again; walk-the-tree validated again) and any new patterns (e.g., the `setLostValues` plain-replace vs. `removeSectionLostValue` patch-flowing split is a useful precedent for future "two flavours of lostValues mutation" decisions).
- `### Lessons Applied` section listing the lessons the generator reported applying (e.g., `data-layer-context-flow`, `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, `handoff-runtime-read`).
- If this is also a retry (`is_retry: true`), incorporate retry elements (what was different this time, root-cause analysis of the prior iteration's failure).

Write as clear flowing prose with complete sentences. Ground your entry in reality via `git status` and `git diff --stat`.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-2-1
    task_title: "InactiveFieldsPanel — per-section + top-level surface with copy + delete actions"
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Write the `.md` file first, then Edit the index — the index must never reference a file that does not exist.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the ifm-2-1 entry and the top-level fields:

**Task-level fields**:

1. **status**: `passed` or `failed` based on `overall_status` (or `task_status_intent` if the orchestrator passed one).
2. **failure_count**: increment by 1 if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: write a brief description if `failed`; clear if `passed`.

**Top-level fields**:

4. **current_phase**: compare ifm-2-1's `phase: 2` with the existing `current_phase`. If 2 > current_phase, update. Otherwise leave.
5. **next_task**: compute per the standard priority order:
   - (a) retry candidates (`status: failed`, `failure_count < 3`) by phase then position.
   - (b) next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.

If ifm-2-1 passes, the next task should be `ifm-2-review` (its only Phase 2 sibling; dependencies are satisfied).

After updating, check if all Phase 2 tasks are now `passed` or `superseded`. If so, note phase completion in your output.

## Step 3a — Assumption Validation Log Audit

Read `{spec_path}/spec.md`. The spec has an Assumption Validation Log section. Walk it as a checklist:

For each row, check whether ifm-2-1's evidence supports a status change. The lifecycle states are: **Assumed (low/medium/high confidence)** → **Confirmed** | **Challenged** | **Invalidated** | **Refined**.

ifm-2-1 produces evidence relevant to **none** of the explicit assumption rows (A1–A7) — the assumptions all relate to migrations, mass-migration write strategy, dropdown UX, premium dependency direction, and parity discipline. ifm-2-1's surface (UI for orphaned values + a new mutation method) does not touch any of them directly.

However, the task DOES validate an implicit assumption: that the lostValues UI surface can be built without any further data-layer plumbing beyond what ifm-1-3 produced. If that turned out to be wrong (e.g., the generator had to extend the reconciler or the HiddenInput serialiser), record that in the documentation handoff's "Assumption Log audit" notes block as a refinement signal even though no log row maps to it directly.

If no row changes apply, note in the documentation handoff: "Assumption Log audit: walked rows A1–A7; none have evidence from ifm-2-1. Implicit-assumption check: [confirmed | refined] that ifm-1-3's data-layer surface was sufficient for the UI tier (no further data-layer changes were required beyond the new context method, which was scope expansion, not predecessor gap)."

## Step 4 — Record the Deviation

Record each deviation the generator reported in BOTH the task's `deviations` array AND the meta-level counter.

**Task-level**: Append per-deviation entries to `tasks[ifm-2-1].deviations`. Use the canonical shape:

```yaml
      - description: "<one-sentence summary plus rationale block>"
        pre_approved: <true | false>
        budget_counted: <true | false>
        notes: "<optional — when budget_counted: false>"
        rationale: "<optional — when description is too compressed>"
```

Expected deviations (based on generator/integration-sites.md):

- **D1 (render-site correction)**: `pre_approved: true`, `budget_counted: false`. The plan named ComponentCard / App; the static context redirected to ComponentBody / TopLevelFields. Pre-decided, not runtime. Notes: "Pre-approved by `generator/integration-sites.md` static context at task-creation time. No runtime divergence — the static context overrode the project-plan.md prose."

- **D2 (new context method for per-section delete)**: `pre_approved: true`, `budget_counted: true`. The plan did not name `removeSectionLostValue` or `removeSectionLostValueWithPatches`; the static context required them on `data-layer-context-flow` grounds. Pre-approved at task-creation time but counts toward budget because it is a scope expansion (`discovery-first-scope-expansion-vs-phase-boundary-deferral`). Rationale: "Per-section delete must flow through the patch/history pipeline so undo/redo observes it. `setLostValues` is a plain useState replace and bypasses history — sufficient for top-level (recovery surface, undo/redo not the natural recovery path) but wrong for per-section. The new context method + data-layer recipe extend the existing mutation-with-patches pattern."

- **D3+ (any other runtime deviations)**: read the generator's handoff and add entries as needed. Mark `pre_approved: false` for any unforeseen runtime divergence; `budget_counted: true` unless the rationale is explicitly out-of-scope (e.g., orchestrator-level environmental fix).

**Meta-level**: count entries with `budget_counted: true` (call this `n`). Increment `meta.deviation_tracking.current_count` by `n`. Add `ifm-2-1` to `tasks_with_deviations` if `n > 0` and not already present.

### Mechanical verification

After updating both task-level and meta-level, run:

```bash
cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml
```

Verify ifm-2-1 does NOT appear in the output. If it does, the task-level array was not populated despite the meta counter being incremented — re-open the entry and append the per-deviation items.

Walk the per-deviation table: for each `D{n}` the generator reported, confirm a corresponding entry exists in `tasks[ifm-2-1].deviations`. Explicit "filled in task-level array? Y/N" verification per row catches the mwpr-2-1 M1 pattern.

## Step 5 — Evaluate Diagrams

The task has one diagram: `architecture/overall-architecture.md` (at `.context/praxis/diagrams/architecture/overall-architecture.md`).

Read the diagram. Assess impact:

- The InactiveFieldsPanel adds a new component node in the editor tree, mounted in two places (TopLevelFields and ComponentBody). If the existing diagram includes those nodes, add the panel as a child of each.
- The new `removeSectionLostValue` context method extends the EditorStateContext surface. If the diagram includes the context's mutation methods, add this one alongside `updateField` / `addSection` / etc.

Decision:

- **Minor update needed**: invoke `/mermaid-diagram update .context/praxis/diagrams/architecture/overall-architecture.md "ifm-2-1: add InactiveFieldsPanel component mounted in TopLevelFields and ComponentBody; add removeSectionLostValue to EditorStateContext methods"` (or a similar concise description).
- **Major update needed or uncertain**: invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/overall-architecture.md outdated "Code changed in task ifm-2-1: new InactiveFieldsPanel + EditorStateContext extension"`.

Default to minor update unless the diagram structure fundamentally changes. When in doubt, flag for review.

## Step 6 — Craft the Commit Message

Format: `[ifm-2-1]: type - brief summary`. The type is `feat` (new component + new feature surface). Keep the first line under 72 characters.

Template:

```
[ifm-2-1]: feat - Add InactiveFieldsPanel + per-section delete mutation

Implemented the InactiveFieldsPanel component for surfacing top-level and
per-section lostValues with copy + delete actions. Mounted in TopLevelFields
(top-level) and ComponentBody (per-section) — correcting the project plan's
ComponentCard / App references via the static context redirect. Added a new
removeSectionLostValue context method backed by removeSectionLostValueWithPatches
in sectionsDataLayer.ts; the new method flows through the patch / history
pipeline so undo/redo observes per-section deletes (data-layer-context-flow,
weight 5). Top-level delete continues to use setLostValues (the plain
useState replace ifm-1-3 introduced). Authored tests/e2e/specs/inactive-fields.spec.ts
covering the multi-layer assertion shape (UI + hidden-input readback).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `{orchestrator will substitute}` as the literal placeholder — the orchestrator's commit step substitutes the committing model's name at commit time.

If the task failed, switch the commit message to note the failure reason and what was attempted.

## Step 7 — Process Reflection

Write `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Reflect on what went smoothly and what caused friction during the documentation step (e.g., assumption-log row-mapping ambiguity, diagram-update decision, deviation-classification edge cases). Note any suggestions for improving documentation prompts.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. ifm-2-1 is not an audit-style task — omit the `audit_summary` block (set to `null`).

## What you do NOT do

- Do not commit. The orchestrator owns all git operations.
- Do not modify source code or project files (beyond the spec / progress / task-index bookkeeping this step owns).
- Do not run tests, type-check, or lint.
- Do not interpret evaluator output beyond what the structured fields say.
- Do not skip the assumption-log audit step — even when the conclusion is "no rows changed", the explicit walked-and-recorded note matters for audit integrity.
- Do not skip the mechanical verification in Step 4 — the `rg '^\s*deviations: \[\]'` check is one command and closes the recurring miss pattern.
