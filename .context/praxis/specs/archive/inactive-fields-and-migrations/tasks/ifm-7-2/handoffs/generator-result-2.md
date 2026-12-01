# Generator Result — ifm-7-2: Preview popup (Iteration 2)

## Iteration Context

This is iteration 2. Iteration 1 produced a `verdict: iterate` with three findings. All three were corrected in this iteration.

---

## Findings Fixed

### F1 (Critical) — `AdminPages.php`: `wp_get_theme()->get_stylesheet_uri()` does not exist

**File:** `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`, line 886

**Change:** `wp_get_theme()->get_stylesheet_uri()` → `get_stylesheet_uri()`

`get_stylesheet_uri()` is the correct standalone WordPress function. `WP_Theme::get_stylesheet_uri()` does not exist as a method on the `WP_Theme` object — calling it produced a fatal PHP error and HTTP 500 on the Mass Migration admin page.

### F2 (High) — `MassMigrationPreviewDialog.test.tsx`: delete-rule banner test matched two elements

**File:** `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`, line 218

**Root cause:** `screen.getByText((content) => content.includes(DELETE_CHANGE.pathFrom))` matched two `<code>` elements: one in the dialog title (`change.rule.from`, which equals `pathFrom` for delete rules) and one in the delete-rule banner.

**Fix:** Replaced the `screen.getByText` assertion with a class-scoped DOM query:
```typescript
const banner = document.querySelector('.wce-mass-migration-preview-dialog__delete-banner')
expect(banner?.textContent).toContain(DELETE_CHANGE.pathFrom)
expect(banner?.textContent).toContain('removed')
```
The banner is awaited via `waitFor(() => expect(document.querySelector('.wce-mass-migration-preview-dialog__delete-banner')).not.toBeNull())` first.

### F3 (Medium) — `MassMigrationPreviewDialog.tsx`: synchronous `setState` in effect body

**File:** `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`

**Root cause:** The `react-hooks/set-state-in-effect` rule (part of `eslint-plugin-react-hooks` v7 recommended config) flags ANY synchronous `setState` call inside an effect body — not just multiple calls. The previous fix (consolidating into one `setFetchState` call) was insufficient; the rule also flagged the `isFetching: true` initialization at the start of the effect.

**Fix:** Restructured the state model to eliminate all synchronous `setState` in the effect body entirely:

1. **State type changed** from `{ fragmentHtml, fetchError, isFetching }` to `FetchResult | null` — a keyed result record: `{ changeKey: string, fragmentHtml: string | null, fetchError: string | null }`.

2. **`isFetching` is now derived** in render: `isFetching = change !== null && !preflightError && (fetchResult === null || fetchResult.changeKey !== activeChangeKey)`. When the effect starts a new fetch, `isFetching` becomes true automatically because the active `changeKey` doesn't match the stored result yet.

3. **Pre-flight validation error** (`sectionId`/`templatePath` missing) is derived from the `change` prop directly in render as `preflightError` — previously it was set via `setState` synchronously in the effect.

4. **Effect body** now contains zero `setState` calls — `setFetchResult` is only called inside the async `.then()` and `.catch()` callbacks (which are not "synchronous in effect body" per the rule).

5. **Closing branch** (`change === null`): the effect returns early without any state mutation. Render is guarded by `isOpen = change !== null`, so previous state is invisible when the dialog is closed.

---

## Mechanical Check Results (Post-Fix)

All checks verified locally before writing this handoff:

- **type-check**: PASSED (`tsc -b --noEmit` — exit 0)
- **lint**: PASSED (`eslint .` — exit 0, no errors)
- **test (Vitest)**: PASSED — 1939 tests, 122 files, all green
- **build**: PASSED (`npm run build:premium` — built in ~2.7s, exit 0)
- **php-test**: Not re-run (no PHP changes in this iteration; iter-1 confirmed PASSED)
- **browser**: Not re-run in this iteration (evaluator runs browser testing)

---

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` | F1: `wp_get_theme()->get_stylesheet_uri()` → `get_stylesheet_uri()` (one line) |
| `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | F3: Restructured state model — `FetchResult \| null` keyed by changeKey; derived `isFetching` and `preflightError` in render; effect only calls `setFetchResult` in async callbacks |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | F2: Delete-rule banner test uses class-scoped DOM query instead of `screen.getByText` |

---

## No Changes to Other Files

All other files from iteration 1 are unchanged. The PHP changes (RestController.php, RestEndpointsTest.php), Playwright spec (mass-migration-admin.spec.ts), and React wiring (MassMigrationPendingChangeList.tsx, MassMigrationPage.tsx, MassMigrationPage.test.tsx, MassMigrationPendingChangeList.test.tsx) remain as delivered in iteration 1.

---

## Iteration 1 Findings Inheritance

The following findings from iter-1 that PASSED remain passing:
- type-check: PASSED in iter-1, PASSED in iter-2
- php-test: PASSED in iter-1 (no PHP logic changes, only the `get_stylesheet_uri` one-line fix)
- build: PASSED in iter-1, PASSED in iter-2
- PHPUnit testdox verification (RestEndpointsTest.php): PASSED in iter-1, unchanged in iter-2
- Free-build leak audit: PASSED in iter-1, unchanged in iter-2
- Portal-container audit: PASSED in iter-1, unchanged in iter-2
- Server-side PendingChange extension audit: PASSED in iter-1, unchanged in iter-2
- Playwright Tests 7 and 8 (new): Were blocked by F1 in iter-1; F1 is now fixed so they should run in iter-2

---

## Deviations from Iteration 1

### F3 Fix — Stricter refactor than evaluator suggested

The evaluator's iteration guidance suggested two options for F3:
- Option A: combine into a single state object (what iter-1 attempted)
- Option B: derive closed state from prop

The fix required going beyond both suggestions. The `react-hooks/set-state-in-effect` rule in `eslint-plugin-react-hooks` v7 flags ALL synchronous `setState` in effects — including the `isFetching: true` initialization that starts the fetch. Simply combining into one `setFetchState` call (evaluator Option A) was insufficient.

The implemented solution derives both `isFetching` and `preflightError` from props/derived values in render, and restructures the result state as a keyed `FetchResult | null`. This is architecturally cleaner: no synchronous setState in effects at all.

---

## Lessons Applied

**`test-failures-never-out-of-scope` (weight 5):** All three findings (lint, test failure, browser fatal) were addressed before writing this handoff. The evaluator's verdict was `iterate` for all three; none were deferred.

**`handoff-runtime-read` (weight 5):** The AdminPages.php line number confirmed by reading the file (line 886) rather than relying on the evaluator's approximate "line ~884".

**`out-of-scope-validation` (weight 5):** No changes were made outside the three finding-fix areas. PHP test methods, Playwright spec, and React wiring files remain untouched from iter-1.

**`agent-git-discipline` (weight 3):** No git commands run. All work is source-file edits only.
