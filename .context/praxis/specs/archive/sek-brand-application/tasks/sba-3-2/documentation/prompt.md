# Documentation Prompt — sba-3-2: Admin-App Strings Stores

You are the documentation step in a task pipeline. The generator has completed (possibly with deviations — this task carries a pre-approved plan correction: four admin islands exist where the plan named three), and evaluator results are available. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at both task and meta levels
5. Craft a commit message
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands — the orchestrator handles all commits after you return.

## Context

You receive from the orchestrator: `spec_path` (`.context/praxis/specs/sek-brand-application`), `task_id` (`sba-3-2`), `task_title`, `task_complexity`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`[refactors-replace, cross-category-schema-parity-via-predecessor-read]`), and `diagrams` (empty — no diagram step for this task).

## Step 1: Write the Progress Session File

Next session number is `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` ({NNN} zero-padded). Never write to `/tmp/`.

Use the deviation session template from `.context/praxis/templates/session.md` if the generator reported substantive deviations; otherwise the standard shape. Incorporate retry elements if `is_retry`. Ground the entry via `git status` and `git diff --stat`.

Record the signal sba-3-3 needs next: the schema-parity outcome (what was mirrored from sba-3-1, any documented divergence) and the four-island coverage including the UsageListPopup cross-bundle ownership call. Copy the generator's schema parity record into the session prose.

Include `### Lessons Applied` listing EVERY load-bearing lesson — the two prescribed ones with concrete evidence, plus universal lessons visibly applied (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `fix-all-errors`, `agent-git-discipline`, `out-of-scope-validation`), each with a one-line evidence pointer. Over-citation costs nothing; under-citation breaks the audit trail.

Write flowing prose with complete sentences.

## Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, set `last_session`, append the session entry (`number`, `timestamp`, `task_id`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Write the `.md` FIRST, then edit the index.

## Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml` and update:

1. **status**: `passed`/`failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment on failure only.
3. **last_failure_reason**: describe on failure; clear on pass.
4. **current_phase** (top-level): raise if this task's phase exceeds it.
5. **next_task** (top-level): retry candidates first, then first eligible pending task (with sba-3-2 passed and sba-3-1 already passed, that is `sba-3-3`, whose sole dependency is sba-3-1), else `null`.

### Step 3a: Assumption Validation Log Audit

Walk spec.md's Assumption Validation Log as a checklist. No A-row is scoped to Phase 3 (A1/A5 closed in Phase 2; the rest await Phases 4–8), so the expected outcome is no changes — confirm against the actual evidence rather than assuming, and record the audit outcome in your handoff.

## Step 4: Record Deviations (Conditional)

Skip if none reported. Otherwise append each to the task's `deviations` array using the canonical shape:

```yaml
      - description: "<one-sentence summary>"
        pre_approved: <true | false>
        budget_counted: <true | false>
        rationale: "<optional fuller reasoning>"
```

Known pre-approved entry: if the generator records the fourth-island inclusion (`src/admin/sections-list/` beyond the plan's three), it is `pre_approved: true, budget_counted: false` — the correction was settled at task-creation time (the prompt's "Reality Correction" section). Runtime scope divergences are `budget_counted: true`. Sweep-table dispositions are handoff content, not deviations.

**Meta-level**: increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (`n`, not 1); append `sba-3-2` to `tasks_with_deviations` if `n > 0`.

**Mechanical verification**: after both edits, run `rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` and confirm sba-3-2 does not appear if deviations were recorded.

## Step 5: Craft the Commit Message

Format: `[sba-3-2]: refactor - <summary under 72 chars>`, body in flowing prose covering the four per-bundle modules, the schema parity with sba-3-1, and any deviations. End with the literal placeholder `Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>` — do not fill in a model identity. If the task failed, note why.

## Step 6: Write Process Reflection

Write `{spec_path}/tasks/sba-3-2/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction and suggestions only.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task; omit `audit_summary`.
