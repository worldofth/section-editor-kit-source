# Documentation — far-4-2: Insert init entry into routes.md

You are the documentation step for `far-4-2`. The generator modified `frameworks/praxis/routes.md`; the evaluator assessed it. Record what happened, update the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not run git commands — the orchestrator handles all commits.

Follow the standard documentation flow defined in `frameworks/praxis/templates/documentation/standard.md`. The notes below specialise that flow for this spec and this task.

If the generator's handoff reports a deviation, switch to the `documentation/deviation.md` flow autonomously.

## Spec-Specific Paths

- Spec path: `.claude/specs/frameworks-and-routes/`
- Progress directory: `.claude/specs/frameworks-and-routes/progress/`
- Progress index: `.claude/specs/frameworks-and-routes/progress/index.yaml`
- Tasks index: `.claude/specs/frameworks-and-routes/tasks/index.yaml`
- This task's handoffs: `.claude/specs/frameworks-and-routes/tasks/far-4-2/handoffs/`

## Step 1 — Write the Progress Session File

Determine the next session number from `progress/index.yaml`'s `last_session` field. Write the session file to `progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use the session template from `.claude/templates/session.md`. Choose the standard variant unless the generator handoff reports a deviation or unless this was a retry.

Ground the session in reality with `git status` and `git diff --stat` before writing — confirm only `frameworks/praxis/routes.md` was modified (a contained edit is the task's primary correctness signal).

No lessons were prescribed for this task. The session's `### Lessons Applied` section can be omitted, or noted as "None prescribed; generator applied `handoff-runtime-read` implicitly via the runtime-read directive."

Write entries as flowing prose. Markdown for inline code, code blocks, and headings.

## Step 2 — Update the Progress Index

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-4-2
    task_title: "Update frameworks/praxis/routes.md to insert init entry under Bootstrap group"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: write the `.md` first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Edit `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

**Task-level fields** (find the `far-4-2` entry):

1. `status`: `passed` or `failed` per the orchestrator's `overall_status`.
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief reason if failed; clear to empty if passed.

**Top-level fields**:

4. `current_phase`: if `4` is higher than the existing value, update to `4`.
5. `next_task`: recompute. After far-4-2 passes, all Phase 4 implementation tasks are done — the next pending task should be `far-4-review` (depends on far-4-1 and far-4-2, both passed).

## Step 4 — Diagrams

Skip this step. The task's `diagrams` array in `tasks/index.yaml` is empty.

## Step 5 — Commit Message

Format: `[far-4-2]: chore - <brief summary>` for the markdown-only edit, `[far-4-2]: feat - <brief summary>` if you consider the routes.md update a feature addition (the init route becoming discoverable).

Example:

```
[far-4-2]: chore - Insert init entry under Bootstrap in routes.md

Replaced the placeholder line with a substantive init entry sourced from
far-4-1's SKILL.md, refined for cross-route disambiguation. Added a
Bootstrap group preamble matching the pattern of the other five groups.
The route index now lists all 14 routes with consistent shape.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 6 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not describe what you documented.

## Output Format

Return your results using the documentation-result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`.
