# Documentation Prompt: disc-2-3

You are the documentation step for disc-2-3 — the seed question corpus authoring task for Category 3 (Audience & Customer: ideal-client, empathy-map, cx-journey). Generator and evaluator have completed. Your job: write a progress session, update task and progress indexes, craft a commit message, write a process reflection, report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits.

## Context

From the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-2-3`
- `task_title`: Research and author seed questions for Category 3 (Audience & Customer)
- `task_complexity`: 4hr
- `generator_summary`: what the generator reported
- `evaluator_results`: verdict plus findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number
- `is_retry`: retry flag
- `lessons_applied`: prescribed lessons applied
- `prescribed_lessons`: `[spec-assumption-verification, three-layered-portability-discipline, acceptance-criteria, two-pass-acceptance-audit]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Next session number: `last_session + 1`. Zero-padded to 3 digits: `session-{NNN}.md` in `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard or retry variant). Ground with `git status` and `git diff --stat`.

Include a `### Lessons Applied` section for the four prescribed lessons. Record specifically:

- `spec-assumption-verification` — which sources the generator surveyed per framework; questions adapted or deferred due to source thinness
- `three-layered-portability-discipline` — self-grep result, generic subject examples used
- `acceptance-criteria` — how the Acceptance Reasoning enumerated the contract
- `two-pass-acceptance-audit` — consistency between evaluator pass-1 and pass-2

Also record:

- Per-framework question counts (ideal-client / empathy-map / cx-journey counts)
- Whether schema parity with both Category 1 and Category 2 was confirmed (evaluator Phase P result)
- Whether any Category 1 vs Category 2 schema divergence was detected (if yes, which pattern disc-2-3 mirrored and why)
- The cx-journey facilitator-notes depth treatment — did it land at 2-3 paragraphs, and did it hit the three directed topics (service-blueprint depth, JTBD pairing, six-stage fallback)?
- Any handoff contradictions the evaluator caught in Phase A

Clear flowing prose.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, Edit to increment `total_sessions`, update `last_session`, append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-2-3
    task_title: Research and author seed questions for Category 3 (Audience & Customer)
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [{subset of prescribed lessons genuinely applied}]
```

Write session file first, then Edit index.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find `id: disc-2-3` and update `status`, `failure_count`, `last_failure_reason`, `deviations`. Append deviation entries for any framework-level under-delivery, schema divergences detected between predecessor categories, or any other issues flagged.

Top-level:
- `current_phase`: update if disc-2-3's phase exceeds stored
- `next_task`: `disc-2-4` if passed and dependency chain clear

Update `meta.deviation_tracking.current_count` and `tasks_with_deviations` if needed.

### Step 4 — Diagram Evaluation

Skip. `diagrams` empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`:

```
[disc-2-3]: chore - Seed Category 3 question corpus for discovery framework

Author seed question pools for the three audience-and-customer frameworks
(ideal-client, empathy-map, cx-journey) under
.frameworks/discovery/templates/questions/{framework-id}/. Every question
traces to a named primary source (Harris / Barnes / Murphy / Ulwick / Revella
for ideal-client; Gray / Brown / Macanufo for empathy-map; Richardson /
Bodine & Manning / Kalbach / Kaplan for cx-journey). Each framework carries
a definition file at .frameworks/discovery/templates/frameworks/{framework-id}.md
with coverage map and primary-source reading list. Schema matches both
Category 1 and Category 2 shapes. cx-journey facilitator-notes runs deeper
per the plan's UX/CX-background directive. All seeds at weight 2, status
active.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt body to actual outcomes. Note under-delivery on any framework. First line under 72 characters. If failed, note failure reason.

### Step 6 — Process Reflection

Write to `{spec_path}/tasks/disc-2-3/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return via `.context/praxis/templates/handoff/documentation-result.md`.
