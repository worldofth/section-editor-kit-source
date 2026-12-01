# Documentation Prompt: disc-2-4

You are the documentation step for disc-2-4 — the seed question corpus authoring task for Category 4 (Messaging & Communication: storybrand, value-proposition, three-word-brief-voice) AND the framework-count evidence-producing task. Generator and evaluator have completed. Your job: write a progress session, update task and progress indexes, craft a commit message, write a process reflection, report results.

You do not modify source code. You do not run tests. You do not run git commands.

## Context

From the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-2-4`
- `task_title`: Research and author seed questions for Category 4 (Messaging & Communication) — confirms 12-vs-13 framework count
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

Next session number: `last_session + 1`. Zero-padded to 3 digits: `session-{NNN}.md`.

Use `.context/praxis/templates/session.md` (standard or retry variant). Ground with `git status` and `git diff --stat`.

Include `### Lessons Applied` section for the four prescribed lessons.

Specifically record:

- Per-framework question counts (storybrand / value-proposition / three-word-brief-voice)
- Whether schema parity with Categories 1, 2, AND 3 was confirmed (evaluator Phase P)
- **The Framework-Count Recommendation details** — which option (A/B/C) the generator recommended, the summary of research evidence, and that this recommendation is advisory pending disc-2-review's human-decision gate. Quote the recommendation verbatim or paraphrase closely.
- Any under-delivery on three-word-brief-voice (if the generator flagged thin primary-source base)
- Any handoff contradictions the evaluator caught in Phase A, including contradictions specific to the Framework-Count Recommendation

Clear flowing prose.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`, Edit to increment `total_sessions`, update `last_session`, append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-2-4
    task_title: Research and author seed questions for Category 4 (Messaging & Communication) — confirms 12-vs-13 framework count
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [{subset of prescribed lessons genuinely applied}]
```

Write session file first, then Edit index.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find `id: disc-2-4` and update `status`, `failure_count`, `last_failure_reason`, `deviations`. The Framework-Count Recommendation itself is NOT a deviation (it is an expected output of this task) — but any under-delivery on three-word-brief-voice IS a deviation.

Top-level:
- `current_phase`: update if needed
- `next_task`: `disc-2-review` once this passes (all four Phase 2 implementation tasks complete; review is next)

Update `meta.deviation_tracking.current_count` / `tasks_with_deviations` if needed.

### Step 4 — Diagram Evaluation

Skip.

### Step 5 — Commit Message

```
[disc-2-4]: chore - Seed Category 4 corpus + framework-count evidence

Author seed question pools for the three messaging-and-communication
frameworks (storybrand, value-proposition, three-word-brief-voice) under
.frameworks/discovery/templates/questions/{framework-id}/. Every question
traces to a named primary source (Miller for storybrand; Osterwalder /
Pigneur / Bernarda / Smith for value-proposition; Moran / Handley for
three-word-brief-voice). Schema matches Categories 1, 2, and 3 across
all four categories now seeded.

Handoff carries the Framework-Count Recommendation section with research
evidence for the 12-vs-13 decision — the phase 2 review's human-decision
gate will lock the final count. disc-2-4 authors three-word-brief-voice
as distinct regardless of the recommendation's conclusion; any merge /
retire remediation is disc-2-review's review-fix responsibility.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt to actual outcomes. If three-word-brief-voice under-delivered or the recommendation leans toward Option B or C, reflect that in the body. First line under 72 characters. If failed, note failure reason.

### Step 6 — Process Reflection

Write to `{spec_path}/tasks/disc-2-4/handoffs/process-reflection-documentation.md`. Focus on tool-call friction.

## Output Format

Return via `.context/praxis/templates/handoff/documentation-result.md`.
