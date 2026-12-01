# Progress Session 22 — wpi-6-5 Documentation

**Date:** 2026-05-25  
**Task:** wpi-6-5: useRegisteredShortcodes TanStack Query hook + Vitest  
**Type:** Standard

## Summary

wpi-6-5 ships a new TanStack Query hook `useRegisteredShortcodes` that fetches the registered WordPress shortcode list from the premium plugin's REST endpoint (wpi-6-2). The hook mirrors the canonical `usePostSearch.ts` pattern, adapted for a finite-list query: uses `useQuery` (not `useInfiniteQuery`), query key namespace `'wce'`, no pagination, returns `{shortcodes, loading, error}` tuple.

Vitest covers five scenarios via `vi.hoisted`-mocked `apiFetch`:
1. Query key shape correctness (`path: '/wce/v1/shortcodes/registered'`, `parse: false`)
2. Successful response transformation (`{shortcodes: [{tag: ...}]}` unwrapped to bare array)
3. Error path: Response rejection with WP_Error shape (`status: 500`, `code: 'rest_server_error'`)
4. Error path: Non-Response error (plain re-throw)
5. Loading state during in-flight query

No component consumes the hook yet — wpi-6-6 will ship the first consumer (ShortcodeField).

## What Was Implemented

### Files Changed

Two new files only:

- `src/hooks/useRegisteredShortcodes.ts` — hook implementation. Mirrors `usePostSearch.ts` canonical TanStack Query pattern, adapted for a finite list: `useQuery` (not `useInfiniteQuery`), query key `['wce', 'shortcodes', 'registered']`, `parse: false` with `try/catch` + `err instanceof Response` discrimination, returns `{shortcodes, loading, error}` ergonomic tuple.

- `src/hooks/useRegisteredShortcodes.test.ts` — Vitest suite (5/5 scenarios passing). Uses `vi.hoisted`-declared `mockApiFetch` for closure stability, per-test `QueryClient` instances, module-level response constants (`SHORTCODES_BODY`, `SHORTCODES_RESPONSE`, `ERROR_500_RESPONSE`).

### Orchestrator Baseline Test Fix

**Deviation**: Latent test baseline failure from wpi-6-1 surfaced and fixed under test-failures-never-out-of-scope discipline.

wpi-6-1 added `'wordpress-shortcodes'` to the `FIELD_GROUPS` feature-flag config, but did not update the corresponding test expectations in `vite-plugins/feature-flags.test.ts`. The evaluator classified this as a **baseline: true** failure (pre-existing, unrelated to wpi-6-5's diff).

**Orchestrator fix** (executed after evaluator handoff, included in wpi-6-5's final commit):
- **File**: `vite-plugins/feature-flags.test.ts`
  - Added `'wordpress-shortcodes'` to premium-profile `expectedGroups` array
  - Added `'shortcode'` to the `allExpectedFields` list
  - Added free-profile assertions: `expect(groups['wordpress-shortcodes']).toBe(false)` and `expect(fields['shortcode']).toBe(false)`

**Test run after fix**: 129/129 test files pass, 2026/2026 tests pass.

**Justification**: Per `test-failures-never-out-of-scope` (weight 5) discipline, baseline test failures are latent bugs that must be surfaced and fixed as part of the task that reveals them. wpi-6-5's evaluator run surfaced the failure; orchestrator fix is budget-counted as a deviation but not an out-of-scope escape — the fix is narrowly scoped (test assertions only), covers the exact scenario introduced by wpi-6-1, and enables the full test suite to pass.

## Deviations from Plan

**One budget-counted deviation**: baseline-feature-flags-test-fix. See Orchestrator Baseline Test Fix section above. The `vite-plugins/feature-flags.test.ts` update is narrowly scoped to aligning test expectations with wpi-6-1's `FIELD_GROUPS` addition; no architectural change.

## Lessons Applied

### mock-referential-stability (weight 3)

Response constants (`SHORTCODES_BODY`, `SHORTCODES_RESPONSE`, `ERROR_500_RESPONSE`) declared at module level, not inline in test blocks. Mock function `mockApiFetch` declared via `vi.hoisted` for stable reference across `vi.mock()` factory.

### vi-hoisted-for-vi-mock-factory (weight 2)

Canonical hoisted-mock pattern applied to avoid ReferenceError in vi.mock closure. `mockApiFetch` declared in `vi.hoisted()` block, then used in both the `vi.mock('@wordpress/api-fetch', ...)` factory and the test `beforeEach`/`it` blocks.

### wp-apifetch-parse-false-rejects (weight 3)

`parse: false` with `try/catch` + `err instanceof Response` discrimination. Test errors use `mockRejectedValueOnce(new Response(...))` not mock-resolved stubs. Error path validates both Response-shaped (WP_Error) and non-Response (plain Error) rejection branches.

### handoff-runtime-read (weight 5)

`src/hooks/usePostSearch.ts` and `src/lib/queryClient.ts` read at implementation time to validate canonical pattern and production QueryClient options. Query key namespace (`wce`) confirmed against runtime code, not spec description alone.

## Assumption Validation Log Detail

No Assumption Log rows are affected by wpi-6-5. The hook is internal infrastructure (no component consumes it yet); it does not exercise:
- **A4** (premium-field-flag gating): Feature flag gating handled by wpi-6-1; hook exists regardless of flag state.
- **A6** (shortcode v1 UX): UX contract validated when wpi-6-6 ships ShortcodeField consumer and wpi-6-7 runs browser validation.

## Deviation Meta-Counter

This task carries **one budget-counted deviation** (baseline-feature-flags-test-fix):

1. **Baseline feature-flags test fix:**
   - `pre_approved: true` — orchestrator applied under test-failures-never-out-of-scope discipline
   - `budget_counted: true` — runtime impact recorded in meta-counter (current_count incremented from 1 to 2)
   - **Rationale:** wpi-6-1 added `'wordpress-shortcodes'` to `FIELD_GROUPS` without updating test expectations. wpi-6-5's evaluator run surfaced the pre-existing failure. Fix is narrowly scoped to test assertions in `vite-plugins/feature-flags.test.ts`; no architectural impact. Full suite passes post-fix.

**Meta-counter update:**
- Increment `meta.deviation_tracking.current_count` by 1 (1 → 2)
- Add `wpi-6-5` to `meta.deviation_tracking.tasks_with_deviations`

---

**Mechanical Results Summary:**
- Vitest: 129/129 test files pass, 2026/2026 tests passing (post-orchestrator fix)
- Type-check: Passed
- Lint: Passed
- Build (npm run build:premium): Passed (hook tree-shaken, no consumers yet)
- Overall status: **PASSED**
