# Feature: Undo/Redo & Change Tracking

## Problem Statement

The editor currently has no change tracking, undo/redo capability, or awareness of what changed between states. Users can't reverse mistakes, and the future live preview feature needs to know which sections changed since the last update. Additionally, compound fields store their structured data as JSON strings, which prevents sub-field-level addressing and makes granular undo and fine-grained change detection impossible.

This spec introduces three interrelated changes: a data model refactor that stores compound field values as real objects instead of JSON strings, a patch-based change tracking system built on Immer's `produceWithPatches`, and an undo/redo UI with keyboard shortcuts and a browsable history panel.

## Epistemic Humility

### What We Know (HIGH confidence)

The existing data layer uses Immer's `produce` for all five mutation operations (`updateField`, `addSection`, `removeSection`, `duplicateSection`, `moveSection`). Switching to `produceWithPatches` is a well-documented, zero-dependency change that automatically generates forward and inverse patches. The field audit confirmed that text-like fields fire `updateField` on every keystroke (no debouncing), making time-based coalescing at the history layer essential for usable undo steps. Selection, picker, and media fields fire discrete single events and need no coalescing. The `updateField` function already accepts `unknown` as its value parameter, so storing objects instead of strings requires no signature change at the data layer.

### What We're Assuming (MEDIUM confidence)

Immer's array patch verbosity (generating replace ops for every shifted index on splice/unshift) won't be a practical problem at this scale — section arrays are typically 5-15 items, not hundreds. The 500ms coalescing window will feel right for text input — it matches the WysiwygField's existing debounce and the planned live preview debounce, but real usage may reveal a different sweet spot. The `isTabsValue` discriminator can be replaced with a more robust approach (tag property or positive identification) without cascading breakage. Reconciliation logic will handle compound objects without significant rework since it already preserves existing values for non-children, non-tabs fields.

### What We Don't Know (Questions to resolve)

How should undo interact with section-level operations that have side effects — specifically, when undoing a `removeSection`, should the restored section get its original UUID or a new one? Original preserves identity but could conflict if the section was duplicated before removal. How will the coalescing window interact with compound fields where the user rapidly edits different sub-fields within the same compound value — each sub-field should be its own undo step, but if the user tabs between sub-fields fast enough, should those coalesce or remain separate? What's the right behavior for `setSections` (used by the dev harness to load sample data) — should it be undoable or reset the history entirely?

### How We'll Learn

The coalescing window timing will be validated during dev harness testing — the showcase config exercises text, compound, and selection fields in sequence. Section-level undo (add/remove/move/duplicate) will be validated with the existing test suite extended for round-trip undo/redo assertions. The `Field` type change impact will be discovered during the compound field refactoring — each field conversion will reveal any infrastructure assumptions about string-only values.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Immer array patch verbosity won't matter at typical section counts (5-15) | Assumed (medium confidence) | Pending | - | Section add/remove/move undo tests | - |
| A2 | 500ms coalescing window produces good undo UX for text input | Assumed (medium confidence) | Pending | - | Dev harness manual testing | - |
| A3 | isTabsValue discriminator can be replaced without cascading failures | Assumed (medium confidence) | Pending | - | Existing test suite after Phase 1 | - |
| A4 | Reconciliation handles compound objects without significant rework | Assumed (high confidence) | Pending | - | Reconciliation tests after Phase 1 | - |
| A5 | Compound field refactor can use sub-path updateField without changing EditorStateProvider interface | Assumed (high confidence) | Pending | - | First compound field conversion in Phase 2 | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Data model foundation | Expand Field type with generic CompoundValue, fix isTabsValue discriminator, update reconciliation for compound objects | pending | - | - |
| 2 | Compound field refactor | Convert all 9 compound field components from JSON-string storage to real objects with sub-path updateField calls | pending | 1 | - |
| 3 | PHP template updates | Update Blade templates and SectionRenderer to handle compound values natively, remove json_decode calls | pending | 2 | - |
| 4 | Patch infrastructure | Enable Immer patches, implement produceWithPatches in EditorStateProvider, build history manager with coalescing and ring buffer | pending | 2 | - |
| 5 | Undo/redo operations | Wire undo/redo through context, implement applyPatches, branch discard, configurable history limits | pending | 4 | - |
| 6 | UI and keyboard shortcuts | Toolbar undo/redo buttons, Ctrl+Z/Ctrl+Shift+Z shortcuts, history dropdown panel with human-readable descriptions | pending | 5 | - |
| 7 | Integration testing and polish | Cross-field integration tests, browser testing, edge case handling, dev harness validation | pending | 6 | - |

## Requirements

### Data model changes

Expand the `Field` type to include a generic compound object variant (`CompoundValue = Record<string, unknown>`) alongside the existing `string`, `Section[]`, and `TabsValue` types. Introduce a reliable discriminator to distinguish `TabsValue` from compound objects — either a tag property on `TabsValue` or a positive structural check. The infrastructure (reconciliation, validation, showWhen, tabs) should not need knowledge of specific compound shapes.

Refactor all nine compound field components to store real objects and use sub-path `updateField` calls instead of JSON serialization:

- LinkField: `{ label, type, url, page, pageTitle, anchor, target }`
- BlockPaddingField: array of `{ breakpoint, start, end }` entries
- RepeaterField: array of `{ [fieldHandle]: value }` entry objects
- AddressField: `{ formatted, lat, lng, placeId }`
- MapField: `{ lat, lng, address? }`
- LocationField: `{ formatted, lat, lng, placeId? }`
- ImageField: `{ id, url, alt, thumbnail }`
- FileField: `{ id, url, filename, mime, filesize, icon }`
- GalleryField: array of `{ id, url, alt, thumbnail }` objects

Update reconciliation to handle compound object values correctly — preserve compound objects as-is for matching fields, move to lostValues when fields are removed from config.

Remove `json_decode` calls from Blade templates where compound values were previously double-encoded.

### Change tracking

Enable Immer patches via `enablePatches()` at app startup. Wrap mutation operations in `EditorStateProvider` with `produceWithPatches` to capture patches and inverse patches for every state change. Store patch history in a bounded ring buffer with a configurable limit (env variable, default 20 for dev, 100-250 for production).

Implement coalescing logic that merges consecutive patches sharing the same field path within a 500ms window. Coalescing breaks on: different field path, timeout expiry, or section-level operations (add/remove/move/duplicate). For compound fields, the full sub-path (not just the parent field path) determines coalescing identity, so editing different sub-fields within the same compound value produces separate undo steps.

Expose a "dirty sections since watermark" API that external consumers (the future live preview spec) can query to determine which sections have been affected since a given point in the history.

### Undo/redo operations

Apply inverse patches for undo and forward patches for redo via Immer's `applyPatches`. Maintain a pointer into the history stack — undo decrements, redo increments. On new edit after undo, discard entries after the current pointer (standard branch discard — the user can undo and redo freely, but a new edit while in an undone state discards the forward history). Expose `undo()`, `redo()`, `canUndo`, and `canRedo` through the editor context.

### UI

Undo/redo buttons in the editor toolbar, visually disabled when `canUndo`/`canRedo` is false. Keyboard shortcuts: Ctrl+Z (undo) and Ctrl+Shift+Z (redo) on Windows/Linux, Cmd+Z and Cmd+Shift+Z on Mac. History dropdown panel accessible from the toolbar showing all entries with human-readable descriptions (e.g., "Changed heading in Hero Section", "Added CTA section", "Removed showcase"). Clicking an entry navigates to that point by applying patches forward or inverse patches backward as needed.

## Architecture Overview

The system builds on the existing Immer-based data layer. The five mutation operations in `sectionsDataLayer.ts` already use `produce` to return new immutable state. Switching to `produceWithPatches` at the `EditorStateProvider` boundary captures forward and inverse patches automatically for every state change, with zero new dependencies (Immer is already installed at v11).

The data model change makes compound fields first-class objects in `Section.values`. Instead of storing `'{"label":"Click","url":"https://..."}'` as a string, a link field stores `{ label: "Click", url: "https://..." }` as a real object. This makes sub-field paths like `[0, 'callToAction', 'label']` valid for `updateField`, so Immer patches naturally capture sub-field-level changes. The `Field` type gains a generic `CompoundValue = Record<string, unknown>` variant — no specific shape coupling at the infrastructure level.

The history manager is a standalone module that receives patches from EditorStateProvider, applies coalescing rules, and maintains the bounded history stack. It exposes undo/redo operations and a watermark-based dirty query API. The UI components (toolbar buttons, keyboard shortcuts, history panel) consume the history state through the editor context.

**Alternative considered:** keeping JSON-stringified storage and adding metadata to `onChange` calls so the history layer could distinguish sub-field changes. Rejected because it would require every compound field to manually annotate changes, Blade templates would still need `json_decode`, and the live preview would lose sub-field granularity for dirty tracking.

**Alternative considered:** snapshot-based undo (storing full state copies). Rejected because research confirmed no major application uses pure snapshots — all use delta/patch tracking. Snapshots consume significantly more memory (benchmarks show ~11.8MB vs 0.32MB for 100 edits on a 100KB object) and don't provide the change-granularity needed for the live preview's dirty-section detection.

## Data Models

### Expanded Field type

```typescript
// New compound value type — generic, no shape coupling
export type CompoundValue = Record<string, unknown>

// Expanded Field union
export type Field = string | Section[] | TabsValue | CompoundValue
```

The infrastructure distinguishes between these variants using: `typeof value === 'string'` for primitives, `Array.isArray(value)` for Section arrays, and a discriminator (tag property or positive check) to separate `TabsValue` from `CompoundValue`.

### History entry

```typescript
interface HistoryEntry {
  patches: Patch[]               // Immer forward patches
  inversePatches: Patch[]        // Immer inverse patches
  description: string            // Human-readable label
  timestamp: number              // For coalescing window checks
  coalescingKey: string          // Full field path string for grouping
  affectedSectionIndices: number[] // For live preview dirty tracking
}
```

### History state

```typescript
interface HistoryState {
  entries: HistoryEntry[]
  pointer: number                // Current position (-1 = no history)
  canUndo: boolean
  canRedo: boolean
}
```

### History manager configuration

```typescript
interface HistoryConfig {
  maxEntries: number             // Ring buffer limit (env-configurable)
  coalesceWindowMs: number       // Default 500ms
}
```

## Testing Strategy

Unit tests for the history manager covering coalescing (same-path merging, window expiry, cross-path separation), ring buffer limits (oldest entry discard at capacity), branch discard (new edit after undo clears forward entries), and undo/redo round trips (apply inverse, reapply forward, verify state equality).

Unit tests for compound field data model changes covering store-object/retrieve-object cycles, reconciliation with compound values (preserve on match, move to lostValues on config removal, restore from lostValues on config return), and the `TabsValue` vs `CompoundValue` discriminator to prevent false positives.

Integration tests for undo/redo across field types: text input coalescing (typing "hello" produces one undo step), selection field discrete steps, compound field sub-field independence (changing link label and link URL are separate undo steps), section-level operations (add, remove, duplicate, move) round-trip through undo/redo with full data preservation.

PHP tests to verify Blade templates consume compound values without `json_decode` — section renderer passes compound objects as nested associative arrays to templates.

Browser testing via the dev harness to verify keyboard shortcuts (Ctrl+Z, Ctrl+Shift+Z), toolbar button enable/disable states, and the history panel dropdown navigation. Use the Field Showcase section to exercise all field types through undo/redo sequences.

## Acceptance Criteria

All existing tests continue to pass after the `Field` type expansion and compound field refactoring. Undo/redo correctly reverses and reapplies every mutation type (`updateField`, `addSection`, `removeSection`, `duplicateSection`, `moveSection`). Text input produces coalesced undo steps — typing a word is one step, not one per character. Compound field sub-field changes are individually undoable — changing the label in a link field and changing the URL are separate undo entries. History respects the configured limit, discarding oldest entries when full. Branch discard works correctly — editing after undo clears redo entries, but undo followed by redo without editing preserves the full history. Keyboard shortcuts work on both Mac (Cmd) and Windows/Linux (Ctrl). History panel shows human-readable descriptions and allows click-navigation to any point. Blade templates render compound field values without `json_decode`. Dev harness exercises all field types through undo/redo without errors.

## Review Triggers

- After Phase 1 completes (reality-test the Field type expansion and discriminator change against existing tests)
- After Phase 2 completes (validate compound field refactor hasn't broken field behavior or data persistence)
- When 3+ tasks deviate from plan
- If Immer array patch verbosity causes problems for section operations
- If the 500ms coalescing window feels wrong during manual testing
- User request
