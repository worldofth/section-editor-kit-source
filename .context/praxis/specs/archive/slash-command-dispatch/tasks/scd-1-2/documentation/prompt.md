# Documentation — scd-1-2: Author `.claude/skills/discovery.md`

You are the documentation step in the scd-1-2 task pipeline. The generator
has authored `.claude/skills/discovery.md` and the evaluator has produced
its verdict. Your job is to record what happened in the progress index,
update the task status in the task index, craft a commit message, and
write a process reflection.

You do not modify source code. You do not run tests. You do not make
implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git
rebase`, or any other state-changing git command. The orchestrator owns
the commit step. Your `commit_message` field goes into the
documentation-result handoff; the orchestrator runs the actual commit
after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`,
`git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-1-2`
- `task_title`: "Author .claude/skills/discovery.md"
- `task_complexity`: `15min`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[conversational-vs-autonomous, handoff-runtime-read]`
- `diagrams`: `[]` (none associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to
`.context/praxis/specs/slash-command-dispatch/progress/session-{NNN}.md`
where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory.
Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`.
Choose `standard` (normal completion) or `retry` (when `is_retry` is
true).

Ground your progress entry in reality by running `git status` and
`git diff --stat`. Write the session as clear flowing prose. Mention the
one new file at `.claude/skills/discovery.md`, the cross-source parity
contract with `.claude/skills/praxis.md`, the two prescribed lessons
applied (`conversational-vs-autonomous` for direct prompt content at
the dispatch layer; `handoff-runtime-read` for the runtime read of
scd-1-1's live deliverable to ground the parity), and the dispatch
contract the skill embeds (three branches, three anti-inference
directives).

### Step 2: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`,
then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-1-2
    task_title: "Author .claude/skills/discovery.md"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [conversational-vs-autonomous, handoff-runtime-read]
```

Two-step order: write the `.md` file first, then Edit the index.

Use the lesson IDs the generator reported applying. Use `[]` if the
generator reported either as not-applicable.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
You own the following fields:

**Task-level fields** (find the entry whose `id` is `scd-1-2`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave
   unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If
   `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `1`.
5. **next_task**: Compute using the priority order. For a clean pass on
   scd-1-2, `next_task` should advance to `scd-1-review` (which depends
   on both scd-1-1 and scd-1-2 passing).

### Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/slash-command-dispatch/spec.md`'s
Assumption Validation Log. For each row, check whether this task's
evidence supports a status change.

For scd-1-2 specifically: A1, A3, A5 are all in the same state as after
scd-1-1 — the dispatch skills now BOTH exist, but neither has been
exercised by the end-of-Phase-1 behavioural test. Leave A1, A3, A5 at
`Pending`.

A3 ("Args-relay-verbatim works for discovery's multi-positional route
arg shapes") is the one specifically tied to scd-1-2's deliverable. The
relay-verbatim design is present in the skill body, but A3's validation
requires invoking `/discovery category-retrospective <subject-id>
<category>` and `/discovery discovery <subject-id>` against fresh
sessions and observing the arg pass-through in practice. That work is
the Phase 1 end-of-phase behavioural test, not this task. Note in the
handoff's "Assumption Log audit" notes block that A3 is design-confirmed
at scd-1-2 but behaviourally-pending at end-of-phase.

A2, A4 are Phase-2-bound. Leave them `Pending`.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If present and
this task's `deviations` array has entries with `budget_counted: true`,
increment `meta.deviation_tracking.current_count` by that count and
append `scd-1-2` to `tasks_with_deviations` if not already present.

### Step 4: Evaluate Diagrams

Skip — `scd-1-2`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use `feat` as the commit type — the deliverable ships a new user-visible
dispatch surface (`/discovery <route>` is a new capability).

```
[scd-1-2]: feat - Add /discovery dispatch skill

Author .claude/skills/discovery.md as the thin slash-command dispatch
surface for the discovery framework, mirroring scd-1-1's praxis.md
under a strict cross-source-schema-parity contract. The skill resolves
the first positional arg to .frameworks/discovery/routes/<arg1>/SKILL.md,
relays remaining args verbatim (handling discovery's varied positional
shapes — init no-args, subject-id, subject-id + framework-id,
subject-id + category, operation + framework-id + question-id), and
falls back to the route catalogue from .frameworks/discovery/routes.md
on empty-arg invocation. Unknown-route invocation fails fast.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the
first line under 72 characters. If the task failed, use a `fix`-shaped
or `chore`-shaped type and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to
`.context/praxis/specs/slash-command-dispatch/tasks/scd-1-2/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction patterns.

## Output Format

Return your results using the documentation result handoff format
defined in
`.context/praxis/templates/handoff/documentation-result.md`.
