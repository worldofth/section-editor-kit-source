# Documentation Prompt: disc-4-1

You are the documentation step for disc-4-1 — the task that authored `.frameworks/discovery/routes/discovery-identity/SKILL.md`. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-4-1`
- `task_title`: Author .frameworks/discovery/routes/discovery-identity/SKILL.md (first category session skill)
- `task_complexity`: 4hr
- `generator_summary`: what the generator reported (file created, deviations, lessons applied)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[acceptance-criteria, conversational-vs-autonomous, three-layered-portability-discipline]`
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write it zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality by running `git status` and `git diff --stat` — the generator's report says what it intended, the filesystem says what actually happened.

Include a `### Lessons Applied` section capturing how each prescribed lesson influenced implementation (the generator's handoff should describe this; quote or paraphrase faithfully). For this task, all three lessons should have material evidence in the handoff: `three-layered-portability-discipline` (what identifiers were stripped, how the generator verified), `conversational-vs-autonomous` (how the phase gates were preserved and where the Boundaries section names main-thread operation), `acceptance-criteria` (the Acceptance Reasoning section's enumerable contract shape against the four-element contract plus phase gates plus Boundaries plus portability).

Write the session as clear flowing prose with complete sentences. Reserve markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-4-1
    task_title: Author .frameworks/discovery/routes/discovery-identity/SKILL.md (first category session skill)
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [acceptance-criteria, conversational-vs-autonomous, three-layered-portability-discipline]
```

Include only lesson IDs the generator reported as genuinely applied. Use an empty array `[]` if none were applied.

Write the session file first, then Edit the index. The index must never point at a file that does not exist.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-4-1` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`

At the top level of the index:

- `current_phase`: if disc-4-1's phase (4) exceeds the stored `current_phase`, update. Otherwise leave.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-4-1 passing, the next task is `disc-4-2` (its sole dependency is disc-4-1).

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`, type one of feat, fix, refactor, review, chore. For disc-4-1:

```
[disc-4-1]: feat - Author discovery-identity session skill

Author .frameworks/discovery/routes/discovery-identity/SKILL.md as
the first of four category session skills in the discovery
framework. The skill mirrors praxis create-spec's conversational
phased-dialogue shape and pause's read-accumulated-state pattern,
adapted to workshop-facilitation semantics. Four phases (subject
load and re-entry check, framework filter, per-framework session
loop, artefact close) each gate on explicit user approval so that
mid-session close-and-resume works. The four-element contract
(re-entry detection, skip-with-reason logging, coverage-map
tracking, session-artefact format) is documented as explicit
structural sections. Coverage tracking is manual in v1; CAT-style
algorithmic selection is named as future direction and not
implemented. Boundaries section names main-thread operation and
no sub-agent spawning explicitly per conversational-vs-autonomous.
SKILL.md is portable — zero authoring-project identifiers.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened (per git diff and the generator handoff). Keep the first line under 72 characters. If the task failed, note the failure reason instead.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-4-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Read or Edit calls, files that were hard to locate, repeated searches — not on what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number you created, the status you set, the commit message you crafted, and which lessons were recorded as applied.
