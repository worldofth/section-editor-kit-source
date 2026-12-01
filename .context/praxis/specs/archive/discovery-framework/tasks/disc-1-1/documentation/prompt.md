# Documentation Prompt: disc-1-1

You are the documentation step for disc-1-1 — the scaffolding task that authored `.frameworks/discovery/`'s directory shell, `routes.md`, `references/communication-style.md`, and `docs/README.md`. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-1-1`
- `task_title`: Scaffold .frameworks/discovery/ directories and author routes.md + communication-style reference
- `task_complexity`: 30min
- `generator_summary`: what the generator reported (files created, deviations, lessons applied)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[three-layered-portability-discipline]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write it zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality by running `git status` and `git diff --stat` — the generator's report says what it intended, the filesystem says what actually happened.

Include a `### Lessons Applied` section capturing how `three-layered-portability-discipline` influenced implementation (the generator should have described this in the handoff; quote or paraphrase faithfully).

Write the session as clear flowing prose with complete sentences. Reserve markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-1-1
    task_title: Scaffold .frameworks/discovery/ directories and author routes.md + communication-style reference
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [three-layered-portability-discipline]
```

Write the session file first, then Edit the index. The index must never point at a file that does not exist.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-1-1` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`

At the top level of the index:

- `current_phase`: if disc-1-1's phase (1) exceeds the stored `current_phase`, update. Otherwise leave.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-1-1 passing, the next task is `disc-1-2` (its sole dependency is disc-1-1).

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`, type one of feat, fix, refactor, review, chore. For disc-1-1:

```
[disc-1-1]: chore - Scaffold .frameworks/discovery/ shell and routes index

Create .frameworks/discovery/ directory tree with routes.md listing
the nine planned discovery routes under four workflow-stage groups
(Bootstrap, Workshop, Evolution, Synthesis). Copy communication-style.md
verbatim from praxis. Add a short docs/README.md overview stub. No
SKILL.md files authored yet — routes.md Status paragraph notes this
and flags that the routing protocol must not attempt to load them.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened (per git diff and the generator handoff). Keep the first line under 72 characters. If the task failed, note the failure reason instead.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-1-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Read or Edit calls, files that were hard to locate, repeated searches — not on what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number you created, the status you set, the commit message you crafted, and which lessons were recorded as applied.
