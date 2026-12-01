# Documentation — cef-8-2: Pre-Authoring Fix Batch for Config-Edit Forms

You are the documentation step for a standard-pipeline coordinated-fix task. Follow `.claude/templates/documentation/deviation.md` for the canonical flow — progress session, task status update, diagram evaluation, commit message, process reflection.

The deviation variant is the default for cef-8-2 because its scope was audit-defined and will rarely match the plan's placeholder 2hr estimate exactly. If the generator reports no deviations — the fix scope matched the audit recommendations precisely — downgrade to `standard` per the pattern below.

## Possible Outcomes

cef-8-2 has three outcomes, each of which the session must record clearly:

1. **Standard fix batch**: The generator fixed the findings in cef-8-1's Recommendations, the evaluator passed. Session records the fix list, sweep table highlights, validation counts, lessons applied. Use the deviation format if the fix set expanded via third-level fixes or compressed via deferrals; otherwise downgrade to standard.
2. **Scope halt**: Generator reported the audit's total complexity > 3hr and halted. Session records the halt, notes that no code changed, and flags that the human must re-run `/create-tasks` to decompose cef-8-2. Use the deviation format; type: `deviation` in `progress/index.yaml`.
3. **No-op**: Generator reported the audit found 0 non-OK findings and cef-8-2 is a no-op. Session records the no-op, notes `git diff` was empty, and recommends removing cef-8-2 from the plan or repurposing it. Use the deviation format; type: `deviation`.

## Session Content

For outcome 1 (standard fix batch):

- Which findings (F-N) were fixed and which specific code change closed each.
- Any third-level fixes the sweep discipline uncovered; justify each.
- Sweep table summary: how many candidate sites inspected, how many fixed vs skipped.
- Validation results: type-check, lint, test (count), build, browser (per-fix screenshot confirmations).
- Lessons applied: minimum `fix-all-errors`, `reconciliation-awareness`. If the fix changed a TypeScript type affecting `SectionConfig` or `PostTypeConfig`, also cite `schema-generation-invariant`. If the fix touched compound-field stored shape, cite `compound-field-storage`.

For outcome 2 (scope halt):

- The reported total estimated complexity from the audit.
- Confirmation that no source code changed (`git diff --stat` empty).
- Recommendation: re-run `/create-tasks` to decompose cef-8-2 into cef-8-2a, cef-8-2b, etc.
- Task status: the orchestrator may keep cef-8-2 as `pending` (awaiting decomposition) or mark it `failed` with `failure_count` not incremented since the halt was by design. Defer to the `task_status_intent` passed by the orchestrator.

For outcome 3 (no-op):

- Confirmation that cef-8-1's audit reported 0 non-OK findings.
- Confirmation that `git diff --stat` is empty.
- Recommendation: remove cef-8-2 from the plan or repurpose. Defer the decision to the human — Phase 8 review will see this recommendation.

## Task Index Updates

Update `cef-8-2`'s entry:

- `status`: honour `task_status_intent` from the orchestrator. For a clean fix batch, `passed`. For a halt or no-op, typically `passed` as well (the task completed its designed outcome) — the orchestrator handles the decomposition path separately.
- `failure_count`: increment on failure; unchanged on pass or halt-by-design.
- `last_failure_reason`: populate on failure; clear on pass.
- `deviations`: append an entry if the generator reported a deviation. The entry cites the session number and describes the deviation briefly.
- `lessons`: append any lesson IDs the generator cited.

Top-level fields:

- `current_phase`: update to 8 if not already.
- `next_task`: recompute. cef-8-3 becomes eligible when cef-8-2 passes.

## Diagram Evaluation

`diagrams: []` on this task. Skip the diagram step unless the fix set touched `architecture/crud-operations.md` or `architecture/recursive-nesting.md` indirectly (e.g., transformer load/save flow changes for a compound field). If the generator cites one of those paths in "Files changed", re-read the diagram and flag as outdated via `/mermaid-diagram update-status` if the change invalidates the flow.

## Commit Message

The commit covers all fixes plus session + index updates + handoffs.

For outcome 1:
```
[cef-8-2]: fix - <short description of fix batch, e.g. "Repair LinkField + RepeaterField config-edit forms">

<prose: which findings were closed, key sweep-discipline findings, validation outcome>

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

For outcome 2 (halt):
```
[cef-8-2]: chore - Halt cef-8-2 due to scope > 3hr, recommend decomposition

Per cef-8-1's Recommendations (total estimated <X>hr), cef-8-2 halted before
making code changes. Human action required: re-run /create-tasks to
decompose into sub-tasks.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

For outcome 3 (no-op):
```
[cef-8-2]: chore - No-op: cef-8-1 audit found 0 non-OK forms

Per cef-8-1's audit, all 39 config-edit forms authorable as-is. cef-8-2
has no work to perform.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Use your actual model name. Keep first line under 72 chars.

## Process Reflection

Write `handoffs/process-reflection-documentation.md` per `handoff/process-reflection.md`. Focus on friction reading the handoffs (generator sweep table, audit deliverable cross-reference) and writing the session file. Do not describe the fix set — that's in the session.
