# Documentation Prompt: disc-2-2

You are the documentation step for disc-2-2 — the seed question corpus authoring task for Category 2 (Positioning & Differentiation: dunford-positioning, three-word-brief, jobs-to-be-done). The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-2-2`
- `task_title`: Research and author seed questions for Category 2 (Positioning & Differentiation)
- `task_complexity`: 2hr
- `generator_summary`: what the generator reported
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `is_retry`: retry flag
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[spec-assumption-verification, three-layered-portability-discipline, acceptance-criteria, two-pass-acceptance-audit]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`), zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground in reality with `git status` and `git diff --stat`.

Include a `### Lessons Applied` section for the four prescribed lessons. Record specifically:

- `spec-assumption-verification` — which sources the generator surveyed for each framework, which questions were adapted or deferred due to thin source material
- `three-layered-portability-discipline` — self-grep result, which generic subject examples were used
- `acceptance-criteria` — how the Acceptance Reasoning enumerated the contract
- `two-pass-acceptance-audit` — whether the evaluator's pass-1 and pass-2 produced consistent verdicts

Also record:

- Per-framework final question counts (e.g., "dunford-positioning: 7; three-word-brief: 5; jobs-to-be-done: 8")
- If three-word-brief came in under 5 questions, record the under-delivery explicitly with the reason. This is deviation signal for the phase 2 review.
- Whether schema parity with Category 1 was confirmed (evaluator Phase P result)
- Any handoff contradictions the evaluator caught in Phase A (and how they were resolved if this was a retry iteration)

Write as clear flowing prose.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, Edit to increment `total_sessions`, update `last_session`, append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-2-2
    task_title: Research and author seed questions for Category 2 (Positioning & Differentiation)
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [{subset of prescribed lessons genuinely applied}]
```

Write the session file first, then Edit the index.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find `id: disc-2-2` and update `status`, `failure_count`, `last_failure_reason`, `deviations`. Append deviation entries for framework-level under-delivery or other issues the generator flagged.

Top-level:
- `current_phase`: update if disc-2-2's phase (2) exceeds stored; otherwise leave.
- `next_task`: disc-2-3 if passed and its dependency chain is clear.

If `meta.deviation_tracking.current_count` changed, update it and append the task ID to `tasks_with_deviations`.

### Step 4 — Diagram Evaluation

Skip. `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`. For disc-2-2:

```
[disc-2-2]: chore - Seed Category 2 question corpus for discovery framework

Author seed question pools for the three positioning-and-differentiation
frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) under
.frameworks/discovery/templates/questions/{framework-id}/. Every question
traces to a named primary source (Dunford, Neumeier / Luhn / Luntz,
Christensen / Moesta / Klement / Ulwick as applicable) with source
citations in each detail file's History section. Each framework carries
a definition file at .frameworks/discovery/templates/frameworks/{framework-id}.md
with coverage map and primary-source reading list. Schema matches
Category 1's shape (same top-level fields, same entry fields,
identical weight_scale literal). All seed questions weighted at 2 with
status active.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt to actual outcomes. If three-word-brief under-delivered, note it. Keep the first line under 72 characters. If the task failed, note failure reason.

### Step 6 — Process Reflection

Write to `{spec_path}/tasks/disc-2-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return via `.context/praxis/templates/handoff/documentation-result.md`.
