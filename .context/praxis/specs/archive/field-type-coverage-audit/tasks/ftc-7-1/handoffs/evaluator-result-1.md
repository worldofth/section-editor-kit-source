# Evaluator Result: ftc-7-1

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

# Browser Checkpoints
browser_checkpoints:
  - description: "Scenario 1 — Post-Object: click search input without typing, observe dropdown opens with results from empty-search fetch"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-01-post-object-loading.png"

  - description: "Scenario 1 — Post-Object: results populated (WPI-6-7 Evaluator Fixture, WPI-6-7 Fixture, Phase 3 Shortcode Test, WCE Seed Test)"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-02-post-object-results.png"

  - description: "Scenario 2 — User: click search input without typing, observe dropdown opens with results from empty-search fetch"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-03-user-loading.png"

  - description: "Scenario 2 — User: results populated (admin, Test User One)"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-04-user-results.png"

  - description: "Scenario 3 — Link page-search: set link type to Page, click 'Search pages...' without typing, observe dropdown opens with page results"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-05-link-loading.png"

  - description: "Scenario 3 — Link page-search: pages listed from empty-search fetch (WPI-6-7 Evaluator Fixture, WPI-6-7 Fixture, etc.)"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/eval-checkpoint-06-link-results.png"

# Verdict
verdict: pass
iteration: 1
```

---

## Phase 1: Mechanical Check Details

All four validation commands passed with zero errors.

- **type-check**: `npm run type-check` exited 0. No TypeScript errors.
- **lint**: `npm run lint` exited 0. No ESLint errors.
- **test**: `npm run test --` exited 0. **130 test files passed, 2037 tests passed.** No failures.
- **build**: `npm run build` exited 0. Free bundle `main-B_HZTRQG.js` and premium bundle `main-DnAwv3qO.js` produced successfully.

---

## Phase 1.5: Test Inversion Audit

**Old assertion strings — expected zero hits:**

Command: `rg -n "empty-search gate|empty-search disabled|does not call apiFetch when search is empty|does not call apiFetch when search is whitespace" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts`

Result: **zero hits**. The old bug-codifying assertion strings are gone.

**New positive-direction tests — expected three matches per file:**

Command: `rg -n "calls apiFetch with search=|dropdown-open fetches first page|exposes loading=true during in-flight empty-search fetch" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts`

Result (6 hits):
```
src/hooks/usePostSearch.test.ts:93:  it('calls apiFetch with search="" when search is empty (dropdown-open fetches first page)', ...)
src/hooks/usePostSearch.test.ts:110:  it('calls apiFetch with search="   " when search is whitespace-only', ...)
src/hooks/usePostSearch.test.ts:127:  it('exposes loading=true during in-flight empty-search fetch', ...)
src/hooks/useUserSearch.test.ts:93:  it('calls apiFetch with search="" when search is empty (dropdown-open fetches first page)', ...)
src/hooks/useUserSearch.test.ts:110:  it('calls apiFetch with search="   " when search is whitespace-only', ...)
src/hooks/useUserSearch.test.ts:127:  it('exposes loading=true during in-flight empty-search fetch', ...)
```

Three hits per file. Confirmed.

**Body verification of inverted tests:**
- `usePostSearch.test.ts:93–108`: Renders with `search: ''`, asserts `mockApiFetch.toHaveBeenCalledTimes(1)`, asserts `url.searchParams.get('search')).toBe('')`, asserts `result.current.results).toHaveLength(2)`. Direction correctly flipped.
- `usePostSearch.test.ts:110–125`: Same for `search: '   '` (whitespace), asserts `toHaveBeenCalledTimes(1)`. Direction correctly flipped.
- `usePostSearch.test.ts:127–144`: Controlled-promise pattern (`new Promise<Response>((resolve) => { resolveFetch = resolve })`), asserts `result.current.loading` is `true` while in-flight, then resolves and asserts `false`. Correct controlled-promise pattern.
- All four corresponding tests in `useUserSearch.test.ts` mirror this correctly.

**`enabled: false` test preserved — expected two hits:**

Command: `rg -n "does not call apiFetch when enabled is false" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts`

Result: 2 hits (`usePostSearch.test.ts:146`, `useUserSearch.test.ts:146`). Both preserved. ✓

---

## Phase 1.6: Source-Diff Audit

**Hook edits — expected length-gate removal:**

`git diff src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts` confirmed:
- Both files: removed `enabled: enabled && search.trim().length > 0,`
- Both files: added `enabled,`
- Both files: inline comment updated to reference "first page" / WP REST behaviour semantics

**`useTermSearch.ts` unchanged:**

`git diff src/hooks/useTermSearch.ts` produced empty output. ✓

**Scope verification:**

`git diff --name-only` confirmed modified files:
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/index.yaml` — task-folder housekeeping
- `site/web/app/themes/sage/config/post-types/main.yaml` — Deviation (pre_approved: true, budget_counted: false)
- `src/hooks/usePostSearch.ts` — in scope
- `src/hooks/usePostSearch.test.ts` — in scope
- `src/hooks/useUserSearch.ts` — in scope
- `src/hooks/useUserSearch.test.ts` — in scope

No PostObjectField, UserField, LinkField, or `tests/e2e/` paths in the diff. ✓

`main.yaml` deviation: one-line additive entry adding `wpi-5-4-fixture` to the sections list, consistent with the Deviations record (pre_approved: true, budget_counted: false). Accepted.

---

## Phase 2: Browser Testing

### Pre-flight

- `make ps SITE=premium`: all four premium containers running (wce_premium_mysql, wce_premium_nginx, wce_premium_php_cli, wce_premium_php_fpm).
- `make isAccessible SITE=premium`: `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.

### Bundle Freshness Check

```
2026-05-27 10:38:46  site/.../wp-component-editor/dist/assets/main-B_HZTRQG.js       (free)
2026-05-27 11:11:32  site/.../wp-component-editor-pro/dist/assets/main-DnAwv3qO.js   (premium, rebuilt during this eval run)
2026-05-27 10:37:29  src/hooks/usePostSearch.ts
2026-05-27 10:37:30  src/hooks/useUserSearch.ts
```

Both bundles are newer than the source files. The free bundle was rebuilt by the generator before the browser verification step (10:38:46 > 10:37:30). The premium bundle was additionally rebuilt during this evaluator's Phase 1 `npm run build` call (11:11:32). Bundle freshness confirmed. ✓

### Scenario 1 — Post-Object (passed)

Navigated to post-343 (FTC-7-1 Relational Fields Test), added WPI-5-4 Relational Fields Fixture section via Add Component picker. Clicked the "Search posts or pages..." combobox without typing. After 1500ms wait, the snapshot confirmed `combobox "Search posts or pages..." [expanded]` with options: `Phase 3 Shortcode Test (premium) page`, `WCE Seed Test post`, `usage 2 page`, `usage 1 page`, `WCE Test Manual post`, `PA-9-5 Orphan Test Page page`, `pa-9-3 Usage Test Post post`, `pa-9-3 Usage Test Page page`. Screenshots confirm the dropdown is open with populated results.

The `data-testid="search-loading"` spinner was not captured in the snapshot because the local Docker network resolves fetches before the `wait 1500` completes. This is consistent with the generator's observation and is covered at the code level by the `exposes loading=true during in-flight empty-search fetch` unit test.

### Scenario 2 — User (passed)

Clicked "Search users..." combobox without typing. After 1500ms wait, snapshot confirmed `combobox "Search users..." [expanded]` with options: `admin`, `Test User One`. Screenshot confirms both users visible in the dropdown.

### Scenario 3 — Link page-search (passed)

Selected "Page" from the "Link type" combobox. The "Search pages..." combobox appeared at the correct position. Clicked it without typing. After 1500ms wait, snapshot confirmed `combobox "Search pages..." [expanded]` with options: `Phase 3 Shortcode Test (premium)`, `usage 2`, `usage 1`, `PA-9-5 Orphan Test Page`, `pa-9-3 Usage Test Page`, `Sample Page`. Screenshot shows "WPI-6-7 Evaluator Fixture: ShortcodeField CF7 Round-Trip" and "WPI-6-7 Fixture: ShortcodeField CF7 Round-Trip" also visible in the dropdown list.

---

## Phase 3: Qualitative Code Review

### Hook code quality

- `enabled` prop-driven flag preserved in both hooks: both destructure `enabled = true` from options and pass `enabled` directly to `useInfiniteQuery`. Callers can still pass `enabled: false` to disable the query.
- Inline comments updated to describe the new behaviour ("Empty search returns the first page of /wp/v2/search results — opening a dropdown without typing surfaces the loading state and result list."). Accurate and behaviour-describing.
- `enabled` shape is identical across all three hooks (`usePostSearch`, `useUserSearch`, `useTermSearch`): all use `enabled = true` default with direct passthrough. Pattern-consistent. ✓

### Test quality

- The two inverted tests per file are not merely renamed — the assertion direction was flipped: `not.toHaveBeenCalled()` → `toHaveBeenCalledTimes(1)` plus URL param assertions and result-length assertions. Genuine inversion confirmed via diff inspection.
- The loading-state test uses a controlled-promise pattern (inline `new Promise<Response>` with external `resolveFetch` reference), correctly scoped per-test. This is appropriate: the promise is single-use and not shared between tests, so it does not create referential-stability issues.

### Mock referential stability

The module-level response constants (`POST_SEARCH_PAGE_1_BODY`, `POST_SEARCH_RESPONSE_PAGE_1`, `POST_SEARCH_RESPONSE_PAGE_2`, and equivalents in useUserSearch) were preserved unchanged. The inverted tests use `.clone()` against these constants. No new inline `() => ({ ... })` mock returns were introduced. The controlled-promise test uses a `new Promise` declared inside the test body (appropriate — single-use, not a shared dep-array reference). Mock referential stability discipline maintained. ✓

### No regressions to caller components

`git diff --name-only` confirms PostObjectField, UserField, and LinkField do NOT appear in the diff. No `tests/e2e/` paths appear. No Playwright spec was authored. ✓

### Lesson Application Audit

1. **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: Bundle freshness confirmed — free bundle timestamp 10:38:46 is after source edits (10:37:29/10:37:30). Generator ran build before browser verification. Applied correctly. ✓

2. **`mock-referential-stability` (weight 3)**: Module-level constants preserved. Loading-state test's inline Promise is single-use and test-scoped (not shared). Applied correctly. ✓

3. **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**: Generator ran A1 sweep (SearchCombobox) and A2 sweep (callers) at implementation time. `main.yaml` gap discovered during browser verification and fixed in-scope as one-line additive change, recorded as a Deviation. Applied correctly. ✓

4. **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: Browser verification performed exclusively via agent-browser. No Playwright spec in diff. Applied correctly. ✓

No qualitative issues found.
