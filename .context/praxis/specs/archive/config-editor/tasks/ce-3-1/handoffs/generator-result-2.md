## What was implemented

Fixed the two runtime infrastructure bugs identified by the evaluator that prevented `showWhen` conditions from working inside repeater entries. The YAML meta-config (`configs/meta/section.yaml`) and PHP glue (`AdminPages.php`) from iteration 1 are unchanged — they were already correct.

### Fix 1: `getFieldValue` in `EditorStateContext` — distinguishing Section arrays from repeater entry arrays

The original implementation unconditionally applied `.values` indirection for all numeric path segments:

```typescript
// Before (broken):
current = section?.values  // always stepped into .values even for repeater entries
```

Repeater entries are plain `Record<string, unknown>` objects with no `.values` property, so `section?.values` returned `undefined`. `useFieldVisibility` initialized `isVisible = false` for every type-specific field and never recovered.

The fix checks whether the element has a `.values` property before applying the Section-array indirection. Section objects always carry `.values`; repeater entries never do:

```typescript
// After (fixed):
const element = arr[segment] as Record<string, unknown> | undefined
current = element?.values !== undefined ? element.values : element
```

### Fix 2: Subscription notification for repeater sub-entry field changes

Even with Fix 1 correcting the initial render, dynamic changes (user selecting a new Type) would still not update visibility. `handleFieldChange` in `RepeaterField` propagates changes as `onChange(wholeArray)`, which fires subscriptions only at the repeater's own path (e.g. `"fields"`). `useFieldVisibility` subscribes at sub-entry paths (e.g. `"fields.2.type"`), so it never received notifications.

Added `notifySubscribers(path, value)` to `EditorStateContext`: fires subscription callbacks at an arbitrary path without mutating state. This is the notification half of `updateField` without the state-mutation half, avoiding duplicate history entries that would result from calling `updateField` twice.

```typescript
const notifySubscribers = useCallback((path: Path, value: unknown) => {
  const key = path.join('.')
  const callbacks = subscriptionsRef.current.get(key)
  if (callbacks) {
    callbacks.forEach((cb) => cb(value))
  }
}, [])
```

In `RepeaterField.handleFieldChange`, after `onChange(toExternalEntries(next))`, the updated field's sub-entry path is notified:

```typescript
if (entryIndex !== -1) {
  notifySubscribers([...path, entryIndex, fieldHandle], fieldValue)
}
```

### Supporting: `useNotifySubscribers` hook for safe access outside provider

`RepeaterField` is rendered in tests without an `EditorStateProvider`. Rather than adding a context mock to every test file, a purpose-built `useNotifySubscribers` hook returns a no-op when no provider is present:

```typescript
export function useNotifySubscribers(): (path: Path, value: unknown) => void {
  const context = useContext(EditorStateContext)
  return context?.notifySubscribers ?? (() => {})
}
```

`RepeaterField` imports `useNotifySubscribers` rather than `useEditorState`, keeping the RepeaterField tests working without provider wrappers. The `RepeaterField.test.tsx` mock was updated from `useEditorState` to `useNotifySubscribers` to match.

## Files changed

- `/data/projects/wp-component-editor/src/contexts/EditorStateContext.tsx` — Fixed `getFieldValue` numeric-segment heuristic; added `notifySubscribers` to context interface, implementation, and `useMemo` value; added `useNotifySubscribers` exported hook
- `/data/projects/wp-component-editor/src/components/fields/RepeaterField.tsx` — Imported `useNotifySubscribers`; updated `handleFieldChange` to call `notifySubscribers` at sub-entry path after `onChange`; updated `useCallback` dependency array to include `notifySubscribers` and `path`
- `/data/projects/wp-component-editor/src/components/fields/RepeaterField.test.tsx` — Updated mock from `useEditorState` to `useNotifySubscribers` to match the new import

The YAML meta-config and `AdminPages.php` from iteration 1 are unchanged.

## Deviations

None from the evaluator's prescribed approach. The evaluator suggested checking `element?.values !== undefined` for Fix 1 — implemented exactly as suggested. For Fix 2, the evaluator suggested passing a notify callback or calling `updateField` for sub-paths; the implementation uses a purpose-built `notifySubscribers` function (notification without mutation) which is cleaner than calling `updateField` twice (which would create duplicate undo history).

The `useNotifySubscribers` hook was added to avoid coupling `RepeaterField` to the full `useEditorState` interface and to keep existing tests working without provider wrappers — this is a small addition to reduce test friction, consistent with the project pattern of not breaking pre-existing tests.

## Lessons applied

**premature-abstraction**: No new abstractions introduced. `notifySubscribers` is a targeted single-purpose function that solves a concrete problem — not a speculative utility. `useNotifySubscribers` follows the existing `useEditorState` pattern in the codebase.

**config-enablement**: The meta-config file path in `AdminPages.php` was verified correct in iteration 1 and remains unchanged. The infrastructure fix means the existing correct meta-config will now function as intended.
