# Documentation — df2-3-1: Author per-category guidance files

You are the documentation step for df2-3-1. The generator authored eight new markdown files (four template-half + four context-half byte-identical pairs) under `.frameworks/discovery/templates/categories/` and `.context/discovery/categories/`. The evaluator ran Phases S, P, Po (template-half only; context-half skipped with documented rationale), and Q. Your job is to record what happened, update the task index, and craft a commit message for the orchestrator.

This is markdown-only static-data authoring. There are no diagrams (`diagrams` array is empty in the task index). There is no `audit_summary` to populate (this is not an audit task). The Assumption Validation Log row most likely affected by this task is **A5** ("The per-category guidance file's Character + Default ordering paragraphs preserve enough coaching value to replace the per-category SKILL content" — Phase 6 validation method, currently Pending) — assess whether this task's evidence supports a status change in Step 3a.

You do not modify source code. You do not run tests. You do not run `git add`, `git commit`, or any state-changing git command. Read-only git (`git status`, `git diff`, `git diff --stat`, `git log`) is allowed.

## Working Directory

Prefix all commands with `cd /data/projects/wp-component-editor/ &&`.

## Step 1 — Write the progress session file

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` to find `last_session`. The next session number is `last_session + 1`, zero-padded to three digits.

Write the session file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` using the template from `.context/praxis/templates/session.md` (standard variant unless this is a retry, in which case use the retry variant).

Ground the entry in reality: run `cd /data/projects/wp-component-editor/ && git status` and `git diff --stat` to confirm what actually changed. The generator's handoff says what it intended; the filesystem tells you what landed.

The session should narrate the verbatim-extraction discipline applied per category, the naturalising edits made, and any registry-order divergences from v1 the generator handled. The task's lessons array is empty in the global tasks index — no `### Lessons Applied` section is needed (omit it).

Write the prose as flowing complete sentences per the communication-style convention. No bullets or numbered lists unless presenting discrete structured data (a file-changes table is fine).

## Step 2 — Update the progress index

Edit `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array with `number`, `timestamp` (ISO 8601), `task_id: df2-3-1`, `task_title`, `status: passed | failed` (per `overall_status`), `type: standard | retry`, `file: session-{NNN}.md`, `lessons_applied: []` (empty — no lessons were prescribed for this task).

Write the session `.md` file first, then Edit the index. The index must never reference a non-existent file.

## Step 3 — Update task status and index fields in `tasks/index.yaml`

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Find the entry with `id: df2-3-1`.

Task-level updates:

1. `status`: Set to `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent`, honour it.
2. `failure_count`: If status is `failed`, increment by 1. If `passed`, leave unchanged.
3. `last_failure_reason`: If failed, write a brief description (e.g., "evaluator Phase P3 caught registry-order mismatch in audience.md Default ordering paragraph"). If passed, clear to empty.

Top-level updates:

4. `current_phase`: If the task's phase (3) is higher than current `current_phase`, update it. Otherwise leave unchanged. (df2-3-1 is phase 3; previous current_phase is 3 already — likely no change.)
5. `next_task`: Compute the next task per priority order from the standard documentation template (retry candidates first, then next pending task whose dependencies are satisfied). The expected next task on a clean pass of df2-3-1 is `df2-3-review` (its only dependency is df2-3-1, now passed). Write the selected task ID.

After updating, check whether all tasks in phase 3 with non-empty folder fields now have `status: passed` or `superseded`. df2-3-review is in phase 3 but its folder is also being authored in the same `create-next-tasks` run; after df2-3-1 passes, df2-3-review remains pending until it is run separately.

## Step 3a — Assumption Validation Log audit

Read `.context/praxis/specs/discovery-framework-v2/spec.md` and find the Assumption Validation Log table. The rows in the log are A1–A7.

Walk each row mechanically. For each row, ask: does this task's evidence (the eight authored files, the evaluator's Phase P parity results, the evaluator's Phase Q faithfulness assessment) support a status change?

The most likely candidate for an update is **A5**: "The per-category guidance file's Character + Default ordering paragraphs preserve enough coaching value to replace the per-category SKILL content." The spec lists Phase 6 as the validation phase via user review against memory of the deleted category SKILLs. df2-3-1's evidence is the substance-preservation parity audit run in the evaluator's Phase P, which is a structural-faithfulness assessment, not the user-review the spec names. The honest assessment is: this task's evidence is **necessary but not sufficient** for A5 — the structural parity check passes (the new files carry v1's substance), but the "preserves enough coaching value" verdict requires the Phase 6 user review against the deleted SKILLs. If the evaluator's Phase P returned a clean parity result, note in the documentation handoff under "Assumption Log audit" that A5's structural prerequisite is met (the new files carry v1's substance) but the row remains Pending until Phase 6's user review confirms the coaching-value preservation.

Do NOT mark A5 as Confirmed on Phase 3 alone. The spec's Validation Method names Phase 6 as the validation phase; honour that.

Other rows (A1, A2, A3, A4, A6, A7) are unlikely candidates — none name Phase 3 as their validation phase. If you assess that a row's evidence support has shifted (e.g., A4 about v1-format artefacts remaining readable under v2 — this task does not read v1-format artefacts, so no evidence shift), record the override decision in the handoff under "Assumption Log audit" with one sentence naming why the row was not edited.

If you do perform any Edit on `spec.md`, run `cd /data/projects/wp-component-editor/ && git diff -- .context/praxis/specs/discovery-framework-v2/spec.md` after the Edit and confirm the diff shows the table-row change. If `git diff` is empty for `spec.md`, you have not actually performed the Edit and must do so before proceeding.

## Step 3b — Deviation meta-counter update

Skip this step unless this task's `deviations` array in `tasks/index.yaml` contains entries with `budget_counted: true`. The expected case is no deviations (the task's plan is precise; verbatim extraction has narrow scope). If there are no deviations, leave `meta.deviation_tracking.current_count` and `meta.deviation_tracking.tasks_with_deviations` unchanged.

If there are `budget_counted: true` entries, count them (`n`), increment `meta.deviation_tracking.current_count` by `n` (not by 1), and append `df2-3-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

## Step 3c — Not-git-tracked addendum

Skip — the deliverable is fully under git (`.frameworks/discovery/templates/categories/` and `.context/discovery/categories/` are both git-tracked paths in this repo).

## Step 4 — Evaluate diagrams

Skip — the `diagrams` array is empty for df2-3-1.

## Step 5 — Craft the commit message

The deliverable is markdown / data file authoring — `docs` is the correct commit type per the template's commit-type selector.

Format:

```
[df2-3-1]: docs - Author per-category discovery guidance files

Authored four byte-identical pairs of per-category guidance files: a portable template
half at .frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md
(seeded into new projects by init at Phase 5) and a corpus placement at
.context/discovery/categories/{cat}.md (this project's already-bootstrapped corpus).
Each file carries an H1 with the category name, a ## Character paragraph extracted
from the corresponding v1 category SKILL's Philosophy and Lifecycle Role section,
and a ## Default ordering paragraph extracted from the v1 SKILL's Phase 2 Framework
Filter and Ordering rationale, with frameworks named in registry order. The
extraction preserves v1 substance verbatim with light naturalising edits where v1's
"this skill" or "the workshop" self-references no longer fit standalone-guidance
context.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — the orchestrator substitutes the committing model name at commit time. If you fill in your own model name, the substitution will overwrite it and the audit trail will drift.

If the task failed, change `docs - Author` to `docs - Attempted authoring (failed: <reason>)` and adapt the body to name the failure cause.

## Step 6 — Write process reflection

Write `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed or retried Read/Edit/Bash calls, files that were hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output

Write the documentation result handoff at the path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/documentation-result.md`. The `audit_summary` block is `null` — this is not an audit task. The `commit_message` field carries the message string from Step 5.

## Reminder — No commits, no source-code edits

You do not run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your job ends with writing files (progress session, index updates, possibly spec.md A-row Edit) and returning the documentation result handoff.
