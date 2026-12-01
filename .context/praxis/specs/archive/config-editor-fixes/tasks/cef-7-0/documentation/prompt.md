# Documentation — cef-7-0: Catalogue Housekeeping

You are the documentation step for cef-7-0. The generator step has applied the eight catalogue edits and the evaluator has verified them. Your job is the standard documentation flow: write a progress session, update the task status in the index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands (no `git add`, `git commit`) — the orchestrator handles all commits.

## Context

You receive from the orchestrator:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-7-0`
- `task_title`: "Apply approved lesson + template catalogue housekeeping from cef-review-full Decisions 2 & 3"
- `task_complexity`: `1hr`
- `generator_summary`: from generator-result handoff
- `evaluator_results`: from evaluator-result handoff
- `overall_status`: `passed` or `failed` (per evaluator verdict and orchestrator's `task_status_intent`)
- `last_session`: current `last_session` from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: list of lessons the generator reported applying with their effect
- `prescribed_lessons`: `[refactors-replace, premature-abstraction]`
- `diagrams`: `[]` (no diagram impact)

## How to Work

### Step 1: Write the Progress Session File

Determine session number: `last_session + 1`. Write to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST be in the spec's `progress/` directory — never `/tmp/`.

Use the standard session template at `.claude/templates/session.md`. This is a normal completion (or retry if `is_retry` is true), not a deviation.

Ground the entry in reality: run `git status` and `git diff --stat` to see what actually changed. The eight catalogue edits should appear in the diff stat; if anything else does, note it as a scope concern.

Include a `### Lessons Applied` section listing how `refactors-replace` and `premature-abstraction` actually influenced the work (per the generator's report).

Write as flowing prose, not bullet lists. Reference specific lesson IDs and template paths inline.

### Step 2: Update the Progress Index

Read `progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new sessions entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-7-0
    task_title: "Apply approved lesson + template catalogue housekeeping from cef-review-full Decisions 2 & 3"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [refactors-replace, premature-abstraction]
```

(Adjust `lessons_applied` to only include lessons the generator reported as actually influencing decisions; if one was a no-op, omit it.)

Write the `.md` first, then Edit the index — same two-step pattern the generator followed for new lessons.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level fields** (find the entry with `id: cef-7-0`):

1. **status**: set to `passed` or `failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment if failed; leave alone if passed.
3. **last_failure_reason**: brief description if failed; empty string if passed.

**Top-level index fields**:

4. **current_phase**: cef-7-0 is phase 7. If current_phase < 7, update to 7. Otherwise leave alone.
5. **next_task**: compute next task per priority order:
   - (a) Retry candidates (failed, failure_count < 3)
   - (b) Next pending task with all dependencies passed/superseded
   - (c) `null` if nothing remains
   
   Note: cef-7-1 should also be in-flight or recently completed (parallel batch). If cef-7-1 is still pending and now eligible (no other task ahead), set `next_task: cef-7-1`. If cef-7-1 has also passed and cef-7-2 is now eligible (its dependency cef-7-1 satisfied), set `next_task: cef-7-2`. Apply the priority logic literally — do not assume.

### Step 4: Evaluate Diagrams

`diagrams` is empty. Skip this step entirely.

### Step 5: Craft the Commit Message

Format: `[task-id]: type - message`. Type for this task: `chore` (catalogue housekeeping is not feat/fix/refactor).

```
[cef-7-0]: chore - Apply lesson + template catalogue housekeeping from cef-review-full

Promoted handoff-runtime-read and sweep-table-in-handoff to weight 2.
Added fixture-isolation-for-round-trip-tests (weight 2, testing) and
spec-assumed-URL-verification (weight 1, process). Added Predecessor
Handoff Runtime Read sub-section to generator/general.md, Live-Surface
Verification step and inline-private-helper note to generator/react-component.md,
and rg flag clarification to CLAUDE.md and generator/general.md.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Adapt the body to reflect what the generator actually did (in case of any deviation). Keep first line under 72 characters. Use your actual model name.

### Step 6: Write Process Reflection

Write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-7-0/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (file location issues, repeated reads, etc.), not on what you documented.

## Output Format

Return your results using the documentation result handoff format at `.claude/templates/handoff/documentation-result.md`.
