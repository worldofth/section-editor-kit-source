# Code Review: theme-integration - Phase 1 (Theme Config Bridge)

## Summary

Phase 1 introduces theme-aware configuration resolution to the wp-component-editor plugin. The `ConfigLoader` PHP class gains an optional `$themeDir` constructor parameter; when provided, it reads a `.wce.yml` marker file from the theme root, resolves relative paths for post-type configs and section configs, and prioritizes theme-side configs over plugin-side defaults. Section discovery uses `RecursiveDirectoryIterator` with handle-based keying (the `handle` field inside each YAML file determines the lookup key, not the filename). The plugin bootstrap is wired to pass `get_template_directory()`, the Sage theme gets a minimal `.wce.yml`, 11 new PHPUnit tests cover the full resolution chain, and VS Code YAML schema associations are extended to theme paths.

Five commits, 693 insertions across 18 files (most of which are progress/task metadata). The substantive production code change is 106 lines added to `ConfigLoader.php`, with 170 lines of tests.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/.../includes/ConfigLoader.php` | +106/-1 | PASS |
| `site/.../tests/ConfigLoaderTest.php` | +170/-0 | PASS |
| `site/.../wp-component-editor.php` | +1/-1 | PASS |
| `site/.../themes/sage/.wce.yml` | +2/-0 | PASS |
| `site/.../themes/sage/config/post-types/.gitkeep` | +0/-0 | PASS |
| `.vscode/settings.json` | +4/-2 | PASS |
| `.claude/specs/.../tasks/index.json` | metadata updates | PASS |
| `.claude/specs/.../tasks/ti-1-*.md` | status: pending -> passed | PASS |
| `.claude/specs/.../progress/*` | 5 session files + index | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Duplicate handle in theme sections silently takes last-wins**

In `discoverSections()` (ConfigLoader.php:166-167), if two YAML files in the theme sections directory declare the same `handle`, the last one encountered by the recursive iterator overwrites the first in `$this->themeSectionsMap`. The iterator order depends on the filesystem, so the "winner" is non-deterministic across different operating systems or filesystems. This is unlikely to cause problems in practice since themes typically have unique handles, but it is a latent source of confusion. A test for this edge case does not exist.

Recommendation: Consider logging a warning via `addAdminNotice()` when a duplicate handle is detected during discovery, or at minimum add a test that documents the current last-wins behavior.

**M2: `loadComponent()` re-parses YAML from theme sections map on every call**

When a theme section is found in `$this->themeSectionsMap`, `loadComponent()` calls `Yaml::parseFile()` on the stored filepath (line 112). The discovery phase already parsed every YAML file to extract the handle, but the parsed content was discarded. On the next `loadComponent()` call for the same handle, the file is parsed again. For a typical page with 4-8 sections, this means each section YAML is parsed twice: once during discovery, once during load.

This is not a performance concern for the current scale (a handful of sections), but it is architecturally worth noting. If section counts grow significantly, the discovery phase could cache the full parsed content alongside the filepath.

Recommendation: Acceptable for now. If Phase 5 block conversion reveals performance pressure, consider caching the full parsed result in `discoverSections()`.

**M3: Path traversal in `.wce.yml` paths is not validated**

The `loadThemeConfig()` method resolves paths from `.wce.yml` relative to `$themeDir` (lines 43, 50) using simple string concatenation. If a `.wce.yml` contains `sections: ../../../etc` or similar traversal, the `is_dir()` check would still pass for valid directories outside the theme root. Since `.wce.yml` is authored by the theme developer (who already has full filesystem access), this is not a practical security vulnerability -- it is the same trust model as `functions.php`. However, the lack of any path containment validation is worth documenting.

Recommendation: No action needed. The threat model is identical to any theme PHP file. Document in the `.wce.yml` format spec that paths must stay within the theme directory.

### Low

**L1: Error message in `loadComponent()` says `{handle}.yaml` but the actual filename may differ**

When a theme section fails to parse (ConfigLoader.php:114-115), the admin notice says `'Failed to parse component "' . $handle . '.yaml"'`. But the actual filename could be anything (e.g., `my-hero.yaml` with handle `hero-section`), since handle-based discovery decouples filename from handle. The message should reference the actual filepath from `$this->themeSectionsMap[$handle]` rather than constructing a misleading filename.

**L2: `get_template_directory()` vs `get_stylesheet_directory()` for child themes**

The bootstrap passes `get_template_directory()` which returns the parent theme path. If a child theme is active and wants to provide its own `.wce.yml` and configs, they would need to be placed in the parent theme directory, not the child theme. For the current Sage setup this is fine (no child theme), but if child theme support is ever needed, this would need to change to `get_stylesheet_directory()` or check both. Worth noting for future phases.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| PHP tests (PHPUnit) | PASS | 61 tests, 165 assertions, 0 failures |
| JS tests (Vitest) | PASS | 1084 tests passing across 76 files |
| Type-check (TypeScript) | PASS | Clean |
| Build | Not run | No JS/TS changes in this phase |

## What's Good

The implementation is clean, well-scoped, and follows the existing `ConfigLoader` patterns faithfully. The constructor's optional `$themeDir` parameter is a minimal, backwards-compatible change that preserves the existing plugin-only workflow while enabling theme-aware resolution.

Error handling is thorough and consistent. Every YAML parse operation is wrapped in try/catch with graceful fallback, matching the style already established in the original `ConfigLoader`. The `loadThemeConfig()` method has four distinct early returns for missing file, parse error, non-array result, and invalid config shape, meaning no malformed `.wce.yml` can crash the site.

The lazy discovery pattern (only scanning the theme sections directory when `loadComponent()` is first called) avoids unnecessary filesystem work when only post-type configs are needed.

The test suite is well-structured, testing through the public API rather than internal methods. The 11 new tests cover the full resolution chain including edge cases like malformed YAML, missing keys, handle-based lookup, and mixed theme+plugin assembly. The test infrastructure (separate `$themeDir` temp directory with independent lifecycle) keeps theme tests isolated from the existing plugin tests.

The `writeWceYml()` test helper is a nice pattern that keeps individual test methods focused on the behavior under test.

## Recommendations

1. (M1) Add either a warning for duplicate handles during discovery, or a test that documents the current last-wins behavior. This prevents a future developer from being confused when two sections with the same handle produce unpredictable results.

2. (L1) Fix the error message in the theme section parse failure path to reference the actual filepath (`$this->themeSectionsMap[$handle]`) rather than constructing `{handle}.yaml`.

3. (L2) Add a code comment near the `get_template_directory()` call noting the child theme limitation and linking to a potential future enhancement.

4. No action needed on M2 (double-parse) or M3 (path traversal) at this time. Both are documented trade-offs that are appropriate for the current scale and trust model.

## Recommendation: APPROVE

The Phase 1 implementation is sound. The `ConfigLoader` extension is backwards-compatible, well-tested, and follows the established patterns in the codebase. The issues identified are all medium or low severity, with none requiring immediate fixes. M1 is the most actionable (duplicate handle detection) but is unlikely to manifest in practice. L1 is a minor error message improvement that could be addressed in a future pass.

The foundation is solid for Phase 2 (Relume CSS Integration) and subsequent phases to build on. The spec's assumption A2 (glob-based section discovery in nested subdirectories) has been validated by the `test_glob_discovery_finds_nested_subdirectories` test.
