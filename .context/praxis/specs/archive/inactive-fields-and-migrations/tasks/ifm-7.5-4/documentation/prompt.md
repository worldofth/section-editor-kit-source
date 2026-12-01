# Documentation — ifm-7.5-4: Clipboard primitive fix

You are the documentation step for ifm-7.5-4. Adapt the standard `templates/documentation/standard.md` discipline; bounded fix with pre-pinned decisions, minimal deviation surface.

## Your job

- Read prior handoffs: `generator-result*.md`, `evaluator-result*.md`, plus process reflections.
- Update `tasks/index.yaml` to set this task's `status` to `passed` (or `failed`).
- Write a new progress session under `progress/` per the two-step pattern.
- Record any deviations in `tasks/index.yaml`'s `deviations` array.
- Write `handoffs/documentation-result.md`.

## What to capture in the progress session

- Brief summary of the clipboard discrimination implementation (helper extracted vs inline; null/undefined handling).
- Number of new test cases added.
- Any deviations (unlikely for this bounded task; the prompt pre-pinned all decisions).

## Status writes

- `tasks/index.yaml` → `status: passed` (or failed); `failure_count`, `last_failure_reason`.
- `tasks/index.yaml` → `next_task: ifm-7.5-5` (or `ifm-7.5-1` if the others haven't all closed — read the index to determine the correct successor by pending dependencies).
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
