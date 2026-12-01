# Documentation: disc-review-full — Full-Spec Review Documentation

You are the documentation step for disc-review-full. The review step has produced a full-spec review report, the human-decision step has recorded the human's verdicts on code findings, lesson recommendations, and template catalogue recommendations, and (if the human chose REQUEST_CHANGES on Decision 1 or approved any Decision 2 / Decision 3 entries) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status in the task index, advance the top-level index fields, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This task uses the **review** documentation template variant — `documentation/review.md`. Review tasks have a different pipeline shape than implementation tasks (review, human-decision, review-fix, documentation rather than generator, evaluator, documentation), and the context fields differ: you receive `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (optional, present only if review-fix ran), and `task_status_intent`.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns. You do not advance the spec from active to completed — that is `disc-final`'s job; your job is to mark `disc-review-full` complete so `disc-final` becomes the next eligible task.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/review-result.md` (the review report's path within the handoff index, or the report at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` directly)
- `human_decision_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/review-fix-result.md`, if review-fix ran (absent or null for clean APPROVE path)
- `task_status_intent`: the orchestrator's intended task status:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES after iteration cap
- `last_session`: current last session number from progress index
- `is_retry`: whether this is a retry attempt (typically false for review tasks)
- `review_type`: `full-spec-review`
- `phase_number`: 999
- `lessons_applied`: lesson IDs the review-fix step cited as applied (empty for clean APPROVE path)

## Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture the following facts:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity (Critical / High / Medium / Low), any lesson recommendations, any template catalogue recommendations, summary of cross-phase findings (data flow, cross-phase consistency, completeness, component boundary, previous-review integration, spec fidelity, process observations, task design assessment, template evolution).
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped or deferred to downstream framework consumers; verdicts on each lesson recommendation (Approve / Modify / Skip); verdicts on each template catalogue recommendation.
- **From the review-fix handoff** (if present): which findings were actually applied; any deviations from the planned scope; validation results; lesson changes applied (with composition-diagram sync status); template catalogue changes applied (with composition-diagram sync status); spec.md edits applied.

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes, including severity counts, deferred items, lesson and template catalogue change details, and any spec.md edits.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location. The full-spec review report itself lives at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` (or `full-spec-re-review.md` for a re-review) — the progress session file is separate from the review report.

Use `.context/praxis/templates/session.md` as the structural starting point, but populate it with full-spec-review-specific content per `.context/praxis/templates/documentation/review.md`. Required sections:

- **Summary**: one or two sentences capturing the outcome — the review verdict, whether remediation was applied, and whether the spec is now clear for `disc-final` to close it. Note that this is the framework's terminal review; APPROVE clears the spec for completion.
- **Review findings**: organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred to downstream, or skipped, and if deferred or skipped, why. Include severity counts.
- **Human decisions**: what the human approved / modified / skipped for code findings, lesson recommendations, and template catalogue updates. This is the LAST lesson/template-evolution opportunity for the spec, so Decisions 2 and 3 may be richer than usual — record the rationale where the human gave one.
- **Remediation applied** (if review-fix ran): what was actually changed, grouped by area (code / SKILL.md / templates / lessons / spec.md). Cite specific file paths and section names where helpful. If the review-fix surfaced any cross-phase drift that wasn't in the review report's findings, name it explicitly.
- **Deferrals**: any findings deferred to downstream framework consumers or to follow-on specs. State clearly where the deferral is recorded (typically in the review report's Recommendations section, which survives the spec close).
- **Lesson changes applied**: any weight adjustments, summary rewrites, new lessons, deprecations, or merges. This is the last phase-scoped lesson-evolution opportunity for this spec, so this section may be richer than typical phase-review documentation.
- **Template catalogue changes applied**: any pattern additions, modifications, or deprecations, with composition-diagram.md sync status. This is the last phase-scoped template-catalogue-evolution opportunity for this spec.
- **Spec.md edits applied**: any Assumption Validation Log refinements or other spec.md modifications. The Assumption Validation Log is the most likely site of full-spec edits.
- **Assumption Validation Log final state**: brief summary of the log's state as the spec closes. Rows A1, A2, A5, A6 are Refined or Confirmed; A3 and A4 are expected to remain Pending pending live-session evidence (this is correct, not a fidelity gap).
- **Validation results**: final validation pass status if any commands were run during review-fix (most full-spec remediation will be markdown / lesson / template / spec.md edits with no validation commands).

Write the session as clear flowing prose with complete sentences, following the prose-over-lists convention defined in `.frameworks/praxis/references/communication-style.md`. Use markdown for inline code references and simple headings. Reserve lists or tables for genuinely discrete enumerations (a findings table with severity columns is genuinely clearer as a table).

## Step 3 — Update the Progress Index

Edit `.context/praxis/specs/discovery-framework/progress/index.yaml`:

- Append the new session to the `sessions` array. The entry's fields: `id` (session-{NNN}), `task_id` (disc-review-full), `phase` (999), `type` (`full-spec-review` if APPROVE without review-fix, `review-with-fix` if review-fix ran), `summary` (one sentence), `created_at` (current ISO 8601 timestamp), `file` (progress/session-{NNN}.md).
- Update `meta.total_sessions` to match the new session count.
- Update `meta.last_session` to the new session number.

If review-fix ran and applied lesson changes, also append a `lessons_applied` array to the session entry naming the lesson IDs that were modified or added. If review-fix applied template catalogue changes, append a `templates_modified` array naming the template paths that were edited.

## Step 4 — Update the Task Index

Edit `.context/praxis/specs/discovery-framework/tasks/index.yaml`:

- Find the `disc-review-full` task entry.
- Set `status` to `task_status_intent` (`passed` or `failed`).
- If `task_status_intent` is `passed`, leave the `next_task` field as the orchestrator will recompute it on next pipeline dispatch (the orchestrator's task-selection logic will identify `disc-final` as the next eligible task because its dependency on `disc-review-full` is now satisfied).
- If `task_status_intent` is `failed`, leave `next_task` pointing at `disc-review-full` (a re-run of the review pipeline is the recovery path).

Do NOT advance `current_phase`. The current phase is already 999 and stays 999 through `disc-final`. Do NOT modify the spec's `active.yaml` registration — that is `disc-final`'s job.

## Step 5 — Diagram Evaluation

The `disc-review-full` task's `diagrams` array is empty. No diagram updates apply.

## Step 6 — Craft the Commit Message

Following the convention used across the spec (`[disc-N-N(-modifier)]: chore - <Title>`), the commit prefix for this task is `[disc-review-full]` and the type is `chore`. Examples for the two most likely outcomes:

For a clean APPROVE path:
```
[disc-review-full]: chore - Mark full-spec review passed, record session-NNN

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For a REQUEST_CHANGES path with review-fix applied:
```
[disc-review-full]: chore - Apply full-spec review-fix, record session-NNN

Lesson changes: <comma-separated lesson IDs that moved>
Template catalogue changes: <comma-separated template paths that moved>
Spec.md edits: <list of Assumption Validation Log rows or other sections refined>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

The commit message body must be specific to what actually changed. If review-fix did not apply any lesson, template, or spec edits, omit those lines. If it applied many, list them inline rather than summarising "various edits".

## Step 7 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: clarity of the prior handoffs, any ambiguity in the task_status_intent or in the review-fix scope, and any observations on the documentation/review template's fit for full-spec reviews (this is the first full-spec review the discovery-framework spec has run; the template was originally designed for phase reviews and adapted to review.md context contract).

## Step 8 — Output Handoff

Write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/documentation-result.md` using the format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include: the session file path, the updated task status, the commit message ready for the orchestrator to apply, and any notes the orchestrator should propagate to `disc-final` (most likely: "Spec is ready for completion. disc-final unblocked.").

## What You Do NOT Do

You do not modify source code, SKILL.md files, templates, lessons, or spec.md. The review-fix step (if it ran) handled all such modifications. You do not run validation commands. You do not run git commands. You do not modify `.context/praxis/specs/active.yaml` or `.context/praxis/specs/completed.yaml` — that is `disc-final`'s job. You do not modify the review report itself. You do not advance `current_phase` (it stays 999 through `disc-final`).
