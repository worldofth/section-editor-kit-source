# Documentation — far-4-1: Init route authoring

You are the documentation step for `far-4-1`. The generator authored `frameworks/praxis/routes/init/SKILL.md`; the evaluator assessed it. Your job is to record what happened, update the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits.

Follow the standard documentation flow defined in `frameworks/praxis/templates/documentation/standard.md`. The notes below specialise that flow for this spec and this task.

If the generator's handoff reports a deviation from the planned approach (e.g., copied scaffold templates from `frameworks/praxis/templates/` instead of embedding inline, or made a different idempotence-check choice), switch to the `documentation/deviation.md` flow autonomously and record the deviation in the appropriate sections.

## Spec-Specific Paths

- Spec path: `.claude/specs/frameworks-and-routes/`
- Progress directory: `.claude/specs/frameworks-and-routes/progress/`
- Progress index: `.claude/specs/frameworks-and-routes/progress/index.yaml`
- Tasks index: `.claude/specs/frameworks-and-routes/tasks/index.yaml`
- This task's handoffs: `.claude/specs/frameworks-and-routes/tasks/far-4-1/handoffs/`

## Step 1 — Write the Progress Session File

Determine the next session number from `progress/index.yaml`'s `last_session` field. Write the session file to `progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use the session template from `.claude/templates/session.md`. Choose the standard variant unless the generator handoff reports a deviation (then use the deviation variant) or unless this was a retry (then use the retry variant).

Ground the session in reality with `git status` and `git diff --stat` before writing — the filesystem is authoritative for what changed, not the generator's intent.

The session must include a `### Lessons Applied` section recording how the generator applied `acceptance-criteria` (the only prescribed lesson for this task). Cite the specific design choices the generator named in its handoff (verification step structure, idempotence-check logic).

Write entries as flowing prose. Markdown for inline code, code blocks, and headings; sentences not bullet fragments unless a list is genuinely clearer.

## Step 2 — Update the Progress Index

Edit `progress/index.yaml` to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-4-1
    task_title: "Author init route with polish (scaffolds context/praxis idempotently)"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [acceptance-criteria]
```

Use `lessons_applied: []` if the generator reported the lesson was not genuinely applied (this would be unusual for this task — flag in the session if so).

Two-step order: write the `.md` first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Edit `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

**Task-level fields** (find the `far-4-1` entry):

1. `status`: `passed` or `failed` per the orchestrator's `overall_status`.
2. `failure_count`: increment by 1 if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief reason if failed; clear to empty if passed.

**Top-level fields**:

4. `current_phase`: if `4` is higher than the existing value, update to `4`.
5. `next_task`: recompute using the priority order (retry candidates → next pending whose dependencies are passed). After far-4-1 passes, the next pending task with satisfied dependencies should be `far-4-2` (depends on far-3-1 which is passed, and far-4-1 which just passed).

## Step 4 — Diagrams

Skip this step. The task's `diagrams` array in `tasks/index.yaml` is empty; this task does not affect any diagram.

## Step 5 — Commit Message

Format: `[far-4-1]: feat - <brief summary>` for a passing task, `[far-4-1]: chore - <reason>` for failures.

Example:

```
[far-4-1]: feat - Author init route scaffolding context/praxis

Authored frameworks/praxis/routes/init/SKILL.md as a self-contained
project-agnostic bootstrap route. Embeds scaffold content inline so
init runs in any project without depending on .claude/templates/
artefacts. Implements idempotent refusal logic and a verification step
that maps to every directory and file in the documented seed set.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. First line under 72 characters.

## Step 6 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Read/Edit calls, files hard to locate, repeated searches). Do not describe what you documented.

## Output Format

Return your results using the documentation-result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`.
