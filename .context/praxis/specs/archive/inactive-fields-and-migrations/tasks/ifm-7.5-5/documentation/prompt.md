# Documentation — ifm-7.5-5: Cosmetic + scope cleanup

You are the documentation step for ifm-7.5-5. Adapt the standard `templates/documentation/standard.md` discipline; bounded fixes with pre-pinned decisions.

## Your job

- Read prior handoffs.
- Update `tasks/index.yaml` to set this task's `status` to `passed` (or `failed`).
- Write a new progress session under `progress/`.
- Record deviations in `tasks/index.yaml`'s `deviations` array.
- Write `handoffs/documentation-result.md`.

## What to capture in the progress session

- Sub-task A (accordion border): which className-override shape was chosen (`border-b` plain, `last:border-b-[1px]`, `[&:last-child]:border-b`, or wrapper container). Note any deviation from the prompt's preferred Option A.
- Sub-task B (Usage button removal): whether the obsolete tests were deleted or refactored to absence-assertion. Note the deviation if any.
- Whether `BarChart` import was removed (it should be).
- Whether `UsageListPopup` orphan note was surfaced (if applicable).

## Status writes

- `tasks/index.yaml` → `status: passed` (or failed); `failure_count`, `last_failure_reason`.
- `tasks/index.yaml` → `next_task`: read the index to determine the correct successor (likely `ifm-7.5-review` if all five implementation tasks have closed).
- `progress/index.yaml` → append new session entry.

## What you do NOT do

- Do NOT write code.
- Do NOT run validation commands.
- Do NOT run `git commit`.

## Output

- `handoffs/documentation-result.md`.
- `handoffs/process-reflection-documentation.md`.
- Updated `tasks/index.yaml` and `progress/index.yaml`.
- New progress session `.md` under `progress/`.
