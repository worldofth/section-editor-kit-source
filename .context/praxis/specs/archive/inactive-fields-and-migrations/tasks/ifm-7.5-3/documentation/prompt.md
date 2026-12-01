# Documentation — ifm-7.5-3: Mass-migration handle dropdown

You are the documentation step for ifm-7.5-3. Adapt the standard `templates/documentation/standard.md` discipline; this task has few runtime-discovery surfaces (UX decisions for content-type-scope fallback and is_global filtering were pre-pinned in the prompt), so the standard variant fits.

## Your job

- Read every prior handoff: `generator-result*.md`, `evaluator-result*.md`, plus process reflections. Pick LATEST successful iteration as canonical.
- Update `tasks/index.yaml` to set this task's `status` to `passed` (or `failed` if iter 3 verdict was `fail`).
- Write a new progress session under `progress/` per the two-step pattern.
- Record any deviations in `tasks/index.yaml`'s `deviations` array.
- Write `handoffs/documentation-result.md`.

## What to capture in the progress session

- Source-reuse decision (Approach A — shared state, vs Approach B — separate fetch) with the rationale recorded.
- Component organisation choice (subcomponent vs inline in MassMigrationPage).
- Whether auto-submit-on-select was implemented; the trade-off recorded.
- Any deviations classified per `pre_approved` / `budget_counted`.
- Playwright fixture choice (real-theme `hero` section vs other).

## Status writes

- `tasks/index.yaml` → `status: passed` (or failed); `failure_count`, `last_failure_reason`.
- `tasks/index.yaml` → `next_task: ifm-7.5-4`.
- `tasks/index.yaml` → `meta.deviation_tracking.current_count` incremented if budget-counted deviations.
- `progress/index.yaml` → append new session entry.

## What you do NOT do

- Do NOT write code.
- Do NOT run validation commands.
- Do NOT run `git commit`.

## Output

- `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`.
- `handoffs/process-reflection-documentation.md`.
- Updated `tasks/index.yaml` and `progress/index.yaml`.
- New progress session `.md` file under `progress/`.
