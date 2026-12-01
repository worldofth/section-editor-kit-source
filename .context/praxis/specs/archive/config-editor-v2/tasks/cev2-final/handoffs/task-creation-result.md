# Task Creation Result: cev2-final

## Task overview

Task cev2-final is the spec completion bookkeeping task for config-editor-v2. It runs after cev2-review-full passes, and its sole purpose is to move the spec entry from `.claude/specs/active.yaml` to `.claude/specs/completed.yaml` with a completed status and date. This is the last task in the spec — after it passes, config-editor-v2 has no remaining work.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md`, stripped down significantly for a metadata-only task. The general template's coding guidance (read before writing, prefer surgical edits, batch independent operations) applies, but all code-specific guidance (ESLint verification, build steps, round-trip checklists, fixture isolation) was removed as irrelevant. The prompt is essentially a three-step instruction: read both YAML files, remove from one, add to the other.

The evaluator prompt adapts `templates/evaluator/prompt.md`, stripped to a file-existence and content-correctness check. All mechanical validation (type-check, lint, test, build) was removed since there are no code changes. The evaluator verifies three things: the entry is gone from active.yaml, the entry exists in completed.yaml with correct fields, and no other files were touched.

The documentation prompt uses `templates/documentation/standard.md` as the base. The adaptation is minimal — the session content is brief (bookkeeping completion), and the key task index update is setting `next_task: null` since there are no remaining tasks.

## Validations rationale

The validations array is empty (`[]`). This task edits only two YAML files under `.claude/specs/` — there are no TypeScript or PHP changes, no tests to run, no build to verify. The evaluator performs its own content-correctness check which is sufficient for this scope.

## Prompt design choices

The generator prompt is optimised for simplicity and correctness. The task is trivial but must be done precisely — a malformed completed.yaml entry or a leftover active.yaml entry would be confusing for future spec queries. The prompt explicitly lists the fields to set and instructs the generator to read both files after editing to self-verify.

The evaluator includes a "collateral damage" check (`git diff` to verify only the two expected files changed) as a safety net. This catches any accidental edits the generator might make to other files.

No context files were provided. The task is self-contained — the generator reads active.yaml and completed.yaml directly.

## Concerns and risks

This is the lowest-risk task in the spec. The only concern is that `completed.yaml` may not exist yet if no prior spec has been completed in this project. The generator prompt handles this by instructing it to create the file if absent. The evaluator checks for the entry regardless of whether the file was created or appended to.
