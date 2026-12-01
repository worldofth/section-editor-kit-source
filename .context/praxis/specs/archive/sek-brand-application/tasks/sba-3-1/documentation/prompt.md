# Documentation Prompt — sba-3-1: React Editor Strings Stores

You are the documentation step in a task pipeline. The generator has completed (possibly with deviations — this task carries design latitude in module key naming, helper shapes, and user-facing scoping dispositions), and evaluator results are available. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at both task and meta levels
5. Evaluate the task's associated diagram
6. Craft a commit message
7. Write a process reflection
8. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after you return.

## Context

You receive from the orchestrator: `spec_path` (`.context/praxis/specs/sek-brand-application`), `task_id` (`sba-3-1`), `task_title`, `task_complexity`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`[refactors-replace]`), and `diagrams` (`[architecture/validation-flow.md]`).

## Step 1: Write the Progress Session File

Next session number is `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` ({NNN} zero-padded to 3 digits). Never write to `/tmp/`.

If the generator reported substantive deviations, use the deviation session template from `.context/praxis/templates/session.md` (with `### Deviations from Plan` and `### Disposition Shifts` sections); otherwise use the standard session shape. If `is_retry` is true, incorporate retry elements (what was different, root cause). Ground the entry in reality via `git status` and `git diff --stat`.

The session should record the Phase 3 signal downstream tasks need: the store conventions the generator established (key naming, helper shapes) — sba-3-2 and sba-3-3 mirror this schema — and the sweep-table outcome (surviving-literal dispositions). Copy the generator's store-conventions summary into the session prose rather than pointing at the handoff.

Include a `### Lessons Applied` section listing EVERY load-bearing lesson, including universal lessons the generator applied without citing (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `fix-all-errors`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction` — name each whose discipline is visibly present, with a one-line evidence pointer). Over-citation costs nothing; under-citation breaks the audit trail.

Write progress entries as clear flowing prose with complete sentences.

## Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, set `last_session`, append the session entry (`number`, `timestamp`, `task_id`, `task_title`, `status`, `type` (`deviation` if deviations occurred, else `standard`), `file`, `lessons_applied`). Write the `.md` file FIRST, then edit the index — the index must never reference a file that does not exist.

## Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml` and update:

1. **status**: `passed` or `failed` per `overall_status` (honour `task_status_intent` if the orchestrator passed one).
2. **failure_count**: increment on failure; leave unchanged on pass.
3. **last_failure_reason**: brief description on failure; clear on pass.
4. **current_phase** (top-level): raise to this task's phase if higher than the current value.
5. **next_task** (top-level): retry candidates (`failed`, `failure_count < 3`) first, then the first `pending` task whose dependencies have all `passed`/`superseded` (with sba-3-1 passed, that is `sba-3-2`), else `null`.

Note phase completion if all phase-3 tasks are now passed/superseded (they will not be — sba-3-2, sba-3-3, and sba-3-review follow).

### Step 3a: Assumption Validation Log Audit

The spec has an Assumption Validation Log (spec.md § Epistemic Humility). Walk every row as a checklist. No A-row is scoped to Phase 3 (A1/A5 closed in Phase 2; A2/A3/A4/A6/A7/A8 await Phases 4–8), so the expected outcome is no status changes — but confirm against this task's evidence rather than assuming, and record the audit outcome ("rows considered, none updated, why") in your documentation handoff.

## Step 4: Record Deviations (Conditional)

Skip if the generator reported no deviations. Otherwise append each to the task's `deviations` array in `{spec_path}/tasks/index.yaml` using the canonical shape:

```yaml
      - description: "<one-sentence summary of what deviated and why>"
        pre_approved: <true | false>
        budget_counted: <true | false>
        rationale: "<optional fuller reasoning>"
```

`pre_approved: true` only when the divergence was settled at plan or task-creation time. `budget_counted: true` for runtime scope divergences. Note: the sweep table's borderline scoping dispositions are handoff content by design (the task prompt grants that latitude) — they are NOT deviations; only genuine departures (a fourth module, a string that could not move byte-identically, a copy change forced by a blocker) count.

**Meta-level**: count this task's `budget_counted: true` entries (`n`); increment `meta.deviation_tracking.current_count` by `n` (not by 1) and append `sba-3-1` to `tasks_with_deviations` if `n > 0`.

**Mechanical verification**: after both edits, run `rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` and confirm sba-3-1 does NOT appear if you recorded deviations — an incremented meta-counter with an empty task-level array is the canonical documentation miss.

## Step 5: Evaluate the Diagram

The task's `diagrams` array is `[architecture/validation-flow.md]`. Read `.context/praxis/diagrams/architecture/validation-flow.md` and assess: the validation-message defaults moved from `ValidationContext.tsx` internals onto `src/strings/validation.ts`, with precedence unchanged. If the diagram names where default messages live, that reference is now stale.

- Mechanical/additive update you can see exactly: invoke `/mermaid-diagram update {path} "{description}"`.
- Structural change or uncertainty: invoke `/mermaid-diagram update-status {path} outdated "Code changed in task sba-3-1: validation default messages moved to src/strings/validation.ts"`.

When in doubt, flag for review.

## Step 6: Craft the Commit Message

Format: `[sba-3-1]: refactor - <summary under 72 chars>`, body in flowing prose describing the extraction, the store conventions established, and any deviations. End with the literal placeholder line `Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>` — do NOT fill in a model identity; the orchestrator substitutes at commit time. If the task failed, note the failure reason.

## Step 7: Write Process Reflection

Write `{spec_path}/tasks/sba-3-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction and suggestions, not a repeat of the session content.

## Output Format

Return your results using the format defined in `.context/praxis/templates/handoff/documentation-result.md`. This is not an audit-style task; omit the `audit_summary` block.
