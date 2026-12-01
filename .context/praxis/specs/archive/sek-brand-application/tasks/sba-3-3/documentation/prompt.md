# Documentation Prompt — sba-3-3: PHP Strings Consolidation + CLI Strings Module

You are the documentation step in a task pipeline. The generator has completed (possibly with deviations — this task pre-pins the store architecture but grants documented latitude on member naming and file shape), and evaluator results are available. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at both task and meta levels
5. Craft a commit message
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands — the orchestrator handles all commits after you return.

## Context

You receive from the orchestrator: `spec_path` (`.context/praxis/specs/sek-brand-application`), `task_id` (`sba-3-3`), `task_title`, `task_complexity`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`[refactors-replace, cross-category-schema-parity-via-predecessor-read]`), and `diagrams` (empty — no diagram step).

## Step 1: Write the Progress Session File

Next session number is `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` ({NNN} zero-padded). Never write to `/tmp/`.

Use the deviation session template from `.context/praxis/templates/session.md` if substantive deviations were reported; otherwise the standard shape. Incorporate retry elements if `is_retry`. Ground the entry via `git status` and `git diff --stat`.

This session closes Phase 3's implementation tasks — record the phase-level signal the review needs: the realised store architecture on the PHP side (gettext literals in the store, escaping at call sites, text-domain consistency outcome), the CLI module, the cross-language naming parity outcome, and the sweep-table dispositions (especially the error-prefix and Blade-template calls). Copy the generator's schema parity record into the session prose.

Include `### Lessons Applied` listing EVERY load-bearing lesson — both prescribed ids with concrete evidence, plus visibly-applied universals (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `fix-all-errors`, `agent-git-discipline`, `out-of-scope-validation`), each with a one-line evidence pointer.

Write flowing prose with complete sentences.

## Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, set `last_session`, append the session entry (`number`, `timestamp`, `task_id`, `task_title`, `status`, `type`, `file`, `lessons_applied`). Write the `.md` FIRST, then edit the index.

## Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml` and update:

1. **status**: `passed`/`failed` per `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment on failure only.
3. **last_failure_reason**: describe on failure; clear on pass.
4. **current_phase** (top-level): raise if this task's phase exceeds it.
5. **next_task** (top-level): retry candidates first, then the first eligible pending task ordered by phase then position. With sba-3-1, sba-3-2, and sba-3-3 all passed, `sba-3-review` (phase 3, dependencies satisfied) precedes `sba-4-1` (phase 4) — set `next_task: sba-3-review`.

If all three implementation tasks are now passed, note in your output that Phase 3's implementation is complete and the phase review (sba-3-review) is next.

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

Calibration notes: a store file shape different from the prompt's `Strings` class sketch but inside the binding invariants (gettext literals in the store, escaping at call sites) is a documented design choice in the parity record, NOT a deviation — do not record it unless the generator crossed an invariant. Runtime scope divergences (a surface the research missed, a string that could not move byte-identically) are `budget_counted: true`. Sweep-table dispositions are handoff content, not deviations.

**Meta-level**: increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (`n`, not 1); append `sba-3-3` to `tasks_with_deviations` if `n > 0`.

**Mechanical verification**: after both edits, run `rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` and confirm sba-3-3 does not appear if deviations were recorded.

## Step 5: Craft the Commit Message

Format: `[sba-3-3]: refactor - <summary under 72 chars>`, body in flowing prose covering both plugins' stores, the text-domain consistency pass, the CLI module, and any deviations. End with the literal placeholder `Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>` — do not fill in a model identity. If the task failed, note why.

## Step 6: Write Process Reflection

Write `{spec_path}/tasks/sba-3-3/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction and suggestions only.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task; omit `audit_summary`.
