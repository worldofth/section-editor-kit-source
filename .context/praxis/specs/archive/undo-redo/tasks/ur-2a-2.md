---
id: ur-2a-2
title: Guard mount-time onChange from generating history patches
phase: 2.5
status: passed
complexity: 15min
dependencies: [ur-2a-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Address review finding L3 from the Phase 2 review. BlockPaddingField emits `onChange` during mount when `!value && defaults?.length`, which would generate a spurious patch when Phase 4 introduces Immer-based change tracking. Any mount-time initialization should be distinguishable from user-initiated edits.

### BlockPaddingField mount-time emission

In `src/components/fields/BlockPaddingField.tsx` at the `useEffect` that calls `onChange(toExternalEntries(entries))` when `!value && defaults?.length`: this fills in default entries on first render. After ur-2a-1 normalizes empty values to `null` (instead of `''`), this effect triggers when `value === null` and defaults exist. The onChange call will flow through `updateField` in the data layer, which in Phase 4 will generate an Immer patch — creating a spurious "user changed block-padding" history entry on mount.

The fix: rather than emitting defaults via `onChange` at mount time, integrate defaults into `createEmptyValues` in `sectionsDataLayer.ts`. When a `block-padding` field has `options.defaults`, use those defaults (as an array of entry objects) as the initial value instead of `[]`. This moves initialization from the component layer to the data layer, so defaults are part of the baseline state rather than a "change" that arrives after mount.

If `options.defaults` is not accessible at the `createEmptyValues` level (it depends on the field config shape), an alternative is to add a lightweight `isInitializing` ref guard in BlockPaddingField that suppresses the first onChange emission. Phase 4's `updateField` callback would not distinguish this — the suppression happens at the component level so the data layer never sees the change.

### Audit other compound fields

Review all 9 compound fields for similar mount-time `onChange` patterns:
- `BlockPaddingField.tsx` — known (defaults fill)
- `AddressField.tsx` — check for mount-time geocoding callbacks
- `LocationField.tsx` — check for bidirectional sync on mount
- `LinkField.tsx`, `ImageField.tsx`, `FileField.tsx`, `GalleryField.tsx`, `MapField.tsx`, `RepeaterField.tsx` — quick scan

Document any other mount-time emissions found and apply the same guard pattern.

### Files to examine
- `src/components/fields/BlockPaddingField.tsx:51-58` (defaults useEffect)
- `src/lib/sectionsDataLayer.ts:370-372` (createEmptyValues repeater/block-padding branch)
- All compound field components for mount-time onChange patterns

### Testing considerations
- Verify BlockPaddingField with defaults no longer emits onChange on mount (or that the emission is suppressed)
- Verify BlockPaddingField without defaults still initializes correctly
- Verify the default entries are present in createEmptyValues output if that approach is used
- Existing BlockPaddingField tests should continue passing
