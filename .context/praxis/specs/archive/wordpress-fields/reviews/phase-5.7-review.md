# Code Review: wordpress-fields - Phase 5.7 (WordPress Integration Fixes)

## Summary

Phase 5.7 was a targeted bug-fix phase that addressed regressions discovered through browser testing after the Phase 5.5 provider refactor. The phase started with a diagnostic-only task (wf-5.7-1) that systematically identified three distinct bugs in the relational fields when tested against the live WordPress admin. The implementation task (wf-5.7-2) fixed all three bugs plus two additional improvements that emerged as necessary (empty-query support and focus-triggered search). Task wf-5.7-3 was superseded because its scope was absorbed into wf-5.7-2. Task wf-5.7-4 performed comprehensive browser verification confirming all five relational field types work correctly. A subsequent review fix commit added a "None" option to the MenuField select dropdown.

The overall approach was sound: diagnose first via browser testing, fix with focused changes, verify via browser testing again. The four commits (plus one review fix) total 93 additions and 33 deletions across 12 files (6 source, 6 test), representing a clean and well-scoped change set.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/hooks/useContentSearch.ts | +1/-1 | PASS |
| src/hooks/useContentSearch.test.tsx | +24/+0 | PASS |
| src/components/fields/MenuField.tsx | +18/-3 | PASS |
| src/components/fields/MenuField.test.tsx | +8/-4 | PASS |
| src/components/fields/PostObjectField.tsx | +0/-8 | PASS |
| src/components/fields/PostObjectField.test.tsx | +6/-2 | PASS |
| src/components/fields/TaxonomyField.tsx | +0/-8 | PASS |
| src/components/fields/TaxonomyField.test.tsx | +6/-2 | PASS |
| src/components/fields/UserField.tsx | +0/-8 | PASS |
| src/components/fields/UserField.test.tsx | +6/-2 | PASS |
| src/components/ui/search-combobox.tsx | +7/-2 | WARN |
| src/components/ui/search-combobox.test.tsx | +27/-2 | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

No high-severity issues found.

### Medium

**M1: PostObjectField multi-post-type search clobbers results** (`PostObjectField.tsx:75-84`)

When `post_type` is configured as an array (e.g., `['page', 'post']`), the `handleSearch` callback calls `search()` in a `for` loop for each post type. Since `useContentSearch.search()` clears the previous timer with `clearTimeout` and sets a new 300ms debounce each time, only the last iteration's search actually fires. If the user configures `post_type: [page, post]`, only `/wp/v2/post?search=...` runs; the `/wp/v2/page` search is always cancelled by the subsequent `post` call.

This is a pre-existing bug (not introduced by Phase 5.7) that the removal of the empty-query early return makes more visible: before, an empty query would `clearResults()` and return before reaching the loop, so the bug only manifested when the user actually typed. Now that empty queries also pass through the loop, the bug affects the initial focus load as well. However, since the spec says PostObjectField should support `post_type` as an array, this warrants a future fix task. For single post-type configurations (the common case), the behavior is correct.

**M2: SearchCombobox `handleFocus` captures stale `inputValue`** (`search-combobox.tsx:119-128`)

The `handleFocus` callback has `inputValue` in its dependency array, which means it captures the current `inputValue` at callback creation time. In the `else` branch (when there is no single-select value), it calls `onSearch(inputValue)`. If `inputValue` is empty on initial render (which it is), this correctly sends an empty search. But if the user types, blurs, and then re-focuses, `inputValue` may be stale due to React's batching behavior. In practice this is unlikely to cause visible issues because `setOpen(true)` triggers a re-render that updates the dropdown, and the user will typically type immediately after focusing. This is a minor robustness concern, not a visible bug.

### Low

**L1: MenuField renders `menu.title` but could use `menu.name` directly** (`MenuField.tsx:118`)

The `SelectItem` renders `{menu.title}` where `menu` is a `SearchResult`. This works because `mapSearchResult` now correctly populates `title` from `name` for menu/taxonomy/user responses. However, the `handleSelect` callback on line 74 explicitly prefers `selected.name ?? selected.title` when storing the value. Using `menu.name ?? menu.title` in the render path would be more consistent and would make the code's intent clearer: menus have a `name` property, not a `title`.

**L2: No test for the "None" option in MenuField** (`MenuField.tsx:113-115`)

The review fix commit `2f838f0` added a "None" `SelectItem` with value `__none__` and a `handleSelect` branch that calls `onChange('')`. There is no corresponding test verifying that selecting "None" clears the stored value. The existing tests cover menu selection, permission gating, and error states, but this new code path is untested.

**L3: `clearResults` is still exported from `useContentSearch` but no longer used** (`useContentSearch.ts:65-69`)

The `clearResults` function remains in the hook return value, and some test files still reference `mockClearResults` in their mock setup, but no production code calls `clearResults()` anymore after the empty-query early returns were removed. This is dead code that could be cleaned up.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | 0 errors |
| Lint | PASS* | 1 pre-existing error in ImageField.test.tsx (unused var), not introduced by this phase |
| Tests | PASS | 1016 tests passing across 70 test files |
| Build | PASS | Built in 2.22s |
| Browser verification | PASS | All 5 relational field types confirmed working in WordPress admin |

## What's Good

The diagnostic-first approach in wf-5.7-1 was excellent. Rather than guessing at fixes, the team systematically browser-tested each relational field type and traced bugs from the REST API response through the mapping layer to the rendering output. This produced precise, actionable bug descriptions that made the fix task straightforward.

The `mapSearchResult` fix in `useContentSearch.ts` is elegant. A single line change (`(title as string) || (data.name as string) || ''`) handles the WordPress REST API's inconsistent response shapes (posts use `title.rendered`, taxonomies use `name`, users use `name`) without introducing any branching logic or endpoint-specific mapping.

The separation of API errors from permission errors in MenuField is architecturally correct. The previous code conflated any error with a permission denial, which meant a network timeout would show "No permission to manage menus" — a confusing and misleading message. The new three-state rendering (permission denied / API error / normal) gives users accurate feedback.

The decision to remove empty-query early returns from all relational fields and add focus-triggered search in SearchCombobox is a genuine UX improvement. Users now see available options immediately on focus rather than having to type first. This reduces friction and is consistent with how modern autocomplete components behave.

The test updates are well-aligned with the code changes. Each behavioral change has a corresponding test update: the endpoint assertion was updated for menus, the empty-query tests were changed from "clears results" to "fetches all items", and the error/permission separation has dedicated assertions.

The phase's deviation tracking is healthy. One deviation (the SearchCombobox focus changes being required alongside the field-level empty-query removal) is well-documented and justified. It represents two halves of a single feature that the original task brief underestimated.

## Recommendations

1. Create a follow-up task to fix the multi-post-type search in PostObjectField (M1). The fix would involve either making `useContentSearch` support concurrent searches that merge results, or having PostObjectField use a single combined endpoint (if WordPress supports it), or searching one post type at a time and concatenating results.

2. Consider adding a test for the "None" option in MenuField (L2). A quick test that verifies selecting "None" calls `onChange('')` would complete coverage of the new code path.

3. Consider removing the unused `clearResults` function from `useContentSearch` and the corresponding `mockClearResults` references in test files (L3). This is low priority but would reduce confusion for future developers reading the hook's API.

## Recommendation: APPROVE

The phase is clean and well-executed. All three bugs identified in the diagnostic task are fixed, the fixes are correct, and they are verified by both automated tests (1016 passing) and browser testing against the live WordPress admin. The two medium-severity items are either pre-existing (multi-post-type search) or theoretical rather than practical (stale closure). The low-severity items are minor consistency and coverage improvements that can be addressed opportunistically. The code is ready to proceed to Phase 6 (Content Fields).
