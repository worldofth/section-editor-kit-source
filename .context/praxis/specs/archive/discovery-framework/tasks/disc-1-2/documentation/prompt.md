# Documentation Prompt: disc-1-2

You are the documentation step for disc-1-2 — the task that registered the discovery framework in `.frameworks/README.md`. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-1-2`
- `task_title`: Register discovery framework in .frameworks/README.md
- `task_complexity`: 15min
- `generator_summary`: what the generator reported
- `evaluator_results`: verdict plus findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number
- `is_retry`: retry flag
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[three-layered-portability-discipline]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine next session number (`last_session + 1`), zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry if `is_retry` is true). Ground the entry in reality via `git status` and `git diff --stat`.

Include a `### Lessons Applied` section capturing how `three-layered-portability-discipline` influenced the registry entry's wording.

Write as flowing prose with complete sentences. Reserve markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-1-2
    task_title: Register discovery framework in .frameworks/README.md
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [three-layered-portability-discipline]
```

Write the session file first, then Edit the index.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-1-2` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if failed; unchanged if passed
- `last_failure_reason`: brief description if failed; empty if passed

Top-level fields:

- `current_phase`: unchanged (disc-1-2 is still phase 1)
- `next_task`: on pass, the next task is `disc-1-review` — its dependencies are [disc-1-1, disc-1-2] and both will now be passed. On failure with `failure_count < 3`, `next_task` becomes `disc-1-2` itself as a retry candidate.

### Step 4 — Diagram Evaluation

Skip. `diagrams` array is empty.

### Step 5 — Commit Message

```
[disc-1-2]: chore - Register discovery framework in .frameworks/README.md

Add the ### discovery entry to the Framework Registry section of
.frameworks/README.md, modelled on the existing praxis entry. Routes
index points at discovery/routes.md; description paragraph covers the
framework's purpose, the four category groupings, and its long-arc
accretion workflow distinct from praxis's per-spec convergence.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt to reflect actual changes (from git diff and generator handoff). Keep first line under 72 characters. If failed, note reason instead.

### Step 6 — Process Reflection

Write to `{spec_path}/tasks/disc-1-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return results using `.context/praxis/templates/handoff/documentation-result.md`.
