# Generator Result — pv31-5-2

## What Was Implemented

Updated the evaluator prompt template to make checks validations-driven and browser testing more robust.

**Validations-driven checks**: Added explicit instruction in the Context section to read the `validations` array from `tasks/index.yaml` and run ONLY those checks. Removed the implicit assumption that the evaluator might infer checks from git diff or file types. Added handling for the empty-array case (skip directly to qualitative review).

**Browser testing `--help` instruction**: Added a "CLI Reference" subsection at the start of Phase 2 instructing the evaluator to run `agent-browser --help` before any browser tests, ensuring up-to-date command syntax.

**Trimmed inline CLI documentation**: Removed the detailed Session Lifecycle, Screenshot Naming, Element Identification, Ref Lifecycle, and Authentication inline code blocks (~55 lines). Replaced with a compact "Patterns" section (7 lines) covering only task-specific patterns: session lifecycle flow, `@ref` selector pattern, checkpoint naming, and authentication reference. Deferred all command syntax to `--help`.

## Files Changed

- `.claude/templates/evaluator/prompt.md` — Three targeted edits: (1) added validations-array instruction to Context section, (2) added CLI Reference subsection with `--help` instruction at start of Phase 2, (3) replaced five detailed browser-testing subsections with a single compact Patterns block.

## Deviations

None. Implementation matches the task description exactly.

## Lessons Applied

No prescribed lessons were specified for this task. The `acceptance-criteria` lesson (weight 2) indirectly applied: the task's validation checklist made it easy to self-verify — I checked all three criteria against the final file before writing this handoff.

## Context Window Statistics

```yaml
context_stats:
  tokens_used: ~18000
```
