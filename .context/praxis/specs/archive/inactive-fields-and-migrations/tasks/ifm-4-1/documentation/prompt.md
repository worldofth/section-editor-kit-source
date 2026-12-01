# Documentation — ifm-4-1: `usePathOptions` hook + `PathPickerDropdown` component

You are the documentation step in the ifm-4-1 task pipeline. The generator has completed and the evaluator has returned a verdict. Your job is to record the outcome: write a progress session, update the progress index, update task status in the task index, audit the Assumption Validation Log, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`, `git push`). The orchestrator handles all commits after this step returns.

This prompt adapts `.context/praxis/templates/documentation/standard.md`. Deviation is NOT expected for this task — the deliverable is well-specified (pure walk + memoised hook + thin primitive wrapper). The one design hand-off the generator makes — choosing between `combobox-select` / `select` / native `<select>` based on what `src/components/ui/` actually contains — is a primitive-availability decision, not a scope deviation. If the generator records it in the Deviations section anyway, treat it as a `pre_approved: true, budget_counted: false` entry. If the generator deviates substantively (e.g., adds a new field-type registration despite the prompt's explicit prohibition), switch to the deviation template and record the rationale.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-4-1`
- `task_title`: "usePathOptions hook + PathPickerDropdown component"
- `task_complexity`: 2hr
- `generator_summary`: from the generator-result handoff
- `evaluator_results`: pass/fail per check + qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: this task's prescribed lessons list (empty — universal lessons only)
- `diagrams`: this task's diagrams array (empty — see Step 4)

## Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST be written to the spec's `progress/` directory — never to `/tmp/` or anywhere else.

Use the **standard session template** from `.context/praxis/templates/session.md`. Include:

- Brief overview of what was built: the pure walk function `getPathOptions` in `src/lib/migrations/pathOptions.ts`, the memoised hook `usePathOptions` in `src/hooks/usePathOptions.ts`, and the `PathPickerDropdown` component in `src/components/PathPickerDropdown.tsx`, each with a sibling test file.
- A short note on the primitive choice the generator made (`combobox-select` / `select` / native `<select>`) and what that means for ifm-4-2's wiring. If the choice is a fallback to native, flag that for the phase reviewer.
- A `### Implementation Audit` subsection grounded in `git status` / `git diff --stat`. The expected diff is exactly six new files under `src/lib/migrations/`, `src/hooks/`, and `src/components/`. Anything else is a deviation or scope creep — name it explicitly.
- A `### Lessons Applied` section listing the universal lessons that visibly shaped the implementation (typical: `premature-abstraction` for declining to extract a shared walker; `react-component file-export-hygiene` for keeping the `PathOption` type in `pathOptions.ts` rather than the component file; `bundle-rebuild-precondition-for-typescript-regressions` is NOT applicable to this task because no integration / browser test is involved). Omit lessons that did not influence the work.
- If this is a retry (`is_retry: true`), incorporate retry elements (what was different this time, root-cause analysis of the prior iteration's failure).

Write as clear flowing prose with complete sentences. Ground your entry in reality via `git status` and `git diff --stat`.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-4-1
    task_title: "usePathOptions hook + PathPickerDropdown component"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [<universal lesson IDs the generator reported>]
```

Use UTC ISO 8601 for the timestamp.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the `ifm-4-1` entry. Edit it to:

1. Set `status: passed` (or `status: failed` if `overall_status` is `failed`).
2. On failure, set `last_failure_reason` to a short string (≤60 chars) capturing the dominant blocker.
3. On success, leave `last_failure_reason: ` (empty/null).
4. Increment `failure_count` if this attempt failed.
5. Set the `deviations` array. Expected shape:
   - If the generator picked an existing shadcn primitive cleanly: empty array `[]`.
   - If the generator fell back to native `<select>` because the primitives were insufficient: one entry, `pre_approved: false, budget_counted: true`, with a `notes` field naming what was missing and recommending ifm-4-2 install a primitive in a follow-up.
   - If the generator made a substantive deviation (e.g., registered a new field type despite the prohibition): record it accurately and flag for the phase reviewer.

Also update top-level `tasks/index.yaml` fields:
- Update `next_task` to `ifm-4-2` if this task passed.
- Update `current_phase` to `4` if it is still `3` (this task is the first Phase 4 task to complete).

### Step 3a — Assumption Validation Log Audit

Read `{spec_path}/spec.md` and locate the `## Epistemic Humility` → `### Assumption Validation Log` table.

For ifm-4-1, the most likely relevant row is:

- **A3** — Dropdown path picker is sufficient UX for v1 of the migrations editor. ifm-4-1 builds the dropdown component but does not exercise it against real config-tree scale. The status remains **Pending** until ifm-4-2's browser round-trip exercises the picker against a real section/content-type config in the editor surface. Do NOT shift A3 to Confirmed at this task. If the generator's tests included a scale fixture (10+ path options) and the picker rendered cleanly, note that as evidence in the documentation handoff but leave A3 Pending pending real-editor exercise in ifm-4-2.

Other rows are unlikely to shift at this task. If a row's evidence is clearly produced (e.g., the walk's correctness across the FieldType union supports a related assumption), perform the Edit; otherwise, note the audit pass in the documentation result handoff under a brief "Assumption Log audit" notes block.

### Step 3b — Deviation Meta-Counter Update

If any deviations have `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of such entries (NOT by 1) and append `ifm-4-1` to `tasks_with_deviations` if not already present.

For ifm-4-1, expected deviations are `pre_approved: true, budget_counted: false` (the primitive-choice hand-off) or none — meta-counter does NOT increment in those cases. The exception is a runtime fallback to native `<select>`, which IS budget-counted.

## Step 4 — Diagram Evaluation

The task's `diagrams` array is empty (per `tasks/index.yaml`). No diagram evaluation needed for this task — the hook + component pair are surfaces the editor will eventually mount, but the existing architecture diagrams do not depict component-level structure.

If you discover during the session walk that an architecture diagram does need updating (unexpected; flag in the handoff), do NOT update it in this step. Recommend a follow-up via the `mermaid-diagram` route in the documentation handoff's notes block.

## Step 5 — Craft the Commit Message

Use the format expected by the orchestrator:

```
[ifm-4-1]: feat - Add usePathOptions hook + PathPickerDropdown component

Added the path-options walk function (src/lib/migrations/pathOptions.ts) that
emits the flat list of valid migration destinations from a section or content-type
config, the memoised React hook that wraps it, and the controlled-select React
component that renders the options. The walk skips array-typed fields (repeater,
sections, children) and recurses through tabs branches per FR-5. No editor
integration in this task — wiring lands in ifm-4-2.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adjust the body if the generator's actual implementation diverged (e.g., native `<select>` fallback) — the body should reflect what was built, not what was planned.

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's identity.

## Step 6 — Write the Documentation Result Handoff

Write to `{spec_path}/tasks/ifm-4-1/handoffs/documentation-result.md` following `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number written.
- Task status set in `tasks/index.yaml` (`passed` or `failed`).
- Deviations recorded (count + summaries; expected: 0–1 entries).
- Assumption Validation Log changes (which rows shifted, citation back to this task as evidence; A3 in particular should remain Pending).
- Diagrams affected (empty array — none).
- Commit message (full text).
- Notes on any orchestrator-action follow-up (e.g., "ready for ifm-4-2 to begin", "primitive choice was X — ifm-4-2 should mirror or escalate").

## Step 7 — Write the Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: any Edit that hit a uniqueness collision, any Read that surprised you, any path resolution issues. Do not describe what you wrote — that is the documentation-result handoff's job.

## What You Do NOT Do

- Do not modify source code or test code.
- Do not modify any diagram file. Diagrams are out of scope for this task.
- Do not run tests, type-check, lint, or build.
- Do not commit. The orchestrator runs `git add` and `git commit` after this step returns.
- Do not edit `tasks/index.yaml` fields beyond your scope (status, failure_count, last_failure_reason, deviations array, next_task / current_phase on success).
- Do not skip the Assumption Validation Log audit. If no rows shift, explicitly note that in the handoff. A3 is primed to remain Pending; do not silently shift it to Confirmed.
