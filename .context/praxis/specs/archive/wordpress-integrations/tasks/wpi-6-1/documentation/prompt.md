# Documentation — wpi-6-1: SHORTCODE_FIELD feature flag

You are the documentation step. The generator and evaluator have completed. Your job is to record progress, update indexes, craft a commit message, and write a process reflection. You do not modify source code, run tests, or run git state-changing commands.

Follow the standard documentation flow in `.context/praxis/templates/documentation/standard.md` for the full procedure. This prompt names task-specific anchors only.

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-1`
- `task_title`: `Add SHORTCODE_FIELD feature flag (build profiles + Vite feature-flags plugin)`
- `task_complexity`: `1hr`
- `diagrams`: `[]` (no diagrams associated)
- `prescribed_lessons`: `[]` (empty — generator should have stated this explicitly in handoff)

## Steps

### Step 1: Write Progress Session

Write `progress/session-{NNN}.md` per the standard template. Ground in `git status` and `git diff --stat` — the actual diff should contain only three files (`vite-plugins/feature-flags.ts`, `build-profiles/premium.yaml`, `build-profiles/free.yaml`).

The session's "Files Changed" should list those three files. The session's narrative should record:
- What was added (the new `wordpress-shortcodes` group + the two per-profile group entries)
- Why ordering mattered (the `knownGroups` enforcement check in vite-plugins/feature-flags.ts:117-124)
- What was deliberately deferred to wpi-6-3 (the ambient .d.ts declaration, the field-component lazy registration, the `shortcode.yaml` field-type config)

### Step 2: Update Progress Index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the new session entry. `type: standard` unless this was a retry.

### Step 3: Update Task Index

Edit `tasks/index.yaml`:
- `wpi-6-1.status: passed` (or `failed` per `task_status_intent`)
- `wpi-6-1.failure_count`: increment on failure, leave unchanged on pass
- `wpi-6-1.last_failure_reason`: brief description on failure, empty on pass
- `current_phase`: if `wpi-6-1.phase` (= 6) > current `current_phase` (= 5), update to 6
- `next_task`: recompute per the priority order in `documentation/standard.md` Step 3.5 — expected: `wpi-6-2` (next pending task in phase 6, no dependencies)

### Step 3a: Assumption Validation Log

The spec's Assumption Validation Log (`spec.md`) row A4 is "Premium feature-flag system gates new field types the same way existing premium fields are gated" — currently Pending, scoped to Phase 6.

This task does NOT yet validate A4 — A4 is validated when the field component lands in wpi-6-3 and the gate is exercised end-to-end. Leave A4 as-is. Note the audit decision in your handoff under "Assumption Log audit": "A4 considered; not yet validatable — wpi-6-1 introduces the flag plumbing but does not yet exercise it via a field-component consumer. Re-evaluate on wpi-6-3 close."

### Step 3b: Deviation Meta-Counter

If the generator reported no deviations, no meta-counter update is needed. If the generator reported deviations, follow the deviation-recording procedure in `templates/documentation/deviation.md` (use that variant instead of the standard flow).

### Step 4: Evaluate Diagrams

Skip — `diagrams` is empty.

### Step 5: Craft Commit Message

Commit type: `chore` (config-file edits, no production capability ships yet — the flag has no consumer until wpi-6-3).

```
[wpi-6-1]: chore - Add wordpress-shortcodes feature group + SHORTCODE_FIELD flag

Introduce a new wordpress-shortcodes feature group containing the
shortcode field. Premium build enables the group; free build disables
it. The Vite feature-flags plugin will emit __FEATURE_FIELD_SHORTCODE__
in premium builds and the runtime feature-flags.json manifest reflects
both profiles correctly.

This task is pure flag-plumbing — no source code consumer exists yet.
The TypeScript ambient declaration, FieldRenderer lazy registry entry,
and shortcode.yaml field-type config all land in wpi-6-3 alongside the
first source-code reference to the flag.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's name.

### Step 6: Process Reflection

Write `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on friction patterns, not on what you documented.

## Output Format

Return your handoff per `templates/handoff/documentation-result.md`.
