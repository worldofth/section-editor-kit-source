# Process Reflection: Evaluator — pv31-5-1

## Iteration 1

### What Was Checked and Found

This task has an empty `validations` array, so no mechanical checks were run (typecheck, lint, test, build are all not-applicable). Browser testing was also not-applicable. The evaluation proceeded directly to Phase 3: qualitative code review of the diff.

The generator changed three files: the evaluator template prompt, the evaluator-result handoff template, and the task-execution-pipeline diagram. The core behavior change (fail-fast to collect-all) was implemented correctly across all three files. The diagram additions are accurate and the handoff template updates (removing `skipped` from mechanical checks, updating status definitions, expanding the errors example) are internally consistent.

Two qualitative issues were found — both in `.claude/templates/evaluator/prompt.md`:

1. The numbered list in Phase 1 unconditionally lists all four checks without qualifying them against the validations array. This creates tension with the opening "Run every check in the task's validations array" instruction.

2. The Error Capture section introduces a "structure by category" format that conflicts with the flat-list YAML format defined in evaluator-result.md. The template is the authoritative format, so the category-structure prose is misleading.

### Iteration Count Appropriateness

One iteration feels appropriate. Both issues are contained to a single file (the prompt template) and are clearly scoped. The generator should be able to address them in one pass.

### Patterns in Issues Found

Both issues are the same pattern: internal inconsistency within the prompt — a high-level instruction that conflicts with a more detailed instruction introduced in the same file. This is a common authoring failure when adding new detail without cross-checking existing instructions. Neither issue involves the handoff template or diagram (those changes were clean).

---

## Iteration 2

### What Was Checked and Found

No mechanical checks (validations array is empty). Phase 2 not applicable. Phase 3 (qualitative diff review) was the operative assessment.

Both issues from iteration 1 were addressed correctly:
1. The numbered list now has per-item conditional qualifiers AND a preceding sentence ("Only run a check if it appears in the validations array. Skip any check that is absent.") — both fix paths suggested in iteration 1 were applied together, which is sound.
2. The Error Capture section now references the evaluator-result.md template format directly, removing the conflicting category-based prose entirely.

No new qualitative issues found. All three changed files are internally consistent and mutually consistent.

### Iteration Count Appropriateness

Two iterations is appropriate. Iteration 1 found two genuine prompt inconsistencies that were both clear, actionable, and fully resolved in iteration 2. No unnecessary iterations.

### Patterns in Issues Found

Both iterations 1 issues were internal consistency failures — language from the old fail-fast behavior was not fully updated when the new collect-all behavior was added. Residual language (unconditional numbered list, category-based error format) conflicted with new primary instructions. This is a common pattern when making behavioral changes to prompts: the headline instruction gets updated but secondary/detail instructions inherit stale assumptions.
