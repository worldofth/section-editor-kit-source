# Documentation Prompt: disc-4-2

You are the documentation step for disc-4-2 — the audit task that end-to-end validated `.frameworks/discovery/routes/discovery-identity/SKILL.md` against a simulated populated `.context/discovery/` tree. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-4-2`
- `task_title`: End-to-end session dry-run audit against user's own brand
- `task_complexity`: 1hr
- `generator_summary`: what the generator reported (deliverable produced, findings counts, tree restoration confirmation, autonomous-vs-live boundary honoured)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which lessons the generator reported applying (likely empty or just `out-of-scope-validation` implicitly)
- `prescribed_lessons`: `[]` (empty)
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write it zero-padded to 3 digits as `session-{NNN}.md` inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality by running `git status` and `git diff --stat` — the generator's report says what it intended, the filesystem says what actually happened.

The session captures: the audit deliverable's severity counts, the autonomous-vs-live boundary as applied, the tree-restoration confirmation, and any findings that will flow into disc-4-review. If the generator flagged load-bearing HIGH findings (missing Boundaries, unparseable appendix, phase-gate collapse), record this explicitly — the phase review will reference the session entry.

Write the session as clear flowing prose with complete sentences. Reserve markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-4-2
    task_title: End-to-end session dry-run audit against user's own brand
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Use `[]` for lessons_applied unless the generator reported applying a lesson; the prescribed lessons array for this task is empty.

Write the session file first, then Edit the index. The index must never point at a file that does not exist.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-4-2` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`

At the top level of the index:

- `current_phase`: disc-4-2's phase (4) is already the current phase; leave unchanged.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-4-2 passing, the next task is `disc-4-review` (its dependencies are disc-4-1 and disc-4-2, both now passed).

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`, type one of feat, fix, refactor, review, chore. For disc-4-2:

```
[disc-4-2]: chore - Audit discovery-identity end-to-end

Run an end-to-end audit against .frameworks/discovery/routes/
discovery-identity/SKILL.md using the disc-3-2 audit-procedure
pattern. Simulate init to produce a populated .context/discovery/
tree, exercise the four-element contract and phase-gate structure,
verify schema consistency between discovery-identity's documented
loads and init's outputs, dry-run the documented artefact shape
against the YAML parser, re-grep for portability, then restore
the working tree. The autonomous-vs-live boundary is honoured:
live facilitation recorded as a named out-of-scope observation
rather than fabricated. Findings flow to disc-4-review for the
human-decision gate.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened (per git diff, the generator handoff, and the audit's findings counts). Keep the first line under 72 characters. If the task failed, note the failure reason instead.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-4-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Read or Edit calls, files that were hard to locate, repeated searches — not on what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number you created, the status you set, the commit message you crafted, and which lessons were recorded as applied.
