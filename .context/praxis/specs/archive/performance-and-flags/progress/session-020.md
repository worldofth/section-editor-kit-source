# Session 020 — Fix ESM ?ver= dual-instance bug, restore vendor chunks & minification

**Type**: deviation
**Task**: post-completion (impromptu fix after browser testing revealed production bug)
**Status**: passed

## Context

After all 19 spec tasks passed, browser testing of the Field Showcase in WordPress revealed a critical production bug: lazy-loaded field components (e.g., ColorField) crashed with React error #321 ("Invalid hook call"). The error only occurred in WordPress, not in the dev harness.

## Root Cause

WordPress's `wp_enqueue_script()` appends `?ver=1.0.0` to the main bundle URL: `main-CMO9jC4c.js?ver=1.0.0`. When lazy-loaded chunks do `import ... from "./main-CMO9jC4c.js"`, they resolve without the query string. The browser treats these as two separate ESM modules (URL-based identity), causing the main bundle to load twice — creating two React instances. Hooks dispatched through one instance but validated by another trigger #321.

This is a known issue in CMS ecosystems (also encountered in Drupal).

## Changes

### AssetLoader.php
- Changed `wp_enqueue_script` version parameter from `WCE_VERSION` to `null` — prevents WordPress from appending `?ver=` at all. Content-hash filenames already handle cache-busting.

### wp-component-editor.php
- Added `?ver=` stripping regex to the `script_loader_tag` filter as a safety net (in case WordPress adds `?ver=` through other means):
  ```php
  $tag = preg_replace('/(\.js)\?ver=[^"\'&]*/', '$1', $tag);
  ```

### ScriptModuleTagTest.php
- Updated `applyModuleFilter` helper to include `?ver=` stripping
- Added `test_strips_ver_query_string_from_src` — verifies `?ver=` is removed from matching handles
- Added `test_does_not_strip_ver_from_other_handles` — verifies other scripts keep their `?ver=`

### CmsInfrastructureTest.php
- Updated duplicated filter logic in `test_script_tag_has_type_module` and `test_script_tag_filter_ignores_other_handles` to match the production filter

### vite.config.ts
- Re-enabled minification (removed `minify: false` that was set during debugging)
- Added function-based `manualChunks(id)` for vendor chunk splitting:
  - `vendor-react`: react, react-dom, scheduler (216 kB / 69 kB gzip)
  - `vendor-radix`: @radix-ui packages (97 kB / 29 kB gzip)
  - `main`: application code (196 kB / 60 kB gzip)
- Note: object-based `manualChunks` didn't work because Rollup resolves React module IDs differently than bare specifiers — function-based approach matching on `node_modules` path patterns was needed

## Verification

- PHP tests: 50/50 pass
- JS tests: 1084/1084 pass (76 test files)
- Browser test: Zero console errors, color picker opens and works correctly in WordPress
- Free build profile also works correctly

## Lessons

- ESM module identity is URL-based — even a `?ver=` query string creates a separate module instance
- Always pass `null` as the version parameter for ESM scripts in WordPress
- Function-based `manualChunks(id)` is more reliable than object-based for React because Rollup's internal module IDs don't match bare specifiers
