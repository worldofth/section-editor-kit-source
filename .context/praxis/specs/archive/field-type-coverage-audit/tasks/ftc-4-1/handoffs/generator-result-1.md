# Generator Result — ftc-4-1 (iter-1)

## What was implemented

The loader-error-surfacing arc for Phase 4 of the field-type-coverage-audit spec. `AdminPages` now captures three categories of load error — YAML parse failures, JSON-schema validation failures, and handle collisions — via a typed `$fieldTypeLoadErrors` property accumulated each time `loadFieldTypes()` runs. A new public `renderFieldTypeLoadErrors()` method reads that property and emits one `<div class="notice notice-error is-dismissible">` per entry, gated to the three config-editor admin pages (`wce-config`, `wce-config-content-types`, `wce-config-edit`). The hook is attached in `wp-component-editor.php` immediately after the existing `ConfigFormHandler::renderAdminNotice` line.

To perform schema validation at runtime the `opis/json-schema` library was added to both the Bedrock-root `site/composer.json` (per the task's prompt direction) and the plugin-level `site/web/app/plugins/wp-component-editor/composer.json` (required by the PHPUnit test runner, which uses the plugin vendor). Both lockfiles were regenerated via `make composer update opis/json-schema SITE=premium` and the plugin-level `composer update opis/json-schema` (inside Docker). The Bedrock-level change is additive and harmless; the authoritative autoload path for both production and tests is the plugin vendor.

One latent technical issue was discovered and fixed in scope: the generated `field-type.schema.json` has `"$id": "./field-type.schema.json"` (a relative URI). Opis\JsonSchema requires an absolute URI as the schema id and throws `ParseException: Schema id must be a valid URI` when it encounters the relative form. The fix — overriding `$id` to `"https://schemas.wce/field-type.schema.json"` on the in-memory schema object before registering with the resolver — is applied in `buildSchemaValidator()` and documented with an inline comment. This is recorded as a Deviation (see below).

Six PHPUnit tests in `AdminPagesFieldTypeLoaderTest` cover all specified edge cases via Reflection and a testable subclass.

## Files changed

- `/data/projects/wp-component-editor/site/composer.json` — Added `"opis/json-schema": "^2.4"` to the `require` block.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.json` — Added `"opis/json-schema": "^2.4"` to `require` (plugin-level; needed for PHPUnit autoload). Lockfile regenerated.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.lock` — Regenerated to include `opis/json-schema` 2.6.0, `opis/string`, `opis/uri`.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/vendor/` — Opis packages installed here by `composer update`.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — Four changes:
  - Added `$fieldTypeLoadErrors` instance property with inline shape documentation.
  - Replaced `scanFieldTypesDirectory()` to return `['results', 'errors']` tuple; added YAML-parse, non-array, and JSON-schema-validation error capture; changed result indexing to keyed-by-handle.
  - Added `buildSchemaValidator()` private method that loads `field-type.schema.json`, overrides `$id` to absolute URI, registers with `SchemaResolver`, and returns a configured `Opis\JsonSchema\Validator`.
  - Added `renderFieldTypeLoadErrors()` public method with screen-gate, `loadFieldTypes()` invocation, and per-type notice rendering (parse / schema / collision copy per spec).
  - Updated `loadFieldTypes()` to reset `$fieldTypeLoadErrors`, build the shared validator once, unpack the tuple from each scan, accumulate errors, and emit collision error-envelope entries alongside the preserved `emitCollisionWarning()` call. Updated docblock to reflect that failures are now recorded rather than silently skipped.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Added `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])` immediately after the existing `$configFormHandler->renderAdminNotice` line.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` — New file. Six PHPUnit tests covering parse failure, non-array YAML, schema-validation failure, handle collision, malformed-premium-skip, and clean-load baseline. Uses a `TestableAdminPagesForLoaderTest` subclass with directory/premium-active overrides and test-only `getFieldTypeLoadErrors()` / `callLoadFieldTypes()` reflection wrappers.

## Deviations

**Deviation 1 — Plugin-level `composer.json` not listed as a target file**
`pre_approved: true`, `budget_counted: false`

The task prompt named only `site/composer.json` as the composer target. The plugin has its own separate `site/web/app/plugins/wp-component-editor/composer.json` with its own vendor tree, which is what the PHPUnit bootstrap's `require_once dirname(__DIR__) . '/vendor/autoload.php'` loads at test time. Without adding opis to the plugin-level composer and regenerating its lockfile, all existing AdminPages tests that call `loadFieldTypes()` threw `Class "Opis\JsonSchema\Resolvers\SchemaResolver" not found`. The fix is bounded (one `require` entry + lockfile regeneration), self-contained, and directly unblocks the `make test` validation gate. Per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) and the In-Scope Override clause in Boundaries, fixed in scope.

**Deviation 2 — Relative `$id` override in `buildSchemaValidator()`**
`pre_approved: true`, `budget_counted: false`

`field-type.schema.json` was generated with `"$id": "./field-type.schema.json"` (a relative URI). `Opis\JsonSchema`'s `SchemaParser` throws `ParseException: Schema id must be a valid URI` when it encounters the relative form. This is a latent incompatibility between the Phase 3 generated schema output and the Phase 4 runtime validation surface. The fix — overriding `$id` to the absolute canonical URI `"https://schemas.wce/field-type.schema.json"` on the in-memory decoded object before registering it with the resolver — is applied in `buildSchemaValidator()` with an inline comment. The schema on disk is not modified. The fix is self-contained, introduces no architectural drift, and directly unblocks the primary verification target (runtime schema validation). Per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) and the In-Scope Override clause in Boundaries, fixed in scope.

## Coordination notes

None. Both `site/composer.json` and the plugin `composer.json` changes are additive (new dependency only). No sibling-task files are touched. The `opis/json-schema` version locked is 2.6.0 (satisfies `^2.4`); this is reflected in both lockfiles.

## Lessons applied

**`wp-cross-plugin-hook-contract` (weight 3)** — Applied by preserving the existing `emitCollisionWarning($handle)` call in `loadFieldTypes()` without modification. The new collision error-envelope (`$this->fieldTypeLoadErrors[] = [...]`) is added AFTER the `emitCollisionWarning` call, not in place of it. The existing `emitCollisionWarning` is a `protected` method on `AdminPages` — a cross-plugin behavioural surface that premium can override — so it was not restructured. The `admin_notices` hook is attached at default priority 10, consistent with the contract's consumer-registers-at-10 discipline (no new `plugins_loaded` hook is introduced by this task). Collision-warning preservation is confirmed by `test_loadFieldTypes_captures_collision` which asserts the `collisionWarningsEmitted` spy via the testable subclass.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — Applied twice (Deviations 1 and 2). Both were discovered during implementation, both were bounded single-logical-change fixes, and both directly blocked the `make test` validation gate (the primary verification target for this phase). Neither was deferred to a successor phase. Both are recorded as Deviations with `pre_approved: true, budget_counted: false`.

## Acceptance Reasoning

### (a) Per-edit verbatim citation

**`site/composer.json`** — Pre-edit: no `opis/json-schema` entry. Post-edit: `"opis/json-schema": "^2.4"` present in `require` block.

**Plugin `composer.json`** — Pre-edit: `require` had 3 entries (php, symfony/yaml, wpce-core). Post-edit: 4 entries, including `"opis/json-schema": "^2.4"`.

**`AdminPages.php` — $fieldTypeLoadErrors property** — New `private array $fieldTypeLoadErrors = []` placed alongside `$fieldTypesCache`. Inline comment documents the three-shape discriminator contract (parse / schema / collision).

**`AdminPages.php` — scanFieldTypesDirectory()** — Signature now accepts optional `?\Opis\JsonSchema\Validator $validator = null`. Returns `['results' => ..., 'errors' => ...]` tuple. Three error paths (parse exception, non-array, schema validation failure). Results keyed by handle string (not integer-indexed flat array as before).

**`AdminPages.php` — buildSchemaValidator()** — New private method. Reads `dirname(__DIR__) . '/schemas/field-type.schema.json'`, decodes, overrides `$id` to absolute URI, registers with `SchemaResolver`, wraps in `SchemaLoader`, returns `Validator`.

**`AdminPages.php` — loadFieldTypes()** — Resets `$this->fieldTypeLoadErrors = []` before sweep. Builds validator once via `buildSchemaValidator()`. Passes validator to both `scanFieldTypesDirectory()` calls. Unpacks `['results', 'errors']` from each scan. Appends errors to `$this->fieldTypeLoadErrors`. Emits collision warning AND collision error-envelope per colliding handle.

**`AdminPages.php` — renderFieldTypeLoadErrors()** — New public method. `sanitize_key` + `wp_unslash` page check against 3-slug whitelist (matching `ConfigFormHandler::renderAdminNotice` shape exactly). Calls `loadFieldTypes()`. Iterates `$this->fieldTypeLoadErrors` and renders one `notice-error is-dismissible` div per entry. All interpolated values wrapped with `esc_html()`. File paths shortened with `wp_basename()`.

**`wp-component-editor.php`** — Pre-edit: last admin_notices hook was `$configFormHandler->renderAdminNotice`. Post-edit: `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])` on the immediately following line.

**`AdminPagesFieldTypeLoaderTest.php`** — New file with 6 test methods (test_loadFieldTypes_captures_parse_failure, test_loadFieldTypes_captures_non_array_yaml, test_loadFieldTypes_captures_schema_validation_failure, test_loadFieldTypes_captures_collision, test_loadFieldTypes_skips_malformed_premium_yaml, test_loadFieldTypes_returns_empty_errors_for_clean_load).

### (b) Validation gate

- `npm run type-check`: exit 0 (no TypeScript errors — PHP-only changes, TS unaffected)
- `npm run lint`: exit 0 (no ESLint errors)
- `make test SITE=premium`: exit 0
  - Free suite: 459 tests, 1450 assertions, 1 skipped (pre-existing), 0 errors
  - Premium suite: 243 tests, 1321 assertions, 0 errors

### (c) Screen-gate parity with ConfigFormHandler::renderAdminNotice

`ConfigFormHandler::renderAdminNotice()` extracts the page via:
```php
$pageParam = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
if (!in_array($pageParam, $configPages, true)) { return; }
```

`AdminPages::renderFieldTypeLoadErrors()` uses `sanitize_key` (which is tighter than `sanitize_text_field` for slug values, and confirmed correct for these slug comparisons) and otherwise mirrors the same pattern. The three slugs `['wce-config', 'wce-config-content-types', 'wce-config-edit']` are verified against `AdminPages::registerMenu()`.
