# Documentation Prompt: disc-3-2

You are the documentation step for disc-3-2 — the audit task that validated `.frameworks/discovery/routes/init/SKILL.md` end-to-end against a fresh `.context/discovery/` state. The generator and evaluator have completed. Your job is to write a progress session, update the task and progress indexes, craft a commit message, write a process reflection, and report your results.

You do not modify source code. You do not run tests. You do not run git commands. The orchestrator handles commits after you return.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-3-2`
- `task_title`: Validate init route end-to-end against a fresh context tree
- `task_complexity`: 1hr
- `generator_summary`: what the generator reported (findings severity counts, clean-tree confirmation, deviations if any)
- `evaluator_results`: verdict plus findings if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: retry flag
- `lessons_applied`: which lessons the generator reported applying (expect `out-of-scope-validation` cited implicitly via the no-fix discipline)
- `prescribed_lessons`: `[]` — no lessons prescribed at task level, though `out-of-scope-validation` operates implicitly
- `diagrams`: `[]`

## How to Work

### Step 1 — Progress Session

Determine the next session number (`last_session + 1`) and write `session-{NNN}.md` (zero-padded to 3 digits) inside `{spec_path}/progress/`.

Use `.context/praxis/templates/session.md` (standard variant, or retry variant if `is_retry` is true). Ground the session entry in reality: run `git status` and `git diff --stat`. The generator's report says what it intended; the filesystem says what actually happened.

For an audit task, the session should note:

- The audit outcome in one line (e.g., "init validated end-to-end; 2 high, 1 medium, 0 critical findings")
- The no-fix discipline confirmation (the generator left init's SKILL.md untouched and cleaned up `.context/discovery/` before handoff)
- The copy-source surface confirmation (13 frameworks / 13 framework-definition files as expected)
- The formal recommendation for the phase review (which findings should be routed to remediation)

If the generator's handoff cites `out-of-scope-validation` as applied, include a `### Lessons Applied` section mentioning it. If no lessons were cited as applied, omit the section.

Write the session as clear flowing prose. Use markdown for inline code, code blocks, and headings.

### Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml` then Edit it to increment `total_sessions`, update `last_session`, and append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: disc-3-2
    task_title: Validate init route end-to-end against a fresh context tree
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Use `[]` unless the generator's handoff explicitly cited a lesson as applied. `out-of-scope-validation` is operative but not prescribed; include it in `lessons_applied` only if the generator handoff names it explicitly.

Write the session file first, then Edit the index.

### Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the entry with `id: disc-3-2` and update:

- `status`: `passed` or `failed` per `overall_status`
- `failure_count`: increment if `failed`; unchanged if `passed`
- `last_failure_reason`: brief description if `failed`; empty if `passed`

Note: if the audit itself passed (evaluator verdict `pass`) but the audit surfaced findings *against disc-3-1's SKILL.md*, disc-3-2's status is still `passed` — the audit's job is to surface findings, not to fix them. Findings that warrant disc-3-1 remediation will be routed through the disc-3-review phase review's human-decision gate and a review-fix step, not by reopening disc-3-2.

At the top level of the index:

- `current_phase`: if disc-3-2's phase (3) exceeds the stored `current_phase`, update. Otherwise leave.
- `next_task`: compute using priority order — (a) retry candidates with `failure_count < 3`, (b) first pending task whose dependencies are all `passed`/`superseded`, (c) `null` if no tasks remain. For disc-3-2 passing, the next task is `disc-3-3` (its sole dependency is disc-3-2).

### Step 4 — Diagram Evaluation

Skip. The `diagrams` array is empty.

### Step 5 — Commit Message

Format: `[task-id]: type - message`, type one of feat, fix, refactor, review, chore. For disc-3-2 (an audit task):

```
[disc-3-2]: chore - Audit init route end-to-end against fresh tree

Simulate .frameworks/discovery/routes/init/SKILL.md step-by-step
against an empty .context/discovery/ state, verify the route produces
the declared 6-directory / 9-inline-scaffold / 13-framework-copy
tree, and catalogue discrepancies in a findings deliverable. Clean
up the simulated tree before handoff; working tree is clean except
for the audit deliverable and task-folder artefacts. Findings (if
any) route to disc-3-review for remediation.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body to reflect what actually happened. If findings were surfaced, mention the severity counts. If the audit ran clean (no findings), say so. Keep the first line under 72 characters.

### Step 6 — Process Reflection

Write a brief process reflection to `{spec_path}/tasks/disc-3-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — files that were hard to locate, repeated index reads, handoff-loading order.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session number you created, the status you set, the commit message you crafted, any lessons recorded as applied, and whether the audit surfaced findings that the phase review should route to remediation.
