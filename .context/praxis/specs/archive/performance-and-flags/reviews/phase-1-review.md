# Code Review: performance-and-flags - Phase 1: ESM Migration

## Summary

Phase 1 migrates the production build output from IIFE to ESM. This is the foundational change that enables dynamic `import()` and code splitting in subsequent phases. Three source files were modified across four tasks: `vite.config.ts` (output format and base path), `AssetLoader.php` (script enqueue strategy), and `wp-component-editor.php` (script_loader_tag filter for `type="module"`). A fourth task verified both the dev harness and WordPress admin remained functional through browser automation.

The changeset is minimal and surgical. The total code change across production files is 3 lines modified plus 8 lines added. The remaining diff is progress/task metadata updates (session files, index.json status changes).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `vite.config.ts` | +2/-1 (base path, format) | PASS |
| `site/.../includes/AssetLoader.php` | +1/-1 (defer strategy to boolean) | PASS |
| `site/.../wp-component-editor.php` | +8/-0 (script_loader_tag filter) | PASS |
| `.claude/specs/.../progress/*` | +132/-0 (4 session files, index update) | PASS |
| `.claude/specs/.../tasks/index.json` | +258/-75 (status updates, JSON formatting) | PASS |
| `.claude/specs/.../tasks/pf-1-{1..4}.md` | +8/-8 (frontmatter status updates) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: The `str_replace` for `type="module"` doesn't account for potential existing type attribute**

In `wp-component-editor.php:68`, the filter does `str_replace('<script ', '<script type="module" ', $tag)`. If WordPress ever emits a `<script type="text/javascript"` tag (which it historically has done and some versions/configurations still do), the result would be `<script type="module" type="text/javascript"`, producing a double-type attribute. HTML parsers use the first `type` attribute value, so this would still work correctly in practice because `type="module"` comes first. However, it's slightly brittle.

The safer pattern would be to first strip any existing `type` attribute, then inject `type="module"`. That said, modern WordPress (6.x+) no longer emits `type="text/javascript"` by default, and the browser behavior with the duplicate-attribute approach is well-defined (first attribute wins). This is a minor robustness concern, not a functional issue.

**Recommendation**: Consider upgrading the str_replace to handle the edge case, but this is not blocking. The current code works correctly in all tested environments.

**M2: No PHP test coverage for the script_loader_tag filter**

The spec's testing strategy explicitly calls for "PHP tests for the `script_loader_tag` filter: verify it adds `type="module"` to the plugin's script tag and doesn't affect other enqueued scripts." However, this is deferred to Phase 4, task `pf-4-1`. The existing `CmsInfrastructureTest.php` tests only verify script registration, not the tag modification.

This is acceptable since Phase 4 is explicitly designated for testing, but it does mean the filter's correctness is currently validated only through browser testing rather than automated tests.

### Low

**L1: Port mismatch in `commands.json` harness-url**

Session 4 noted that `commands.json` specifies `http://localhost:5177/dev.html` but the Vite dev server actually runs on port 5173 (Vite's default). The `package.json` `dev:harness` script uses `vite --open /dev.html` without specifying a custom port. Unless a `server.port: 5177` is configured elsewhere, the documented URL is wrong.

This doesn't affect production or the review outcome, but it could mislead future browser testing sessions. A quick fix to `commands.json` or adding `server.port: 5177` to `vite.config.ts` would resolve the discrepancy.

**L2: tasks/index.json JSON formatting change inflates the diff**

The task index diff shows +258/-75 but the actual semantic changes are just four status updates from "pending" to "passed". The remaining diff is JSON formatting changes (compact arrays to multi-line arrays). This appears to be the tasks-manager.js script reformatting the entire file when writing. Not a code issue, but it makes the diff harder to read. Worth noting for future reviews.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | N/A | No JS/TS logic changes to lint |
| Tests | PASS | 1068/1068 passing (73 test files) |
| Build | PASS | 2865 modules, output is ESM (no IIFE wrapper), 664.48 kB JS + 80.04 kB CSS |
| Browser (dev harness) | PASS | Verified in session 4 via browser automation |
| Browser (WordPress) | PASS | `<script type="module" id="wce-editor-script-js">` confirmed, zero JS errors |

## What's Good

The implementation follows the plan precisely with no deviations. Each of the three source file changes is minimal, targeted, and well-reasoned.

The decision to place the `script_loader_tag` filter inside the `admin_enqueue_scripts` callback rather than at the top level is good scoping practice. The filter only runs on post editor screens where the plugin assets are actually enqueued, avoiding unnecessary filter execution on every admin page load.

Choosing `base: './'` over an absolute path or PHP-injected URL is the right call for environment portability. Relative chunk resolution works regardless of subdirectory installs, domain changes, or reverse-proxy configurations.

The session notes are thorough and document reasoning well, particularly the explanation of why the `['strategy' => 'defer']` change to `true` is semantically correct for ESM (browser-native deferral makes explicit defer strategy misleading).

The verification task (pf-1-4) tested both environments through browser automation rather than just relying on build output analysis. This caught the port discrepancy and confirmed the full runtime behavior.

## Recommendations

1. **Fix the commands.json port** (L1): Update `harness-url` from port 5177 to 5173, or configure Vite to use port 5177. This prevents confusion in future browser testing sessions.

2. **Consider the double-type-attribute edge case** (M1): If you want extra robustness, a regex replace like `preg_replace('/type=["\'][^"\']*["\']/', '', $tag)` before the `str_replace` would handle the edge case. But given that modern WordPress doesn't emit `type="text/javascript"` and the current approach was confirmed working via browser testing, this is a "nice to have" rather than a requirement.

3. **PHP test coverage is coming** (M2): The spec correctly defers `script_loader_tag` filter tests to Phase 4, task pf-4-1. No action needed now, just confirming the gap is acknowledged and planned.

## Recommendation: APPROVE

The Phase 1 ESM migration is clean, minimal, and well-validated. All three production file changes are correct and follow established WordPress and Vite patterns. The build produces valid ESM output, existing tests continue to pass at 1068/1068, and both the dev harness and WordPress admin function correctly. The medium-severity findings (double-type-attribute edge case and deferred PHP tests) are documented concerns rather than blocking issues.

Phase 2 (Lazy Field Registry) can proceed.
