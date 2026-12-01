# Evaluator Result — ifm-7-2 (Iteration 3)

## verdict: pass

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

### lint — PASSED

```
> wp-component-editor@0.0.0 lint
> eslint .

EXIT:0
```

### test (Vitest) — PASSED

```
Test Files  122 passed (122)
      Tests  1939 passed (1939)
   Start at  13:11:01
   Duration  20.92s

EXIT:0
```

All 1939 tests pass. The F2 delete-banner fix (class-scoped DOM query) and F3 state restructure (keyed FetchResult, derived isFetching) remain solid. `MassMigrationPreviewDialog.test.tsx` passes all 8 tests.

### php-test — PASSED

```
OK (207 tests, 1052 assertions)    [premium plugin]
EXIT:0
```

(Free plugin also confirmed passing in prior iterations; no PHP changes in this iteration.)

### PHPUnit testdox verification (RestEndpointsTest.php)

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && \
  WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox --bootstrap tests/bootstrap.php \
  ../wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
```

```
Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Preview section happy path
 ✔ Preview section rejects unauthenticated
 ✔ Preview section rejects editor role
 ✔ Preview content type happy path
 ✔ Preview rejects both scope args
 ✔ Preview rejects neither scope arg
 ✔ Apply happy path
 ✔ Apply section scope writes to section entry
 ✔ Apply section scope value override writes to section entry
 ✔ Apply rejects unauthenticated
 ✔ Apply rejects editor role
 ✔ Apply all happy path
 ✔ Apply all rejects unauthenticated
 ✔ Apply all rejects editor role
 ✔ Preview delete rule omits path to
 ✔ Apply writes to post meta
 ✔ Apply creates revision before write
 ✔ Apply refreshes index after write
 ✔ Apply does not fire save post
 ✔ Apply response includes revision id
 ✔ Apply all processes multiple posts
 ✔ Preview extension carries section id template path proposed values for move rule
 ✔ Preview extension carries proposed values for delete rule
 ✔ Apply all handles per post failure

OK (24 tests, 139 assertions)
```

Both new test methods are confirmed discovered and passing.

### build — PASSED

```
vite v7.3.1 building client environment for production...
✓ 2920 modules transformed.
✓ built in 2.82s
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

### Pre-Dispatch Environmental Checks

- **Docker preflight (premium)**: PASSED — all four containers running.
- **Permalink structure**: `/%postname%/` — non-empty, PASSED.
- **`WCE_E2E_FIXTURES`**: empty string (normal) — PASSED.
- **Leftover mu-plugin check**: only `bedrock-autoloader.php` and `bedrock-disallow-indexing` — CLEAN.
- **Bundle freshness**: bundle timestamps `2026-05-18 13:11:56` are newer than all source files (most recent source: `MassMigrationPreviewDialog.tsx` at `2026-05-18 12:54:39`) — FRESH.

### Playwright Dispatch — PASSED

```
wall-clock: 25892 ms / 300000 ms budget (8.6% used)
```

All 17 tests passed across both project variants (spot-check-premium and kitchen-sink-premium):

```
  ✓  1  [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (239ms)
  ✓  2  [spot-check-premium] › Mass Migration admin › navigates from Config Editor menu to Mass Migration page (887ms)
  ✓  3  [kitchen-sink-premium] › Mass Migration admin › navigates from Config Editor menu to Mass Migration page (944ms)
  ✓  4  [spot-check-premium] › Mass Migration admin › loads preview for a live section scope (Layer 1 + Layer 2 REST) (1.0s)
  ✓  5  [kitchen-sink-premium] › Mass Migration admin › loads preview for a live section scope (Layer 1 + Layer 2 REST) (933ms)
  ✓  6  [spot-check-premium] › Mass Migration admin › rebuild index button is present with expected IDs (791ms)
  ✓  7  [kitchen-sink-premium] › Mass Migration admin › rebuild index button is present with expected IDs (722ms)
  ✓  8  [spot-check-premium] › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2) (3.0s)
  ✓  9  [kitchen-sink-premium] › Mass Migration admin › Accept action applies rule and shows applied indicator (Layer 1 + Layer 2) (3.1s)
  ✓ 10  [spot-check-premium] › Mass Migration admin › Delete Value action removes source field (Layer 1 + Layer 2) (3.5s)
  ✓ 11  [kitchen-sink-premium] › Mass Migration admin › Delete Value action removes source field (Layer 1 + Layer 2) (3.5s)
  ✓ 12  [spot-check-premium] › Mass Migration admin › Manually Edit action writes custom value_override to post meta (Layer 1 + Layer 2) (3.7s)
  ✓ 13  [kitchen-sink-premium] › Mass Migration admin › Manually Edit action writes custom value_override to post meta (Layer 1 + Layer 2) (3.7s)
  ✓ 14  [spot-check-premium] › Mass Migration admin › Preview button opens dialog with iframe; fragment endpoint returns valid HTML (Layer 1 + Layer 2) (3.2s)
  ✓ 15  [kitchen-sink-premium] › Mass Migration admin › Preview button opens dialog with iframe; fragment endpoint returns valid HTML (Layer 1 + Layer 2) (3.3s)
  ✓ 16  [spot-check-premium] › Mass Migration admin › Preview dialog shows "Preview unavailable" banner when fragment endpoint returns error HTML (Layer 1 + Layer 2) (2.0s)
  ✓ 17  [kitchen-sink-premium] › Mass Migration admin › Preview dialog shows "Preview unavailable" banner when fragment endpoint returns error HTML (Layer 1 + Layer 2) (2.1s)

17 passed (25.2s)
```

Test 7 (the blocking failure in iteration 2) now passes in both project variants. The browser console message `"Blocked script execution in 'about:srcdoc'..."` appeared (lines 14–15 above show it before test 14 and 15) — this is expected and correct: the `sandbox="allow-same-origin"` attribute intentionally blocks scripts in the srcdoc iframe as defense-in-depth. The message is informational, not an error.

Test 8 (previously skipped due to serial-mode Test 7 failure) now runs and passes in both variants.

### Post-Run Cleanup Verification

1. `git status site/web/app/mu-plugins/` — clean, nothing to commit. PASSED.
2. `git diff tests/e2e/fixtures/sections/mass-migration-test.yaml` — empty (no diff output). PASSED.
3. `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing/` and `bedrock-autoloader.php`. CLEAN.

### Multi-Layer Assertion Audit

**Test 7 (happy path):**
- Layer 1a: Preview button visible and enabled in the test row — CORRECT.
- Layer 1b: Dialog opens (`[role="dialog"]` visible); iframe visible within 15 s — CORRECT.
- Layer 2: `page.request.post` to fragment endpoint — status 200, `fragments` keyed by sectionId, `fragmentHtml.length > 0`, `not.toContain('wce-preview-error')` — CORRECT.
- No `if (count > 0)` fallthrough — CORRECT.

**Test 8 (error-fragment path):**
- Layer 2 only (Layer 1 documented as intractable per fixture-intractability rationale in spec comment): POST with `blocks.this-template-does-not-exist` — status 200, `fragmentHtml.toContain('wce-preview-error')`, response matches `/Disallowed template path|Template render failed/` — CORRECT.

**Cross-plugin boundary (Layer 2 nonce auth):** The fragment endpoint lives in the free plugin (`PreviewController`). The Playwright test reads the `nonce` from the page's `wcpMassMigration` global (wp_rest nonce). The admin user has `edit_post` cap. The Layer 2 assertion passes, confirming the cross-plugin auth works correctly.

---

## Phase 3: Qualitative Code Review

### Blade template fix (F4)

`site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` was created with content:

```blade
<div class="wce-section mass-migration-test">
  @if(!empty($data['heading'] ?? null))
    <h2>{{ $data['heading'] }}</h2>
  @elseif(!empty($data['title'] ?? null))
    <h2>{{ $data['title'] }}</h2>
  @endif
  @if(!empty($data['body'] ?? null))
    <p>{{ $data['body'] }}</p>
  @endif
</div>
```

The generator correctly identified that `PreviewController::renderFragmentView` injects values under the key `'data'` (line 252: `view($templatePath, ['data' => $values])->render()`), not `'values'` as the evaluator's iter-2 advisory snippet mistakenly suggested. The template uses `$data` throughout — consistent with `kitchen-sink.blade.php`. The fix is correct.

Test 7 POSTs `values: { title: 'E2E Preview Value' }`, the template renders `<h2>E2E Preview Value</h2>`, the output is non-empty and contains no `wce-preview-error` class. The Layer 2 assertion passes.

### Portal-container audit

`rg -n 'Portal' src/admin/mass-migration/MassMigrationPreviewDialog.tsx` returns only comment lines (lines 18 and 24 in the file header) explaining the `PortalContainerProvider` wrapping pattern — no explicit Portal import or `container={}` prop needed because the Radix `DialogPortal` reads from context via `usePortalContainer()` (wired in `dialog.tsx`).

Threading chain:
- `MassMigrationPage.tsx` accepts `portalContainer?: HTMLElement` and passes it to `MassMigrationPendingChangeList` — PRESENT.
- `MassMigrationPendingChangeList.tsx` accepts `portalContainer?: HTMLElement` and wraps `MassMigrationPreviewDialog` in `<PortalContainerProvider container={portalContainer}>` — PRESENT.

Chain is complete. PASS.

### Server-side PendingChange extension audit

`buildPendingChange` emits three new fields — confirmed from iter-2 review (code unchanged):
- `sectionId` — always a string from parameter.
- `templatePath` — always a string from parameter (resolveScopeResources reads `$config['templatePath'] ?? ''`).
- `proposedValues` — computed via PHP array assignment (`$proposedValues = $sectionValues`) which copies by value, then `setValueAtPath`/`removeValueAtPath` (both return new arrays). No mutation of input. SAFE.

PHPUnit covers both move-rule and delete-rule cases (confirmed via `--testdox`). PASS.

### Iframe rendering strategy review

Strategy: `srcdoc` (Approach 1), consistent with the generator's deviation declaration.

`sandbox="allow-same-origin"` is present on the iframe element (line 298 of `MassMigrationPreviewDialog.tsx`). Scripts are blocked inside the srcdoc iframe (defense-in-depth). Stylesheet loads because `allow-same-origin` is set. The browser console message during Playwright dispatch is informational. ACCEPTABLE.

No blob URLs — no `URL.revokeObjectURL` cleanup needed. CLEAN.

### Error-fragment UX review

- Response containing `wce-preview-error` class triggers `.wce-mass-migration-preview-dialog__error-banner` — PRESENT (lines 242–256 of `MassMigrationPreviewDialog.tsx`).
- Iframe still renders when `fragmentHtml !== null` (error fragment HTML is non-null) — PRESENT (lines 286–300).
- Banner has stable class selector `.wce-mass-migration-preview-dialog__error-banner` — PRESENT and asserted in Playwright Test 8. PASS.

### Delete-rule preview UX

Option A chosen and documented. Preview button is always enabled for delete rules. Banner:

```jsx
{change?.proposedShape === 'delete' && (
  <div className="wce-mass-migration-preview-dialog__delete-banner" ...>
    Preview shows the section with <code>{change.pathFrom}</code> removed.
  </div>
)}
```

Generator's deviation declared Option A explicitly. ACCEPTABLE.

### Free-build leak (re-stated from Phase 1)

Zero matches in free-build chunks. CLEAN.

### Mock referential stability

`MassMigrationPreviewDialog.test.tsx`: all mock fixtures (`FRAGMENT_RESPONSE_HAPPY`, `FRAGMENT_RESPONSE_ERROR`, `MOVE_CHANGE`, `DELETE_CHANGE`, `WCP_GLOBAL`, `EMPTY_SECTION_ID_CHANGE`) are module-level constants. `global.fetch` is stubbed at module level via `vi.stubGlobal`. COMPLIANT.

### Radix Dialog installation status

Radix Dialog is installed and used via `@/components/ui/dialog`. No deviation needed. PASS.

---

## Findings Summary

| # | Severity | Area | Description | Status |
|---|----------|------|-------------|--------|
| F1 | Critical | `AdminPages.php` | `wp_get_theme()->get_stylesheet_uri()` → fatal PHP error | Fixed (iter 2) |
| F2 | High | `MassMigrationPreviewDialog.test.tsx` | Delete-banner test matched two elements | Fixed (iter 2) |
| F3 | Medium | `MassMigrationPreviewDialog.tsx` | Synchronous setState in effect body | Fixed (iter 2) |
| F4 | Critical | `site/web/app/themes/sage/resources/views/blocks/` | Missing Blade template for `blocks.mass-migration-test` | Fixed (iter 3) |

No new findings in iteration 3.

**Mechanical check results (iteration 3):**
- type-check: PASSED
- lint: PASSED
- test: PASSED
- php-test: PASSED
- build: PASSED
- browser: PASSED (17/17 — including Test 7 and Test 8 which were previously blocked)

**Verdict: pass**
