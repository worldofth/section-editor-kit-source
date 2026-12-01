# Review Fix Result: Full-Spec Review (Iteration 1)

## Execution Path: Inline Fix

## Approved Scope

From human-decision-result-1:
- **M2**: Fix switch field bool-to-string coercion on load direction
- **M1**: Deferred to next spec
- **M3**: Deferred to next spec
- **Lesson**: Increase `acceptance-criteria` weight from 2 to 3
- **Templates**: No action needed (already applied during phase reviews)

## Changes Made

### M2 Fix: Switch field bool-to-string coercion on load (config-to-editor) direction

**File**: `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`

Two changes:

1. **`triggersPreviewRefresh` (line 569)**: Changed from `$field['triggersPreviewRefresh'] ? true : false` to `$field['triggersPreviewRefresh'] ? 'true' : 'false'`. This converts the boolean from YAML config into the string format expected by the React switch field.

2. **`setEditorBoolOpt` method (line 912-917)**: Changed from `(bool)$value` to `$this->toBool($value) ? 'true' : 'false'`. This affects all type-specific boolean options loaded into the editor (`rangeDual`, `selectMultiple`, `selectSearchable`, `buttonGroupMultiple`, `colorSwatchesOnly`, `colorFreeform`, `iconSearchable`, `tabsShowTitle`, `repeaterCollapsible`, `mapReverseGeocode`, `taxonomyMultiple`). All of these map to switch fields in the meta-config YAML and need string values for correct initialization and showWhen matching.

The save direction was already correct -- `setBoolOpt` calls `toBool()` which handles string `"true"`/`"false"` back to boolean. Round-trip fidelity is preserved.

### Lesson Weight Update

**File**: `.claude/lessons/index.yaml`

Changed `acceptance-criteria` weight from 2 to 3 (established). Justified by 5 prescriptions across the config-editor spec with 4 clean applications and the one gap (ce-2-1) being exactly the scenario it was designed to prevent.

## Validation Results

| Check | Status |
|-------|--------|
| `make test` | PASS (286 tests, 717 assertions) |
| `npm run type-check` | PASS |
| `npm run lint` | PASS (0 errors, 2 pre-existing warnings) |
| `npm run build` | PASS |

## Next Action

Proceed to `ce-final` (spec completion).
