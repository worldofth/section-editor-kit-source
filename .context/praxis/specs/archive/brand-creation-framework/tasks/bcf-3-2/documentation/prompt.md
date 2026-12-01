# Documentation Prompt — bcf-3-2: Author 9 Visual question corpora

You are the documentation step in the bcf-3-2 pipeline. The generator step has authored the nine Visual question corpora and the evaluator has assessed them. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded — nine parallel corpora with identical schema), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-3-2`
- `task_title`: "Author 9 Visual question corpora (index.yaml + per-question detail files)"
- `task_complexity`: `4hr`
- `generator_summary`: what the generator reported (nine corpus directories, per-corpus question count, semiotic-positioning + distilled-principles foundational weight-3 placement, reference-gathering smaller-scope realisation, sensorial-coherence digital-only-scope adherence, inclusive-inputs as-constraint framing adherence)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying (expected: `cross-source-schema-parity`)
- `prescribed_lessons`: `["cross-source-schema-parity"]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported unless the generator handoff flagged one; no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverables are nine new corpus directories under `.frameworks/brand/templates/questions/`.

Include a `### Lessons Applied` section naming `cross-source-schema-parity` (weight 5) and summarising the three-layer defence realisation (the generator handoff's "Lessons applied" section is the authoritative source for the substantive content).

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces (e.g., the per-corpus question count or the per-corpus coverage_lenses parity outcome if needed in the session).

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-3-2`, `task_title: "Author 9 Visual question corpora (index.yaml + per-question detail files)"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: ["cross-source-schema-parity"]`.

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-3-2` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `bcf-3-2`'s phase (3); update if the current value is lower.
5. `next_task`: recompute using the priority order. With `bcf-3-2` passed and `bcf-3-1` already passed, all Phase 3 implementation tasks are complete and `bcf-3-review` becomes the next eligible task.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-3-2`:

- **A1** (24 workshop frameworks is the right count) — supporting evidence: nine Visual question corpora are seeded at Phase 3 close, advancing the question-corpus count from 9/24 (Verbal complete at Phase 2 close) to 18/24 (Verbal + Visual complete; System 6 deferred to Phase 4). Structural evidence the count is consistent with the spec. Leave Pending; note in the Assumption Log audit narrative.
- **A5** (Visual + System workshops can embed mermaid/HTML/SVG/image-refs without friction) — supporting evidence: the Visual question corpora are structurally compatible with the embedded-artefact pattern (the reference-gathering smaller-scope target accommodates the high-volume reference inventory the session artefact will carry; the semiotic-positioning square-articulation question anchors the mermaid embedding). The load-bearing validation is the first real Visual workshop run against the brand-framework runner (Phase 7 behavioural validation, bcf-7-1). Leave Pending.
- **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out) — Phase 1 carried this assumption forward to Phases 2–4; bcf-3-2 advances closure from 9/24 to 18/24. Two-thirds of the total corpus is now seeded with no carve-out friction. Leave Pending until Phase 4 closes the full 24/24; at that point an evidence-supported advance to Confirmed becomes available.

Rows A2, A3, A4, A6, A7, A9, A10 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome unless evidence justified a status change), the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-3-2` to `tasks_with_deviations`.

If no deviations were recorded (the expected outcome for a well-specified parallel-file authoring task with the cross-source-schema-parity three-layer defence in place), no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-3-2]: type - summary`.

The deliverables are static markdown and YAML reference files. `docs` is the right type.

Message shape:

```
[bcf-3-2]: docs - Author 9 Visual question corpora

Add the nine Visual question corpora under .frameworks/brand/
templates/questions/. Each corpus is one index.yaml plus N
per-question detail markdown files (45-60 total). The index.yaml
shape mirrors the spec's Data Models / Question corpus section
with framework_category: visual substituted. Each corpus's
coverage_lenses[] array mirrors the corresponding bcf-3-1 Visual
framework definition's Coverage map lens ids byte-for-byte (the
cross-source-schema-parity lesson, weight 5; third application
after bcf-1-3 and bcf-2-2). reference-gathering carries the
smaller-scope 3-4 questions per the project plan; the other
eight frameworks carry 5-8. semiotic-positioning carries the
foundational weight-3 question on four-corner square
articulation; distilled-principles carries the foundational
weight-3 question on principle testability; all other questions
start at weight 2.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
