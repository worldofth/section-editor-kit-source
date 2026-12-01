---
id: wf-5.7-3
title: Add initial results on focus for SearchCombobox fields
phase: 5.7
status: superseded
complexity: 30min
dependencies: [wf-5.7-2]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: null
---

## Context

After wf-5.7-2 fixes the data-flow bugs (REST mapping, endpoints, empty-query support), the relational fields will return correct results when searched. But the user expects to see initial items when clicking a field — "show the latest 5 items on focus" — without needing to type first.

Currently, `SearchCombobox` only shows the dropdown when `inputValue.length > 0`. This task adds the UX layer so fields can show initial results on open.

## What to build

### 1. SearchCombobox dropdown visibility (search-combobox.tsx)

Line 127: `const showDropdown = open && (loading || error || inputValue.length > 0)`

Change to also show the dropdown when results exist (populated by an initial fetch):
```typescript
const showDropdown = open && (loading || error || inputValue.length > 0 || results.length > 0)
```

This way, if a parent field pre-fetches results before the user types, the dropdown shows them.

### 2. Add onOpen callback to SearchCombobox

Add an optional `onOpen?: () => void` prop to `SearchComboboxProps`. Call it from `handleFocus` when the dropdown opens. Parent fields use this to trigger an initial empty-query fetch.

```typescript
const handleFocus = React.useCallback(() => {
  if (!multiple && value && !Array.isArray(value)) {
    setInputValue("")
  }
  setOpen(true)
  onOpen?.()
}, [multiple, value, onOpen])
```

### 3. Wire onOpen in TaxonomyField

Add an `handleOpen` callback that calls `search` with an empty query:
```typescript
const handleOpen = useCallback(() => {
  if (results.length === 0 && !loading) {
    search(`/wp/v2/${restBase}`, '', {
      _fields: 'id,name,slug,parent',
      per_page: 20,
    })
  }
}, [results.length, loading, search, restBase])
```

Pass `onOpen={handleOpen}` to SearchCombobox.

### 4. Wire onOpen in UserField and PostObjectField

Same pattern — fetch initial results on open if none exist yet.

### 5. MenuField already loads on mount

MenuField uses a `useEffect` to load all menus on mount, so it doesn't need the `onOpen` pattern. Verify this still works after wf-5.7-2 endpoint fixes.

### Files to examine

- `src/components/ui/search-combobox.tsx` — dropdown visibility logic (line 127), handleFocus (line 119), props interface
- `src/components/fields/TaxonomyField.tsx` — wire onOpen
- `src/components/fields/UserField.tsx` — wire onOpen
- `src/components/fields/PostObjectField.tsx` — wire onOpen
- `src/components/fields/MenuField.tsx` — verify mount-load still works (no changes expected)

### Patterns to follow

- Keep the `onOpen` callback optional so existing usages aren't affected
- The initial fetch should be a no-op if results already exist (avoid re-fetching on every focus)
- Use the same `search()` function from `useContentSearch` — no new fetch mechanism

### Testing considerations

- `npm run type-check` — zero errors
- `npm run test --` — all tests pass
- Test SearchCombobox shows dropdown on focus when results are pre-populated
- Test that onOpen callback is called on focus
- Test that TaxonomyField/UserField/PostObjectField trigger initial fetch on open
- Test the guard: onOpen doesn't re-fetch if results already exist
