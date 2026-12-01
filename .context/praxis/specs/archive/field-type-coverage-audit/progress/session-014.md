## Session 14 - 2026-05-27T10:19:49Z

### Task: ftc-7-1 - Remove enabled-gate from usePostSearch + useUserSearch; verify loading state
**Status**: passed
**Complexity**: 2hr

### Summary

The ftc-7-1 task removed the `search.trim().length > 0` length-gate from both `usePostSearch` and `useUserSearch` hooks, aligning them with the pattern used by `useTermSearch` and `useMenuList`. The generator inverted four existing tests that codified the buggy gate behaviour, added two new loading-state tests using a controlled-promise pattern, and verified the fix via agent-browser on the premium Docker site. All three target field types (post-object, user, link via page-search) confirmed the expected behaviour: opening a dropdown without typing triggers a fetch and shows a loading state followed by results. The evaluator validated the implementation through type-check, lint, test, build, and browser testing; all checks passed.

### What was implemented

Two source-line edits removed the length-gate from the hooks:
- `src/hooks/usePostSearch.ts:47` — Removed `enabled: enabled && search.trim().length > 0,` and replaced with `enabled,`
- `src/hooks/useUserSearch.ts:49` — Same fix as usePostSearch; inline comment updated to describe the new behaviour

Four existing tests that previously asserted the buggy gate were inverted with new descriptions and flipped assertions:
- `src/hooks/usePostSearch.test.ts:93` — Renamed and inverted from "does not call apiFetch when search is empty" to "calls apiFetch with search="" when search is empty (dropdown-open fetches first page)" with assertion flipped from `not.toHaveBeenCalled()` to `toHaveBeenCalledTimes(1)` plus URL search param checks
- `src/hooks/usePostSearch.test.ts:110` — Inverted from "does not call apiFetch when search is whitespace" to "calls apiFetch with search="   " when search is whitespace-only"
- `src/hooks/useUserSearch.test.ts:93–125` — Mirrored inversions for the user-search shape
- `src/hooks/useUserSearch.test.ts:110–125` — Mirrored whitespace inversion

Two new loading-state tests were added, one per file:
- `src/hooks/usePostSearch.test.ts:127` — "exposes loading=true during in-flight empty-search fetch" using a controlled-promise pattern with inline `new Promise<Response>((resolve) => { resolveFetch = resolve })` to assert `loading === true` while in-flight then `false` after resolution
- `src/hooks/useUserSearch.test.ts:127` — Same pattern mirrored for useUserSearch

Three agent-browser scenarios were verified on the premium Docker site (post-343, FTC-7-1 Relational Fields Test draft page, wpi-5-4-fixture section):
- **Scenario 1: Post-Object** — Clicked "Search posts or pages..." dropdown without typing; dropdown opened with results from empty-search fetch (Phase 3 Shortcode Test, WCE Seed Test, etc.)
- **Scenario 2: User** — Clicked "Search users..." dropdown without typing; dropdown opened with user results (admin, Test User One)
- **Scenario 3: Link page-search** — Selected "Page" from link-type combobox, clicked "Search pages..." dropdown without typing; dropdown opened with page results (WPI-6-7 Evaluator Fixture, WPI-6-7 Fixture, etc.)

### Files changed

Production files modified:
- `src/hooks/usePostSearch.ts` — Removed length-gate from enabled clause
- `src/hooks/useUserSearch.ts` — Removed length-gate from enabled clause
- `src/hooks/usePostSearch.test.ts` — Inverted four tests, added one new loading-state test
- `src/hooks/useUserSearch.test.ts` — Inverted four tests, added one new loading-state test

Deviation (pre-approved, budget-counted: false):
- `site/web/app/themes/sage/config/post-types/main.yaml` — Added `wpi-5-4-fixture` to the page's sections list so the WPI-5-4 Relational Fields Fixture section could be added via the component picker during browser verification

SearchCombobox and caller components (PostObjectField, UserField, LinkField) were NOT modified. The existing `showDropdown` OR-chain at line 130 of search-combobox.tsx already includes `loading` as a trigger condition, and lines 191–195 already render the Loader2 spinner when loading is true. No SearchCombobox edit was needed.

### Validation results

- **Type-check**: PASS — `npm run type-check` exited 0, no TypeScript errors
- **Lint**: PASS — `npm run lint` exited 0, no ESLint errors
- **Test**: PASS — `npm run test --` exited 0, 130 test files passed, 2037 tests passed
- **Build**: PASS — `npm run build` exited 0, free bundle (main-B_HZTRQG.js) and premium bundle (main-DnAwv3qO.js) produced successfully
- **Browser**: PASS — All three agent-browser scenarios passed on the premium Docker site; loading state and results confirmed visible in each scenario

### Lessons applied

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)** — The generator ran `npm run build:free && npm run build:premium` after the source edits and before the agent-browser verification step, ensuring the browser executed the patched bundles. Free bundle timestamp 10:38:46 is after source edits (10:37:29–10:37:30); premium bundle was rebuilt during the evaluator's validation phase (11:11:32). Bundle freshness confirmed via file timestamps.

**`mock-referential-stability` (weight 3)** — The new loading-state tests use a controlled-promise pattern (`new Promise<Response>((resolve) => { resolveFetch = resolve })`) declared inside the test body, which is correct for single-use per-test promises that do not create re-render loops in dep arrays. The existing module-level response body constants (POST_SEARCH_PAGE_1_BODY, USER_SEARCH_PAGE_1_BODY, etc.) were preserved unchanged; inverted tests reuse these constants for their mock return values, maintaining the referential-stability discipline.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — The A1 and A2 pre-implementation sweeps were executed at runtime rather than assumed. A1 verified SearchCombobox already has the correct rendering branches (line 130 includes `loading` in the OR-chain, lines 191–195 render the spinner); no SearchCombobox edit was needed. The `main.yaml` section-list gap was discovered during browser verification when wpi-5-4-fixture wasn't available in the component picker, and was fixed in-scope as a one-line additive change rather than deferred to a successor task.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)** — The browser verification for all three scenarios was performed exclusively via agent-browser on a live premium Docker site page. No Playwright spec was authored in this task. The Phase 9 spot-check (ftc-9-1) is the correct downstream location for any synthetic Playwright regression spec covering the dropdown UX fix.

### Deviations

No deviations. The pre-approved main.yaml section-list addition (budget_counted: false) is recorded in the generator handoff and accepted by the evaluator.

### Next action

ftc-7-review (Phase 7 review) is the next pending task and has ftc-7-1 as its sole dependency, so it is unblocked for execution.
