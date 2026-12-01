# Documentation Prompt — bcf-2-2: Author 9 Verbal question corpora

You are the documentation step in the bcf-2-2 pipeline. The generator step has authored the nine question-corpus directories (one index.yaml plus N detail markdown files each) and the evaluator has assessed them. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded across all nine corpora and the load-bearing cross-source-schema-parity lesson is verified by the evaluator), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field in the documentation-result handoff is the commit message string the orchestrator will use; you write the string, the orchestrator executes the commit.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-2-2`
- `task_title`: "Author 9 Verbal question corpora (index.yaml + per-question detail files)"
- `task_complexity`: `4hr`
- `generator_summary`: what the generator reported (nine corpora, total question count, per-corpus question count, voice-system five-lens distribution, ai-voice smaller-scope realisation, byte-parity verification evidence)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying (expected: `cross-source-schema-parity`)
- `prescribed_lessons`: `[cross-source-schema-parity]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation unless the generator handoff flagged one; no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverables are nine new directories under `.frameworks/brand/templates/questions/` plus the index.yaml and detail files inside each.

The `lessons` array names `cross-source-schema-parity` (weight 5). Include the `### Lessons Applied` section in the session file. Cite the three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) and quote the byte-parity verification evidence from the generator's handoff (per-framework lens-id matches between the framework definition's Coverage map and the corpus's `coverage_lenses[]`).

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces (e.g., the per-corpus question count or the per-framework byte-parity verification).

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-2-2`, `task_title: "Author 9 Verbal question corpora (index.yaml + per-question detail files)"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: [cross-source-schema-parity]`.

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-2-2` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: confirm it is 2; no update needed.
5. `next_task`: recompute using the priority order. With `bcf-2-2` passed and `bcf-2-1` already passed, the next task is `bcf-2-review`.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-2-2`:

- **A4** (voice-system consolidation holds up) — bcf-2-2 advances supporting evidence: the voice-system corpus authored 5–8 questions distributed across the five lenses (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`). Structural evidence supports the consolidation being question-corpus-tractable; load-bearing validation remains the first real workshop facilitation (Phase 7). Leave Pending; note the structural evidence in the audit narrative.
- **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out) — bcf-2-2 demonstrates the Verbal half of the assumption (9 of 24 corpora authored). Structural evidence supports the assumption. Status candidate: Confirmed for the Verbal slice; leave overall assumption Pending until Phases 3 and 4 author the Visual and System corpora. Note the partial-confirmation framing in the audit narrative.
- **A10** (lazy context loading holds at 24-framework scale) — bcf-2-2 contributes structural evidence: the per-framework runner reads exactly two files per session (the framework definition + the corpus's index.yaml + optional prior artefact = ~3 reads), and the corpus structure does not aggregate across frameworks. Leave Pending until Phase 5's runner authoring exercises the discipline at the route level.

Rows A1, A2, A3, A5, A6, A7, A9 are not directly affected by this task. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md`, the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-2-2` to `tasks_with_deviations`.

If the generator applied a live-files-win override on `coverage_lenses[]` (the briefing's Anchor Facts named lens ids that differed from the live framework definition, and the generator used the live values), that is a pre-approved deviation per the live-files-win override clause in the briefing — `budget_counted: false` is the correct classification.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-2-2]: type - summary`.

The deliverables are static markdown + YAML reference content. `docs` is the right type.

Message shape:

```
[bcf-2-2]: docs - Author 9 Verbal question corpora

Add the nine Verbal question-corpus directories under .frameworks/
brand/templates/questions/. Each corpus carries one index.yaml
(total_questions / weight_scale / framework_id / framework_category:
verbal / coverage_lenses[] / questions[] with {id, weight, lens,
status, summary, file}) plus N per-question detail markdown files
with H1 + Purpose + Expectation + optional Deployment hints + History.
The eight standard frameworks ship 5–8 questions each; ai-voice
ships 3–4 questions honouring its output-driven framing. coverage_
lenses mirrors each predecessor framework definition's Coverage map
byte-for-byte (cross-source-schema-parity, weight 5; three-layer
defence: prompt directive + static-context briefing + evaluator
confirmatory grep).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
