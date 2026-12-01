# Generator Result — ftc-7-1: Remove enabled-gate from usePostSearch + useUserSearch

## What was implemented

The `enabled: enabled && search.trim().length > 0` length-gate was removed from both `usePostSearch` and `useUserSearch`, bringing them into alignment with `useTermSearch`'s pattern. Each hook now uses `enabled` (the prop-driven flag, default `true`) directly — the prop-driven disable path is preserved for callers who explicitly pass `enabled: false`, while the empty-search gate that prevented fetches when the input was blank is removed.

**Assumption A1 (SearchCombobox loading state)** — Verified at `/data/projects/wp-component-editor/src/components/ui/search-combobox.tsx`. Line 130 confirms `showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)` — `loading` is an OR-condition so the dropdown opens during an in-flight empty-search fetch. Lines 191–195 confirm the `data-testid="search-loading"` spinner renders when `loading` is true. No SearchCombobox edit was needed.

**Assumption A2 (caller sweep)** — All three production callers (`PostObjectField.tsx:67`, `LinkField.tsx:79`, `UserField.tsx:55`) pass no `enabled` prop and have no dependency on the length-gate. Sweep confirmed zero callers pass `enabled: false` expecting the length-gate as the only signal.

**Test updates** — Four existing tests that codified the bug were inverted (renamed with new behaviour descriptions and assertions flipped from `not.toHaveBeenCalled()` to `toHaveBeenCalledTimes(1)` + URL param checks). The `enabled: false` test was left unchanged in both files as it asserts the preserved prop-driven disable path. One new loading-state test was added to each file using a controlled-promise pattern to assert `loading=true` during an in-flight empty-search fetch.

**Agent-browser verification** — All three field types confirmed working on the premium Docker site (post-343, FTC-7-1 Relational Fields Test draft page) using the `wpi-5-4-fixture` section (added to `main.yaml`'s sections list to make it available in the page picker). In all three scenarios, clicking the search input WITHOUT typing triggered a fetch and the dropdown opened with results. The loading state resolved too quickly to capture visually on the fast local Docker network; the loading-state unit tests (`exposes loading=true during in-flight empty-search fetch`) assert this transition at the code level.

**Config change** — `wpi-5-4-fixture` was added to `main.yaml`'s sections list so it could be added to a page via the component picker. This is a one-line additive change to the test fixture configuration.

## Files changed

- `/data/projects/wp-component-editor/src/hooks/usePostSearch.ts` — Removed `search.trim().length > 0` from the `enabled` clause; updated inline comment to describe the new behaviour
- `/data/projects/wp-component-editor/src/hooks/useUserSearch.ts` — Same fix as usePostSearch; updated inline comment
- `/data/projects/wp-component-editor/src/hooks/usePostSearch.test.ts` — Inverted two existing gate tests (renamed + flipped assertions from not-called to called-once + URL search param assertions); added one new `exposes loading=true during in-flight empty-search fetch` test using a controlled promise pattern
- `/data/projects/wp-component-editor/src/hooks/useUserSearch.test.ts` — Same test changes as usePostSearch.test.ts mirrored for the user-search shape
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/main.yaml` — Added `wpi-5-4-fixture` to the page's sections list so the WPI-5-4 Relational Fields Fixture section is available in the component picker for browser verification

## Agent-Browser Verification Screenshots

All screenshots saved to `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/`:

**Scenario 1: Post-Object Dropdown**
- `checkpoint-01-post-object-loading.png` — Dropdown open showing results (loading state resolved before screenshot capture on fast local Docker network)
- `checkpoint-02-post-object-results.png` — Dropdown showing search results from empty-search fetch (WPI-6-7 Evaluator Fixture, WPI-6-7 Fixture, Phase 3 Shortcode Test, WCE Seed Test)

**Scenario 2: User Dropdown**
- `checkpoint-03-user-loading.png` — Dropdown open showing results (same timing constraint as Scenario 1)
- `checkpoint-04-user-results.png` — Dropdown showing users from empty-search fetch (admin, Test User One)

**Scenario 3: Link Dropdown (Page-Search Variant)**
- `checkpoint-05-link-loading.png` — Dropdown open showing results (same timing constraint)
- `checkpoint-06-link-results.png` — LinkField in "Page" mode, "Search pages..." dropdown showing pages from empty-search fetch (WPI-6-7 Evaluator Fixture, WPI-6-7 Fixture)

Note: The `checkpoint-0{1,3,5}` "loading state" screenshots are identical to the corresponding results screenshots because the local Docker network serves results faster than `agent-browser screenshot` can execute. The loading state is asserted at the code level by the unit test `exposes loading=true during in-flight empty-search fetch` in each hook test file (using a controlled-promise pattern that keeps the fetch in flight long enough to assert `loading=true`).

## Deviations

- **main.yaml section addition**: The `wpi-5-4-fixture` section was not in the page content type's sections list, so it could not be added via the component picker. Added one entry to `main.yaml` to make the browser verification possible. This is an additive config change with no production impact (it makes an existing example section selectable on pages). `pre_approved: true, budget_counted: false`.

## Coordination notes

None.

## Lessons applied

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)** — Ran `npm run build:free && npm run build:premium` after the source edits and before the agent-browser verification step. This ensures the browser executes the patched bundle rather than the pre-fix bundle. Both builds completed successfully (free: `main-B_HZTRQG.js`; premium: `main-DnAwv3qO.js`).

**`mock-referential-stability` (weight 3)** — The new loading-state tests use a controlled-promise pattern (`new Promise<Response>((resolve) => { resolveFetch = resolve })`) declared inside the test body. This is correct: the promise is single-use per test (not a shared module-level reference that would cause re-render loops in dep arrays). The existing module-level response body constants (`POST_SEARCH_PAGE_1_BODY`, `USER_SEARCH_PAGE_1_BODY`, etc.) were preserved without modification — the inverted tests reuse the module-level constants for their mock return values, maintaining the established referential-stability discipline.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — The A1 and A2 pre-implementation sweeps were executed at runtime (not assumed from the task prompt). A1 verified SearchCombobox already has the correct rendering branches; no edit was needed. The `main.yaml` section-list gap was discovered during the browser verification phase when the wpi-5-4-fixture wasn't available in the component picker — fixed in scope as a one-line additive change rather than deferring to a successor task.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)** — The browser verification for all three scenarios was performed exclusively via agent-browser. No Playwright spec was authored in this task. The Phase 9 spot-check (ftc-9-1) is the correct downstream location for any Playwright regression spec.
