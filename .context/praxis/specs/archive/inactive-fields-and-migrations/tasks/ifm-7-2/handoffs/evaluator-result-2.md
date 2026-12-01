# Evaluator Result — ifm-7-2 (Iteration 2)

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

### lint — PASSED

```
> wp-component-editor@0.0.0 lint
> eslint .

EXIT:0
```

F3 from iteration 1 is confirmed fixed. The `react-hooks/set-state-in-effect` error is gone. The `FetchResult | null` keyed-by-changeKey state model with derived `isFetching` and `preflightError` in render satisfies the lint rule. EXIT:0.

### test (Vitest) — PASSED

```
Test Files  122 passed (122)
      Tests  1939 passed (1939)
   Start at  12:59:15
   Duration  20.44s

EXIT:0
```

F2 from iteration 1 is confirmed fixed. The delete-rule banner test now uses a class-scoped DOM query (`document.querySelector('.wce-mass-migration-preview-dialog__delete-banner')`) instead of `screen.getByText`, avoiding the two-match collision.

### php-test — PASSED

```
OK (404 tests, 1313 assertions)    [free plugin]
OK (207 tests, 1052 assertions)    [premium plugin]
EXIT:0
```

### PHPUnit testdox verification (RestEndpointsTest.php)

Run with correct WP bootstrap:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && \
  WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox --bootstrap tests/bootstrap.php \
  ../wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
```

Both new test methods are discovered and pass:

```
Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Preview extension carries section id template path proposed values for move rule
 ✔ Preview extension carries proposed values for delete rule

OK (24 tests, 139 assertions)
```

### build — PASSED

```
✓ built in 3.00s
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

- Docker preflight (premium): PASSED
- Permalink structure: `/%postname%/` — non-empty, PASSED
- `WCE_E2E_FIXTURES`: empty string (normal) — PASSED
- Leftover mu-plugin check: only `bedrock-autoloader.php` and `bedrock-disallow-indexing` — CLEAN
- Bundle freshness: bundle timestamp `2026-05-18 12:59:55` is newer than all source files (most recent: `MassMigrationPreviewDialog.tsx` at `2026-05-18 12:54:39`) — FRESH

### Playwright Dispatch — FAILED

```
wall-clock: 23293 ms / 300000 ms budget (7.8% used)
```

Tests 1–6 (all pre-existing tests): PASSED.

**Test 7 ("Preview button opens dialog with iframe; fragment endpoint returns valid HTML (Layer 1 + Layer 2)")** — FAILED in both project variants (spot-check-premium and kitchen-sink-premium).

**Test 8 ("Preview dialog shows 'Preview unavailable' banner...") — SKIPPED** (serial mode; skipped due to Test 7 failure).

---

### Test 7 Failure — VERBATIM

```
Error: Fragment HTML must NOT contain wce-preview-error class (happy path)

expect(received).not.toContain(expected) // indexOf

Expected substring: not "wce-preview-error"
Received string:        "<div data-section-id=\"e2e-preview-test-204\" class=\"wce-preview-error\" style=\"padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;\">Template render failed</div>"

      635 |         fragmentHtml ?? '',
      636 |         'Fragment HTML must NOT contain wce-preview-error class (happy path)',
> 637 |       ).not.toContain('wce-preview-error');
          |             ^
```

---

### Test 7 Root Cause — Critical

The `blocks.mass-migration-test` Blade template **does not exist** in the Docker container's sage theme. The PreviewController's fragment renderer attempts to render the template at `blocks/mass-migration-test.blade.php` (dot-to-path resolution) and returns the wce-preview-error div when the template is missing.

Confirmed by direct reproduction:

```bash
curl -sk -b /tmp/wp-cookies.txt -X POST \
  "https://wp-component-editor.dev.tom-hopkins.com/wce-preview/205/fragments" \
  -H "Content-Type: application/json" \
  -H "X-WP-Nonce: 148f2802a6" \
  -d '{"sections":[{"id":"e2e-debug-test-205","templatePath":"blocks.mass-migration-test","values":{"title":"E2E Debug Value"}}]}'

{"fragments":{"e2e-debug-test-205":"<div data-section-id=\"e2e-debug-test-205\" class=\"wce-preview-error\" ...>Template render failed<\/div>"}}
```

Theme blocks directory listing shows no `mass-migration-test.blade.php`:

```
site/web/app/themes/sage/resources/views/blocks/
├── content-22.blade.php
├── cta-1.blade.php
├── feature-layout-3.blade.php
├── header-5.blade.php
├── kitchen-sink.blade.php
├── test/               ← empty directory
└── [yaml files only, no mass-migration-test.blade.php]
```

The `mass-migration-test.yaml` fixture (at `tests/e2e/fixtures/sections/mass-migration-test.yaml`) declares `templatePath: blocks.mass-migration-test` and is used by the existing tests for the preview REST endpoint — those tests work because they only assert on the PendingChange shape (response structure), NOT on the rendered fragment HTML. Test 7 is the first test to call the fragment *renderer* with this templatePath, which requires an actual Blade template.

The Layer 1 portion of Test 7 passed (the dialog opens and an iframe is visible — the iframe renders with the error HTML). Only the Layer 2 assertion against `not.toContain('wce-preview-error')` fails.

---

### Post-Run Cleanup Verification

1. `git status site/web/app/mu-plugins/` — clean, no residue. PASSED.
2. `git diff tests/e2e/fixtures/sections/mass-migration-test.yaml` — empty. PASSED.
3. `ls site/web/app/mu-plugins/` — only expected files. PASSED.

---

### Multi-Layer Assertion Audit

The Test 7 structure is otherwise correct:
- Layer 1a: Preview button visible and enabled — CORRECT.
- Layer 1b: Dialog opens; iframe is visible — CORRECT (passes in practice).
- Layer 2: `page.request.post` to the fragment endpoint, asserts status 200, `fragments` keyed by sectionId, HTML non-empty, no `wce-preview-error` — CORRECT structure, FAILS due to missing template.
- No `if (count > 0)` fallthrough — CORRECT.

The Layer 2 contract assertion is architecturally sound. The failure is a fixture gap, not a bad test.

Test 8 did not run due to Test 7 serial failure. However, reading Test 8's source: it correctly tests the error-fragment path by POSTing with `blocks.this-template-does-not-exist` (a template guaranteed to not exist). The `not.toContain` assertion for Test 7 and the `toContain` assertion for Test 8 are correctly inverted. Test 8's Layer 2 assertion would pass (since any bad templatePath returns wce-preview-error). Test 8's comment accurately documents the fixture-intractability rationale.

---

## Phase 3: Qualitative Code Review

### Portal-container audit

`MassMigrationPreviewDialog.tsx` contains no `Portal` imports or explicit `container={}` prop — the component comment explains why: the `PortalContainerProvider` wraps at the list level, and `DialogPortal` reads from context via `usePortalContainer()` (already wired in `dialog.tsx`).

Threading chain verified:
- `MassMigrationPage.tsx` accepts `portalContainer?: HTMLElement` and passes it to `MassMigrationPendingChangeList` — PRESENT (line 492: `portalContainer={portalContainer}`).
- `MassMigrationPendingChangeList.tsx` accepts `portalContainer?: HTMLElement` and wraps `MassMigrationPreviewDialog` in `<PortalContainerProvider container={portalContainer}>` — PRESENT (lines 502–508).

Chain is complete. The portal-container-radix lesson is correctly applied. PASS.

### Server-side PendingChange extension audit

`buildPendingChange` emits three new fields:
- `sectionId` — from parameter, always a string.
- `templatePath` — from parameter (from `resolveScopeResources`, which reads `$config['templatePath'] ?? ''` for section scope and `''` for content-type scope).
- `proposedValues` — computed via `$proposedValues = $sectionValues` (PHP array assignment = value copy) followed by `setValueAtPath` / `removeValueAtPath` (both return new arrays via internal `$copy = $record` at their recursive recursion points). No mutation of the input. SAFE.

PHPUnit covers move-rule and delete-rule cases — both verified via `--testdox`. PASS.

### Iframe rendering strategy review

Strategy: `srcdoc` (Approach 1), consistent with generator's deviation declaration.

`sandbox="allow-same-origin"` is present on the iframe element (line 298 of `MassMigrationPreviewDialog.tsx`). The browser console during Playwright dispatch showed:

```
Blocked script execution in 'about:srcdoc' because the document's frame is sandboxed
and the 'allow-scripts' permission is not set.
```

This is expected and correct — the sandbox attribute blocks script execution in the iframe, which is defense-in-depth. The srcdoc content (fragment HTML) comes from a trusted endpoint requiring `edit_post` cap. The browser message is informational, not an error. Styling works because `allow-same-origin` is present (stylesheet loads). ACCEPTABLE.

No blob URLs → no cleanup needed. CLEAN.

### Error-fragment UX review

- Response containing `wce-preview-error` class triggers the `.wce-mass-migration-preview-dialog__error-banner` element — PRESENT (lines 242–256).
- Iframe still renders when `fragmentHtml !== null` (error fragment HTML is non-null) — PRESENT (lines 286–300).
- Banner has a stable class selector `.wce-mass-migration-preview-dialog__error-banner` — PRESENT.

PASS.

### Delete-rule preview UX

Option A chosen. Preview button is always enabled for delete rules. Banner:

```jsx
{change?.proposedShape === 'delete' && (
  <div className="wce-mass-migration-preview-dialog__delete-banner" ...>
    Preview shows the section with <code>{change.pathFrom}</code> removed.
  </div>
)}
```

Generator's handoff documents Option A. ACCEPTABLE.

### Mock referential stability

`MassMigrationPreviewDialog.test.tsx`: all mock fixtures (`FRAGMENT_RESPONSE_HAPPY`, `FRAGMENT_RESPONSE_ERROR`, `MOVE_CHANGE`, `DELETE_CHANGE`, `WCP_GLOBAL`, `EMPTY_SECTION_ID_CHANGE`) are module-level constants. `global.fetch` is stubbed at module level via `vi.stubGlobal`. COMPLIANT.

### Radix Dialog installation status

Radix Dialog already installed (`@/components/ui/dialog`). No deviation needed. PASS.

### AdminPages.php F1 fix

```
rg -n 'get_stylesheet_uri|themeStylesheetUrl' \
  site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
```

```
886:  'themeStylesheetUrl'  => get_stylesheet_uri(), // ifm-7-2: srcdoc iframe CSS fidelity
```

F1 fix confirmed. `wp_get_theme()->get_stylesheet_uri()` is gone; `get_stylesheet_uri()` (standalone WP function) is used. PASS.

---

## Findings Summary

| # | Severity | Area | Description |
|---|----------|------|-------------|
| F4 | **Critical** | `tests/e2e/premium/mass-migration-admin.spec.ts` + `tests/e2e/fixtures/sections/mass-migration-test.yaml` | Test 7 Layer 2 assertion fails: the fragment endpoint returns `wce-preview-error` for `templatePath: 'blocks.mass-migration-test'` because no `mass-migration-test.blade.php` exists in the sage theme. The fixture YAML's `templatePath` value is unrenderable. Test 7 cannot pass without a Blade template to render. |

**Iteration 1 findings (all fixed):**
- F1 (Critical) — `wp_get_theme()->get_stylesheet_uri()` → `get_stylesheet_uri()`: FIXED.
- F2 (High) — delete-rule banner test matched two elements: FIXED.
- F3 (Medium) — synchronous `setState` in effect body: FIXED.

**Mechanical check results:**
- type-check: PASSED
- lint: PASSED
- test: PASSED
- php-test: PASSED
- build: PASSED
- browser: FAILED (Test 7 — missing Blade template for `blocks.mass-migration-test`; Test 8 — skipped due to serial failure)

**Verdict: iterate**

---

## Iteration Guidance

### F4 — Fix the Blade template gap

The Playwright Test 7 Layer 2 assertion expects the fragment endpoint to render a real section. Two resolution paths:

**Option A (Recommended) — Create `mass-migration-test.blade.php`.**

Create a minimal Blade template at:

```
site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php
```

Minimal content (renders the heading/title fields to produce non-error HTML):

```blade
<div data-section-id="{{ $id ?? '' }}" class="wce-section mass-migration-test">
  @if(!empty($values['heading'] ?? $values['title'] ?? null))
    <h2>{{ $values['heading'] ?? $values['title'] ?? '' }}</h2>
  @endif
  @if(!empty($values['body'] ?? null))
    <p>{{ $values['body'] }}</p>
  @endif
</div>
```

The `blocks.mass-migration-test` dot-path resolves to this file. The template must receive `$id` and `$values` from the PreviewController's rendering context. Read the PreviewController (`src/preview/PreviewController.php` or the free-plugin equivalent) to confirm the exact variable injection shape before writing.

This template should be committed to the repository (not generated at test time) because the fixture section `mass-migration-test.yaml` already is a committed fixture. The template is its natural counterpart.

**Option B — Change the Playwright test to use a section whose template already exists.**

Use `templatePath: 'blocks.kitchen-sink'` (which has `kitchen-sink.blade.php`) and update the fixture YAML or create a second fixture YAML for the Playwright-specific section. This is broader scope than Option A and risks changing the fixture that other tests depend on.

**Option A is strongly preferred** — it completes the fixture pair (YAML + template) and unblocks both Test 7 and the Layer 1 iframe assertion in Test 8.

### Test 8 note

Test 8's Layer 2 assertion (POST with `blocks.this-template-does-not-exist` → HTTP 200 + `wce-preview-error`) should still pass once Test 7 is fixed (the bad-template path always fails as expected). The Test 8 issue is only that it is currently skipped because Test 7 fails in serial mode. No change to Test 8 is needed.
