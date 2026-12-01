# Documentation Prompt — df2-1-1: Author discovery-framework SKILL

You are the documentation step in the df2-1-1 pipeline. The generator step has authored the new `discovery-framework` SKILL and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded), so the standard variant applies rather than the deviation variant.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework-v2`
- `task_id`: `df2-1-1`
- `task_title`: "Author discovery-framework SKILL"
- `task_complexity`: `4hr`
- `generator_summary`: what the generator reported (the new SKILL file, structure, deletions)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying
- `prescribed_lessons`: `[conversational-vs-autonomous]`
- `diagrams`: empty array (no diagrams associated with this task)

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat` to see the actual file changes. The deliverable is one new file: `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The generator's report tells you what it intended; the filesystem confirms what landed.

Include a `### Lessons Applied` section recording how the prescribed `conversational-vs-autonomous` lesson influenced the SKILL's design — the generator's handoff names the specific sections of the SKILL where the discipline is embedded; copy that narrative faithfully.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array with `task_id: df2-1-1`, `task_title: "Author discovery-framework SKILL"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointing at the session filename, and `lessons_applied: [conversational-vs-autonomous]` (or `[]` if the generator reported the lesson was not applicable).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Update the `df2-1-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `df2-1-1`'s phase (1); update if the current value is lower.
5. `next_task`: recompute using the priority order (retry candidates → next pending whose dependencies are satisfied). With `df2-1-1` passed, the next task is `df2-1-review` (whose only dependency is `df2-1-1`).

After updating, check whether all tasks in Phase 1 now have `status: passed` or `status: superseded`. If so, note phase completion in your output — `df2-1-review` is now eligible to dispatch and will close Phase 1 when it itself passes.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/discovery-framework-v2/spec.md`. The Assumption Validation Log table contains rows A1 through A7.

Walk each row as a mechanical checklist. For `df2-1-1`, the row most directly affected is **A1** (one shared `discovery-framework` SKILL handles all 13 frameworks without category-conditional branching). This task's evidence (the deliverable's S6 grep returning zero hits for `if category ==`, the absence of a `## Per-Framework Facilitator Notes` section, and the four-Element contract being free of category-conditional content) is supporting evidence but **not full validation** — A1's scheduled validator is Phase 6 (behavioural validation against multiple frameworks). The right disposition is: A1 remains `Pending`. Note in the documentation-result handoff under "Assumption Log audit" that A1 was considered and left as Pending because behavioural validation across all 13 frameworks is Phase 6's scope, not Phase 1's.

Rows A2 through A7 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/discovery-framework-v2/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome here), the diff should be empty for `spec.md`. If non-empty, audit the change and reconcile.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `df2-1-1` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified SKILL-authoring task), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[df2-1-1]: type - summary` where `type` is one of `feat`, `fix`, `refactor`, `review`, `chore`, `test`, `docs`.

The deliverable is a new SKILL.md file under `.frameworks/discovery/routes/`. This is praxis-framework infrastructure work — `docs` is the right type (the deliverable is markdown documentation of a praxis route; no production code, no test code, no build configuration).

Message shape:

```
[df2-1-1]: docs - Author discovery-framework SKILL

Add the unified per-framework conversational discovery SKILL that
replaces the four v1 category SKILLs. Three phases (Subject Load
and Re-entry / Conversational Workshop / Artefact Close), four
Elements (Re-entry / Coverage / Artefact / Commit), no per-framework
facilitator-notes prose, no skip-with-reason content, no
multi-framework session shape. Per-framework facilitation variance
lives in the framework definition's facilitator-notes section,
which the SKILL reads at dispatch time.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task (the deliverable is a SKILL, not an audit findings document).
