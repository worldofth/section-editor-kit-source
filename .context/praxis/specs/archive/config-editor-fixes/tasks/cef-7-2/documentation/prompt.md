# Documentation — cef-7-2: Kitchen-Sink Section + Blade Template + Main Content-Type Registration

You are the documentation step for cef-7-2. The generator has authored the kitchen-sink section YAML, matching Blade template, and main.yaml registration; the evaluator has verified `lint:config`, `lint:config:field-types`, `build`, scope containment, coverage completeness, and main.yaml registration. Your job is the standard documentation flow.

You do not modify source code. You do not run tests. You do not run git commands.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-7-2`
- `task_title`: "Author kitchen-sink section YAML + Blade template + register under main content-type"
- `task_complexity`: `2hr`
- `generator_summary`: from generator-result handoff (includes coverage sweep table)
- `evaluator_results`: pass/fail per mechanical check + Phase 3 sub-checks
- `overall_status`: `passed` or `failed`
- `last_session`: current `last_session` from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons were applied and how
- `prescribed_lessons`: `[handoff-runtime-read, spec-category-assumption-verification, config-enablement]`
- `diagrams`: `[]` (no diagram impact)

## How to Work

### Step 1: Write the Progress Session File

Determine session number: `last_session + 1`. Write to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST live in the spec's `progress/` directory — never `/tmp/`.

Use the standard session template (`.claude/templates/session.md`). This is normal completion (or retry if `is_retry`). Not a deviation by default — but if the generator-result reports any deviation (e.g., deliberately excluded an additional field type beyond the documented WP Relational exclusions, or had to depart from the audit's recommendations for a technical reason), use the deviation variant instead.

Ground the entry: run `git status` and `git diff --stat`. Three files should appear: `kitchen-sink.yaml`, `kitchen-sink.blade.php`, `main.yaml`. If anything else does, note as a scope concern.

Include a `### Lessons Applied` section recording how `handoff-runtime-read`, `spec-category-assumption-verification`, and `config-enablement` actually influenced the work.

The session should also surface the **headline coverage stats** — N field types covered, M deliberately excluded (with reasons), hidden-field exercised end-to-end (yes/no). Future readers (cef-7-3's generator, the cef-7-review reviewer) will look at the session for a summary before reading the kitchen-sink files themselves.

Write as flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a sessions entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-7-2
    task_title: "Author kitchen-sink section YAML + Blade template + register under main content-type"
    status: passed | failed
    type: standard | deviation | retry
    file: session-{NNN}.md
    lessons_applied: [handoff-runtime-read, spec-category-assumption-verification, config-enablement]
```

Trim `lessons_applied` to those genuinely applied (drop any reported as no-op).

Two-step pattern: write `.md` first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level fields** (find `id: cef-7-2`):

1. **status**: `passed` or `failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment if failed; leave alone if passed.
3. **last_failure_reason**: brief if failed; empty string if passed.

**Top-level index fields**:

4. **current_phase**: cef-7-2 is phase 7. If `current_phase < 7`, update to 7.
5. **next_task**: compute next per priority order:
   - (a) Retry candidates (failed, failure_count < 3)
   - (b) Next pending with all dependencies passed/superseded
   - (c) `null` if nothing remains
   
   With cef-7-2 passed, cef-7-3 becomes eligible (its only dependency is cef-7-2). Set `next_task: cef-7-3`. But cef-7-3's folder is not yet authored — `/work-next` will need to invoke `/create-next-task` first. That's fine; the index just signals what's next.

### Step 4: Record the Deviation (Conditional)

If the generator reported a deviation: append to the task entry's `deviations` array AND increment `meta.deviation_tracking.current_count`, append `cef-7-2` to `tasks_with_deviations`. Use deviation type `implementation_approach` for "deliberately excluded a field type with reason" cases.

If no deviation, skip Step 4.

### Step 5: Evaluate Diagrams

`diagrams` is empty. Skip.

### Step 6: Craft the Commit Message

Format: `[task-id]: type - message`. Type: `feat` (new section + new template + content-type registration is feature work).

```
[cef-7-2]: feat - Add kitchen-sink section + Blade template for e2e render-fidelity validation

Authored kitchen-sink.yaml exercising N field types (M deliberately
excluded: WP Relational types needing real WP data). Authored matching
kitchen-sink.blade.php that reads every field via $data['HANDLE'] so
cef-7-3's browser validation can verify each value reaches render.
Registered the section under main.yaml so it is selectable when
authoring a page. Hidden field includes explicit value: kitchen-sink-
section-id and the Blade reads it — closing the cef-4-3 gap where the
config-set value's render path was unverified.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Adapt the body to reflect actual coverage counts and any deviations. Keep first line under 72 characters. Use your actual model name.

### Step 7: Write Process Reflection

Write to `.claude/specs/config-editor-fixes/tasks/cef-7-2/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
