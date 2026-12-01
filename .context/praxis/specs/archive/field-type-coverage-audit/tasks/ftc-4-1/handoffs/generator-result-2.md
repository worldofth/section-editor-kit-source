# Generator Result — ftc-4-1 (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with two findings — one medium (spy-present-but-never-asserted in `test_loadFieldTypes_captures_collision`) and one low (`sanitize_key` vs `sanitize_text_field` divergence). The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 (Medium) — `test_loadFieldTypes_captures_collision` sets up `collisionWarningsEmitted` spy but never asserts it

Added two assertions immediately after the existing collision error-envelope assertions in `AdminPagesFieldTypeLoaderTest.php`:

```php
// Verify the existing cross-plugin warning channel is still fired (wp-cross-plugin-hook-contract).
$this->assertCount(1, $this->adminPages->collisionWarningsEmitted, 'emitCollisionWarning must fire for collision');
$this->assertSame('my-field', $this->adminPages->collisionWarningsEmitted[0], 'emitCollisionWarning must receive the colliding handle');
```

This fulfils the `wp-cross-plugin-hook-contract` obligation that the generator's iter-1 acceptance reasoning claimed was verified but was not. The PHPUnit assertion count for the test file increased from 26 to 28 (confirmed via `--testdox` run).

### F2 (Low) — `renderFieldTypeLoadErrors` uses `sanitize_key` instead of `sanitize_text_field`

Changed line 738 of `AdminPages.php` from:

```php
$page = isset($_GET['page']) ? sanitize_key((string) wp_unslash($_GET['page'])) : '';
```

to:

```php
$page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
```

This aligns exactly with `ConfigFormHandler::renderAdminNotice()`'s canonical pattern (which the task prompt explicitly required be mirrored byte-for-byte). The `(string)` cast is redundant alongside `wp_unslash()` and is removed in the process — `sanitize_text_field` receives a string as `wp_unslash()` always returns one.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` | F1: Added two `collisionWarningsEmitted` assertions to `test_loadFieldTypes_captures_collision` |
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | F2: Changed `sanitize_key` → `sanitize_text_field` in `renderFieldTypeLoadErrors()` page check |

## No Changes to Other Files

All other files from the iter-1 deliverable (`site/composer.json`, plugin `composer.json`, plugin `composer.lock`, `wp-component-editor.php`, remaining AdminPages.php changes) are unchanged. See `generator-result-1.md` lines 15–26.

## Validation Gate

After both fixes:

- `make test` (premium + free suites): OK — 243 tests, 1321 assertions (premium), all 6 AdminPagesFieldTypeLoaderTest tests pass
- `AdminPagesFieldTypeLoaderTest --testdox`: 6 tests, **28 assertions** (up from 26 in iter-1; the two new `collisionWarningsEmitted` assertions are exercised)

## Deviations

None. Both fixes are surgical one-site edits fully anticipated by the evaluator's findings.

## Coordination notes

None. See `generator-result-1.md`.

## Lessons Applied

**`wp-cross-plugin-hook-contract` (weight 3)** — The iter-1 handoff claimed this obligation was verified by `test_loadFieldTypes_captures_collision`. The evaluator's F1 finding exposed that the spy was present but the test body never read it. The iter-2 fix completes the verification: both `assertCount` and `assertSame` now confirm `emitCollisionWarning` fires with the colliding handle. No structural changes to `AdminPages.php` were needed — the production code was already correct.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — Not triggered in this iteration. Both fixes are confined to the test file and the single-line sanitize function in AdminPages.php. Carry-forward from `generator-result-1.md` lines 44–48.
