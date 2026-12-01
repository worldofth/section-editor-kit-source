## Session 16 - 2026-04-04T00:00:00Z

### Task: pv31-5-1 - Change evaluator from fail-early to collect-all errors
**Status**: passed
**Complexity**: 1hr

### What was done

The evaluator pipeline was rewritten from fail-fast to collect-all error reporting. The evaluator previously would stop execution at the first failing check (typecheck → lint → test → build) and skip remaining checks entirely. The new implementation runs every check in the task's `validations` array regardless of individual failures and reports all failures together, allowing the generator to fix all validation errors in a single iteration rather than discovering failures one at a time.

This was iteration 2 (retry). The evaluator's feedback from the first attempt identified two critical issues that created internal contradictions in the prompt:

First, the numbered check list was missing conditional qualifiers. The opening instruction stated "only run checks present in the validations array" but the numbered list (1. typecheck, 2. lint, 3. test, 4. build) implied all four checks always run unconditionally. This was fixed by adding "(if `X` is in the validations array)" qualifiers to each numbered item and a preceding sentence: "Only run a check if it appears in the validations array. Skip any check that is absent."

Second, the Error Capture section instructed the evaluator to "structure output by category" with a bulleted category list, which conflicted with the flat `errors` array format defined in `templates/handoff/evaluator-result.md`. This was fixed by replacing the bulleted category list with a reference to the template format: "Write one entry per failed check in the `errors` array, using the format in `templates/handoff/evaluator-result.md`."

Files changed:
- `.claude/templates/evaluator/prompt.md` — Phase 1 section rewritten from fail-fast to collect-all logic. Iteration 2 added conditional qualifiers and error format clarification.
- `.claude/templates/handoff/evaluator-result.md` — YAML structure updated to show `skipped` removed from status fields. Expanded errors example to show multiple simultaneous failures. Updated status field definitions and verdict logic.
- `.claude/diagrams/praxis/task-execution-pipeline.md` — Added `Note over Eval` block documenting collect-all behavior and updated Key Points to reflect "all failures, not just the first".

### Decisions Made

The retry approach prioritized internal consistency over incremental fixes. Rather than patching individual sentences, the entire Error Capture section was rewritten to align the prompt with the template reality. This matters because evaluator feedback must unambiguously specify a single output format; ambiguity between "category-structured" and "flat array" would cause the generator to misinterpret and recreate the contradiction in the next iteration.

The diagram update strategy chose to add an explanatory note rather than restructure the flow diagram itself. The flow (Eval → Pass/Fail) remains identical; only the internal implementation changed. This keeps the diagram architecture stable while documenting the behavioral shift for future readers.

### Validations

- Type-check: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Browser: not-applicable

All validations skipped because this task modifies templates and diagrams only, with no code changes that require validation.

### Issues encountered and fixed

Iteration 1 encountered evaluator feedback flagging the contradictory conditional logic. The prompt stated "only run checks in validations array" but then listed all four checks unconditionally.

Why it happened: The original fail-fast section was adapted to collect-all requirements without fully removing the unconditional check references that implied all checks always execute.

How fixed: Added explicit conditional language to every check item and clarified the Error Capture format to match the template. Tested consistency by reading the template format first, then ensuring the prompt instructions matched exactly.

Learning: When a prompt mixes two modes (conditional vs. unconditional), the evaluator will faithfully execute the contradictory instruction set. Clarity requires not just one clear statement but removal of all contradictory phrasing, even when implied by examples or lists.

### Lessons Applied

No specific lessons were prescribed for this task. The general principle from the `fix-all-errors` lesson (weight 2) informed the motivation for the change itself — collect-all reporting lets the generator fix all validation errors in one pass rather than discovering them serially. The evaluator feedback in iteration 1 correctly identified the contradiction; the fix follows the `out-of-scope-validation` lesson's spirit: never let ambiguity pass — surface the conflict and resolve it precisely.

### Next action

Task complete. Phase 5 continues with pv31-5-2 (validations-driven checks and browser testing improvements).
