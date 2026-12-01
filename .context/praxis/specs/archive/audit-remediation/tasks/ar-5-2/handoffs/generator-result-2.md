# Generator Result — ar-5-2 (iter-2): narrow confirmed over-scoped type-only exports + author TS-export lesson

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with a single root-cause finding: `HistoryState` in `src/lib/historyManager.ts` was left as a private dead declaration after the `export` keyword was dropped, which caused `TS6196: 'HistoryState' is declared but never used` under `tsc -b`, a matching `@typescript-eslint/no-unused-vars` lint error, and a build failure. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — Dead `HistoryState` interface left as un-exported private declaration

The evaluator's root-cause analysis: prior to narrowing, the `export` keyword suppressed TS6196 because exported symbols are considered "in use" by definition. Dropping the `export` revealed the underlying dead-declaration state — `HistoryState` had 1 LSP ref (its own declaration) and zero uses anywhere else in `historyManager.ts` or the wider codebase. Un-exporting a symbol with zero internal references is not a valid intermediate state; the correct action is deletion.

**Fix**: Deleted the entire `interface HistoryState { … }` block (lines 20–25 of `src/lib/historyManager.ts` as they stood after iter-1's edit). The declaration had no uses inside or outside the file; deletion is consistent with the `value-dead` treatment applied to `MULTI_VALUE_ARRAY_TYPES` in iter-1. The symbol is gone; no consumer broke.

**Evaluator-recommended deviation**: The evaluator noted this goes beyond the strict `over-scoped-type-only` scope (which says "keep symbol"), but is the only available remediation short of re-exporting the dead interface (which would revert the narrowing). Documented as a deviation below.

### F1(supplementary) — Lesson amended to document the "LSP 1 ref = declaration only → delete" sub-pattern

The lesson's iter-1 text was silent on the TS6196 trap. An **Edge case** paragraph was prepended to the Counter-examples section explaining: when a symbol's only LSP reference is its own declaration, dropping `export` makes it a private dead declaration that TypeScript flags with TS6196 — the correct action is deletion, not narrowing to a private stub. The paragraph cites `HistoryState` as the concrete instance.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/src/lib/historyManager.ts` | Deleted the `interface HistoryState { … }` block (6 lines: the `interface` keyword + 4 property lines + closing brace) — the interface had zero references anywhere in the codebase and caused TS6196 + eslint no-unused-vars after the iter-1 `export`-keyword drop |
| `/data/projects/wp-component-editor/.context/praxis/lessons/ts-export-visibility-discipline.md` | Prepended an **Edge case** paragraph in the Counter-examples section documenting the "LSP 1 ref = declaration only → delete rather than narrow" sub-pattern, with `HistoryState` as the named instance |

## No Changes to Other Files

All 24 source narrowings plus the lesson registration recorded in `generator-result-1.md` lines 18–48 are unchanged. The iter-2 deliverable is additive against the iter-1 baseline: only `historyManager.ts` and the lesson detail file were touched in iter-2.

## Deviations

**`HistoryState` deleted rather than narrowed (iter-2 addition):** The ar-5-1 verdict table classifies `HistoryState` as `over-scoped-type-only` (keep symbol, drop export). In iter-1 the symbol was kept as a private interface; this produced TS6196 because the interface had zero internal references. In iter-2 the interface was deleted entirely — the same treatment as the `value-dead` `MULTI_VALUE_ARRAY_TYPES` const. The evaluator's iteration-2 instructions explicitly pre-approved this deviation and noted it is the only available remediation. No escalation is needed.

The `editUrl` dead field on `RowActionsProps` (§B of the verdict table) remains deliberately untouched — data-shape change, out-of-scope. This carry-forward deviation is unchanged from `generator-result-1.md`.

## Validation confirmation

After the iter-2 edit, all three mechanical gates were run and passed:

- `npm run type-check` — exit 0, zero errors
- `npm run lint` — exit 0, zero errors
- `npm run build` — exit 0, vite build completed (`main-BSP8l9k9.js` emitted successfully)

## Lessons Applied

### `out-of-scope-validation` (weight 5)

Carry-forward unchanged — see `generator-result-1.md` lines 64–66. Iter-2 addition: the `HistoryState` deletion went beyond the strict `over-scoped-type-only` scope, but was pre-approved by the evaluator and is the only available remediation. This is the correct escalation shape — the generator surfaced the deviation explicitly (as instructed by the evaluator) rather than silently treating it as within scope.

### `test-failures-never-out-of-scope` (weight 5)

Applied directly in iter-2. The three mechanical failures from iter-1 (TS6196, eslint no-unused-vars, build failure) were non-baseline failures introduced by this task's own narrowing edit. They were fixed in iter-2 by deleting the dead declaration. The evaluator confirmed the fixes before iter-2 was submitted — type-check, lint, and build all exit 0 after the deletion. The lesson's core rule ("if type-check/lint/test/build fails — fix it within the task's pipeline") was honoured.

### `premium-suite-default-test` (weight 2)

Carry-forward unchanged — see `generator-result-1.md` lines 73–75. `HistoryState` is a free-build type with zero premium consumers; its deletion cannot affect the premium build. The `build` gate (which exercises tree-shaking across both profiles via the dual-entry vite config) confirmed this.
