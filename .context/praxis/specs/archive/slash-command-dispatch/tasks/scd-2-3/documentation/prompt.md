# Documentation — scd-2-3: Rewrite framework `routes.md` opening paragraphs

You are the documentation step in the scd-2-3 task pipeline. The
generator has edited `.frameworks/praxis/routes.md` and
`.frameworks/discovery/routes.md`, and the evaluator has produced
its verdict. Your job is to record what happened in the progress
index, update the task status in the task index, craft a commit
message, and write a process reflection.

You do not modify source code. You do not run tests. You do not
make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`,
`git rebase`, or any other state-changing git command. The
orchestrator owns the commit step. Your `commit_message` field
goes into the documentation-result handoff; the orchestrator runs
the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`,
`git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-2-3`
- `task_title`: "Rewrite framework routes.md opening paragraphs"
- `task_complexity`: `15min`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[cross-source-schema-parity]`
- `diagrams`: `[]` (none associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to
`.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`
where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/`
directory. Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`.
Choose `standard` (normal completion) or `retry` (when `is_retry` is
true).

Ground your progress entry in reality by running `git status` and
`git diff --stat`. The generator's report tells you what it
intended; the filesystem tells you what actually landed.

Write the session as clear flowing prose with complete sentences.
Use markdown for inline code references, code blocks, and simple
headings. The session should mention the two edited files
(`.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md`),
the parallel opening-paragraph rewrites, the cross-source-schema-parity
discipline that governed the lockstep edit (the substitution table
the generator enumerated), and how the line-5 "Route files are
lazily loaded" sentence survived in both files.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`,
then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-2-3
    task_title: "Rewrite framework routes.md opening paragraphs"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity]
```

Two-step order: write the `.md` file first, then Edit the index.
The index must never reference a non-existent file.

Use `lessons_applied: [cross-source-schema-parity]` if the
generator reported applying it; use `[]` if the generator reported
it as not-applicable.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
You own the following fields:

**Task-level fields** (find the entry whose `id` is `scd-2-3`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`,
   leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If
   `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `2` (Phase 2's review task still
   needs to run).
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase
     then position.
   - (b) Next pending task whose dependencies are all `passed` or
     `superseded`, by phase then position.
   - If none remain, `null`.

   For a clean pass on scd-2-3, `next_task` should advance to
   `scd-2-review` (which depends on scd-2-1, scd-2-2, and scd-2-3
   all passing).

### Step 3a: Assumption Validation Log Audit

Read
`.context/praxis/specs/slash-command-dispatch/spec.md`'s Assumption
Validation Log. For each row, check whether this task's evidence
supports a status change.

For scd-2-3 specifically:

- **A2** ("`routes.md` files survive with only the line-3
  cross-reference rewrite"): scd-2-3 is the validation surface
  for A2 at authoring level — the deliverable IS the line-3
  rewrite, and the surviving line-5 + catalogue body confirms the
  rest of each file survived. If the generator's handoff reports a
  clean lockstep edit with the line-5 sentence preserved, A2 can
  move from `Pending` to `Confirmed`. Validated When:
  `Phase 2 / scd-2-3 authoring`. Validation Method: "scd-2-3
  generator + evaluator cross-source byte-symmetric parity audit
  + verbatim grep for `Route files are lazily loaded` returning
  exactly two hits."
- **A4** ("No protocol dependencies beyond the three load-bearing
  cross-references"): partial evidence — scd-2-1, scd-2-2, and
  scd-2-3 collectively addressed all three load-bearing references
  without surfacing additional dependencies. The full validation
  surface is the end-of-Phase-2 behavioural re-test, which has
  not yet run at this task's documentation step. Leave A4 at
  `Pending`; the scd-2-review task is the surface that confirms
  the behavioural re-test outcome.
- A1, A3, A5 are Phase-1-bound; leave them at whatever state
  Phase 1 set them to.

If a row is genuinely out-of-scope, note the override decision in
the handoff under a brief "Assumption Log audit" notes block.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If absent,
skip. If present, and this task's `deviations` array has entries
with `budget_counted: true`, increment
`meta.deviation_tracking.current_count` by that count (NOT by 1 —
the meta-counter tracks individual deviations, not
tasks-with-deviations) and append `scd-2-3` to
`tasks_with_deviations` if not already present.

### Step 4: Evaluate Diagrams

Skip — `scd-2-3`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The deliverable is two
parallel sentence rewrites that retire the last two load-bearing
protocol cross-references; the commit type is `refactor`.

```
[scd-2-3]: refactor - Rewrite routes.md openings for slash-command dispatch

Rewrite the opening paragraphs of .frameworks/praxis/routes.md and
.frameworks/discovery/routes.md to remove the
".frameworks/README.md has pointed here" cross-references and name
the /praxis and /discovery dispatch surfaces instead. The two
files' opening paragraphs were authored in lockstep and remain
byte-symmetric except at the framework-name substitution
locations. The line-5 "Route files are lazily loaded" convention
and the catalogue bodies below survive verbatim in both files.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep
the first line under 72 characters. If the task failed, use a
`fix`-shaped or `chore`-shaped type and note the failure reason in
the body.

### Step 6: Write Process Reflection

Write a brief process reflection to
`.context/praxis/specs/slash-command-dispatch/tasks/scd-2-3/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction patterns (failed Read/Edit/Bash calls, retries,
files that were hard to locate). Do not describe what you
documented.

## Output Format

Return your results using the documentation result handoff format
defined in
`.context/praxis/templates/handoff/documentation-result.md`.
