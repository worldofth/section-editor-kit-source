## Session 9 - 2026-03-06T17:00:00Z RETRY (Attempt 2/3)

### Task: ur-2a-2 - Guard mount-time onChange from generating history patches
**Status**: passed
**Complexity**: 15min
**Previous attempts**: 1
**Last failure**: Type-check failed because `BlockPaddingEntry[]` was not assignable to the `Field` type union, requiring explicit mapping to `Record<string, unknown>[]`.

### What was different this time

The first attempt moved default initialization into `createEmptyValues` but returned `options.defaults` directly as the initial value. The TypeScript compiler rejected this because `BlockPaddingEntry[]` (with its specific `side` and `value` properties) does not satisfy the `Field` type union which expects `Record<string, unknown>[]` for array values. The fix was to map each default entry through a spread into `Record<string, unknown>`, which satisfies the type constraint while preserving the runtime data.

### Root cause analysis

The failure stemmed from treating `BlockPaddingEntry` (a typed interface with known keys) as interchangeable with the generic record type that `createEmptyValues` returns. The `Field` type is a union of primitives, strings, arrays of records, and other shapes. Returning a narrowly-typed array does not widen automatically to `Record<string, unknown>[]` in TypeScript's structural type system because the array's element type must itself be assignable. The `.map(d => ({ ...d }) as Record<string, unknown>)` pattern explicitly widens each entry.

### What was done

This task addressed review finding L3 from the Phase 2 review. BlockPaddingField was emitting `onChange` during its mount-time `useEffect` when `!value && defaults?.length`, which would create a spurious history patch once Phase 4 introduces Immer-based change tracking via `produceWithPatches`. The fix moves default initialization to the data layer so the component never needs to push defaults back up.

In `src/lib/sectionsDataLayer.ts`, the `createEmptyValues` function now handles `block-padding` as a separate case from `repeater` and `gallery`. When a block-padding field has `options.defaults` configured with entries, those defaults are copied as the initial value using `.map(d => ({ ...d }) as Record<string, unknown>)` rather than producing an empty array. This means the data layer provides the correct initial state from the start.

In `src/components/fields/BlockPaddingField.tsx`, the `onChange(toExternalEntries(entries))` call was removed from the `isFirstRender` guard inside the value-sync `useEffect`. The component still renders defaults in the UI via `toInternalEntries`, but since the data layer already has them, there is no need to emit them back.

An audit of all 9 compound fields confirmed that only BlockPaddingField had this mount-time onChange pattern. The other 8 fields (LinkField, ImageField, FileField, GalleryField, AddressField, MapField, LocationField, RepeaterField) all use `internalChange` refs to properly guard against first-render emissions.

### Decisions Made

- Chose to move initialization to `createEmptyValues` rather than adding a guard flag in the component, because the data layer is the canonical owner of initial state and this approach eliminates the problem at its source rather than suppressing its symptom.
- Used explicit `.map(d => ({ ...d }))` widening rather than a type assertion on the array, because per-element spreading creates fresh objects (avoiding shared references to config data) while also satisfying the type system.

### Validations

- Type-check: PASS
- Tests: PASS (1097 tests, 76 files)

### Issues encountered and fixed

- Type-check failure on attempt 1: `BlockPaddingEntry[]` not assignable to `Field`. Fixed by mapping defaults through `({ ...d }) as Record<string, unknown>` to satisfy the `Field` union type while creating fresh copies.

### Learnings

- The `Field` type union requires careful widening when returning typed arrays from `createEmptyValues`. Any future field type that seeds defaults in the data layer will need the same `Record<string, unknown>` mapping pattern.
- Mount-time `onChange` emissions are a latent hazard for patch-based change tracking. The audit confirmed this was an isolated case, but it is worth checking whenever a new compound field is added.

### Next action

- Proceed to Phase 3 tasks for introducing Immer-based change tracking, now that all compound fields have clean mount behavior.

---
