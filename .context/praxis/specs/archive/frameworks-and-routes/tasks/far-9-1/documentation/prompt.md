# Documentation — far-9-1

You are the documentation step for the Phase 9 parity backport task. The generator and evaluator have both completed. Your job is to record the outcome in the progress index, update task status in the task index, craft a commit message, and write a process reflection. You do not modify source code, run tests, or make implementation decisions.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-9-1`
- `task_title`: "Backport spec-authored lessons and templates from .claude/ into frameworks/praxis/ and context/praxis/"
- `task_complexity`: `2hr`
- `generator_summary`: What the generator reported (the Sweep Table, files changed, deviations, lessons applied)
- `evaluator_results`: Sub-check verdicts and any findings
- `overall_status`: `passed` or `failed`
- `last_session`: Current last session number from the progress index
- `is_retry`: Whether this is a retry attempt
- `lessons_applied`: Which prescribed lessons the generator reported applying and how
- `prescribed_lessons`: `[sweep-table-in-handoff, fix-all-errors, handoff-runtime-read]`
- `diagrams`: Empty array (no diagrams associated with this task)

## How to work

### Step 1: Write the progress session file

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.claude/specs/frameworks-and-routes/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: the file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `context/praxis/templates/session.md`. This is a standard completion (no deviation expected), so use the standard variant.

Ground your narrative in reality. Run `git status --short` and `git diff --stat` to see which files actually changed before writing the narrative. The generator's Sweep Table tells you what was intended; the filesystem tells you what actually landed. If the two disagree, narrate what actually landed.

The session narrative should include:
- A one-paragraph summary of what Phase 9 accomplished (parity backport: which rows landed changes, which were no-action).
- A sub-phase table with one row per actionable manifest row (L1, T1, T2, T3, T4, and any of C1/C2/C3 that landed content ports). Columns: row-id, target file, what changed, verdict.
- A "Lessons Applied" section. For each prescribed lesson (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`), record whether it was applied and the generator's description of how it influenced implementation. If any prescribed lesson was not genuinely applied, say so explicitly.
- An acknowledgement of the scope carve-out: the Phase 8 review's R1–R4 recommendations are NOT addressed by this task and remain carry-forwards for a future spec or post-spec backport pass. Recording this in the session protects the audit trail if a future reader asks why R1–R4 did not land during Phase 9.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 2: Update the progress index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-9-1
    task_title: "Backport spec-authored lessons and templates from .claude/ into frameworks/praxis/ and context/praxis/"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [sweep-table-in-handoff, fix-all-errors, handoff-runtime-read]
```

Include only lessons the generator reported as genuinely applied (not "not applicable"). Use an empty array `[]` if none were applied.

Write the `.md` file first, then Edit the index — this ensures the index never references a file that does not exist.

### Step 3: Update task status and index fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the `far-9-1` entry:

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason (e.g., "Sweep Table incomplete: missing T4 merge verification"). If `passed`, clear to empty value.

**Top-level index fields**:

4. **current_phase**: far-9-1's phase is 9; if `current_phase` is currently 8, update to 9. Otherwise leave unchanged.
5. **next_task**: Compute per the standard priority order (retry candidates first, then next pending task with satisfied dependencies). For a clean pass, the next task will be `far-9-review` (its dependency `far-9-1` is now `passed`).

If far-9-1 is the only Phase 9 implementation task and it passed, note this as "Phase 9 implementation complete — review task next" in your output.

### Step 4: Evaluate diagrams (conditional)

**Skip this step.** The task's `diagrams` array is empty. No diagram work applies to parity backport.

### Step 5: Craft the commit message

Create a commit message following the `[task-id]: type - message` format:

```
[far-9-1]: chore - Backport spec-authored lessons and templates into new trees

Propagated the content divergences that accumulated in .claude/ during
Phases 1–8 of frameworks-and-routes into frameworks/praxis/ and
context/praxis/. <Brief narrative of what actually landed: the
sweep-table-in-handoff weight bump, the two composition-diagram.md
section adds, the two net-new templates, the evaluator/prompt.md merge,
and any context-tree scaffold ports that applied.>

Phase 8 review recommendations R1–R4 remain carried forward for a
future spec or post-spec backport pass — intentionally out of scope
per the task prompt.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use the actual model name. Keep the first line under 72 characters. If the task failed, note the failure reason in the body.

### Step 6: Write the process reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-9-1/handoffs/process-reflection-documentation.md` using the format defined in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output format

Return your results using the documentation result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`.
