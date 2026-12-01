# Generator Result — cef-7-8: Live-preview XHR empty sections[] on initial add

## Diagnosis

**Hypothesis confirmed**: State-slice gap (Hypothesis 3).

The bug is in `EditorStateContext.tsx:addSection` at lines 143–155 (pre-fix). When `addSection` fires
for a nested path like `['content', 0, 'ksSections']` (a sections-type field inside a kitchen-sink
block at index 0 of the root `content` array), the mutation callback computed `affectedPaths`
incorrectly.

Two interrelated failures combined to produce `sections: []` in the preview XHR:

**Failure A — wrong index from naïve navigation.** The code navigated `nextValues['content'][0]['ksSections']` using raw bracket access. But `nextValues['content'][0]` is a `Section` object (`{ id, handle, values, ... }`), and `ksSections` lives inside `section.values`, not directly on the Section object. The raw navigation returned `undefined`. `arrayLen` became `0`, `newIndex` became `-1`, and the affected path became `'ksSections.-1'`.

**Failure B — wrong key namespace for `walkSectionArrays`.** Even with a correct index, the key `'ksSections'` would not be found by `walkSectionArrays` when called on the root `values` record, because `walkSectionArrays` does not recurse into `Section[]` arrays — it only visits section arrays it finds as direct property values of plain objects. The nested `ksSections` array is inside `section.values`, which is inside `content[0]` (a Section array), so it is invisible to the root-level walk. The preview dispatcher maps dirty-map keys to section indices by looking up the fieldHandle in the root-level walk results. `'ksSections'` never appeared there, so `dirtySectionIndices` was empty, `sectionData = []`, and the XHR body was `{ "sections": [] }`.

**Why field edits work**: `updateField(['content', 0, 'ksText'], 'hello')` uses `buildAffectedPath`, which returns `'content.0'`. `walkSectionArrays` finds the `'content'` array at the root level and marks the kitchen-sink section at index 0 dirty. The entire kitchen-sink Section object (including all its nested values such as `ksSections`) is sent as the dirty section payload.

**Fix location**: `src/contexts/EditorStateContext.tsx`, `addSection` callback — affected path computation.

## Files changed

| File | Change |
|------|--------|
| `src/contexts/EditorStateContext.tsx` | Fixed navigation in `addSection` to handle section.values indirection; switched to `buildAffectedPath([...path, newIndex])` (consistent with removeSection/duplicateSection/moveSection). |
| `src/contexts/EditorStateContext.test.tsx` | Added regression test `'addSection produces "content.0" for nested path [content, 0, ksSections]'` that would have caught this bug. |

## Fix snippet

**Old code** (`EditorStateContext.tsx`, `addSection` callback, lines 144–155 pre-fix):

```typescript
// path points to the sections array (e.g. ['content'] or ['page_tabs', 'content_tab', 'content'])
// — the last segment is always the sections field handle.
const sectionFieldHandle = String(path[path.length - 1])
// Navigate to the actual array for length — it may be nested within tabs
let targetArray: unknown = nextValues
for (const seg of path) {
  if (targetArray == null) break
  targetArray = (targetArray as Record<string | number, unknown>)[seg]
}
const arrayLen = Array.isArray(targetArray) ? targetArray.length : 0
const newIndex = afterIndex !== undefined ? afterIndex + 1 : arrayLen - 1
onMutationRef.current?.(patches, inversePatches, `Add ${sectionHandle}`, 'section:add', [`${sectionFieldHandle}.${newIndex}`])
```

**New code**:

```typescript
// Navigate to the actual target array to determine the new section's index.
// Must handle section.values indirection: numeric path segments address
// Section objects whose fields live in .values, not directly on the object.
// Mirrors the getFieldValue walk so nested paths like
// ['content', 0, 'ksSections'] resolve correctly.
let targetArray: unknown = nextValues
for (const seg of path) {
  if (targetArray == null) break
  if (typeof seg === 'number') {
    const arr = targetArray as unknown[]
    const element = arr[seg] as Record<string, unknown> | undefined
    if (
      element !== undefined &&
      element !== null &&
      typeof element === 'object' &&
      'id' in element &&
      'handle' in element
    ) {
      // Section object: descend into its values record
      targetArray = (element as { values?: Record<string, unknown> }).values
    } else {
      targetArray = element
    }
  } else {
    targetArray = (targetArray as Record<string, unknown>)[seg]
  }
}
const arrayLen = Array.isArray(targetArray) ? targetArray.length : 0
const newIndex = afterIndex !== undefined ? afterIndex + 1 : arrayLen - 1
// buildAffectedPath([...path, newIndex]) produces the correct dirty-map key
// for both root-level and nested adds:
//   ['ksSections', 0]              → 'ksSections.0'   (root-level section field)
//   ['content', 0, 'ksSections', 0] → 'content.0'     (nested: marks parent section dirty)
// This matches the key space that walkSectionArrays uses in usePreview, which
// only visits root-level section arrays and plain-object compounds — it does
// not descend into Section[] arrays. For nested adds the parent root-level
// section (content.0) is the granularity the preview dispatcher can observe.
onMutationRef.current?.(patches, inversePatches, `Add ${sectionHandle}`, 'section:add', [buildAffectedPath([...path, newIndex])])
```

**Key change**: (1) the navigation now steps into `section.values` when it encounters a Section object at a numeric index; (2) `buildAffectedPath([...path, newIndex])` replaces `${sectionFieldHandle}.${newIndex}`, which correctly returns `'content.0'` for nested paths (first `string → number` pair in the path) and `'ksSections.0'` for root-level paths.

## Call-site sweep

All `addSection` entry points in production code route through `EditorStateContext.tsx:addSection` (the fixed function) via `useEditorState()`:

| Call site | Path type | Verdict |
|-----------|-----------|---------|
| `AddComponentButton.tsx:44` — `addSection(path, sectionConfig.handle)` | root or nested (from ComponentList prop) | Reaches fixed impl ✓ |
| `AddComponentButton.tsx:52` — `addSection(path, config.handle)` | root or nested (from ComponentSelectorModal selection) | Reaches fixed impl ✓ |
| `InsertionPoint.tsx:44` — `addSection(path, ..., afterIndex)` | root or nested (from ComponentList prop) | Reaches fixed impl ✓ |
| `InsertionPoint.tsx:51` — `addSection(path, ..., afterIndex)` | root or nested (from modal selection) | Reaches fixed impl ✓ |

No `addChildSection` or `addChild` functions exist. `sectionsDataLayer.ts:addSectionWithPatches` is a pure data-layer function called internally by the fixed `addSection` callback — it correctly navigates using `navigateFromValues` (no change needed there).

## Acceptance evidence prep

To reproduce pre-fix (and verify post-fix), the evaluator should:

1. Open the WP block editor on a page with the kitchen-sink section.
2. Open DevTools → Network tab, filter by the fragment URL (or `wce-preview`).
3. Click "Add Call to Action" inside the ksSections field.

**Pre-fix XHR body** (first network request after click):
```json
{ "sections": [] }
```
The `allSectionIds` array in the postMessage would have the kitchen-sink section ID, but `sections` (the dirty sections payload) would be empty because the dirty-map key `'ksSections.-1'` matched nothing in `walkSectionArrays`.

**Post-fix XHR body** (first network request after click):
```json
{
  "sections": [
    {
      "id": "<kitchen-sink-section-id>",
      "handle": "kitchen-sink",
      "templatePath": "blocks.kitchen-sink",
      "values": {
        "ksSections": [
          {
            "id": "<new-cta-id>",
            "handle": "cta-1",
            "values": { ... }
          }
        ],
        ...other kitchen-sink values...
      }
    }
  ]
}
```
The ENTIRE kitchen-sink section is sent (not just the CTA) because the fixed path `'content.0'` marks the root-level section dirty, and `walkSectionArrays` sends the full Section object including all its nested values.

The same fix applies to "Add Child Item" inside ksChildren: `addSection(['content', 0, 'ksChildren'], 'child-item')` → affected path `'content.0'` → kitchen-sink section (with updated ksChildren) is sent.

**Subsequent field edits**: Already worked pre-fix (used `buildAffectedPath` which returned `'content.0'`). Post-fix behaviour is unchanged — no regression risk.

## Validation results

- `npm run type-check`: pass
- `npm run lint`: pass
- `npm run test --`: 1594 tests pass (35 in EditorStateContext.test.tsx including 1 new regression test)
- `npm run build`: pass (2.23s, no errors)

## Deviations

None. Fix is limited to exactly the files listed. No PHP changes. No setTimeout or requestAnimationFrame workaround.
