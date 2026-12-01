# Evaluator Result: cef-4-4 — Stabilise select.options key ordering (SD-1)

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

# Browser Checkpoints
browser_checkpoints:
  - description: "Navigate to showcase.yaml config editor and verify it loads"
    status: passed
    screenshot: ".claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/screenshots/checkpoint-01-editor-loaded.png"

  - description: "Click Save Config and verify redirect to ?page=wce-config&notice=saved"
    status: passed
    screenshot: ".claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/screenshots/checkpoint-02-save-success.png"

  - description: "SD-1 verification — fontSize select options key precedes display: combobox in post-save output"
    status: passed
    screenshot: ".claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/screenshots/checkpoint-02-save-success.png"

  - description: "Prior-fix regression check — DL-1/DL-2/DL-3/DL-4/SD-2a all absent from diff"
    status: passed
    screenshot: ".claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/screenshots/checkpoint-02-save-success.png"

# Verdict
verdict: pass
iteration: 1
```

---

## Phase 1: PHP Test Output (verbatim)

```
cd docker && docker-compose exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit"
PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
PHP Notice:  Function wp_is_block_theme was called <strong>incorrectly</strong>. This function should not be called before the theme directory is registered. Please see <a href="https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/">Debugging in WordPress</a> for more information. (This message was added in version 6.8.0.) in /var/www/html/web/wp/wp-includes/functions.php on line 6131
Installing...
Running as single site... To run multisite, use -c tests/phpunit/multisite.xml
Not running ajax tests. To execute these, use --group ajax.
Not running ms-files tests. To execute these, use --group ms-files.
Not running external-http tests. To execute these, use --group external-http.
PHPUnit 9.6.34 by Sebastian Bergmann and contributors.

PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
.
Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
.
Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
.........................................PHP Deprecated:  strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374
PHP Deprecated:  str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
.
Deprecated: strpos(): Passing null to parameter #1 ($haystack) of type string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 7374

Deprecated: str_replace(): Passing null to parameter #3 ($subject) of type array|string is deprecated in /var/www/html/web/wp/wp-includes/functions.php on line 2196
...................  63 / 320 ( 19%)
............................................................... 126 / 320 ( 39%)
............................................................... 189 / 320 ( 59%)
............................................................... 252 / 320 ( 78%)
............................................................... 315 / 320 ( 98%)
.....                                                           320 / 320 (100%)

Time: 00:01.394, Memory: 24.00 MB

OK (320 tests, 1107 assertions)
```

---

## Phase 2: Browser Round-Trip Analysis

### SD-1 Verification (fontSize select)

Post-save `showcase.yaml` at the `fontSize` field (lines 108–120):

```yaml
  - label: 'Font Size'
    handle: fontSize
    type: select
    description: 'Combobox — select a preset size or type a custom CSS value'
    options:
      options:
        - label: Small
          value: 14px
        - label: Medium
          value: 16px
        - label: Large
          value: 20px
      display: combobox
```

**Result**: `options` (the list) appears before `display: combobox`. SD-1 is fixed.

### Sibling Select Regression Check

All three select fields in the post-save output follow the new stable order (`options → display → searchable → multiple`):

- **layoutStyle**: `options` only — unchanged.
- **visibleRegions**: `options` first, then `multiple: true` — was `multiple → options` in source. One-time reordering as documented in generator handoff.
- **featuredItems**: `options` first, then `display: transfer`, `searchable: true`, `multiple: true` — was `multiple → display → searchable → options` in source. One-time reordering as documented.
- **fontSize**: `options` first, then `display: combobox` — SD-1 fixed.
- **linkType** / **linkPage** (showWhen selects): `options` only — unchanged.
- **socialLinks.platform** (repeater nested select): `options` only — unchanged.

The one-time reordering for `visibleRegions` and `featuredItems` is expected, documented in the generator handoff, and stable on subsequent saves. YAML semantics are unaffected.

### Prior-Fix Regression Check

| Fix | Status |
|-----|--------|
| DL-1 — featureList.sections inline objects (cef-4-1) | No regression — sections block preserved intact |
| DL-2 — featureList.multiple (cef-4-2) | No regression — `multiple: true` present |
| DL-3 — sectionId hidden field (cef-4-3) | No regression — `type: hidden` present |
| DL-4 — socialLinks.fields populated (cef-4-1) | No regression — fields sequence populated |
| SD-2a — socialLinks `{  }` (cef-4-1) | No regression — not present in diff |

### Expected Drifts Observed (Out of Scope)

- Quote normalisation (single-quoting string values) — cosmetic, out of scope
- Comment loss and blank-line removal — cosmetic, out of scope
- `_id` stripping — not observed (no `_id` keys in source fixture)
- SD-2b (`{  }` empty arrays) — not observed in this diff; will be addressed by cef-4-5

---

## Phase 3: Qualitative Code Review

### Diff Scope

The cef-4-4 change is confined to 4 line deletions + 4 line insertions in `case 'select'` within `buildTypeOptionsForConfig` in `ConfigTransformer.php`. No other file was modified.

### Task-Specific Dimensions

**Surgical change**: Confirmed. The diff moves the `stripIds`/`options` append to the top of `case 'select'` and reorders `setStringOpt('display')`, `setBoolOpt('searchable')`, `setBoolOpt('multiple')` to follow. No structural changes beyond the prescribed reorder.

**Sibling cases**: The generator handoff explicitly documents inspection of all option-bearing cases (radio, checkbox, button-group, color, icon, block-padding, link) with per-case findings. Only `select` had a confirmed authoring-convention mismatch. `button-group` was noted as already matching convention (`display` first, matching source). This is thorough and acceptable.

**No barrel files added**: Confirmed — PHP-only change.

**Test coverage**: Existing `test_select_field_round_trip`, `test_select_field_with_display_multiple_searchable_round_trip`, and `test_select_field_combobox_round_trip` continue to pass. PHPUnit `assertEquals` on PHP associative arrays does not assert key insertion order; the tests verify data correctness, not YAML serialisation order. The generator correctly identifies the browser round-trip as the load-bearing check for ordering. No new YAML-level ordering assertion test was added — this is acceptable given the task scope.

**Deviation — `multiple` moved to last**: Documented explicitly in the generator handoff. The prompt's prescribed order (`options → display → searchable → multiple`) was followed. The impact is one-time cosmetic reordering for `visibleRegions` and `featuredItems` on their next save.

### Verdict

No qualitative issues found. All checks pass. Verdict: **pass**.
