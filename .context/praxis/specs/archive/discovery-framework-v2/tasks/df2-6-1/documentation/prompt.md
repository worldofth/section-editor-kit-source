# Documentation Prompt — df2-6-1 Behavioural Validation

You are the documentation step for df2-6-1. The generator has produced the behavioural-evidence deliverable, updated the spec's Assumption Validation Log, and possibly fixed one or both discovery SKILLs in scope. The evaluator has audited the recorded outcomes. Your job is to record what happened in a progress session, update the task index, advance top-level index fields, and craft the commit message.

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/deviation.md` because Phase 6's deviation budget is non-zero (the plan reasoning predicts 1 deviation likely from content-surface refinement or fresh-subject Phase 1 gate restoration) and the AVL row transitions inherently reflect-against-assumption outcomes that may be Refined or Invalidated rather than Confirmed. Step 3a (Assumption Validation Log Audit) is the load-bearing closure surface for this task.

## What You Do NOT Do

You do not modify source code, SKILL files, AVL rows, or validation-evidence.md content. You do not re-run scenarios. You do not run git commit — the orchestrator handles commits after documentation returns. You do not edit the wp-component-editor subject's artefacts, syntheses, or foundation.

## Step 1 — Read Prior Handoffs

Read in order:

1. `handoffs/generator-result-N.md` (latest iteration) — what the generator did, files modified, deviations recorded, lessons applied
2. `handoffs/evaluator-result-N.md` (latest iteration matching the latest generator iteration) — verdict, findings by phase, any audit-trail issues
3. `generator/validation-evidence.md` — the three scenarios' observations and acceptance verdicts (you record from this, you do not modify it)
4. `.context/praxis/specs/discovery-framework-v2/spec.md`'s Assumption Validation Log table — read the current state of the six rows the generator advanced

Capture the following facts:

- Three scenarios' verdicts (PASS / FAIL / PARTIAL, plus sub-criterion breakdown for Scenario 3)
- Six AVL rows' transitions (per row: Pending → Confirmed | Refined | Invalidated; the cited evidence)
- Any deviations the generator recorded (with `budget_counted: true | false`)
- Any SKILL fixes applied per `test-failures-never-out-of-scope` (file paths, brief description)
- Any evaluator findings (severity, phase, brief description)

## Step 2 — Write the Progress Session File

Determine the next session number from `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` (the `last_session` field plus one).

Write the session `.md` file to `.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory. Never `/tmp/` or any other temporary location.

The session captures, in prose:

- **Summary** (one to two sentences): Phase 6's behavioural validation outcome — were all three scenarios PASS, did a fix land in scope, what the AVL row advancements indicate about the v2 design's assumptions
- **Scenarios run**: per scenario, name the verdict and the load-bearing observation (or for FAIL, the failure observation + fix applied)
- **AVL row transitions**: per advanced row (A1, A2, A3, A4, A5, A7), name the prior status (Pending), the new status, and a one-line summary of the rationale. Quote the Validation Method column verbatim.
- **Deviations recorded**: if any deviation entries exist in the generator-result handoff, summarise each one (type, brief description, `budget_counted` value)
- **SKILL fixes applied** (if any): file path, what was wrong, what was changed
- **Lessons applied**: enumerate `test-failures-never-out-of-scope` and whether it applied in preventive mode (no SKILL fixes needed), corrective mode (one or more scenarios failed and were fixed), or both
- **Validation**: "N/A — empty validations array; Phase 6's deliverable is markdown + the AVL edits; the evaluator's Behavioural-Evidence Audit verified the recording-source consistency"
- **Files changed**: list every file modified during this task (validation-evidence.md, spec.md AVL section, any SKILL fixes), with relative paths

Write the session as clear flowing prose. Tables for the scenario verdicts and AVL transitions are fine where they aid scannability; otherwise prose paragraphs.

## Step 3 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: df2-6-1
    task_title: "End-to-end behavioural validation against fresh and post-completion subjects"
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [test-failures-never-out-of-scope]
```

Write the `.md` file first, then Edit the index. The two-step order ensures the index never references a file that does not exist.

## Step 3a — Assumption Validation Log Audit

Walk the AVL table in `spec.md` as an explicit checklist. For each of the seven rows (A1 through A7):

- Read the Current Status column.
- Check whether this task's evidence supports the recorded status.
- For A1, A2, A3, A4, A5, A7: confirm the generator advanced each row from Pending to Confirmed | Refined | Invalidated. If a row is still Pending, this is a finding — log it in the session prose under "AVL row transitions" with an explicit note that the row should have been advanced and was not. Do NOT advance the row yourself; that is the generator's responsibility.
- For A6: confirm the row is at Confirmed with the Phase 5 evidence (df2-5-1 + df2-4-1). If A6 is still Pending, this is a separate finding indicating the Phase 5 documentation step missed the advancement; log it but do not advance A6 from Phase 6's evidence.

Record this audit's outcome in the session prose. If all six Phase-6 rows transitioned and A6 is at Confirmed, name this explicitly. If any row's transition lacks grounded rationale per the evaluator's Phase Q finding, note the finding in the session.

## Step 3b — Deviation Meta-Counter Update

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`'s `meta.deviation_tracking` block. If the generator-result handoff records any deviations with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of such entries (NOT by 1). Append the task ID `df2-6-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

If the generator recorded zero deviations OR zero `budget_counted: true` entries, skip this step (no counter changes).

The `expected_per_10_tasks` field is reflective signal, not a constraint. Going over expected count does not block progress.

## Step 4 — Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Find the entry for `df2-6-1` and update:

- **status**: `passed` if the evaluator's verdict is `pass`; `failed` if `fail`. For `iterate` verdicts, the orchestrator routes back to the generator and documentation does not run yet; if you are running, the orchestrator has determined a terminal verdict.
- **failure_count**: increment by 1 if `failed`; leave unchanged if `passed`
- **last_failure_reason**: write a brief reason if `failed`; clear to empty string if `passed`
- **lessons** (on the task entry): the array already contains `test-failures-never-out-of-scope`; leave unchanged (it was prescribed pre-execution)
- **deviations** (on the task entry): append the deviation entries the generator recorded (with `budget_counted` field per entry); the structure follows the canonical per-task deviation entry shape from `documentation/deviation.md`

Top-level index fields:

- **current_phase**: 6 (this task's phase is the current phase; no advancement until df2-6-review passes)
- **next_task**: `df2-6-review` if df2-6-1 passed; otherwise re-evaluate per the next-task priority order (retry candidate if failure_count < 3, else next pending whose deps are satisfied)

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is empty per `tasks/index.yaml`. Skip this step entirely. No `/mermaid-diagram` invocations are needed; Phase 6 affects no architectural diagrams.

## Step 6 — Craft the Commit Message

The orchestrator will commit your work after this step returns. Provide the commit message in your output. Format:

```
[df2-6-1]: chore - Behavioural validation against fresh and post-completion subjects

Scenario 1 (fresh test-v2-fresh subject): {PASS|FAIL with fix}.
Scenario 2 (wp-component-editor post-completion): {PASS|FAIL with fix}.
Scenario 3 (cx-journey re-entry probe): {PASS|FAIL with fix}.
Advanced Assumption Validation Log rows A1, A2, A3, A4, A5, A7 with
Phase 6 evidence. {Brief mention of any SKILL fix applied in scope, or
"No SKILL fixes required."}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

If a SKILL fix landed in scope, the commit also covers that change. The orchestrator stages all working-tree changes including the SKILL edit, the validation-evidence.md creation, the spec.md AVL edits, the progress session file, the progress index update, the tasks index update, and the handoff artifacts.

## Step 7 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while auditing the AVL table, deciding what counts as `budget_counted` for deviations, and any ambiguity in the evaluator's findings.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status (passed | failed)
- Top-level index field updates (`current_phase` = 6 unchanged; `next_task` = df2-6-review)
- Commit message
- AVL audit outcome summary
- Deviation meta-counter changes (if applied)
- Recommendation: proceed to df2-6-review

The task is complete after this handoff is written. The orchestrator will read the handoff, stage the working-tree changes, and commit.
