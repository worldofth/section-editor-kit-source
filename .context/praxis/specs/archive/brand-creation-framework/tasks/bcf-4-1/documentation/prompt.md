# Documentation Prompt — bcf-4-1: Author 6 System framework definition files

You are the documentation step in the bcf-4-1 pipeline. The generator step has authored the six System framework-definition files and the evaluator has assessed them. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded — six parallel files with identical five-section spine), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-4-1`
- `task_title`: "Author 6 System framework definition files"
- `task_complexity`: `1hr`
- `generator_summary`: what the generator reported (six deliverables, structural shape per file, the four per-framework Gotcha framings, the structured-form-fill bias cue, sibling-Verbal+Visual recruitment + visual-artefact embedding affordances in Facilitator notes)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying (expected: empty)
- `prescribed_lessons`: `[]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported unless the generator handoff flagged one; no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverables are six new files under `.frameworks/brand/templates/frameworks/`.

The `lessons` array is empty for this task. Omit the `### Lessons Applied` section from the session file — there are no prescribed lessons to record.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces (e.g., the per-framework file count or the per-framework Coverage map lens-count if needed in the session).

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-4-1`, `task_title: "Author 6 System framework definition files"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: []` (empty array — no lessons prescribed).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-4-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `bcf-4-1`'s phase (4); update if the current value is lower.
5. `next_task`: recompute using the priority order. With `bcf-4-1` passed, the next task is `bcf-4-2` (whose only dependency is `bcf-4-1`).

After updating, check whether all implementation tasks in Phase 4 (`bcf-4-1` and `bcf-4-2`) have `status: passed`. If so, `bcf-4-review` becomes the next eligible task.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-4-1`:

- **A1** (24 workshop frameworks is the right count) — supporting evidence: six System framework definitions are authored at Phase 4 progress, advancing the 24-framework slot from 18/24 (Verbal + Visual complete at Phase 3 close) to 24/24 (Verbal + Visual + System complete). This is the **full structural closure of the framework-definition surface** across the entire spec. The load-bearing validation remains the first real use on WPCE (Phase 7); the structural realisation is now complete. Consider noting in the Assumption Log audit narrative that the framework-definition surface is fully realised at 24/24 in reference content.
- **A5** (Visual + System workshops can embed mermaid/HTML/SVG/image-refs without friction) — supporting evidence: the six System framework definitions' Facilitator notes paragraphs name the per-framework embedding affordances with a heavier emphasis on tables (token-architecture naming-grammar tables; colour-system HTML swatches + WCAG pairing matrix; typography-system inline type-sample HTML + modular-scale table; spacing-shape-motion spacing-scale + radius + motion matrices; imagery-iconography image-reference layouts + icon SVG grid; components-and-rules brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables). The Visual + System embedding-affordance surface is now structurally realised across all fifteen Visual + System framework definitions. The load-bearing validation is the first real Visual / System workshop run against the brand-framework runner (Phase 7 behavioural validation, bcf-7-1). Leave Pending; note the structural realisation across the full Visual + System slice.
- **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out) — Phase 1 carried this assumption forward to Phases 2–4; bcf-4-1 advances the structural foundation by completing the System framework definitions that the System question corpus (bcf-4-2) will index against. Leave Pending until bcf-4-2 closes the full 24/24 question-corpus surface; at that point an evidence-supported advance to Confirmed becomes available.

Rows A2, A3, A4, A6, A7, A9, A10 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome unless evidence justified a status change), the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-4-1` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified parallel-file authoring task), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-4-1]: type - summary`.

The deliverables are static markdown reference files. `docs` is the right type.

Message shape:

```
[bcf-4-1]: docs - Author 6 System framework definitions

Add the six System framework definition files under .frameworks/
brand/templates/frameworks/. Each file carries the five-section
spine (Purpose / Coverage map / Facilitator notes / Primary sources)
mirroring discovery's ikigai / storybrand / three-word-brief shape
and bcf-2-1 + bcf-3-1's Verbal + Visual precedents. Facilitator
notes per framework name the four canonical Gotcha framings
(token-architecture runs-first within System, colour-system
Material 3 algorithmic role generation + shorter corpus,
spacing-shape-motion three-lens combined framework, components-
and-rules brandWeight + largest-deliverable + smaller corpus),
the structured-form-fill bias as the System-category-wide cue,
the sibling Verbal + Visual frameworks each System framework
recruits, and the visual-artefact embedding affordances
appropriate to each framework's session-close artefacts.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
