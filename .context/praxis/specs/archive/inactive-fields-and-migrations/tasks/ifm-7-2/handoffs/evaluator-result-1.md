# Evaluator Result — ifm-7-2 (Iteration 1)

## verdict: iterate

---

## Phase 1: Mechanical Checks

### Docker Preflight

Both `make up` and `make isAccessible` passed.

```
Container wce_premium_mysql Running
Container wce_premium_php_fpm Running
Container wce_premium_php_cli Running
Container wce_premium_nginx Running
OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

### type-check — PASSED

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit

EXIT:0
```

### lint — FAILED

1 ESLint error in `MassMigrationPreviewDialog.tsx`:

```
/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.tsx
  79:7  error  Error: Calling setState synchronously within an effect can trigger cascading renders
  ...
  react-hooks/set-state-in-effect

  77 |     if (!change) {
  78 |       // Dialog is closing — reset state.
> 79 |       setFragmentHtml(null)
     |       ^^^^^^^^^^^^^^^ Avoid calling setState() directly within an effect
  80 |       setFetchError(null)
  81 |       setIsFetching(false)
  82 |       fetchKeyRef.current = null
```

The effect at line 76–147 calls `setFragmentHtml(null)`, `setFetchError(null)`, and `setIsFetching(false)` synchronously within the effect body when `change` is null (dialog closing). The `react-hooks/set-state-in-effect` rule flags this. The fix is to batch these resets outside the effect (e.g., derive the closed state from `change === null` directly in render, or use a single reducer action that resets all three fields).

Note: ESLint exited with code 0 (not 1) despite the error — this is ESLint's behavior when there are errors but no fatal configuration failures. The rule is still an error and blocks the standard `lint` check.

### test (Vitest) — FAILED

1 test failed; 1938 passed.

```
Test Files  1 failed | 121 passed (122)
      Tests  1 failed | 1938 passed (1939)
```

**Failing test:** `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx > MassMigrationPreviewDialog > shows pathFrom-removed banner for delete-rule changes (Option A)`

```
→ Found multiple elements with the text: (content) => content.includes(DELETE_CHANGE.pathFrom)

Here are the matching elements:

<code style="font-size: 0.85em;">
  legacy_field
</code>

<code>
  legacy_field
</code>
```

**Root cause:** `DELETE_CHANGE.pathFrom` is `'legacy_field'`. The dialog renders `change.pathFrom` in two places:
1. In the `<DialogTitle>` as `<code style="font-size: 0.85em;">{change.rule.from}</code>` (since `rule.from === 'legacy_field'`).
2. In the delete-rule banner as `<code>{change.pathFrom}</code>`.

The test at line 218 uses `screen.getByText((content) => content.includes(DELETE_CHANGE.pathFrom))` which matches both `<code>` elements. The fix is to use `getAllByText` (and assert `length >= 1`) or query specifically within the banner element using a class selector: `screen.getByText('legacy_field', { selector: '.wce-mass-migration-preview-dialog__delete-banner code' })`.

### php-test — PASSED

Free plugin: 404 tests, 1313 assertions. Premium plugin: 207 tests, 1052 assertions.

```
OK (404 tests, 1313 assertions)
OK (207 tests, 1052 assertions)
EXIT:0
```

### PHPUnit testdox verification (RestEndpointsTest.php)

Both new test methods are discovered and pass:

```
 ✔ Preview extension carries section id template path proposed values for move rule
 ✔ Preview extension carries proposed values for delete rule

Time: 00:00.294, Memory: 10.00 MB
OK (24 tests, 139 assertions)
```

### build — PASSED

```
✓ built in 2.76s
EXIT:0
```

### Free-build leak audit

```
rg -l 'MassMigrationPreviewDialog' site/web/app/plugins/wp-component-editor/dist/assets/*.js
(exit code 1 — zero matches)
```

`MassMigrationPreviewDialog` does not appear in any free-build chunk. CLEAN.

---

## Phase 2: Browser Testing

### Pre-Dispatch Checks

- Docker preflight (premium): PASSED
- Permalink structure: `/%postname%/` — non-empty, PASSED
- `WCE_E2E_FIXTURES`: empty string (normal) — PASSED
- Leftover mu-plugin check: only `bedrock-autoloader.php` and `bedrock-disallow-indexing` — CLEAN
- Bundle freshness: bundle timestamp `2026-05-18 12:42:44` is newer than all source files — FRESH

### Playwright Dispatch — FAILED

```
wall-clock: 12975 ms / 300000 ms budget (4.3% used)
```

Test 1 ("navigates from Config Editor menu to Mass Migration page") fails in both project variants:

```
Error: expect(locator).toBeVisible() failed
Locator: getByRole('heading', { name: 'Mass Migration' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found
```

The browser console showed two HTTP 500 errors when loading the Mass Migration admin page.

**Root cause (CRITICAL):** `AdminPages.php` line 884 calls `wp_get_theme()->get_stylesheet_uri()`. The method `WP_Theme::get_stylesheet_uri()` does **not exist** in WordPress. This causes a fatal PHP error, which returns an HTTP 500 response for the Mass Migration admin page.

Confirmed via container:
```
docker exec wce_premium_php_cli wp --url=... eval '$theme = wp_get_theme(); echo $theme->get_stylesheet_uri();'
In Eval_Command.php(39) : eval()'d code line 1:
  Call to undefined method WP_Theme::get_stylesheet_uri()
```

The correct approach is to call the standalone WordPress function `get_stylesheet_uri()` (not a method on `WP_Theme`):
```
get_stylesheet_uri()
```
Returns: `https://wp-component-editor.dev.tom-hopkins.com/app/themes/sage/style.css`

Because Test 1 fails, the entire spec runs in serial mode and Tests 2–8 (including the new Tests 7 and 8 for this task) are all skipped (14 did not run).

**Post-run cleanup:**
- `git status site/web/app/mu-plugins/` — clean, no residue
- `git diff tests/e2e/fixtures/sections/mass-migration-test.yaml` — empty (no changes)
- `ls site/web/app/mu-plugins/` — only expected files

---

## Phase 3: Qualitative Code Review

### Portal-container audit

`MassMigrationPreviewDialog.tsx` does NOT directly import `PortalContainerProvider` or call `usePortalContainer()`. The generator handoff states: "the Radix Dialog's `DialogPortal` reads the container from `PortalContainerContext` via `usePortalContainer()` (already wired in `dialog.tsx`) — no explicit `container` prop needed on the Dialog itself."

Checking the threading chain:
- `MassMigrationPage.tsx` accepts `portalContainer?: HTMLElement` and passes it to `MassMigrationPendingChangeList` — PRESENT
- `MassMigrationPendingChangeList.tsx` accepts `portalContainer?: HTMLElement` and wraps `MassMigrationPreviewDialog` in `<PortalContainerProvider container={portalContainer}>` — PRESENT
- The Dialog's portal reads from `PortalContainerContext` via the existing `dialog.tsx` wiring — CONSISTENT with the generator's documented approach

The chain is complete. The portal-container-radix lesson is applied correctly at the list level (single provider wrapping the single dialog instance).

### Server-side PendingChange extension audit

`buildPendingChange` emits three new fields:
- `sectionId` — from parameter, always a string
- `templatePath` — from parameter, always a string
- `proposedValues` — computed by calling `setValueAtPath` + `removeValueAtPath`

The `proposedValues` computation: `$proposedValues = $sectionValues` takes a copy (PHP arrays are value types — assignment always copies). `setValueAtPath` and `removeValueAtPath` are copy-on-write recursive functions that return new arrays (verified: `$copy = $record;` at line 1929 and 1959). No mutation of the input `$sectionValues` array. SAFE.

PHPUnit covers move-rule and delete-rule cases (both verified via `--testdox`).

### Iframe rendering strategy review

Strategy: `srcdoc` (Approach 1). Consistent with the generator's deviation declaration.

The `sandbox="allow-same-origin"` attribute is present. The prompt notes this as a security review item: the fragment HTML comes from a trusted endpoint requiring `edit_post` cap, so the risk is operator-scoped. The sandbox attribute is defense-in-depth. Acceptable.

The component does not use blob URLs, so no cleanup needed. srcdoc is set as an attribute, not dynamically modified. CLEAN.

### Error-fragment UX review

- Response containing `wce-preview-error` class triggers the "Preview unavailable" banner (`.wce-mass-migration-preview-dialog__error-banner`) — PRESENT
- The iframe still renders (confirmed in the component: iframe is shown when `fragmentHtml !== null`, which includes error fragments) — PRESENT
- Banner has a stable class selector `.wce-mass-migration-preview-dialog__error-banner` — PRESENT

### Delete-rule preview UX

Option A chosen. Preview button always enabled for delete rules. Banner:
```jsx
{change?.proposedShape === 'delete' && (
  <div className="wce-mass-migration-preview-dialog__delete-banner" ...>
    Preview shows the section with <code>{change.pathFrom}</code> removed.
  </div>
)}
```

Documented in generator handoff. ACCEPTABLE.

### Mock referential stability

`MassMigrationPreviewDialog.test.tsx` uses module-level constants for all mock fixtures (`FRAGMENT_RESPONSE_HAPPY`, `FRAGMENT_RESPONSE_ERROR`, `MOVE_CHANGE`, `DELETE_CHANGE`, `WCP_GLOBAL`, `EMPTY_SECTION_ID_CHANGE`). `global.fetch` is mocked via `vi.stubGlobal` at module level. COMPLIANT with lesson.

### Radix Dialog installation status

Radix Dialog is already installed (used via `@/components/ui/dialog`). No deviation needed.

### Multi-Layer Assertion Audit (Playwright spec)

The new Playwright tests are correctly authored:
- Test 7: Layer 1 (dialog opens, iframe visible) + Layer 2 (`page.request.post` against fragment endpoint — status 200, `fragments` keyed by sectionId, HTML non-empty, no `wce-preview-error`). No `if (count > 0)` fallthrough found.
- Test 8: Layer 2 only (error-fragment contract — always HTTP 200, `wce-preview-error` in HTML). Layer 1 skip documented per integration-sites guidance.

However, none of these new tests ran in this iteration due to the Test 1 failure.

---

## Findings Summary

| # | Severity | Area | Description |
|---|----------|------|-------------|
| F1 | **Critical** | `AdminPages.php` | `wp_get_theme()->get_stylesheet_uri()` — method does not exist on `WP_Theme`. Causes fatal PHP error → HTTP 500 on the Mass Migration admin page. Correct call is `get_stylesheet_uri()` (standalone WP function). |
| F2 | **High** | `MassMigrationPreviewDialog.test.tsx` | Delete-rule banner test fails: `screen.getByText((content) => content.includes(DELETE_CHANGE.pathFrom))` matches two elements (dialog title `<code>` + banner `<code>`). Fix: use class-scoped selector or `getAllByText`. |
| F3 | **Medium** | `MassMigrationPreviewDialog.tsx` | `react-hooks/set-state-in-effect` lint error on synchronous `setState` calls inside the closing branch of the `useEffect`. Fix: derive closed state from `change === null` in render rather than resetting in the effect, or batch into a single state object reset. |

**Mechanical check results:**
- type-check: PASSED
- lint: FAILED (F3)
- test: FAILED (F2)
- php-test: PASSED
- build: PASSED
- browser: FAILED (F1 — Test 1 fatal PHP error; Tests 7–8 not reached)

**Verdict: iterate**

All three findings must be fixed before re-evaluation. F1 (fatal 500) is a Critical production defect. F2 (test failure) and F3 (lint error) are hard failures under the `test-failures-never-out-of-scope` rule (weight 5).

---

## Iteration Guidance

### F1 — Fix in `AdminPages.php` (line ~884)

Change:
```php
'themeStylesheetUrl'  => wp_get_theme()->get_stylesheet_uri(),
```
To:
```php
'themeStylesheetUrl'  => get_stylesheet_uri(),
```
`get_stylesheet_uri()` is the correct standalone WordPress function (it calls `get_theme_file_uri( 'style.css' )` under the hood) and returns the theme's main stylesheet URL.

### F2 — Fix in `MassMigrationPreviewDialog.test.tsx` (line 218)

The test needs to target the banner element specifically. Two options:

**Option A — Class-scoped query:**
```typescript
expect(
  document.querySelector('.wce-mass-migration-preview-dialog__delete-banner')?.textContent
).toContain(DELETE_CHANGE.pathFrom)
```

**Option B — getAllByText:**
```typescript
const matches = screen.getAllByText((content) => content.includes(DELETE_CHANGE.pathFrom))
expect(matches.length).toBeGreaterThanOrEqual(1)
// Also assert the banner element is one of them.
expect(matches.some(el => el.closest('.wce-mass-migration-preview-dialog__delete-banner'))).toBe(true)
```

### F3 — Fix in `MassMigrationPreviewDialog.tsx` (lines 77–84)

The closing-state reset in `useEffect` should avoid calling three separate `setState` calls. Options:

**Option A — Combine into a single state object:**
```typescript
// Single state object avoids multiple setState calls:
const [fetchState, setFetchState] = useState<{
  html: string | null;
  error: string | null;
  fetching: boolean;
}>({ html: null, error: null, fetching: false });

// Reset:
setFetchState({ html: null, error: null, fetching: false })
```

**Option B — Derive closed state from prop:**
Since the dialog is only open when `change !== null`, the state can be initialized/reset outside the effect by deriving the displayed content purely from `change`:
```typescript
// When change is null, render nothing regardless of state.
// Effect only needs to handle the fetch, not the reset.
useEffect(() => {
  if (!change) return  // no state mutation needed — render is already guarded by `isOpen`
  // ... fetch logic
}, [change])
```
The displayed banners/iframe are already guarded by `fragmentHtml !== null` and `change` being non-null. The reset is defensive but triggers the lint rule.
