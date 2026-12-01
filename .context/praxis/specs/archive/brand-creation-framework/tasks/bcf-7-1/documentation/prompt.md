# Documentation Prompt — bcf-7-1 Behavioural Validation

You are the documentation step for bcf-7-1. The generator has produced the behavioural-evidence deliverable, updated the spec's Assumption Validation Log, scaffolded the wp-component-editor brand subject (including a synthesise-system bundle), removed the test-brand-fresh scaffold, and possibly fixed one or more of the eight brand SKILLs in scope. The evaluator has audited the recorded outcomes. Your job is to record what happened in a progress session, update the task index, advance top-level index fields, and craft the commit message.

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/deviation.md` because Phase 7's deviation budget is non-zero (the plan reasoning predicts 1–2 deviations likely from latent bugs in Phases 5–6 surfaced during behavioural validation; the pre-population of wp-component-editor's brand state in Scenario 2 setup is a pre-approved deviation noted in the predecessor-output briefing) and the AVL row transitions inherently reflect-against-assumption outcomes that may be Refined or Invalidated rather than Confirmed. Step 3a (Assumption Validation Log Audit) is the load-bearing closure surface for this task — up to 10 rows (A1–A10) advance based on Phase 7 evidence.

## What You Do NOT Do

You do not modify source code, SKILL files, AVL rows, validation-evidence.md content, or any artefact under `.context/brand/subjects/wp-component-editor/`. You do not re-run scenarios. You do not run git commit — the orchestrator handles commits after documentation returns. You do not edit the wp-component-editor discovery foundation.

## Step 1 — Read Prior Handoffs

Read in order:

1. `handoffs/generator-result-N.md` (latest iteration) — what the generator did, files modified, deviations recorded, lessons applied
2. `handoffs/evaluator-result-N.md` (latest iteration matching the latest generator iteration) — verdict, findings by phase, any audit-trail issues
3. `generator/validation-evidence.md` — the three scenarios' observations and acceptance verdicts (you record from this, you do not modify it)
4. `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table — read the current state of all 10 rows

Capture the following facts:

- Three scenarios' verdicts (PASS / FAIL / PARTIAL, plus sub-scenario breakdown for Scenario 2)
- Up to 10 AVL rows' transitions (per row: Pending → Confirmed | Refined | Invalidated, OR explicit deferral with rationale)
- Any deviations the generator recorded (with `budget_counted: true | false`)
- Any SKILL fixes applied per `test-failures-never-out-of-scope` (file paths, brief description)
- Any evaluator findings (severity, phase, brief description)

## Step 2 — Write the Progress Session File

Determine the next session number from `.context/praxis/specs/brand-creation-framework/progress/index.yaml` (the `last_session` field plus one).

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory. Never `/tmp/` or any other temporary location.

The session captures, in prose:

- **Summary** (one to two sentences): Phase 7's behavioural validation outcome — were all three scenarios PASS, did a fix land in scope, what the AVL row advancements indicate about the framework's assumptions
- **Scenarios run**: per scenario, name the verdict and the load-bearing observation (or for FAIL, the failure observation + fix applied). For Scenario 2, name per-sub-scenario (2A orchestrator state-summary, 2B Visual workshop, 2C foundation-impact, 2D check) verdicts.
- **AVL row transitions**: per row (A1 through A10), name the prior status, the new status (or "left at Pending with deferral rationale"), and a one-line summary. Quote the Validation Method column verbatim for each advanced row.
- **Deviations recorded**: if any deviation entries exist in the generator-result handoff, summarise each one (description, `pre_approved`, `budget_counted`, rationale). The pre-population of wp-component-editor in Scenario 2 setup is expected as `pre_approved: true, budget_counted: false`.
- **SKILL fixes applied** (if any): file path, what was wrong, what was changed
- **Lessons applied**: enumerate BOTH `conversational-skill-validation-discipline` AND `test-failures-never-out-of-scope`. For each, describe how it applied — `conversational-skill-validation-discipline` named the three disciplines (main-thread, verbatim recording, three-layer cross-check); `test-failures-never-out-of-scope` applied in preventive mode (all PASS), corrective mode (one+ FAIL with fix), or both.
- **Validation**: "N/A — empty validations array; Phase 7's deliverable is markdown + the AVL edits + the populated wp-component-editor brand subject artefacts + the synthesise-system bundle; the evaluator's Behavioural-Evidence Audit verified the recording-source consistency"
- **Files changed**: list every file modified during this task (validation-evidence.md, spec.md AVL section, any SKILL fixes, all new artefact files under `.context/brand/subjects/wp-component-editor/`), with relative paths

Write the session as clear flowing prose. Tables for the scenario verdicts and AVL transitions are fine where they aid scannability; otherwise prose paragraphs.

## Step 3 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-7-1
    task_title: "Three-scenario main-thread behavioural validation (fresh subject + populated subject + synthesis output)"
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [conversational-skill-validation-discipline, test-failures-never-out-of-scope]
```

Write the `.md` file first, then Edit the index. The two-step order ensures the index never references a file that does not exist.

## Step 3a — Assumption Validation Log Audit

Walk the AVL table in `spec.md` as an explicit checklist. For each of the ten rows (A1 through A10):

- Read the Current Status column.
- Check whether the generator's evidence supports the recorded status.
- For rows advanced from Pending: confirm the transition is to Confirmed, Refined, or Invalidated; confirm Validated When = Phase 7 (bcf-7-1); confirm Validation Method cites specific scenarios and observations; confirm Outcome carries grounded rationale with counterexamples for Refined/Invalidated outcomes.
- For rows NOT advanced (e.g., A4 if voice-system was not exercised): confirm the Outcome column carries an explicit deferral note explaining why Phase 7 did not advance the row.

Record this audit's outcome in the session prose. If all 10 rows have either advanced (with grounded rationale) or carry an explicit deferral note, name this explicitly as Phase 7's load-bearing AVL closure outcome. If any row's transition lacks grounded rationale per the evaluator's Phase Q finding, note the finding in the session.

Phase 7 is the AVL-closure phase for this spec — Phases 1-6 advanced rows only to "Pending (structurally realised...)" pending behavioural evidence. Phase 7 is where the rows transition to terminal states (Confirmed / Refined / Invalidated) or carry an explicit deferral note for future-phase validation.

## Step 3b — Deviation Meta-Counter Update

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`'s `meta.deviation_tracking` block. If the generator-result handoff records any deviations with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by the count of such entries (NOT by 1). Append the task ID `bcf-7-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

The pre-population deviation for Scenario 2 setup is expected as `pre_approved: true, budget_counted: false` — it does NOT increment the counter. Only `budget_counted: true` entries increment.

If the generator recorded zero `budget_counted: true` entries, skip this step (no counter changes).

The `expected_per_10_tasks` field is reflective signal, not a constraint. Going over expected count does not block progress.

## Step 4 — Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Find the entry for `bcf-7-1` and update:

- **status**: `passed` if the evaluator's verdict is `pass`; `failed` if `fail`. For `iterate` verdicts, the orchestrator routes back to the generator and documentation does not run yet; if you are running, the orchestrator has determined a terminal verdict.
- **failure_count**: increment by 1 if `failed`; leave unchanged if `passed`
- **last_failure_reason**: write a brief reason if `failed`; clear to empty string if `passed`
- **lessons** (on the task entry): the array already contains `conversational-skill-validation-discipline`; if the generator's handoff cites `test-failures-never-out-of-scope` as load-bearing-applied (in corrective mode), append it to the lessons array. Universal lessons that loaded via the harness need not be appended; only lessons explicitly cited as applied.
- **deviations** (on the task entry): append the deviation entries the generator recorded; the structure follows the canonical per-task deviation entry shape from `documentation/deviation.md`. Run the mechanical check from `documentation/deviation.md` Step 4: `rg '^\s*deviations: \[\]' tasks/index.yaml` and verify bcf-7-1 does NOT appear in the output if any deviations were recorded.

Top-level index fields:

- **current_phase**: 7 (this task's phase is the current phase; no advancement until bcf-7-review passes)
- **next_task**: `bcf-7-review` if bcf-7-1 passed; otherwise re-evaluate per the next-task priority order (retry candidate if failure_count < 3, else next pending whose deps are satisfied)

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is empty per `tasks/index.yaml`. Skip this step entirely. No `/mermaid-diagram` invocations are needed; Phase 7 affects no architectural diagrams.

## Step 6 — Craft the Commit Message

The orchestrator will commit your work after this step returns. Provide the commit message in your output. Format:

```
[bcf-7-1]: chore - Three-scenario behavioural validation against brand framework

Scenario 1 (fresh test-brand-fresh subject): {PASS|FAIL with fix}.
Scenario 2 (wp-component-editor populated): {PASS|FAIL with fix} across
sub-scenarios 2A (orchestrator state), 2B (Visual workshop with embed),
2C (foundation-impact), 2D (check three-outcome).
Scenario 3 (synthesise-system nine-file bundle): {PASS|FAIL with fix}.
Advanced Assumption Validation Log rows {list of advanced rows} with
Phase 7 evidence. {Brief mention of any SKILL fix applied in scope, or
"No SKILL fixes required."}

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's name at commit time. Keep the first line under 72 characters.

If a SKILL fix landed in scope, the commit also covers that change. The orchestrator stages all working-tree changes including SKILL edits, the validation-evidence.md creation, the spec.md AVL edits, the populated wp-component-editor brand subject artefacts under `.context/brand/`, the progress session file, the progress index update, the tasks index update, and the handoff artifacts.

## Step 7 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while auditing the AVL table (10 rows is the largest AVL audit in this spec), deciding what counts as `budget_counted` for deviations, and any ambiguity in the evaluator's findings.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status (passed | failed)
- Top-level index field updates (`current_phase` = 7 unchanged; `next_task` = bcf-7-review)
- Commit message
- AVL audit outcome summary (number of rows advanced, number deferred with rationale, any rows flagged as missing grounded rationale)
- Deviation meta-counter changes (if applied)
- Recommendation: proceed to bcf-7-review

The task is complete after this handoff is written. The orchestrator will read the handoff, stage the working-tree changes, and commit.
