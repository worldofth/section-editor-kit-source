# Generator Result — wpi-6-3: Cross-plugin field-type discovery infrastructure

## What was implemented

`AdminPages::loadFieldTypes()` was refactored into a two-layer architecture: a new private `scanFieldTypesDirectory(string $dir): array` helper that scans and parses a single flat directory of YAML field-type configs (no caching), and a new `loadFieldTypes()` merge layer that calls the helper for both the free directory and — conditionally, when `isPremiumPluginActive()` returns true — the premium directory, then merges the two sets with premium overriding free on `handle` collision.

Two new protected seam methods were added to `AdminPages` to make the cross-plugin gate testable without installing the premium plugin: `isPremiumPluginActive(): bool` (wraps the `is_plugin_active()` call; test subclasses override to return `true` or `false`) and `emitCollisionWarning(string $handle): void` (wraps `error_log()`; test subclasses override to record calls). Both are pure-extract refactors with no production behaviour change.

The cache key was changed from a bare directory path to `$freeDir . '|' . ($premiumActive ? $premiumDir : '')`, encoding both directory paths so cache invalidates correctly if premium activation state changes mid-request.

The `is_plugin_active()` defensiveness guard (`if (!function_exists('is_plugin_active')) { require_once ABSPATH . 'wp-admin/includes/plugin.php'; }`) was added inside `loadFieldTypes()` to make it self-contained, even though `addEditorPage()` already has the same `require_once` at line 398 — the defensive form guards against future callers from non-admin contexts.

`getPremiumFieldTypesDirectory(): string` was added as a protected method returning `WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/'`, using the canonical WordPress constant (portable across Bedrock and vanilla installs — no hardcoded Bedrock-specific path).

The empty premium directory `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` was created with a `.gitkeep` so git tracks it before wpi-6-4 adds `shortcode.yaml`.

Three new PHPUnit test methods were added to `AdminPagesTest.php` via a new `CrossPluginTestableAdminPages` subclass that stubs all three seams:

- `test_loadFieldTypes_returns_only_free_when_premium_directory_absent` — confirms premium-inactive behaviour is byte-identical to pre-task (free results only, no collision warnings).
- `test_loadFieldTypes_merges_premium_yamls_when_premium_directory_present` — writes a synthetic `synthetic_premium.yaml` to a temp dir, runs the loader with premium active, asserts both free (`text`) and premium (`synthetic_premium`) handles are present.
- `test_loadFieldTypes_premium_overrides_free_on_handle_collision` — writes a premium `text.yaml` with a `synthetic_marker` field to collide with the free `text.yaml`; asserts the premium variant wins and that `collisionWarnings` contains `'text'`.

All 448 free-suite + 243 premium-suite tests pass (691 total, 1 pre-existing skip).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — Refactored `loadFieldTypes()` into merge layer + `scanFieldTypesDirectory()` helper; added `isPremiumPluginActive()`, `emitCollisionWarning()`, `getPremiumFieldTypesDirectory()` protected seams.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — Added `CrossPluginTestableAdminPages` subclass and three new test methods covering premium-absent, premium-merge, and collision-override paths.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep` — Created (empty). Ensures the directory is tracked by git before wpi-6-4 adds the first real premium YAML.

## Deviations

### Cross-Plugin Boundary Crossing

This task introduces a free→premium read dependency: `AdminPages::loadFieldTypes()` now reads from the premium plugin's filesystem (`WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/'`).

**Mitigation**: The dependency activates only when `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` returns true (gated via the new `isPremiumPluginActive()` seam). When premium is inactive, `loadFieldTypes()` returns only free results — the merge path is never entered. The additive merge (premium entries extend or override free entries) means the premium-absent code path is byte-identical to pre-wpi-6-3 behaviour.

**Regression proof**: `test_loadFieldTypes_returns_only_free_when_premium_directory_absent` explicitly verifies that with `isPremiumPluginActive()` returning false, only free results are returned and no collision warnings are emitted.

**Downstream review**: The wpi-6-review evaluator's Appendix B will independently assess this architecture.

### `emitCollisionWarning` signature simplified

The task prompt suggested `emitCollisionWarning(string $handle, string $premiumDir)` with two parameters, giving test subclasses access to the directory. After implementing it, the IDE flagged `$premiumDir` as declared-but-unused in the base implementation. Since no test or production callsite needs the directory at the emission site (the handle alone is the load-bearing identifier for both the `error_log` message and the test assertion), the parameter was dropped to `emitCollisionWarning(string $handle)`. The call site was updated to match. No behaviour change.

## Coordination notes

wpi-6-4 will write the first real premium YAML (`shortcode.yaml`) into the directory created by this task. The only contract between the tasks is the directory path `WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/'` — wpi-6-4 must write to this path for the loader extension to discover its YAML.

## Lessons applied

- **`wp-cross-plugin-hook-contract`** (weight 3, prescribed): Applied — the `isPremiumPluginActive()` gate ensures the free→premium dependency is strictly opt-in. The merge is additive. The cross-plugin boundary is explicitly documented in the Deviations section above (audit-trail discipline per the lesson's load-bearing requirement).

- **`handoff-runtime-read`** (weight 5, universal): Applied — `AdminPages.php` and `AdminPagesTest.php` were both read at runtime via targeted offset/limit reads before editing. The task prompt cited lines 442–502 for `loadFieldTypes()` and flagged the file as ~600 lines; targeted reads avoided loading the full file unnecessarily.

- **`premium-suite-default-test`** (weight 2, universal): Applied — new tests live in the free plugin's test class (`AdminPagesTest.php`), which runs under `make test`'s free suite. Both free and premium suites were run via `make test` to confirm no regressions (691 total tests passing).

- **`fix-all-errors`** (weight 3, universal): Applied — the IDE diagnostic flagging `$premiumDir` as declared-but-unused in `emitCollisionWarning` was fixed immediately rather than deferred (parameter dropped from signature + call site updated).
