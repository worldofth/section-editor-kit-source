# Documentation — ifm-4-2: Migrations editor surface with browser round-trip

You are the documentation step in the ifm-4-2 task pipeline. The generator has completed (with at least one design decision recordable as a deviation — see below) and the evaluator has returned a verdict. Your job is to record the outcome: write a progress session, update the progress index, update task status in the task index, audit the Assumption Validation Log, evaluate the task's diagrams, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`, `git push`). The orchestrator handles all commits after this step returns.

This prompt adapts `.context/praxis/templates/documentation/deviation.md`. Deviation is expected here because the task scope spans many surfaces and at least one design hand-off is realistic:

- **Shape A vs Shape B** for the migrations editor — Shape A (inline repeater in AdminPages.php's editorConfigData) is the recommended shape; the generator may have picked Shape B (new field-type YAML wrapping the repeater) if discovery revealed Shape A produces a worse UX.
- **Editor-context accessor** — the wrapper component reads the editor's config from React context. The exact accessor name (`useConfig`, `useEditorState`, etc.) depends on what `EditorStateContext` exposes; the generator's choice is recorded as a deviation if it required a small adjustment.
- **Primitive choice carry-over** from ifm-4-1 — if ifm-4-1 fell back to a native `<select>`, the spec's interaction pattern in this task differs from the Radix three-step click pattern. Record the carry-over.

If the generator's handoff reports "Deviations: None" because the implementation followed the recommended shape without substantive adjustments, follow the standard flow from `.context/praxis/templates/documentation/standard.md` instead.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-4-2`
- `task_title`: "Migrations editor surface in section + content-type config editors with browser round-trip"
- `task_complexity`: 4hr
- `generator_summary`: from the generator-result handoff
- `deviation_details`: from the generator-result handoff's Deviations section
- `evaluator_results`: pass/fail per check + Playwright dispatch result + qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: this task's prescribed lessons list (empty in global index — universal lessons only)
- `diagrams`: this task's diagrams array (empty — see Step 4)

## Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST be written to the spec's `progress/` directory — never to `/tmp/` or anywhere else.

Use the **deviation session template** from `.context/praxis/templates/session.md` (the deviation variant — includes Deviations from Plan, Disposition Shifts, and Lessons Applied sections).

Include:

- Brief overview of what was built: the five new-field-type touchpoints landing the `migration-path` type; the `MigrationPathField` wrapper bridging `TextFieldProps` to `PathPickerDropdown`'s richer prop shape; the regenerated JSON schemas; the `migrations` entry added to both `editorConfigData` arrays in `AdminPages.php`; the Playwright spec with four scenarios pinning round-trip fidelity end-to-end.
- A short note on which shape the generator chose (A vs B) and the rationale.
- A `### Deviations from Plan` section. Expected entries (adapt per the generator's actual deviations):
  - **Shape decision** — Shape A (inline repeater in AdminPages.php) vs Shape B (new field-type YAML). Both are acceptable per the task brief. Classification: `pre_approved: true, budget_counted: false`.
  - **Editor-context accessor** — the wrapper's choice of `useConfig()` / `useEditorState()` / equivalent. Pre-approved (the brief told the generator to read the context to confirm); record which accessor was used and why. Classification: `pre_approved: true, budget_counted: false`.
  - **Primitive carry-over from ifm-4-1** — if ifm-4-1 used a Radix primitive, the spec's interaction pattern follows the three-step click; if ifm-4-1 used native `<select>`, the spec uses `userEvent.selectOptions`. Carry-over only — not a deviation per se — but document it in the session for future readers.
  - **Any unanticipated portal-boundary discoveries** during integration — if the wrapper needed a small adjustment to render correctly inside the existing `PortalContainerProvider`, record it. Classification: `pre_approved: false, budget_counted: true`. Rationale: the integration revealed a portal scoping issue that was not in the spec's predictions.
  - Any other deviations the generator reported (run `git status` and `git diff --stat` to ground your description in the actual diff).
- A `### Disposition Shifts` section noting reinforced patterns (the five-touchpoint discipline applied cleanly; the multi-layer assertion shape applied to the editor round-trip; the AdminPages.php two-branch wiring repeating the ifm-1-4 PHP-side lesson on the React side) and any new patterns observed.
- A `### Lessons Applied` section listing the universal lessons the generator reported applying. Typical for this task: `schema-generation-invariant` (regenerated rather than hand-edited); `bundle-rebuild-precondition-for-typescript-regressions` (built free bundle before Playwright dispatch); `playwright-spec-multi-layer-assertion-shape` (Layer 2 readback on every save scenario); `fixture-isolation-for-round-trip-tests` (cloned fixture, not shipped); `dnd-kit-accessible-name-scope-hazard` (data-slot locator for the drag handle); `portal-container-radix` (verified the existing provider covers the picker without nesting).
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
    task_id: ifm-4-2
    task_title: "Migrations editor surface in section + content-type config editors with browser round-trip"
    status: passed | failed
    type: deviation | standard
    file: session-{NNN}.md
    lessons_applied: [<universal lesson IDs the generator reported>]
```

Use UTC ISO 8601 for the timestamp.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the `ifm-4-2` entry. Edit it to:

1. Set `status: passed` (or `status: failed` if `overall_status` is `failed`).
2. On failure, set `last_failure_reason` to a short string (≤60 chars) capturing the dominant blocker.
3. On success, leave `last_failure_reason: ` (empty/null).
4. Increment `failure_count` if this attempt failed.
5. Set the `deviations` array. Follow the worked example shapes from `.context/praxis/templates/documentation/deviation.md` Step 4. Expected entries adapt per generator output; the canonical shape is:

```yaml
deviations:
  - description: "<Shape A | Shape B> for migrations editor surface — <one-line rationale>. Pre-approved at task-creation time."
    pre_approved: true
    budget_counted: false
    notes: "<one-line rationale>"
  - description: "Editor-context accessor — chose <accessor name> after reading EditorStateContext."
    pre_approved: true
    budget_counted: false
    notes: "<one-line rationale>"
```

Adjust per actual generator output. If both decisions defaulted to the recommended shapes with no substantive rationale, the deviations array may be empty (`[]`) and this becomes a standard task.

Also update top-level `tasks/index.yaml` fields:
- Update `next_task` to `ifm-4-review` if this task passed (the next task in Phase 4 is the phase review).
- Leave `current_phase` for the orchestrator.

### Step 3a — Assumption Validation Log Audit

Read `{spec_path}/spec.md` and locate the `## Epistemic Humility` → `### Assumption Validation Log` table.

For ifm-4-2, the most likely relevant rows are:

- **A3** — Dropdown path picker is sufficient UX for v1 of the migrations editor. ifm-4-2 exercises the picker in the real editor against real configs via the Playwright spec. **Likely status shift from Pending to Confirmed**, with Validated When = ifm-4-2, Validation Method = Playwright spec at tests/e2e/free/migrations-editor.spec.ts (four scenarios: section round-trip, content-type round-trip, reorder + delete, delete-rule shape; Layer 1 UI + Layer 2 on-disk YAML readback; cloned fixture; ~N path options exercised), Outcome = picker is usable at typical config scale (10–40 options); UX is acceptable for v1; a searchable tree picker is deferred to a later iteration if scale reveals issues (per spec Review Triggers).

  **Caveat**: if the picker's option count exceeded ~50 in any test scenario and the spec observed UX friction (slow open, no type-to-filter, etc.), the row may shift to "Refined" rather than Confirmed — qualified by the friction observation and a recommendation to revisit at the Phase 7 timeframe. Read the generator handoff for any UX observations before deciding the shift.

- **A6** — TS/PHP runner parity reduces to three contracts. ifm-4-2 does NOT exercise the runner; it exercises the editor's round-trip. A6's status is unchanged by this task.

- **A7** — Module-level buffer + post-mount drain pattern surfaces all reconciliation-time migration failures. Confirmed at ifm-3-2; unchanged by this task.

Perform the Edits on `spec.md` if shifts are warranted. Note any override decisions in the documentation handoff.

### Step 3b — Deviation Meta-Counter Update

If any deviations have `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of such entries (NOT by 1) and append `ifm-4-2` to `tasks_with_deviations` if not already present.

For ifm-4-2, expected deviations are `pre_approved: true, budget_counted: false` (the shape and accessor decisions) — meta-counter does NOT increment in those cases. Runtime discoveries (portal-boundary adjustments, unexpected schema post-processor changes) ARE budget-counted; increment the counter for any of those that appear.

## Step 4 — Diagram Evaluation

The task's `diagrams` array is empty per `tasks/index.yaml`. No diagram evaluation needed for ifm-4-2 — the migrations editor surface is a UI addition that the existing architecture diagrams do not depict at component level.

If you discover during the session walk that an architecture diagram does need updating (e.g., the `overall-architecture.md` diagram should gain a `MigrationsEditor` node — the plan's diagram-impact section mentions ifm-2-1's `InactiveFieldsPanel` and ifm-6-2's `MassMigrationPage` but does NOT name a Phase 4 diagram impact, so this is unexpected), do NOT update it in this step. Recommend a follow-up via the `mermaid-diagram` route in the documentation handoff's notes block.

## Step 5 — Craft the Commit Message

Use the format expected by the orchestrator:

```
[ifm-4-2]: feat - Wire migrations editor surface into section + content-type editors

Registered the migration-path field type at the five FieldRenderer touchpoints
(FieldType union, SectionConfigField variant, EAGER_FIELD_COMPONENTS map,
ALL_KNOWN_FIELD_TYPES set, regenerated JSON schemas). Added the MigrationPathField
wrapper that reads the current config from React context and renders
PathPickerDropdown with the derived path options. Wired a migrations repeater
entry into both editorConfigData arrays in AdminPages.php (section and
content-type branches). New Playwright spec covers four round-trip scenarios
end-to-end through ConfigTransformer.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adjust the body if the generator's actual implementation diverged (e.g., Shape B with a new field-type YAML; native `<select>` interaction pattern). The body should reflect what was built, not what was planned.

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's identity.

## Step 6 — Write the Documentation Result Handoff

Write to `{spec_path}/tasks/ifm-4-2/handoffs/documentation-result.md` following `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number written.
- Task status set in `tasks/index.yaml` (`passed` or `failed`).
- Deviations recorded (count + summaries; expected: 2–4 entries).
- Assumption Validation Log changes (which rows shifted; A3 in particular).
- Diagrams affected (empty array — none).
- Commit message (full text).
- Notes on any orchestrator-action follow-up (e.g., "ready for ifm-4-review to begin", "A3 confirmed at this task", "overall-architecture.md may want a Migrations node — flagged for follow-up via mermaid-diagram route").

## Step 7 — Write the Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: any Edit that hit a uniqueness collision, any Read that surprised you, any path resolution issues. Do not describe what you wrote — that is the documentation-result handoff's job.

## What You Do NOT Do

- Do not modify source code or test code.
- Do not modify any diagram file. Diagram diagnosis goes in the handoff; an update is a separate task.
- Do not run tests, type-check, lint, or build.
- Do not commit. The orchestrator runs `git add` and `git commit` after this step returns.
- Do not edit `tasks/index.yaml` fields beyond your scope (status, failure_count, last_failure_reason, deviations array, next_task on success). The orchestrator may update `current_phase` separately.
- Do not skip the Assumption Validation Log audit. If A3 does not shift (e.g., the picker UX showed clear friction at scale), explicitly note that in the handoff. Do not silently leave A3 Pending without justification.
