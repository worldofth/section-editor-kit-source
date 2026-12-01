# Human Decision: REQUEST_CHANGES

## Decision
REQUEST_CHANGES

## Required Fixes

1. **M1**: Fix stale template paths in `references/manifest-schema.md` — update `templates/generator/` to `templates/coding/` and fix evaluator template references
2. **M2**: Change `date:` to `timestamp:` across documentation template and progress index template (timestamp is more precise than date alone)
3. **L1**: Fix `plan.md` → `project-plan.md` reference in `templates/review/full-spec-review.md`
4. **Remove `window_percentage` negations**: Remove "Do not report window_percentage" instructions from `templates/evaluator/prompt.md` and `templates/handoff/evaluator-result.md` — unnecessary for fresh v3 agents who only see `tokens_used` in their format
5. **Remove `window_percentage` from review template tables**: The full-spec review template tables show `window_percentage` columns — remove them since v3 uses `tokens_used` only
6. **Fix "validation agent" → "evaluator"**: In all 4 generator templates (`general.md`, `react-component.md`, `refactor.md`, `skill-implementation.md`), change "A separate validation agent handles that" to "A separate evaluator handles that"

## Excluded
- L2 (pv3-7-1 handoff reference) — not worth fixing, historical artifact
