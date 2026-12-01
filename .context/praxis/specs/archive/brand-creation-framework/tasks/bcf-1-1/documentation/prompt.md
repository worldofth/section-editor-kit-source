# Documentation Prompt — bcf-1-1: Author dispatch SKILL + routes catalogue + README + communication-style

You are the documentation step in the bcf-1-1 pipeline. The generator step has authored the four deliverables (dispatch SKILL, routes catalogue, README, communication-style) and the evaluator has assessed them. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded), so the standard variant applies rather than the deviation variant.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-1-1`
- `task_title`: "Author dispatch SKILL + routes catalogue + README + communication-style"
- `task_complexity`: `30min`
- `generator_summary`: what the generator reported (four deliverables, directory scaffolding, structural shape per file)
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

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat` to see the actual file changes. The deliverable is four new files plus directory scaffolding: `.claude/skills/brand/SKILL.md`, `.frameworks/brand/routes.md`, `.frameworks/brand/docs/README.md`, `.frameworks/brand/references/communication-style.md`, and the new directory tree under `.frameworks/brand/` and `.claude/skills/brand/`. The generator's report tells you what it intended; the filesystem confirms what landed.

Include a `### Lessons Applied` section recording how the two prescribed lessons (`conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`) influenced the deliverables. The generator's handoff names the specific sections where each discipline is embedded; copy that narrative faithfully without paraphrasing.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array with `task_id: bcf-1-1`, `task_title: "Author dispatch SKILL + routes catalogue + README + communication-style"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointing at the session filename, and `lessons_applied:` listing the prescribed lessons the generator reported as genuinely applied (use `[]` if none were applied or none were prescribed; in this task both lessons are expected to apply).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-1-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `bcf-1-1`'s phase (1); update if the current value is lower.
5. `next_task`: recompute using the priority order (retry candidates → next pending whose dependencies are satisfied). With `bcf-1-1` passed, the next task is `bcf-1-2` (whose only dependency is `bcf-1-1`).

After updating, check whether all tasks in Phase 1 now have `status: passed` or `status: superseded`. If so, note phase completion in your output — `bcf-1-review` becomes eligible after `bcf-1-3` lands.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log table contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-1-1`, the rows most directly affected by Phase 1's dispatch infrastructure are:

- **A1** (24 workshop frameworks is the right count) — supporting evidence only: the eight routes in `routes.md` are framework-agnostic, so this task does not directly validate A1. Leave Pending.
- **A2** (one shared `brand-framework` SKILL handles all 24 frameworks with no category-conditional branching) — supporting evidence only: the dispatch SKILL and route catalogue do not contain category-conditional branching, but the load-bearing validator is Phase 5's `brand-framework` SKILL authoring. Leave Pending.
- **A10** (lazy context loading holds at 24-framework scale) — supporting evidence only: the dispatch SKILL embeds the deterministic-dispatch boundary (no preload), but the load-bearing validator is Phase 5's orchestrator and runner. Leave Pending.

Rows A3 through A9 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome here), the diff should be empty for `spec.md`. If non-empty, audit the change and reconcile.

Capture the audit narrative under "Assumption Log audit" in the documentation-result handoff.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-1-1` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified dispatch-infrastructure task), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-1-1]: type - summary` where `type` is one of `feat`, `fix`, `refactor`, `review`, `chore`, `test`, `docs`.

The deliverables are praxis-style framework infrastructure files — markdown skill prose, a route catalogue, a README, and a verbatim-copied communication-style reference. This is `docs` work (no production code, no test code, no build configuration).

Message shape:

```
[bcf-1-1]: docs - Author brand framework dispatch infrastructure

Add the /brand dispatch skill plus the brand framework's route
catalogue, README landing page, and communication-style reference.
The dispatch skill mirrors discovery's shape with the brand
framework's eight routes (init / brand / brand-framework /
category-retrospective / review-questions / synthesise-system /
check / foundation-impact). The communication-style reference is a
byte-identical copy of discovery's source. After Phase 1, `/brand`
returns the catalogue and `/brand <route>` dispatches
deterministically to .frameworks/brand/routes/<route>/SKILL.md;
the route directories themselves are authored in Phases 2 through 6.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task (the deliverable is dispatch infrastructure, not an audit findings document).
