# Documentation: disc-final — Spec Closure Documentation

You are the documentation step for `disc-final`, the discovery-framework spec's terminal bookkeeping task. The generator has moved the spec's registration from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`, and the evaluator has verified the move. Your job is to write a progress session, update the task index, craft a commit message, write a process reflection, and report your results.

This task uses the **standard** documentation template variant — `documentation/standard.md`. The generator's work is mechanical (a YAML registry move) with no deviation surface; standard variant is the right fit.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not modify the spec registries (the generator handled that and the evaluator verified it). You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: `15min`
- `generator_summary`: what the generator reported (the entry that moved, the completion date used, the two files modified)
- `evaluator_results`: per-phase results (S, P, Q) and verdict
- `overall_status`: `passed` (the move succeeded and the evaluator verdict was `pass`) or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: empty (no lessons prescribed for this task)
- `prescribed_lessons`: empty
- `diagrams`: empty

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location.

Use `.context/praxis/templates/session.md` as the structural starting point. Required sections:

- **Summary**: one or two sentences capturing the outcome — the spec is now registered as completed; the framework's user-invocable surface is closed; this is the discovery-framework spec's terminal session.
- **What was done**: name the two files modified (`.context/praxis/specs/active.yaml`, `.context/praxis/specs/completed.yaml`), the entry that moved (name: discovery-framework, path: .context/praxis/specs/discovery-framework), and the completion date used.
- **Verification**: cite the evaluator's verdict and per-phase results — Phase S (structural verification: parse, entry absent from active, entry present in completed, required fields present, diff bounded), Phase P (pattern-parity: shape matches recent entries, summary preserved verbatim), Phase Q (qualitative review: diff bounded, whitespace clean, completion date sane, no source-tree modifications). All passed → clean close.
- **Spec terminal state**: brief note that the discovery-framework spec is now closed. The framework lives at `.frameworks/discovery/`; its project-local state at `.context/discovery/`; future work against it (live session usage, evolution-loop runs, foundation regeneration) happens through the framework's own routes, not through any praxis spec.
- **Lessons applied**: none — no lessons were prescribed for this task.
- **Validation results**: validations is empty for this task; no commands were run.

Write the session as clear flowing prose with complete sentences, following the prose-over-lists convention defined in `.frameworks/praxis/references/communication-style.md`. Use markdown for inline code references.

If the evaluator verdict was anything other than `pass` (an `iterate` that did not converge within budget, or a `fail`), the overall_status is `failed`. The session captures the failure mode and what would need to change to retry; do not paper over a failure as a clean close.

## Step 2 — Update the Progress Index

Edit `.context/praxis/specs/discovery-framework/progress/index.yaml`:

- Append the new session to the `sessions` array. The entry's fields: `id` (session-{NNN}), `task_id` (disc-final), `phase` (999), `type` (`spec-closure`), `summary` (one sentence: "Discovery-framework spec moved from active.yaml to completed.yaml; spec terminal."), `created_at` (current ISO 8601 timestamp), `file` (progress/session-{NNN}.md).
- Update `meta.total_sessions` to match the new session count.
- Update `meta.last_session` to the new session number.

## Step 3 — Update the Task Index

Edit `.context/praxis/specs/discovery-framework/tasks/index.yaml`:

- Find the `disc-final` task entry.
- Set `status` to `passed` (if `overall_status` is `passed`) or `failed`.
- Update top-level `next_task` to `null` or remove it — there are no more tasks after `disc-final`. If the schema requires the field, set it to `null`.
- Do NOT change `current_phase` — it stays 999 as the spec's terminal phase.

If `overall_status` is `failed`, leave `next_task` pointing at `disc-final` (a re-run is the recovery path).

## Step 4 — Diagram Evaluation

The `disc-final` task's `diagrams` array is empty. No diagram updates apply.

## Step 5 — Craft the Commit Message

Following the convention used across the spec (`[disc-N-N]: chore - <Title>`), the commit prefix for this task is `[disc-final]` and the type is `chore`.

For a clean pass:

```
[disc-final]: chore - Move discovery-framework spec from active to completed

Registers the discovery-framework spec as completed (2026-04-27)
and removes it from the active specs index. Terminal session for the
spec; framework infrastructure at .frameworks/discovery/ and project
state at .context/discovery/ remain intact.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For a failed pass:

```
[disc-final]: chore - Spec closure failed, see session-NNN

<one-sentence failure summary>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

The commit message body must be specific to what actually happened. If the runtime completion date differs from 2026-04-27, use the actual date.

## Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: clarity of the prior handoffs, whether the task index has any schema constraints around `next_task: null` for terminal-task scenarios, and any observations about how the standard documentation template fits a pure-bookkeeping task (most prior uses have been for implementation tasks; the spec-closure use may surface refinements).

## Step 7 — Output Handoff

Write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/documentation-result.md` using the format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include: the session file path, the updated task status (passed / failed), the commit message ready for the orchestrator to apply, and a closing note: "discovery-framework spec is now terminal. No further praxis pipeline dispatches expected against this spec."

## What You Do NOT Do

You do not modify the spec registries (active.yaml, completed.yaml) — the generator did that and the evaluator verified it. You do not modify any file under `.context/praxis/specs/discovery-framework/` other than the progress files (session .md, progress/index.yaml) and the task index (tasks/index.yaml). You do not modify any file under `.frameworks/discovery/` or `.context/discovery/`. You do not run validation commands. You do not run git commands.
