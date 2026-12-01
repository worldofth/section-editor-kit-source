# Generator Result: pv31-5-1

## What Was Implemented

Rewrote the evaluator pipeline from fail-fast to collect-all error reporting. Previously the evaluator would stop at the first failing check (typecheck → lint → test → build) and skip remaining checks. Now it runs every check in the task's `validations` array regardless of individual failures and reports all failures together, allowing the generator to fix everything in a single iteration rather than discovering failures one at a time.

This is iteration 2 (retry). The evaluator found two issues in the first attempt:

1. The numbered check list lacked conditional qualifiers — it listed all four checks unconditionally, contradicting the instruction to only run checks present in the validations array. Fixed by adding "(if `X` is in the validations array)" qualifiers to each item and a preceding sentence: "Only run a check if it appears in the validations array. Skip any check that is absent."

2. The Error Capture section instructed the evaluator to "structure output by category" with a bulleted category list, which conflicted with the flat `errors` array format defined in `evaluator-result.md`. Fixed by replacing the bulleted category list with a reference to the template format: "Write one entry per failed check in the `errors` array, using the format in `templates/handoff/evaluator-result.md`."

## Files Changed

- `.claude/templates/evaluator/prompt.md` — (Iteration 1) Replaced "Phase 1: Mechanical Checks (Fail-Fast)" section with "Phase 1: Mechanical Checks (Collect-All)". Changed heading, opening instruction, per-check instructions (from "stop and report" to "capture output and continue"), and error capture section. Updated summary sentence in "Your Task". (Iteration 2) Added conditional qualifier sentence before numbered list, added per-item "(if in validations array)" qualifiers, replaced category bullet list in Error Capture with a reference to the template format.

- `.claude/templates/handoff/evaluator-result.md` — Updated YAML structure example to show `skipped` removed from typecheck/lint/test/build status fields. Expanded errors example to show two simultaneous failure entries. Updated status field definitions: removed "skipped if a preceding check failed", added note that statuses are independent. Updated errors section description: replaced "only the first failed check appears" with "all failed checks appear". Updated verdict definitions.

- `.claude/diagrams/praxis/task-execution-pipeline.md` — Added `Note over Eval` block showing collect-all behavior. Updated Key Points bullet to mention "all failures, not just the first". Added new Key Point for "Collect-all mechanical checks".

## Deviations

None. All changes are directly requested or clearly necessary consequences of the collect-all behavior.

## Lessons Applied

No specific lessons were prescribed for this task. The general principle from `fix-all-errors` (weight 2) informed the motivation for the change itself — collect-all reporting lets the generator fix all validation errors in one pass rather than discovering them serially.

The evaluator feedback in iteration 1 correctly identified that the prompt was internally contradictory: the opening instruction said "only run checks in validations array" but the numbered list implied all four always run. The fix follows the `out-of-scope-validation` lesson's spirit: never let ambiguity pass — surface the conflict and resolve it precisely.

## Context Window Statistics

```yaml
context_stats:
  tokens_used: ~22000
```
