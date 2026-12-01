# Documentation Prompt: disc-2-1

You are the documentation step for disc-2-1 — the seed question corpus authoring task for Category 1 (Identity & Direction: ikigai, dharma, golden-circle, archetypes). The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-2-1`
- `task_title`: Research and author seed questions for Category 1 (Identity & Direction)
- `task_complexity`: 4hr (plan adjusted this to 3hr; use the complexity from `tasks/index.yaml`)
- `generator_summary`: what the generator reported (files created, deviations, lessons applied)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[spec-assumption-verification, three-layered-portability-discipline, acceptance-criteria, two-pass-acceptance-audit]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write it zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality by running `git status` and `git diff --stat` — the generator's report says what it intended, the filesystem says what actually happened.

Include a `### Lessons Applied` section capturing how each of the four prescribed lessons influenced implementation. The generator should have described this in the handoff; quote or paraphrase faithfully. At minimum:

- `spec-assumption-verification` — which questions were rejected or deferred because the source was thin; which adaptations were noted in history entries
- `three-layered-portability-discipline` — which generic subject examples were used in facilitator notes / expectation prose; self-grep result
- `acceptance-criteria` — how the Acceptance Reasoning section was structured to match the enumerable contract
- `two-pass-acceptance-audit` — whether the evaluator's two-pass audit (handoff + independent re-read) produced consistent verdicts

Also record the total file count landed (four framework-definition files, four index.yaml files, and the per-framework detail-file counts summing to the category total). If any framework came in under the plan's target question count due to source availability, record it explicitly — this is deviation-track signal for future retrospectives.

Write the session as clear flowing prose with complete sentences. Reserve markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-2-1
    task_title: Research and author seed questions for Category 1 (Identity & Direction)
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [{subset of prescribed lessons genuinely applied}]
```

Write the session file first, then Edit the index. The index must never point at a file that does not exist.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-2-1` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`
- `deviations`: if the generator flagged framework-level under-delivery (a framework with fewer than the planned question count) or any other deviation, append a short entry. Deviation entries should name the deviation and the reason (e.g., "ikigai landed at 5 questions rather than 7; Mogi's five pillars produced five solid seeds and Winn's four-circle diagram did not add two distinct more without overlap").

At the top level of the index:

- `current_phase`: if disc-2-1's phase (2) exceeds the stored `current_phase`, update. Otherwise leave.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-2-1 passing, the next task is `disc-2-2` (dependency: disc-2-1).

If the overall `meta.deviation_tracking.current_count` changed, update it and append the task ID to `tasks_with_deviations` accordingly.

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`, type one of feat, fix, refactor, review, chore. For disc-2-1:

```
[disc-2-1]: chore - Seed Category 1 question corpus for discovery framework

Author seed question pools for the four identity-and-direction frameworks
(ikigai, dharma, golden-circle, archetypes) under
.frameworks/discovery/templates/questions/{framework-id}/. Every question
traces to a named primary source (Mogi, Winn, Cope, Sinek, Mark & Pearson
as applicable) with source citations in each detail file's History section.
Each framework carries a definition file at
.frameworks/discovery/templates/frameworks/{framework-id}.md naming its
coverage map and primary-source reading list. All seed questions weighted
at 2 (repeated) with status active; evolution to established / core
weights is deferred to retrospective-driven promotion in later phases.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened (per git diff and the generator handoff). Note under-delivery on any framework's question count if the generator flagged it. Keep the first line under 72 characters. If the task failed, note the failure reason instead.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-2-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Read or Edit calls, files that were hard to locate, repeated searches — not on what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number you created, the status you set, the commit message you crafted, and which lessons were recorded as applied.
