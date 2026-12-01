# Documentation — cef-7-1: Field-Type Inventory & Render-Path Audit

You are the documentation step for cef-7-1. The generator step has produced an inventory deliverable (`render-path-audit.md`) and the evaluator has verified scope containment + completeness. Your job is to record the session, update task status, and commit message authoring.

This task uses the **deviation** documentation variant — not because a deviation is expected, but because audit tasks frequently surface unanticipated discoveries (a field type with broken render path, a Blade template that consumes a non-existent field, etc.) that warrant explicit recording even when the audit itself "passed". If the generator-result handoff reports no deviations or surprises, you may downgrade the session type to `standard` (see Step 1 below) — the deviation template structure still gives you the right scaffolding for the handoff fields you'll actually use.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`).

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-7-1`
- `task_title`: "Spike — field-type inventory & render-path audit (produce render-path-audit.md)"
- `task_complexity`: `1hr`
- `generator_summary`: from generator-result handoff, including headline counts and hidden-field render verdict
- `deviation_details`: any deviation the generator reported (procedure step skipped, structural marker substitution, etc.)
- `evaluator_results`: scope-containment + deliverable-completeness verdicts
- `overall_status`: `passed` or `failed`
- `last_session`: current `last_session` from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: what generator reported applying for `out-of-scope-validation` and `spec-category-assumption-verification`
- `prescribed_lessons`: `[out-of-scope-validation, spec-category-assumption-verification]`
- `diagrams`: `[]` (no diagram impact)

## How to Work

### Step 1: Write the Progress Session File

Determine session number: `last_session + 1`. Write to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST live in the spec's `progress/` directory — never `/tmp/`.

**Choosing the session template variant:**

- If the generator reported any deviation (procedure step adapted, structural marker substituted for stale line numbers, etc.) OR the deliverable's "Out-of-scope observations" section contains substantive entries: use the **deviation** session variant from `.claude/templates/session.md`. Include a `### Deviations from Plan` section.
- If the generator-result reports "Deviations: None" AND the deliverable's "Out-of-scope observations" section is empty or minimal: use the **standard** session variant.

In either case, ground the entry in reality — run `git status` and `git diff --stat`. The deliverable file should appear in the diff, plus task-folder bookkeeping (handoff results, process reflections), and nothing else. If anything else appears, note as a scope concern.

Include a `### Lessons Applied` section recording how `out-of-scope-validation` and `spec-category-assumption-verification` actually influenced the audit (per the generator's report).

The session should also surface the **headline counts and hidden-field verdict** from the deliverable — this is the audit's payload. Future readers (cef-7-2's generator, the cef-7-review reviewer, the human) will look at the session for a summary before reading the full deliverable. Include 2–4 sentences naming: total field-types catalogued, count with verified render paths, count without consumers, hidden-field verdict.

Write as flowing prose with complete sentences, not bullet lists.

### Step 2: Update the Progress Index

Read `progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a sessions entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-7-1
    task_title: "Spike — field-type inventory & render-path audit (produce render-path-audit.md)"
    status: passed | failed
    type: standard | deviation
    file: session-{NNN}.md
    lessons_applied: [out-of-scope-validation, spec-category-assumption-verification]
```

`type` matches the variant chosen in Step 1. Trim `lessons_applied` to those the generator actually applied (drop any reported as no-op).

Two-step pattern: write the `.md` first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level fields** (find `id: cef-7-1`):

1. **status**: set to `passed` or `failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment if failed; leave alone if passed.
3. **last_failure_reason**: brief if failed; empty string if passed.

**Top-level index fields**:

4. **current_phase**: cef-7-1 is phase 7. If `current_phase < 7`, update to 7. Otherwise leave alone.
5. **next_task**: compute next per priority order:
   - (a) Retry candidates (failed, failure_count < 3)
   - (b) Next pending with all dependencies passed/superseded
   - (c) `null` if nothing remains
   
   Note: cef-7-0 may have completed in parallel. If cef-7-2 (depends on cef-7-1) is now eligible, set `next_task: cef-7-2`. Apply the priority logic literally.

### Step 4: Record the Deviation (Conditional)

If the generator reported a deviation OR the audit surfaced a substantive out-of-scope observation worth tracking:

**Task-level**: append to the cef-7-1 entry's `deviations` array:

```yaml
      - session: session-{NNN}
        type: implementation_approach | requirement_change | technical_constraint
        description: "{What deviated and why, in 1–3 sentences}"
```

For an audit task, common deviation types are `implementation_approach` (procedure adapted) or `technical_constraint` (cited file's structure didn't match the procedure's assumptions).

**Meta-level**: edit `meta.deviation_tracking`:
- Increment `current_count` by 1
- Append `cef-7-1` to `tasks_with_deviations` if not already present

If no deviation was reported and out-of-scope observations are minimal, skip Step 4 entirely. Do not invent a deviation to fit the template.

### Step 5: Evaluate Diagrams

`diagrams` is empty. Skip this step.

### Step 6: Craft the Commit Message

Format: `[task-id]: type - message`. Type for an audit task: `chore` (the deliverable is documentation; no implementation).

```
[cef-7-1]: chore - Audit field-type inventory + render paths; produce render-path-audit.md

[N] field-type YAMLs catalogued. [N] with verified render path via Sage Blade
consumer; [N] with no consumer found. Hidden field render verdict:
[verified-consumer-found | no-consumer-found | partial]. Out-of-scope
observations: [N items | none].

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Adapt the body to reflect the actual headline counts and verdict from the deliverable. Keep first line under 72 characters. Use your actual model name.

### Step 7: Write Process Reflection

Write to `.claude/specs/config-editor-fixes/tasks/cef-7-1/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
