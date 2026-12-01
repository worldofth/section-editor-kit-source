# Documentation Prompt — df2-2-1: Rewrite discovery orchestrator SKILL

You are the documentation step in the df2-2-1 pipeline. The generator step has rewritten the `discovery` orchestrator SKILL in place and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded), so the standard variant applies rather than the deviation variant.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework-v2`
- `task_id`: `df2-2-1`
- `task_title`: "Rewrite discovery orchestrator SKILL"
- `task_complexity`: `4hr`
- `generator_summary`: what the generator reported (the rewritten orchestrator, the new H2 spine, the new Three-Element Contract, the deliberate deletions)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying
- `prescribed_lessons`: `[conversational-vs-autonomous, deterministic-dispatch-vs-dynamic-execution]`
- `diagrams`: empty array (no diagrams associated with this task)

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat` to see the actual file changes. The deliverable is one modified file: `.frameworks/discovery/routes/discovery/SKILL.md`. The generator's report tells you what it intended; the filesystem confirms what landed.

Include a `### Lessons Applied` section recording how the two prescribed lessons (`conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`) influenced the orchestrator's design. The generator's handoff names the specific sections of the SKILL where each discipline is embedded; copy that narrative faithfully. Note specifically that `deterministic-dispatch-vs-dynamic-execution` was realised by leaving `.claude/skills/discovery.md` untouched and naming the slash-command dispatch surface as the deterministic layer in the orchestrator's prose.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array with `task_id: df2-2-1`, `task_title: "Rewrite discovery orchestrator SKILL"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointing at the session filename, and `lessons_applied: [conversational-vs-autonomous, deterministic-dispatch-vs-dynamic-execution]` (or the subset the generator reported as applicable; or `[]` if both were reported as not applicable, which would be unusual for this task).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Update the `df2-2-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `df2-2-1`'s phase (2); leave unchanged if already 2 or higher.
5. `next_task`: recompute using the priority order (retry candidates → next pending whose dependencies are satisfied). With `df2-2-1` passed, the next task is `df2-2-review` (whose only dependency is `df2-2-1`).

After updating, check whether all tasks in Phase 2 now have `status: passed` or `status: superseded`. If so, note phase completion in your output — `df2-2-review` is now eligible to dispatch and will close Phase 2 when it itself passes.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/discovery-framework-v2/spec.md`. The Assumption Validation Log table contains rows A1 through A7.

Walk each row as a mechanical checklist. For `df2-2-1`, the rows most directly affected are:

- **A2** (the registry order plus user-deviation-by-naming preserves the facilitation signal that v1's Phase 2 ordering gate carried). This task's evidence (the deliberate deletion of the v1 Phase 2 ordering gate and the implementation of the lazy-walk priority that uses registry order as the dispatch ordering signal) is **supporting evidence** but not full validation — A2's scheduled validator is Phase 6 (behavioural validation against a fresh subject). The right disposition is: A2 remains `Pending`. Note in the documentation-result handoff under "Assumption Log audit" that A2 was considered and left as Pending because behavioural validation against a fresh subject is Phase 6's scope, not Phase 2's.
- **A3** (single-most-recent artefact content-surface is enough for re-entry grounding). This task's evidence (the orchestrator's Context Loading reads exactly the single most-recently-modified artefact's top paragraph, not a per-category set) is **supporting evidence** for the design decision; full validation against real session re-entry is Phase 6's scope. A3 remains `Pending`.
- **A7** (lazy context loading at each layer's bounded read scope produces a working orchestrator-to-framework-SKILL handoff under real session conditions). This task's evidence (the orchestrator's Context Loading is bounded to registry + state-surface + single content-surface read; no framework definition or question corpus is pre-loaded) is **supporting evidence**; full validation against real conditions is Phase 6's scope. A7 remains `Pending`.

Rows A1, A4, A5, A6 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/discovery-framework-v2/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome here), the diff should be empty for `spec.md`. If non-empty, audit the change and reconcile.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `df2-2-1` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified SKILL-rewrite task), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[df2-2-1]: type - summary` where `type` is one of `feat`, `fix`, `refactor`, `review`, `chore`, `test`, `docs`.

The deliverable is an in-place rewrite of a SKILL.md file under `.frameworks/discovery/routes/`. This is praxis-framework infrastructure work — `docs` is the right type (the deliverable is markdown documentation of a praxis route; no production code, no test code, no build configuration).

Message shape:

```
[df2-2-1]: docs - Rewrite discovery orchestrator SKILL

Rewrite the v1 phase-gated five-option orchestrator into the lazy-walk
suggestion shape. Single-response surfacing of state summary plus
content-surface excerpt plus suggested-next-framework with no
acknowledge-gate; dispatch on user acceptance to discovery-framework
(the Phase 1 unified per-framework SKILL); between-framework handoff
on control return; three-options shape at full corpus close; registry-
shape validator refusing on malformed input. The v1 Per-Option
Surfacing Notes section is removed; the Three-Element Contract is
reshaped to Lazy-Walk Suggestion Priority / Acceptance and Deviation
Handling / Between-Framework Handoff. The slash-command dispatch
surface at .claude/skills/discovery.md is untouched.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task (the deliverable is a SKILL, not an audit findings document).
