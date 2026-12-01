# Documentation Prompt: disc-3-3

You are the documentation step for disc-3-3 — the task that updated `.frameworks/discovery/routes.md`'s Status paragraph and init entry to reflect that init is now authored. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-3-3`
- `task_title`: Update discovery routes.md status and description for init
- `task_complexity`: 15min
- `generator_summary`: what the generator reported (the two regions edited, any reconciliation decisions, any note about disc-3-2's findings influencing wording)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which lessons the generator reported applying
- `prescribed_lessons`: `[]` — no lessons prescribed at task level
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write `session-{NNN}.md` (zero-padded to 3 digits) inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality: run `git status` and `git diff --stat`.

For this task, the session should note:

- The Status paragraph revision in one sentence (old state → new state)
- The init entry reconciliation outcome (trigger-phrase sync, any wording tightening)
- Any note from the generator handoff about disc-3-2's findings shaping the wording (e.g., "disc-3-2 found no critical findings so the Status paragraph claims init is usable")

Include a `### Lessons Applied` section only if the generator's handoff cites three-layered-portability-discipline or another lesson as applied. Otherwise omit it.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-3-3
    task_title: Update discovery routes.md status and description for init
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Use `[]` unless the generator's handoff explicitly cited a lesson as applied.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-3-3` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`

At the top level of the index:

- `current_phase`: if disc-3-3's phase (3) exceeds the stored `current_phase`, update. Otherwise leave.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-3-3 passing, the next task is `disc-3-review` (its dependencies are disc-3-1, disc-3-2, disc-3-3).

After updating disc-3-3's status, check whether all three Phase 3 standard tasks (disc-3-1, disc-3-2, disc-3-3) are now `passed`. If so, this is Phase 3 implementation-complete; note this in your documentation-result output so the orchestrator knows the phase review should dispatch next.

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`. For disc-3-3:

```
[disc-3-3]: chore - Update discovery routes.md for init availability

Revise the Status paragraph in .frameworks/discovery/routes.md to
state that init is now authored and the other eight routes remain
target-only. Reconcile the init entry under Bootstrap against the
init SKILL.md's frontmatter description — trigger phrases now match
between the two sources.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened. If the generator had to phrase init's status with a qualification (because disc-3-2 surfaced critical findings), mention it. Keep the first line under 72 characters.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-3-3/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number, the status, the commit message, any lessons recorded as applied, and the phase-completion flag if all Phase 3 standard tasks are now passed.
