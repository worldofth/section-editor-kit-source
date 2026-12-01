# Documentation Prompt — bcf-5-1: Author brand state-aware orchestrator SKILL

You are the documentation step in the bcf-5-1 pipeline. The generator step has authored the brand orchestrator SKILL and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded by mirroring discovery's orchestrator), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-5-1`
- `task_title`: "Author brand state-aware orchestrator SKILL"
- `task_complexity`: `2hr`
- `generator_summary`: the generator's report (one new SKILL file at `.frameworks/brand/routes/brand/SKILL.md`, mirroring discovery's orchestrator shape with three documented brand-extensions)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying
- `prescribed_lessons`: `[conversational-vs-autonomous]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverable is one new SKILL.md file plus the new `routes/brand/` directory.

Include a `### Lessons Applied` section recording how the prescribed lesson (`conversational-vs-autonomous`) influenced the deliverable: the orchestrator runs in the main conversation thread without spawning sub-agents; the dispatch boundary is the slash-command surface (not inline invocation); the load-bearing no-acknowledge-gate discipline reinforces the single-voice main-thread shape — the orchestrator's runtime is one response (state summary + content-surface excerpt + suggestion) without intermediate gates.

Include a brief note on the **three documented brand-extensions** the orchestrator adds beyond discovery's canonical shape: (1) multi-directory content-surface excerpt spanning `sessions/` + `syntheses/` + `check/` + `foundation-impact/`; (2) two-branch pre-init refusal (foundation absent → run discovery; brand tree absent → run `/brand init`); (3) `check` and `foundation-impact` are user-initiated-only routes (NOT in the lazy-walk default suggestion priority).

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-5-1`, `task_title: "Author brand state-aware orchestrator SKILL"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: [conversational-vs-autonomous]` (the actual list comes from the generator handoff).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-5-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: confirm it is `5` (the task's phase); update if the current value is lower.
5. `next_task`: recompute. With `bcf-5-1` passed, the next task is `bcf-5-2` (whose dependency is `bcf-5-1`).

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-5-1`:

- **A10** (lazy context loading at 24-framework scale) — the orchestrator's Context Loading + Boundaries declare a bounded read scope: registry + per-subject state surface (filesystem globs only) + foundation existence probe + one most-recent-artefact content-surface excerpt + optionally preferences + conditionally one category guidance file. AC11 is referenced explicitly in Boundaries. This is the orchestrator-side structural realisation of A10. The runner-side and full behavioural validation remain Phase 5 / Phase 7 surfaces; leave Pending but note the orchestrator structurally realises the assumption.
- **A2** (one shared per-framework runner with no category branching) — the orchestrator does not exercise this assumption directly (it's the runner's territory, bcf-5-2). Note as considered-and-not-updated; A2 is the runner's structural validation, not the orchestrator's.

Rows A1, A3-A9 are not directly affected. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome), the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-5-1` to `tasks_with_deviations`.

If no deviations were recorded, no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-5-1]: type - summary`.

The deliverable is a new praxis-style SKILL.md file. `docs` is the right type.

Message shape:

```
[bcf-5-1]: docs - Author brand state-aware orchestrator SKILL

Add the /brand route SKILL — the brand framework's top-level
orchestrator. Mirrors discovery's orchestrator shape (single-response
state summary + content-surface excerpt + suggestion; no acknowledge
gate; dispatch on explicit acceptance) with three documented
brand-extensions: multi-directory content-surface excerpt spanning
sessions/, syntheses/, check/, foundation-impact/; two-branch
pre-init refusal (foundation absent → run discovery; brand tree
absent → run /brand init); check and foundation-impact as
user-initiated-only routes outside the lazy-walk priority. AC11
(lazy context loading) structurally realised at the orchestrator
surface. bcf-5-2 (per-framework runner) is the next eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}`. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
