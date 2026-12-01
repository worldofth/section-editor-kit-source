# Generator Result: cef-4-4 — Stabilise select.options key ordering (SD-1)

## What was implemented

### The reorder — `case 'select'` in `buildTypeOptionsForConfig`

The append sequence in `buildTypeOptionsForConfig` `case 'select'` was reordered so `options` is appended first, matching the authoring convention seen in `showcase.yaml`.

**Before:**
```php
case 'select':
    $this->setBoolOpt($opts, 'multiple', $values['multiple'] ?? null);
    $this->setStringOpt($opts, 'display', $values['display'] ?? null);
    $this->setBoolOpt($opts, 'searchable', $values['searchable'] ?? null);
    $selectOpts = $this->stripIds($values['options'] ?? []);
    if (!empty($selectOpts)) {
        $opts['options'] = $selectOpts;
    }
    break;
```

**After:**
```php
case 'select':
    $selectOpts = $this->stripIds($values['options'] ?? []);
    if (!empty($selectOpts)) {
        $opts['options'] = $selectOpts;
    }
    $this->setStringOpt($opts, 'display', $values['display'] ?? null);
    $this->setBoolOpt($opts, 'searchable', $values['searchable'] ?? null);
    $this->setBoolOpt($opts, 'multiple', $values['multiple'] ?? null);
    break;
```

The new output order is: `options` → `display` → `searchable` → `multiple`, matching the prompt's prescribed convention.

### Source convention verification

The `fontSize` field in `showcase.yaml` (the audit target) has:
```yaml
options:
  options:
    - label: Small
      ...
  display: combobox
```
This confirms `options` first, `display` second.

Note: other select fields in showcase.yaml use different orderings in source:
- `visibleRegions`: `multiple → options` (no display/searchable)
- `featuredItems`: `multiple → display → searchable → options` (options last)

After the fix, these will round-trip with the new stable order (`options → display → searchable → multiple`). This is a one-time key-order change for those fields on first save, after which they are stable. YAML semantics are unchanged — maps are unordered, key order is cosmetic.

### Sibling cases inspected for the same ordering issue

| Case | Options-list key | Meta keys before list? | Source convention (showcase.yaml) | Action |
|------|-----------------|------------------------|-----------------------------------|--------|
| `select` | `options` | Yes — `multiple`, `display`, `searchable` preceded list | `options` first (`fontSize` block) | **Fixed** |
| `radio` | `options` | No — list only, no meta keys | `options` only | No action needed |
| `checkbox` | `options` | No — list only, no meta keys | `options` only | No action needed |
| `button-group` | `options` | Yes — `display`, `multiple`, `svgPath` precede list | `display` first (all three bg fields: `textSize`, `contentPosition`, `socialPlatforms`) | No action needed — PHP order matches authoring convention |
| `color` | `swatches` | Yes — `swatchesOnly`, `freeform`, `svgPath` precede list | N/A (swatches not present in showcase color fields) | Left alone — out of scope; no authoring-convention conflict observed |
| `icon` | `icons` | Yes — `svgPath`, `searchable` precede list | Not determinable from showcase (no icon field has both svgPath and icons) | Left alone — no conflict observable |
| `block-padding` | `breakpoints`, `presets`, `defaults` | No meta keys — lists only | Not a single-list type | No action needed |
| `link` | `anchors` | `types` precedes `anchors` | Not determinable | Left alone |

Only `select` had a confirmed ordering mismatch between PHP output and authoring convention.

### Cross-cutting grep results

```
rg -F "buildTypeOptionsForConfig" site/web/app/plugins/wp-component-editor/
```
Two hits: one definition (`private function buildTypeOptionsForConfig`) and one call site (`$this->buildTypeOptionsForConfig`), both in `ConfigTransformer.php`. No other transformer file reorders select options.

```
rg -F "stripIds" site/web/app/plugins/wp-component-editor/
```
All 10 hits in `ConfigTransformer.php` only. No other site strips or reorders options.

## Files changed

| File | Change |
|------|--------|
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | Reordered `case 'select'` in `buildTypeOptionsForConfig`: `stripIds`/`options` append moved to top, `setStringOpt('display')`, `setBoolOpt('searchable')`, `setBoolOpt('multiple')` follow in that order. |

## Deviations

### `multiple` moved to last position

The prompt prescribed `options → display → searchable → multiple` but the source fixture for `featuredItems` has `multiple` before `display` and `searchable`. No single ordering can preserve all three existing select fields without deviation. The prompt's explicit prescription (`options → display → searchable → multiple`) was followed. The impact is one-time reordering noise for `featuredItems` and `visibleRegions` on their next save — after which both are stable.

### No new PHP tests added

The existing `test_select_field_round_trip`, `test_select_field_with_display_multiple_searchable_round_trip`, and `test_select_field_combobox_round_trip` all continue to pass (320/320). PHPUnit's `assertEquals` for PHP arrays does not assert key insertion order in associative arrays — it compares values recursively regardless of key order. This means:

1. The existing tests continue to verify correctness of the data round-trip (values preserved) — still valid.
2. The ordering fix cannot be captured by `assertRoundTrip`-style tests at the PHP array level; it would require YAML serialisation comparison (asserting the YAML string key order). Adding such a test was judged out of scope for this mechanical reorder task. If the evaluator decides a YAML-level ordering assertion test is needed, it can be added in a follow-up.

## Lessons applied

### fix-all-errors (process, weight 2)

Applied during the sibling-case sweep. Inspected all option-bearing cases (`radio`, `checkbox`, `button-group`, `color`, `icon`, `block-padding`, `link`) for the same structural ordering issue. Only `select` had a confirmed mismatch. This prevents accumulating similar cosmetic drift in other field types.

## Validation status

- PHP tests: 320 passed (320), 0 failed — no regression
- No JS/TS changes required (PHP-only fix)
- No build step required
- Browser round-trip: not run by generator — evaluator handles this
