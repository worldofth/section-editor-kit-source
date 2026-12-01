# Generator — wpi-6-3: Cross-plugin field-type discovery infrastructure

You are a generator extending the free plugin's `AdminPages::loadFieldTypes()` method to also discover field-type YAML configs from the premium plugin's `configs/field-types/` directory when premium is active. This is pure PHP loader infrastructure — no React, no REST, no field-component work.

Working directory: `/data/projects/wp-component-editor/`

## Why This Task Exists

The free plugin's `AdminPages::loadFieldTypes()` (site/web/app/plugins/wp-component-editor/includes/AdminPages.php, lines 442-502) discovers field-type YAML configs from only the free plugin's `configs/field-types/` directory — hardcoded via `getFieldTypesDirectory()` returning `dirname(__DIR__) . '/configs/field-types/'`. The premium plugin has no equivalent loader, no `configs/` directory, and no premium field-type YAMLs at all today.

This gap means premium field types (existing `global-section` is the only one and stores `{unique_id}` only — no property-editor YAML; the field-type config picker has no premium entries today) cannot have their property-editor metadata loaded by the existing infrastructure. The shortcode field (wpi-6-4 onwards) needs a `shortcode.yaml` field-type config; without this task's loader extension, the YAML cannot be discovered regardless of where it lives.

This task ships the infrastructure. wpi-6-4 ships the first premium YAML that consumes it.

## What to Build

### 1. Extend `loadFieldTypes()` to merge premium results

Modify [site/web/app/plugins/wp-component-editor/includes/AdminPages.php](site/web/app/plugins/wp-component-editor/includes/AdminPages.php). Read lines 442-502 to see the current loader before editing.

Current shape (verbatim):

```php
private function loadFieldTypes(): array
{
    $dir = $this->getFieldTypesDirectory();

    if (array_key_exists($dir, $this->fieldTypesCache)) {
        return $this->fieldTypesCache[$dir];
    }

    if (!is_dir($dir)) {
        $this->fieldTypesCache[$dir] = [];
        return [];
    }

    $results = [];

    $files = glob($dir . '*.yaml') ?: [];
    $ymlFiles = glob($dir . '*.yml') ?: [];
    $allFiles = array_merge($files, $ymlFiles);

    foreach ($allFiles as $filePath) {
        try {
            $parsed = \Symfony\Component\Yaml\Yaml::parseFile($filePath);
        } catch (\Symfony\Component\Yaml\Exception\ParseException $e) {
            continue;
        }

        if (!is_array($parsed)) {
            continue;
        }

        $results[] = $parsed;
    }

    $this->fieldTypesCache[$dir] = $results;

    return $results;
}
```

Required changes:

1. **Extract the per-directory scan into a private helper** `scanFieldTypesDirectory(string $dir): array` returning the parsed YAML array for one directory (no caching at this level — caching stays in `loadFieldTypes`).
2. **`loadFieldTypes()` becomes the merge layer**: read free results via `scanFieldTypesDirectory($this->getFieldTypesDirectory())`, conditionally read premium results via `scanFieldTypesDirectory($this->getPremiumFieldTypesDirectory())` gated on `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')`, merge with premium overriding free on `handle` collision.
3. **Cache the merged result** under a composite cache key — e.g., the concatenation of both directory paths, so cache invalidates correctly when premium is activated/deactivated mid-request (rare but possible in tests). Suggested: `$cacheKey = $freeDir . '|' . ($premiumActive ? $premiumDir : '');`
4. **Collision warning**: when merging, if a premium YAML's `handle:` value matches a free YAML's `handle:`, call `error_log('[WCE] Premium field-type "' . $handle . '" overrides free plugin field-type with same handle')`. This is a defensive guard against accidental future collisions; not expected at v1.

### 2. Add `getPremiumFieldTypesDirectory()` protected method

Sibling to the existing `getFieldTypesDirectory()` (lines 491-502). Protected (not private) so tests can override via subclass for fixture-directory pointing.

```php
/**
 * Returns the path to the premium plugin's field-types directory.
 *
 * Extracted to a protected method so tests can override it via a subclass
 * to point at a temporary directory for cross-plugin discovery testing.
 *
 * @return string The directory path (with trailing slash).
 */
protected function getPremiumFieldTypesDirectory(): string
{
    return WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/';
}
```

`WP_PLUGIN_DIR` is the canonical WordPress constant for the plugins directory; in Bedrock this resolves to `web/app/plugins/`. Do NOT hardcode the Bedrock-specific path — `WP_PLUGIN_DIR` is portable across Bedrock and vanilla WordPress installs.

### 3. Ensure `is_plugin_active()` is callable

`is_plugin_active()` is defined in `wp-admin/includes/plugin.php` and not always loaded in non-admin contexts. The existing `AdminPages.php` already has `require_once ABSPATH . 'wp-admin/includes/plugin.php';` at line ~398 (in the `addEditorPage` method). Confirm by reading the file.

For the loader extension, the safe pattern is to call `is_plugin_active()` lazily inside `loadFieldTypes()` and wrap the call with an inline `require_once` if not already loaded:

```php
if (!function_exists('is_plugin_active')) {
    require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
$premiumActive = is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php');
```

This makes `loadFieldTypes()` self-contained and safe to call from any context.

### 4. Create the premium configs/field-types/ directory

The directory `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` does not exist yet. Create it via Bash `mkdir -p`. Add a `.gitkeep` file inside so git tracks the directory even before wpi-6-4 adds `shortcode.yaml`. Without the `.gitkeep`, the empty directory is invisible to git and fresh clones will not have it, causing the PHPUnit cross-plugin discovery test to fail on CI.

The `.gitkeep` file can be empty.

### 5. PHPUnit coverage in tests/AdminPagesTest.php

Add three new test methods to `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`. Read the file first to understand the existing test class shape and how it constructs `AdminPages` instances.

**Test (a): `test_loadFieldTypes_returns_only_free_when_premium_directory_absent`**

Create a subclass of `AdminPages` that overrides both `getFieldTypesDirectory()` (point at the actual free plugin directory) and `getPremiumFieldTypesDirectory()` (point at `/tmp/nonexistent-wpi6-3-' . uniqid() . '/`). Call `loadFieldTypes()` (you may need to make it `public` via a test-only subclass that exposes it, OR use Reflection to invoke it). Assert the result contains the expected count of free field types and does NOT include any premium-specific tags.

If `loadFieldTypes()` is private and changing its visibility is undesirable, use Reflection:

```php
$reflection = new \ReflectionMethod($adminPages, 'loadFieldTypes');
$reflection->setAccessible(true);
$result = $reflection->invoke($adminPages);
```

**Test (b): `test_loadFieldTypes_merges_premium_yamls_when_premium_directory_present`**

Create a temp directory via `wp_tempnam` or `sys_get_temp_dir() . '/wpi6-3-test-' . uniqid()`. Write a synthetic premium YAML to it (e.g., `synthetic.yaml` with `handle: synthetic_premium` and minimal fields). Subclass `AdminPages` to override `getPremiumFieldTypesDirectory()` to point at this temp dir, AND override `is_plugin_active()` behaviour by stubbing the result — since `is_plugin_active` is a global function, the cleanest approach is to install the premium plugin file briefly (heavyweight) OR to refactor the gate into a protected method `isPremiumPluginActive()` that the test subclass overrides. Use the latter — add a protected `isPremiumPluginActive(): bool { return is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php'); }` method to AdminPages, and have `loadFieldTypes()` call `$this->isPremiumPluginActive()` instead of the bare function call. The test subclass overrides `isPremiumPluginActive` to return `true`.

Confirm the result contains BOTH free and the synthetic premium YAML. Clean up the temp dir in tearDown.

**Test (c): `test_loadFieldTypes_premium_overrides_free_on_tag_collision`**

Setup: write a synthetic premium YAML with `handle: text` (colliding with the free plugin's existing `text.yaml`). Run the loader. Confirm the merged result has the premium variant for the `text` handle (e.g., by checking a synthetic-only marker field). Confirm `error_log` was called (using `set_error_handler` is wrong shape for `error_log` capture; use `ini_set('error_log', $tmpfile)` to redirect, then read the tmpfile).

If capturing `error_log` output is awkward, an alternative is to make the warning emission go through a protected method `emitCollisionWarning(string $handle): void` that the test subclass can spy on (e.g., set a property and assert against it). This is the cleaner-test shape; use it if the `error_log` redirect path proves friction-prone.

### 6. Refactor for testability (suggested)

To make tests (b) and (c) workable without heavy WordPress plugin fixture installs, refactor AdminPages to expose two new protected seams:

- `protected function isPremiumPluginActive(): bool { ... }` — the `is_plugin_active` call lives here; test subclasses override.
- `protected function emitCollisionWarning(string $handle, string $premiumPath): void { error_log('[WCE] ...'); }` — the warning emission lives here; test subclasses override to record calls.

Both are pure-extract refactors; no behaviour change in production. They are the canonical test-friendliness shape and mirror the existing `getFieldTypesDirectory()` extraction.

## Boundaries (What This Task Does NOT Do)

- **No `shortcode.yaml` authoring.** wpi-6-4 owns the first premium YAML. This task creates only the empty directory + `.gitkeep`.
- **No `wce_text()` modifications.** wpi-6-4 owns the render-time security model fix.
- **No React/TypeScript changes.** wpi-6-5 and wpi-6-6 own all JS-side work.
- **No REST route changes.** wpi-6-2 already shipped the only REST route this phase needs.
- **No premium-plugin code changes.** This task ONLY modifies `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (loader extension) + adds tests there, and creates an empty `site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep`. The premium plugin's PHP code is not touched.

## Verification (Generator-Side Self-Checks)

1. **Directory existence**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/` returns non-empty (contains at minimum `.gitkeep`).
2. **`is_plugin_active` defensiveness**: read `loadFieldTypes()` and confirm the function-existence guard + require_once pattern is present.
3. **Cache key correctness**: read the cache assignment and confirm the cache key includes both directory paths (or the premium-active boolean), so cache invalidates correctly when premium activation state changes.
4. **Premium-absent fallback**: confirm `loadFieldTypes()` returns only free results (byte-identical to pre-task behaviour) when `isPremiumPluginActive()` returns false. This is the regression-prevention check.

## Predecessor Output

Phase 6 task with no in-spec dependencies. The relevant predecessor context is the existing `AdminPages::loadFieldTypes()` shape (lines 442-502) and the existing test class at `tests/AdminPagesTest.php`. Read both at runtime — neither is staged as static context.

## Lessons

The task's `lessons` array in `tasks/index.yaml` lists `[wp-cross-plugin-hook-contract]` (weight 3). Apply per:

- **`wp-cross-plugin-hook-contract`**: this task introduces a free→premium dependency direction (free plugin's loader reads premium plugin's filesystem layout). This crosses the canonical free-is-base/premium-is-extension boundary. Mitigation: the `is_plugin_active()` gate ensures the dependency activates only when premium is present; the merge is additive (premium-absent behaviour is byte-identical to pre-task).

  **Required handoff documentation (audit-trail discipline):** include a "Cross-Plugin Boundary Crossing" subsection in your generator-result handoff's "Notes" or "Deviations" section (whichever is more natural for your iteration). The subsection MUST contain:
  - A one-sentence statement naming the dependency direction (e.g., "This task introduces a free→premium read dependency: AdminPages::loadFieldTypes() now reads from the premium plugin's filesystem.").
  - The mitigation in place (is_plugin_active gate + additive merge).
  - A pointer to the test that proves premium-absent behaviour is unchanged (`test_loadFieldTypes_returns_only_free_when_premium_directory_absent`).
  - A note that the wpi-6-review's Appendix B will independently assess the architecture.

  Without this explicit documentation, the boundary-crossing is invisible to downstream reviewers (the lesson's load-bearing artefact is the audit trail, not just the code change). The wpi-6-review evaluator's Appendix B explicitly checks for this acknowledgement; absence is a finding.

Also load-bearing universal lessons:

- **`handoff-runtime-read`** — `AdminPages.php` is ~600 lines; read targeted sections via Read with offset/limit or Grep.
- **`premium-suite-default-test`** — the new tests live in the FREE plugin's test class (since AdminPages is in the free plugin); they run under `make test`'s free suite, which is always exercised.
- **`fix-all-errors`** — if make test surfaces unrelated failures, fix them in scope per `test-failures-never-out-of-scope` (weight 5).

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md` per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — concise description of the loader extension, the two new protected seams (`isPremiumPluginActive`, `emitCollisionWarning`), the three new test methods, the new empty premium directory
2. **Files changed** — `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`, `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`, `site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep`
3. **Deviations** — including explicit acknowledgement of the free→premium dependency direction per `wp-cross-plugin-hook-contract`
4. **Lessons applied** — enumerate the prescribed lesson + the universals

After all implementation, write `handoffs/process-reflection-generator.md` per the template. Focus on tool-call friction patterns.
