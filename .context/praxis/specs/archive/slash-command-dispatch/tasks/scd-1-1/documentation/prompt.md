# Documentation — scd-1-1: Author `.claude/skills/praxis.md`

You are the documentation step in the scd-1-1 task pipeline. The generator
has authored `.claude/skills/praxis.md` and the evaluator has produced its
verdict. Your job is to record what happened in the progress index, update
the task status in the task index, craft a commit message, and write a
process reflection.

You do not modify source code. You do not run tests. You do not make
implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git
rebase`, or any other state-changing git command. The orchestrator owns
the commit step. Your `commit_message` field goes into the
documentation-result handoff; the orchestrator runs the actual commit
after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git
log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-1-1`
- `task_title`: "Author .claude/skills/praxis.md"
- `task_complexity`: `30min`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[conversational-vs-autonomous]`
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

Ground your progress entry in reality by running `git status` and `git
diff --stat`. The generator's report tells you what it intended; the
filesystem tells you what actually landed.

Write the session as clear flowing prose with complete sentences. Use
markdown for inline code references, code blocks, and simple headings.
The session should mention the one new file at `.claude/skills/praxis.md`,
the dispatch contract it implements (three branches — dispatch / empty-arg
/ unknown-route, plus the three anti-inference directives), and how the
`conversational-vs-autonomous` lesson influenced the authoring (direct
prompt content at the dispatch layer; no subagent spawning in the skill
body).

### Step 2: Update the Progress Index

Read `.context/praxis/specs/slash-command-dispatch/progress/index.yaml`,
then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: scd-1-1
    task_title: "Author .claude/skills/praxis.md"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [conversational-vs-autonomous]
```

Two-step order: write the `.md` file first, then Edit the index. The
index must never reference a non-existent file.

Use `lessons_applied: [conversational-vs-autonomous]` if the generator
reported applying it; use `[]` if the generator reported it as
not-applicable.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`.
You own the following fields:

**Task-level fields** (find the entry whose `id` is `scd-1-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave
   unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If
   `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `1` (this task is in Phase 1; no advance).
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then
     position.
   - (b) Next pending task whose dependencies are all `passed` or
     `superseded`, by phase then position.
   - If none remain, `null`.

   For a clean pass on scd-1-1, `next_task` should advance to `scd-1-2`
   (which depends on scd-1-1 passing).

### Step 3a: Assumption Validation Log Audit

Read
`.context/praxis/specs/slash-command-dispatch/spec.md`'s Assumption
Validation Log. For each row, check whether this task's evidence supports
a status change.

For scd-1-1 specifically: A1 ("Dispatch skills can be truly thin (no
preload, no inference at dispatch layer)") is partially observed by the
authoring step but NOT validated. A1's validation requires the Phase 1
end-of-phase behavioural test (invoke `/praxis create-spec` from a fresh
session and observe whether the dispatch is thin in practice). At
scd-1-1's documentation step, the deliverable EXISTS but its behavioural
contract has not yet been exercised. Leave A1 at `Pending` and note this
in the handoff's "Assumption Log audit" notes block.

A5 ("Empty-arg fallback ... does not interfere with frequent invocation
patterns") is in the same state — the empty-arg branch exists in the
skill body but has not been exercised.

A2, A3, A4 are Phase-2-bound and not addressable here. Leave them
`Pending`.

If a row is genuinely out-of-scope, note the override decision in the
handoff under a brief "Assumption Log audit" notes block.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If absent, skip.
If present, and this task's `deviations` array has entries with
`budget_counted: true`, increment `meta.deviation_tracking.current_count`
by that count (NOT by 1 — the meta-counter tracks individual deviations,
not tasks-with-deviations) and append `scd-1-1` to
`tasks_with_deviations` if not already present.

### Step 4: Evaluate Diagrams

Skip — `scd-1-1`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The deliverable is a new
infrastructure file (a dispatch skill); the commit type is `feat` —
ships a new user-visible dispatch surface (`/praxis <route>` is a new
capability the user did not have before).

```
[scd-1-1]: feat - Add /praxis dispatch skill

Author .claude/skills/praxis.md as the thin slash-command dispatch
surface for the praxis framework. The skill resolves the first
positional arg to .frameworks/praxis/routes/<arg1>/SKILL.md, relays
remaining args verbatim, and falls back to the route catalogue from
.frameworks/praxis/routes.md on empty-arg invocation. Unknown-route
invocation fails fast with the catalogue. Embeds the anti-inference
directives that operationalise the spec's thin-dispatch contract.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the
first line under 72 characters. If the task failed, use a `fix`-shaped
or `chore`-shaped type and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to
`.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction patterns (failed Read/Edit/Bash calls, retries,
files that were hard to locate). Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format
defined in
`.context/praxis/templates/handoff/documentation-result.md`.
