# Documentation — cef-7-3: Browser Round-Trip + Render Validation

You are the documentation step for cef-7-3. The generator produced `render-fidelity-findings.md` (per-field verdict table + headline hidden-field result + recommendations); the evaluator verified scope containment, deliverable completeness, and verdict grounding. Your job is to record the session, update task status, craft a commit message, and surface the headline findings prominently.

This task uses the **deviation** documentation variant — browser tests routinely surface unanticipated findings worth recording explicitly. Even if the validation "passed" (verdicts grounded, no scope violation), the per-field verdict table may include `fail-render` / `fail-save` / `partial` results that drive cef-7-fix-N task creation. The deviation template gives the right scaffolding to surface those.

You do not modify source code. You do not run tests. You do not run git commands.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-7-3`
- `task_title`: "Browser round-trip + render validation against kitchen-sink (produce render-fidelity-findings.md)"
- `task_complexity`: `2hr`
- `generator_summary`: from generator-result handoff (includes headline test result and recommendation summary)
- `deviation_details`: any deviation the generator reported (Maps blocked, scenario adaptations, etc.)
- `evaluator_results`: scope-containment + deliverable-completeness + verdict-grounding verdicts
- `overall_status`: `passed` or `failed`
- `last_session`: current `last_session` from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons were applied
- `prescribed_lessons`: `[handoff-runtime-read, reconciliation-awareness]` (plus any additional lessons the generator reported applying, e.g., `out-of-scope-validation`, `fixture-isolation-for-round-trip-tests`, `spec-assumed-URL-verification`)
- `diagrams`: `[]` (no diagram impact)

## How to Work

### Step 1: Write the Progress Session File

Determine session number: `last_session + 1`. Write to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST live in the spec's `progress/` directory — never `/tmp/`.

Use the **deviation** session template variant from `.claude/templates/session.md`. Browser validations frequently surface deviations (Maps API blocked, fields rendering unexpectedly, save mutations producing surprising shapes). The deviation variant includes a `### Deviations from Plan` section and a `### Disposition Shifts` section.

If the generator-result reports "Deviations: None" AND the per-field verdict table is all `pass` AND no out-of-scope observations were logged: you may downgrade to the standard session variant. Do not invent a deviation to fit the template.

Ground the entry: run `git status` and `git diff --stat`. Should show only the deliverable, screenshots, and task-folder bookkeeping. If anything else does, note as a scope concern.

Include a `### Lessons Applied` section recording how each applied lesson influenced the validation (especially `out-of-scope-validation` — what was logged rather than fixed).

The session MUST surface the **headline findings** in its first paragraph. This is the canonical Phase 7 verification — future readers (cef-7-review reviewer, cef-final, the human) will look at this session for the answer to "did the kitchen-sink validate end-to-end?". Write 2-4 sentences naming:

- Hidden-field `sectionId` verdict (pass / fail) — this is the primary outcome
- Headline counts (N pass, M fail-render, K fail-save, L partial, J blocked)
- Whether cef-7-fix-N tasks are recommended (count + brief shape) or not

Write as flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a sessions entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-7-3
    task_title: "Browser round-trip + render validation against kitchen-sink (produce render-fidelity-findings.md)"
    status: passed | failed
    type: deviation | standard | retry
    file: session-{NNN}.md
    lessons_applied: [list-of-actually-applied-lessons]
```

Trim `lessons_applied` to those genuinely applied (drop reported no-ops).

Two-step pattern: write `.md` first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level fields** (find `id: cef-7-3`):

1. **status**: `passed` or `failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment if failed; leave alone if passed.
3. **last_failure_reason**: brief if failed; empty string if passed.

**Top-level index fields**:

4. **current_phase**: cef-7-3 is phase 7. If `current_phase < 7`, update.
5. **next_task**: compute next per priority order:
   - (a) Retry candidates (failed, failure_count < 3)
   - (b) Next pending with all dependencies passed/superseded
   - (c) `null` if nothing remains

   With cef-7-3 passed, cef-7-review becomes eligible (its dependencies are cef-7-0, cef-7-1, cef-7-2, cef-7-3 — all now passed). Set `next_task: cef-7-review`. cef-7-review's folder is already authored (alongside this task) so the orchestrator can dispatch directly.

   IMPORTANT: if the deliverable's per-field verdict table includes any `fail-*` or `partial` rows AND the human has not yet decided on cef-7-fix-N task creation, the human may want to create those tasks BEFORE cef-7-review runs. Surface this in your session entry but do not modify the index speculatively — the orchestrator and human will sort it out post-completion.

### Step 4: Record the Deviation (Conditional)

If the generator reported a deviation OR the per-field verdict table includes substantive `fail-*` / `partial` / `blocked` rows OR the validation surfaced a substantive out-of-scope observation:

**Task-level**: append to the cef-7-3 entry's `deviations` array:

```yaml
      - session: session-{NNN}
        type: implementation_approach | technical_constraint
        description: "{What deviated and why, in 1-3 sentences}"
```

For an audit task that surfaced fail-render results, common deviation type is `technical_constraint` (the round-trip path is broken in identifiable places — captured for cef-7-fix-N to address).

**Meta-level**: edit `meta.deviation_tracking`:
- Increment `current_count` by 1
- Append `cef-7-3` to `tasks_with_deviations` if not already present

If no deviation, skip Step 4.

### Step 5: Evaluate Diagrams

`diagrams` is empty. Skip.

### Step 6: Craft the Commit Message

Format: `[task-id]: type - message`. Type for an audit task: `chore` (the deliverable is documentation; no implementation).

```
[cef-7-3]: chore - Browser-validate kitchen-sink render-fidelity; produce findings.md

Authored a Phase 7 Kitchen-Sink Test page in WP, populated [N] field
types with deterministic test values, saved, captured rendered DOM.
Hidden-field sectionId headline test: [PASS | FAIL]. Per-field verdicts:
[N] pass, [M] fail-render, [K] fail-save, [L] partial, [J] blocked,
[F] not-tested (deliberate exclusion). Recommendations for cef-7-fix-N:
[N] task(s) | none required.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Adapt body to reflect actual headline result and counts. Keep first line under 72 characters. Use your actual model name.

### Step 7: Write Process Reflection

Write to `.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
