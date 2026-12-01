# Documentation — cef-8-5: Fix Arc-B Round-Trip Blockers + Carry-Over UX Bugs

You are the documentation step in cef-8-5's pipeline. The generator has completed a coordinated fix batch closing four findings (R-1, N-1, B-1, B-2), and the evaluator has produced its verdict. Your job is to write a progress session capturing what happened, update the progress and task indexes, record any deviations, evaluate diagrams if any, and craft a commit message.

You use the **deviation template variant** because coordinated-fix tasks that span YAML + React + config tend to surface third-level fixes (cef-8-2's session-037 is the nearby precedent — an ad-hoc architectural cleanup surfaced during what was planned as a narrow form fix). If the generator reports no deviation, fall back to the standard session format at write time — but default to expecting a deviation.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (`git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after documentation returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-8-5`
- `task_title`: `Fix Arc-B round-trip blockers + carry-over UX bugs (R-1, N-1, B-1, B-2)`
- `task_complexity`: `2hr`
- `generator_summary`: what the generator reported (changes, files, deviations, out-of-scope observations)
- `deviation_details`: if the generator deviated, what changed from plan and why
- `evaluator_results`: pass/fail per check type, error output if any, browser scenario results
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from `.claude/specs/config-editor-fixes/progress/index.yaml`
- `is_retry`: whether this is a retry attempt, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying and how
- `prescribed_lessons`: `[fix-all-errors, schema-generation-invariant, reconciliation-awareness, out-of-scope-validation]`
- `diagrams`: empty for cef-8-5 — skip the diagram evaluation step entirely

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.claude/specs/config-editor-fixes/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory — NEVER `/tmp/` or any other location.

Use the **deviation session template** from `.claude/templates/session.md`. If `deviation_details` is empty AND `generator_summary` reports no deviation AND no third-level fix was applied, use the standard session format instead — but by default, expect a deviation.

Required sections for this task:

- **Summary** — what was accomplished (four findings closed plus any third-level fix). Name each finding by ID and briefly describe the closing change.
- **Files changed** — cross-reference against the generator's "Files changed" section; run `git status` and `git diff --stat` to confirm the list.
- **Validations** — pull from evaluator_results: each mechanical check's status, each browser scenario's status with screenshot references.
- **Lessons Applied** — cite how `fix-all-errors`, `schema-generation-invariant`, `reconciliation-awareness`, and `out-of-scope-validation` actually influenced the work (pull concrete examples from the generator's "Lessons applied" section). If a prescribed lesson did NOT apply (e.g., `schema-generation-invariant` was moot because B-1 didn't need a type change), say so — don't fabricate a citation.
- **Deviations from Plan** — ONLY if the generator deviated. State what the plan called for (cef-8-4's Recommendations-for-cef-8-5+), what actually happened, and why.
- **Disposition Shifts** — if the work reinforced or challenged any patterns. For example: if B-1's Save-validation implementation matched an existing error-surface convention cleanly, note that as a reinforced pattern. If it had to introduce a new convention, note that as a challenged pattern.
- **Spec-Closure Readiness** — this task exists specifically to unblock Phase 8 review. State explicitly whether the two blocking findings (R-1, N-1) are now closed per the evaluator's browser verdict, and whether cef-8-review is unblocked.

If `is_retry` is true, incorporate retry elements (what was different this iteration, root-cause analysis) into the session.

Ground the entry in reality by running `git status` and `git diff --stat` to see actual file changes.

Write as clear flowing prose with complete sentences, not bullet lists.

### Step 2: Update the Progress Index

Read `.claude/specs/config-editor-fixes/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-8-5
    task_title: "Fix Arc-B round-trip blockers + carry-over UX bugs (R-1, N-1, B-1, B-2)"
    status: passed | failed
    type: deviation | standard
    file: session-{NNN}.md
    lessons_applied: [list of lesson IDs the generator actually applied]
```

The two-step order matters: Write the `.md` file FIRST, then Edit the index. This ensures the index never references a missing file.

For `type`, use `deviation` if a deviation was recorded; otherwise `standard`. For `lessons_applied`, include only lesson IDs the generator reported as genuinely applied (use `[]` if none).

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`. You own the following fields for the cef-8-5 entry:

**Task-level fields**:

1. **status**: Set to `passed` or `failed` based on `overall_status`. If the orchestrator passes a `task_status_intent` (used to distinguish retry-eligible from blocked), honour that intent over raw `overall_status`.
2. **failure_count**: If status is `failed`, increment by 1. If passed, leave unchanged (history is retained).
3. **last_failure_reason**: If failed, write a brief description (e.g., "browser Scenario 2 failed: Save completed without surfacing validation error"). If passed, clear to empty.

**Top-level index fields**:

4. **current_phase**: Compare cef-8-5's `phase` (8) with `current_phase`. If `current_phase` is already 8, leave unchanged. If lower, update to 8.
5. **next_task**: Compute per the priority order:
   - (a) Retry candidates: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - (b) Next pending task: the first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - If no tasks remain (all `passed`, `superseded`, or `failed` with `failure_count >= 3`), set `next_task` to `null`.

   On a successful cef-8-5 pass, the next task should be `cef-8-review` (its dependencies are cef-8-1 through cef-8-5, all of which will now be passed).

After updating fields, check if all Phase 8 tasks now have `status: passed` or `status: superseded`. Note this as phase completion if so (but note cef-8-review is still pending — phase 8 is not complete until cef-8-review lands).

### Step 4: Record the Deviation

If the generator reported a deviation OR applied a third-level fix, record it in both the task entry and the meta section of `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level**: Append to the cef-8-5 entry's `deviations` array:

```yaml
      - session: session-{NNN}
        type: {deviation_type}
        description: >-
          {What deviated and why, including the lesson citations that justified
          any scope expansion. Multi-line block scalar for readability.}
```

Deviation types:
- `implementation_approach` — the generator used a different technical approach than planned (e.g., B-1 Save validation wired through a context method instead of a component-local handler)
- `validation_failure` — evaluator failures required a different approach
- `requirement_change` — a requirement turned out to be different than specified
- `technical_constraint` — a technical limitation forced a different approach (e.g., the error-surface convention the generator matched required a specific wiring that wasn't predicted)
- `scope_expansion` — a third-level fix was applied in the same changeset (fix-all-errors or reconciliation-awareness justified it)

Choose the type that best matches what the generator reported.

**Meta-level**: Edit `meta.deviation_tracking`:
- Increment `current_count` by 1
- Add `cef-8-5` to `tasks_with_deviations` if not already present

If no deviation occurred, skip this step entirely — do NOT append an empty entry or increment the meta counter.

### Step 5: Evaluate Diagrams

cef-8-5's `diagrams` array is empty. Skip this step entirely.

### Step 6: Craft the Commit Message

Use the `[task-id]: type - message` format. Pick `type` based on the dominant change:

- `fix` — primary framing for this task (closes four bug findings). Almost certainly the right choice.
- `feat` — only if B-1's Save validation is substantial enough to feel like a new feature rather than a bug guard; defer to `fix` unless the generator's own language calls it a feature.

Example structure:

```
[cef-8-5]: fix - Close Arc-B blockers + carry-over UX bugs

Close R-1 (ksRange handle mismatch) by renaming the Arc-B fixture's
ksRange handle to ksRangeSingle to align with Arc-A and the shared
Blade. Close N-1 (main.yaml omission) by adding kitchen-sink-arc-b to
the content-edit sections list. Close B-1 (Save-without-validation) by
adding a label/handle non-empty guard at Save time. Close B-2 (missing
category input) by exposing category on the inline child-section
schema in children.yaml.

{If deviations or third-level fixes apply, add a paragraph here.}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Keep the first line under 72 characters. If the task failed, note the failure reason in the body.

Use your actual model name in the Co-Authored-By line.

### Step 7: Write Process Reflection

Write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-8-5/handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Reflect on what went well and what caused friction during documentation — any index-file parse errors, session-file path confusion, deviation-type judgement calls, etc. Note suggestions for improving documentation prompts.

## Output Format

Return your results using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`. Include:

- Session number written
- Progress index update confirmation (new session count, new last_session)
- Task status update confirmation (status, failure_count, last_failure_reason, current_phase, next_task)
- Deviation recorded (if applicable) with type and one-line summary
- Commit message (for the orchestrator to use verbatim)
- Phase-completion note if all Phase 8 tasks except cef-8-review are now passed
