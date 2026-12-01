# Evaluator Result — ifm-7.5-2: PHP mass-migration recursive descent

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: passed
  browser: not-applicable
  overall: passed
```

---

## Phase 1 — Mechanical Checks

### Docker preflight

Both `make up` and `make isAccessible` passed without incident:

- `make up`: all four containers (`wce_premium_mysql`, `wce_premium_php_cli`, `wce_premium_php_fpm`, `wce_premium_nginx`) reported `Running`.
- `make isAccessible`: `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.

### make test

`make test` ran both suites as required (lesson `premium-suite-default-test` weight 2 satisfied):

- **Free-plugin suite**: OK (404 tests, 1313 assertions)
- **Premium-plugin suite**: OK (218 tests, 1163 assertions)

Both suites exited 0. No regressions introduced.

### PHPUnit --testdox verification

All nine new test methods in `RestEndpointsDescentTest` were discovered and passed:

```
Rest Endpoints Descent (WCEPro\Tests\Migrations\RestEndpointsDescent)
 ✔ Preview section direct under top level sections field
 ✔ Preview section nested inside tabs tab sections
 ✔ Preview section with no migrations yields zero pending changes
 ✔ Preview section failure surfaced in failures array
 ✔ Preview multiple instances same depth each independent
 ✔ Preview section nested inside children
 ✔ Apply section nested in tabs writes back at depth
 ✔ Apply all section nested in tabs writes back at depth
 ✔ Preview live fixture tabs shape header 5 returns both pending changes

Time: 00:00.135, Memory: 10.00 MB
OK (9 tests, 81 assertions)
```

### npm run build:premium

Build passed cleanly. `tsc -b` type-check and `vite build` both exited 0. The `massMigrationAdmin-DNwL8vtT.js` and all other assets were emitted without errors. PendingChange shape consumed by the React island is consistent with what the server returns.

---

## Phase 2 — Browser Testing

**SKIP** — `browser` is not in the validations array. Status: `not-applicable`.

---

## Phase 3 — Qualitative Code Review

### 1. Discriminator-driven descent audit — PASS

`SectionDescent::descendFields` (SectionDescent.php:92–223) is driven entirely by `$field['type']` at each level:

- `sections` / `children` (line 111): iterates `$data[$handle]` array of instances; recurses into each instance's `values` via the section config's `fields` sub-array.
- `tabs` (line 180): iterates tab configs from `$field['fields']`, indexes `$data[$handle][$tabHandle]` for tab data, recurses via `$tabConfig['fields']`.
- All other types: fall through the loop as leaves — no recursion.

No hardcoded path constants. No method named `walkPageTabsContent` or similar. The walker is fully config-driven.

### 2. Path-enumeration grep audit — PASS

```
rg -F "'page_tabs'" site/web/app/plugins/wp-component-editor-pro/includes/
```
One hit in SectionDescent.php — inside the `setAtPath` docblock comment:
```
 * The path identifies the section INSTANCE entry (e.g. ['page_tabs', 'content_tab', 'content', 0]).
```
This is illustrative example documentation, not live walker code. No functional hit.

```
rg -F "'content_tab'" site/web/app/plugins/wp-component-editor-pro/includes/
```
Same single docblock hit. Not functional.

```
rg -F "'content'" site/web/app/plugins/wp-component-editor-pro/includes/ | rg -v "content_type|content-type"
```
Two hits in pre-existing `UsageIndexer.php` (unrelated to the walker). One docblock comment hit in SectionDescent.php. Zero functional hits inside the walker.

### 3. PHP-side reconcile-parity audit — PASS

Comparing SectionDescent against TS-side `reconcileFields` (src/lib/sectionsDataLayer.ts:245–389):

| TS reconcileFields branch | PHP SectionDescent branch | Status |
|---|---|---|
| `field.type === 'sections'` | `$type === 'sections'` (line 111) | Matched |
| `field.type === 'children'` | `$type === 'children'` (line 111, same branch) | Matched |
| `field.type === 'tabs'` (with nested tab iteration) | `$type === 'tabs'` (line 180) iterates `$field['fields']` per tab, indexes `$tabsValue[$tabHandle]` | Matched |
| Leaf primitives | Fall-through (no `else` branch needed — walker only needs to find sections) | Correct |

Note on `__kind: 'tabs'` recognition: the TS side checks `typeof currentValue === 'object' && !Array.isArray(currentValue)` to identify the tagged tabs value. The PHP walker uses `is_array($tabsValue)` (line 183), which is the PHP equivalent — JSON-decoded objects become associative arrays. The `__kind` key is ignored during descent (the walker reads `$tabsValue[$tabHandle]` for each tab's data, not the `__kind` key). This is correct.

Note on dotted-prefix `lostValues` re-prefixing: PHP walker correctly does NOT handle this (it's TS-only per the prompt). Confirmed absent.

### 4. Shared-helper-vs-inline decision audit — PASS

The handoff declares Option A (shared helper), with substantive rationale: three callsites with symmetric gaps, inlining three near-identical walkers would triple drift surface. The implementation matches: `SectionDescent` is a standalone class, all three handlers (`handleMigrationsPreview` lines 1366–1370, `handleMigrationsApply` lines 1635–1639, `handleMigrationsApplyAll` lines 1806–1810) call `SectionDescent::collectSectionInstances` with the same three-argument signature.

Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` prescribes Option A. Chosen and correctly implemented.

### 5. PendingChange threading audit — PASS

`collectPreviewEntriesForPost` (lines 1446–1515) accepts `string $sectionId` and `string $templatePath` parameters. In the section-scope branch of `handleMigrationsPreview` (lines 1372–1385), the call passes:

```php
$instance['id'],
$instance['templatePath'] !== '' ? $instance['templatePath'] : $scopeTemplatePath
```

Both `id` and `templatePath` come directly from the section instance found in `_wce_data` by `SectionDescent::collectSectionInstances`. The fallback to `$scopeTemplatePath` (from the section config's top-level `templatePath` key) is a correct defense for instances that lack a stored `templatePath` field — the config value is the canonical source in that case.

`buildPendingChange` (lines 1212–1258) correctly assigns `$entry['sectionId'] = $sectionId` and `$entry['templatePath'] = $templatePath`.

### 6. ConfigLoader propagation grep evidence — PASS

The handoff states: "rg `'migrations'` against ConfigLoader.php shows the key only appears in `assemblePostType` (post-type-level propagation) and `validateMigrationsConflicts`."

Verified by reading the ConfigLoader directly:

- `loadSections` (line 375): `$this->sections[$handle] = $parsed` — stores the full parsed YAML including `migrations:`. No stripping.
- `resolveHandles` (line 182–196): calls `getSection($handle)` → returns `$this->sections[$handle]` unmodified → passes to `resolveSectionFields`.
- `resolveSectionFields` (lines 204–222): only modifies `$section['fields']` via `array_map`. All other top-level keys (including `migrations`) pass through untouched.
- `resolveFieldWithVisited` (lines 224–249): same — only walks `$field['sections']` and `$field['fields']` sub-arrays. The top-level `migrations` key on a section config is never in scope.

No precondition fix was needed. Propagation is preserved end-to-end.

### 7. `findAffectedPagesByHandle` reuse investigation — PASS

The handoff declares: "SQL lookup only, no descent. Nothing to reuse."

Verified by reading `GlobalSectionsRepository::findAffectedPagesByHandle` (lines 430–465):

The method executes `SELECT DISTINCT post_id FROM wp_wce_section_usage WHERE section_identifier = %s AND is_global = 0` via `$wpdb->prepare`, then calls `get_posts` to enrich with titles/URLs. It does NOT read `_wce_data` and does NOT walk the config tree. The handoff's dismissal is correct.

### 8. FR-13 write strategy preserved — PASS

```
rg -F "wp_update_post" site/web/app/plugins/wp-component-editor-pro/includes/
rg -F "wp_insert_post" site/web/app/plugins/wp-component-editor-pro/includes/
```
Both return zero hits. All write paths in the modified handlers flow through `$this->writePostData(...)` (lines 1698, 1846 for section scope), which implements the three-step strategy:
1. `wp_save_post_revision($postId)` — revision precondition
2. `update_post_meta(…, '_wce_data', …)` — direct meta write
3. `$this->indexer->index_post($postId)` — index refresh

Strategy unchanged.

---

## Test Corpus Coverage Audit

Seven required descent shapes, mapped to test methods:

| Shape | Test Method | Status |
|---|---|---|
| 1. Top-level `sections` field | `test_preview_section_direct_under_top_level_sections_field` | Present, passing |
| 2. `tabs → tab → sections → section` (live reproduction) | `test_preview_section_nested_inside_tabs_tab_sections` | Present, passing |
| 3. `children → section` | `test_preview_section_nested_inside_children` | Present, passing |
| 4. Section with empty migrations — runner not invoked | `test_preview_section_with_no_migrations_yields_zero_pending_changes` | Present, passing |
| 5. Section migration failure (target-missing) — in failures array | `test_preview_section_failure_surfaced_in_failures_array` | Present, passing |
| 6. Multiple section instances at same depth — each independent | `test_preview_multiple_instances_same_depth_each_independent` | Present, passing |
| 7. Apply write-back at depth, not flattened | `test_apply_section_nested_in_tabs_writes_back_at_depth` | Present, passing |

Additional: `test_apply_all_section_nested_in_tabs_writes_back_at_depth` covers the apply-all symmetry. `test_preview_live_fixture_tabs_shape_header_5_returns_both_pending_changes` is the canonical live-fixture integration test.

All seven required shapes are covered. The full coverage count is 9 test methods with 81 assertions.

---

## Live-Fixture Integration Test

`test_preview_live_fixture_tabs_shape_header_5_returns_both_pending_changes` (lines 825–970) satisfies all three requirements:

**Post seeding shape matches the live reproduction**: seeds `_wce_data` with `page_tabs → __kind: 'tabs', content_tab → content → [{id, handle: 'header-5', templatePath: 'blocks.header-5', values: {heading: 'usage 1', primary_button_text: 'label', ...}}]`. This mirrors posts 222/224 from the manual test.

**Assertions check both PendingChange shape AND write-back at depth**:
- PendingChange 1 (move): asserts `proposedShape === 'move'`, `pathFrom === 'heading'`, `pathTo === 'header'`, `currentValue === 'usage 1'`, `sectionId === $instanceId`, `templatePath === 'blocks.header-5'`, `proposedValues['header'] === 'usage 1'`.
- PendingChange 2 (delete): asserts `proposedShape === 'delete'`, `pathFrom === 'primary_button_text'`, `pathTo` absent.
- Apply write-back: after applying the move rule, asserts no top-level `values`/`lostValues` keys, and `$stored['page_tabs']['content_tab']['content'][0]['values']['heading']` absent with `['header'] === 'usage 1'`.

The test exercises both preview descent AND apply write-back-at-depth for the canonical live shape.

---

## Symmetry Across Handlers

All three handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) were read post-fix:

| Dimension | Preview | Apply | Apply-all |
|---|---|---|---|
| Descent call | `SectionDescent::collectSectionInstances($data, $configFields, $scopeHandle)` | Same | Same |
| Config lookup | `$loader->getConfigForPostType(get_post_type($postId))` | Same | Same |
| Handle-match semantics | Delegated to `SectionDescent` | Delegated | Delegated |
| Write-back location | Preview only — no write | `SectionDescent::writeSectionInstanceAtPath($dataToWrite, $instance['path'], ...)` | Same |

No divergence. All three handlers use the shared helper for descent and write back at the instance's `$instance['path']` breadcrumb, not the top level.

---

## Container Path Verification

The new `RestEndpointsDescentTest.php` class constructs all test data inline via PHP arrays (no fixture files). The handoff explicitly noted: "New test class uses no fixture files — all test data is constructed inline via PHP arrays. No `__DIR__`-relative paths needed, no container-mount questions arise." Confirmed: no fixture directory was created. The host-vs-container-path discipline (weight 3) is not applicable and not violated.

---

## General PHP Code-Review Dimensions

- **Namespace**: `SectionDescent` is in `namespace WCEPro\Migrations;` — correct.
- **Security gates**: All three migration routes continue to use `$manageOptionsPermission` (the `current_user_can('manage_options')` closure). No security regression.
- **DB access**: Zero new SQL in `SectionDescent` — the walker is entirely config-tree-driven, no `$wpdb` usage. Zero new `wp_update_post` / `wp_insert_post` calls.
- **PSR-4 autoloading**: `SectionDescent.php` is in `includes/Migrations/`, matching the namespace `WCEPro\Migrations\`. Composer's classmap covers this path. No manual `dump-autoload` needed.

---

## Summary of Qualitative Findings

No qualitative issues found. All eight architectural audits passed with cited evidence.

---

```yaml
verdict: pass
iteration: 1
```
