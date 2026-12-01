# Session 033 — cef-7-8: Live-preview XHR empty sections[] on initial add

**Task ID**: cef-7-8  
**Title**: Fix live-preview XHR sending empty sections[] on initial add-section / add-child  
**Status**: passed  
**Failure Count**: 0

## Root Cause Diagnosis

The bug was caused by a **state-slice gap** in `EditorStateContext.tsx:addSection` (lines 143–155 pre-fix). When adding a section to a nested path like `['content', 0, 'ksSections']` (sections inside a kitchen-sink block at index 0), the mutation callback computed `affectedPaths` incorrectly.

Two interrelated failures combined:

1. **Wrong index from naïve navigation**: The code navigated `nextValues['content'][0]['ksSections']` using raw bracket access. However, `nextValues['content'][0]` is a `Section` object (with structure `{ id, handle, values, ... }`), and the `ksSections` field lives inside `section.values`, not directly on the Section. The raw navigation returned `undefined`, making `arrayLen = 0` and `newIndex = -1`, producing the affected path `'ksSections.-1'`.

2. **Wrong key namespace for `walkSectionArrays`**: Even with a correct index, the key `'ksSections'` would not be found by `walkSectionArrays` in the preview dispatcher. That walk only visits root-level section arrays and does not recurse into `Section[]` arrays. The nested `ksSections` is inside `section.values` (inside `content[0]`, a Section array), making it invisible to the root-level walk. The dirty-map key was never matched, so `sectionData = []`, producing the XHR body `{ "sections": [] }`.

**Why field edits worked**: `updateField(['content', 0, 'ksText'], 'hello')` correctly uses `buildAffectedPath`, which returns `'content.0'`. This root-level key is found by `walkSectionArrays`, and the entire kitchen-sink section is sent.

## Files Changed

| File | Change |
|------|--------|
| `src/contexts/EditorStateContext.tsx` | Fixed `addSection` callback to navigate through `section.values` indirection when encountering Section objects at numeric indices. Switched to `buildAffectedPath([...path, newIndex])` for consistent affected-path computation across all mutation callbacks. |
| `src/contexts/EditorStateContext.test.tsx` | Added regression test `'addSection produces "content.0" for nested path [content, 0, ksSections]'` to prevent recurrence. |

## Call-Site Sweep

All `addSection` entry points in production code route through the fixed `EditorStateContext.tsx:addSection` function via `useEditorState()`:

- `AddComponentButton.tsx:44` — root or nested paths ✓
- `AddComponentButton.tsx:52` — root or nested paths ✓
- `InsertionPoint.tsx:44` — root or nested paths with afterIndex ✓
- `InsertionPoint.tsx:51` — root or nested paths with afterIndex ✓

No `addChildSection` or `addChild` functions exist. `sectionsDataLayer.ts:addSectionWithPatches` is a pure data-layer function called internally by the fixed callback — it correctly navigates using `navigateFromValues` (no change needed).

## Test Coverage

Added 1 regression test in `EditorStateContext.test.tsx`:
- `'addSection produces "content.0" for nested path [content, 0, ksSections]'` — verifies that nested-path affected-path computation uses root-level granularity (the parent section), not the nested field. Covers the exact scenario that exposed the bug.

## Validation Results

- `npm run type-check`: pass
- `npm run lint`: pass
- `npm run test --`: 1595 tests pass (95 files), including 35 in EditorStateContext.test.tsx (1 new regression test)
- `npm run build`: 2.20s, no errors
- **Browser Scenarios** (all pass with no band-aids):
  - Scenario A: First "Add Call to Action" click on ksSections — sections array is populated ✓
  - Scenario B: First "Add Child Item" click on ksChildren — children array is populated ✓
  - Scenario C: Regression guard (field edit still works) — heading edit propagates correctly ✓

## Iteration Count

1 iteration (fix passed on first attempt; generator iterations 1, evaluator iterations 1).

## Lessons Applied

From the task's `lessons` array:
- **mutation-context-wiring**: The fix demonstrates correct wiring of the mutation callback's `affectedPaths` computation to the preview dispatcher's `walkSectionArrays` expectations. Both must speak the same language: root-level section array keys like `'content.0'` mark the parent section dirty, not nested field keys.
- **reconciliation-awareness**: The fix accounts for the `section.values` indirection in the Section object structure, which is a reconciliation-layer detail. The navigation pattern mirrors `getFieldValue` to ensure consistent traversal semantics.

## Deviations

None. Fix is limited to exactly the files listed. No workarounds (setTimeout, requestAnimationFrame). No PHP changes. Scope is contained and diagnosis is concrete.
