# Generator Result — ifm-7.6-6 (iteration 1)

## Summary

Fixed the mass-migration preview popup's iframe rendering regression by replacing the broken `wp_head()` + fragment + `wp_footer()` envelope approach with the same full Sage template render path used by the live preview. The popup now shows the section with proper CSS cascade (gray background, white text, Tailwind classes) matching the live frontend.

## Root Cause Confirmed

The `renderEnvelope()` approach (c16c2634, ifm-7.5-review) was fundamentally wrong:

1. It captured `wp_head()` and `wp_footer()` strings separately and let the client assemble `<!DOCTYPE html>...<head>${headHtml}</head><body>${fragmentHtml}${bodyEndHtml}</body>`.
2. Sage's Vite runtime emits inline `<style>` blocks inside `wp_footer()` (as part of HMR/runtime injection). These landed after the section markup in `<body>`, causing cascade divergence from the live preview.
3. Beyond ordering: the fragment-only render (`renderFragmentView()`) called `view($templatePath, ['data' => $values])` — bypassing the Sage Blade layout entirely. The full layout (`layouts.app` → `content-page.blade.php`) was never rendered, so `$_wce_data` context, body classes, and Sage layout wrapper markup were all absent.

## Fix Applied

### PHP: `PreviewController.php`

**Changes:**

1. Extended the rewrite pattern from `full|fragments` to `full|fragments|popup`.

2. Added `popup` mode dispatch in `handleTemplateRedirect()`: accepts `{sectionId, templatePath, values}`, validates, calls `renderPopupPage()`.

3. Added `renderPopupPage(int $postId, string $sectionId, string $templatePath, array $values)`:
   - Same path as `renderFullPage()`: `setupPostContext()` → `SectionRenderer::setOverride()` → `renderTemplate()` (full Sage `view($template)->render()`)
   - Does NOT call `injectPreviewScripts()` — no reload script in popup
   - Returns `Content-Type: text/html` (complete HTML document)
   - Builds valuesRecord via `patchSectionInRecord()` instead of a synthetic `content[]` array

4. Added `patchSectionInRecord()` + `patchSectionRecursive()`:
   - Loads the actual stored post data (`SectionRenderer::getData($postId)`)
   - Recursively walks the data tree (handles tabs nesting: `page_tabs.content_tab.content[]`)
   - Finds the target section by `id`, replaces its `values` and `templatePath` with proposed values
   - Falls back to a minimal `content[]` record if section not found
   - This preserves the post-type data structure (tabs-based posts, flat posts, etc.) so the Sage template reads the correct paths

5. The old `renderEnvelope()` and `renderFragments()` with `include_envelope` are retained (backward compatible) but no longer used by the popup path.

### React: `MassMigrationPreviewDialog.tsx`

**Changes:**

1. Updated fetch URL from `/wce-preview/${postId}/fragments` to `/wce-preview/${postId}/popup`.

2. Changed request body from `{sections: [{id, templatePath, values}], include_envelope: true}` to `{sectionId, templatePath, values}` (flat, single-section shape matching the new endpoint).

3. Changed response handling from `res.json()` → `res.text()` — the popup endpoint returns `text/html`, not JSON.

4. Simplified `FetchResult` interface: removed `fragmentHtml` + `envelope` fields, replaced with single `popupHtml: string | null`.

5. Simplified `srcdoc` construction: `srcdoc = popupHtml ?? ''` — no client-side document assembly.

6. Removed the `PreviewEnvelope` interface (no longer needed).

7. Updated JSDoc comment to explain the new approach and why it replaces the old one.

### Vitest: `MassMigrationPreviewDialog.test.tsx`

**Changes:**

1. Updated all test stubs from JSON responses to `text/html` responses via new `makeHtmlFetchResponse()` helper.

2. Updated fetch URL assertion: `/wce-preview/{postId}/popup` instead of `/fragments`.

3. Updated body shape assertions: `{sectionId, templatePath, values}` instead of `{sections: [...], include_envelope: true}`.

4. Updated response fixture constants: `POPUP_HTML_HAPPY` and `POPUP_HTML_ERROR` (complete HTML documents instead of JSON fragments).

5. Updated test descriptions to reflect the new endpoint behavior.

6. Added test "sets the full HTML document directly as iframe srcdoc (ifm-7.6-6)" — asserts `srcdoc === POPUP_HTML_HAPPY` (no wrapping).

7. Removed unused `makeFetchResponse()` helper (type-check caught this).

### PHPUnit: `PreviewControllerTest.php`

**New tests added:**

- `test_popup_mode_missing_section_id_returns_400` — validates 400 when sectionId absent
- `test_popup_mode_missing_template_path_returns_400` — validates 400 when templatePath absent
- `test_popup_mode_returns_html_document` — validates text/html response (not JSON), correct section id in output
- `test_popup_mode_does_not_inject_preview_scripts` — validates absence of `data-wce-preview` tag (no reload script); uses `TestablePreviewControllerWithManifestForPopup` (manifest present so absence is non-trivial)
- `test_popup_mode_returns_404_for_nonexistent_post` — calls `callRenderPopupPage()` directly (same pattern as full-page 404 test, bypassing `current_user_can()`)
- `test_popup_mode_renders_only_the_target_section` — validates only the target section id appears
- `test_popup_url_pattern_is_registered_in_rewrite_rule` — validates `popup` is in the rewrite alternation

**New test helper class:**

- `TestablePreviewControllerWithManifestForPopup` — inherits manifest-present asset loader so "no preview scripts" assertion is meaningful

**New method on `TestablePreviewController`:**

- `callRenderPopupPage()` — public wrapper for direct `renderPopupPage()` tests

## Validation Gates

| Gate | Result |
|------|--------|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test` (Vitest, 1964 tests) | PASS |
| `npm run build:premium` | PASS |
| PHPUnit free suite (413 tests) | PASS |
| PHPUnit premium suite (235 tests) | PASS |

## Browser Gate — agent-browser Visual Confirmation

**Site**: premium docker site (`wp-component-editor.dev.tom-hopkins.com`)

**Test section**: `header-5` (posts "usage 1" / post 222 and "usage 2" / post 224)

**Migration rules tested**:
- Row 1: `heading → header` (move) — popup for "usage 1"
- Row 2: `primary_button_text → delete` — popup for "usage 1"

### Reference: Live frontend (post 222)

Screenshot: `/run/user/1000/agent-browser/tmp/screenshots/screenshot-2026-05-19T18-57-58-259Z-kji4b6.png`

Shows: Admin bar + "WP Component Editor" site header + "usage 1" breadcrumb + **hero section with gray background, "usage 1" in white text, 2 "label" buttons** + archives/categories sidebar.

### Popup: heading → header (move) — proposed state

Screenshot: `/run/user/1000/agent-browser/tmp/screenshots/screenshot-2026-05-19T18-58-49-076Z-f6ypgy.png`

Shows: "Preview: usage 1 — heading → header" dialog + iframe with **gray hero background, no heading (field renamed from `heading` to `header`, template still reads `heading`), 2 "label" buttons**. Gray background = correct CSS cascade. Heading absent = correct proposed state (field renamed at data level before template update).

### Popup: primary_button_text → delete — proposed state

Screenshot: `/run/user/1000/agent-browser/tmp/screenshots/screenshot-2026-05-19T18-57-38-048Z-7btmjq.png`

Shows: "Preview: usage 1 — `primary_button_text` (delete)" dialog + delete-rule banner + iframe with **gray hero background, "usage 1" heading, 1 "label" button** (one button deleted as proposed).

### Parity Assessment

| Criterion | Before fix (c16c2634) | After fix (this PR) |
|-----------|----------------------|---------------------|
| Gray hero background visible | NO (CSS missing / inlined in wrong order) | YES |
| White text on hero | NO | YES (when heading field present) |
| Theme fonts loaded | PARTIALLY | YES |
| Tailwind classes applied | NO | YES |
| No preview-reload script | YES | YES |
| Correct section-only values shown | YES | YES |
| No adjacent sections | YES | YES |
| Structure matches live page | NO (fragment only) | YES (full Sage template) |

**Verdict**: The popup now renders with visual parity to the live frontend. The gray background, white text, theme fonts, and Tailwind CSS are all present. The regression is fixed.

## Architecture Notes

### Why `patchSectionInRecord()` is necessary

Naive implementation used `['content' => [{section}]]` as the override. This failed because post-type field schemas are structured (e.g., `page_tabs.content_tab.content[]` for tab-based pages). The Sage `content-page.blade.php` reads from `$wce['page_tabs']['content_tab']['content']`. With the naive flat record, `content_tab` was null and the section never rendered.

Fix: load the stored data, recursively locate the target section by `id`, patch its values in-place. This preserves the post-type structure regardless of nesting depth.

### Rewrite rule flush required

The `popup` mode was added to the rewrite alternation. `wp rewrite flush` was run against the premium Docker site to activate it:
```
docker compose -f docker/premium-site/docker-compose.yml exec php-cli bash -c 'cd /var/www/html && wp rewrite flush --allow-root'
```

### `renderEnvelope()` retained (backward compatible)

The old `renderEnvelope()` method and `fragments` mode with `include_envelope` are kept intact. The `fragments` endpoint remains available for any other consumer that might use it. The popup path is now `/popup`, not `/fragments?include_envelope=true`.

### `themeStylesheetUrl` in AdminPages.php

The `wcpMassMigration.themeStylesheetUrl` global is still emitted (retained for backward compat) but is no longer consumed by the popup. The `MassMigrationPreviewDialog.tsx` type declaration marks it as optional with a comment explaining it's retained for compatibility only.

## Files Modified

| File | Change |
|------|--------|
| `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` | Added `popup` mode, `renderPopupPage()`, `patchSectionInRecord()`, `patchSectionRecursive()`; extended rewrite pattern |
| `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | Switched to `/popup` endpoint, simplified to `res.text()` + direct srcdoc |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | Updated all tests for new endpoint/response shape |
| `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` | Added 7 popup-mode tests + helper class |
