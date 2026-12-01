---
id: wf-5.7-2
title: Fix REST response mapping, endpoints, and display for all relational fields
phase: 5.7
status: passed
complexity: 1hr
dependencies: [wf-5.7-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

Diagnostic task wf-5.7-1 will have identified the exact failure modes. This task fixes all known data-flow issues discovered through manual testing and browser diagnostics.

## Known issues to fix

### 1. mapSearchResult title fallback (useContentSearch.ts)

The `mapSearchResult` function in `src/hooks/useContentSearch.ts` maps `data.title` to `result.title`. However:
- **Taxonomy endpoints** (`/wp/v2/categories`, `/wp/v2/tags`) return `name` but NOT `title`
- **User endpoint** (`/wp/v2/users`) returns `name` (display_name) but NOT `title`
- **Post endpoints** (`/wp/v2/posts`, `/wp/v2/pages`) return `title: { rendered: "..." }`

The `title` field in `SearchResult` should fall back to `name` when `title` is absent:
```typescript
title: typeof title === 'object' && title !== null
  ? title.rendered
  : (title as string) || (data.name as string) || ''
```

This single fix addresses both taxonomy and user display issues since `SearchCombobox` and `renderUserResult` both display `item.title`.

### 2. MenuField endpoint (MenuField.tsx)

`MenuField.tsx` line 57 uses `/wp/v2/nav_menu`. WordPress core does NOT expose nav menus at this path. The correct endpoint needs to be determined from wf-5.7-1 diagnostics. Likely candidates:
- `/wp/v2/menus` (WordPress 5.9+ with navigation block)
- A custom REST route may need to be registered in the PHP plugin

If no standard endpoint exists, the plugin PHP may need a custom route that wraps `wp_get_nav_menus()`.

### 3. MenuField error/permission conflation (MenuField.tsx)

Line 52: `const isDisabled = !hasPermission || error !== null`

This means a 404 from a wrong endpoint shows "No permission to manage menus" instead of the actual error. Fix:
- Separate the disabled state: `const isDisabled = !hasPermission`
- Show the error message separately when `error` is present but user has permission
- When the user has permission but the API returns an error, show something like "Failed to load menus" with the error detail, not the permission message

### 4. TaxonomyField empty-query handling (TaxonomyField.tsx)

Lines 126-128: `handleSearch` returns early and clears results when `query` is empty. Instead, an empty query should fetch all terms (WordPress REST API supports this — omitting the `search` param returns all items).

Change to:
```typescript
const handleSearch = useCallback(
  (query: string) => {
    search(`/wp/v2/${restBase}`, query, {
      _fields: 'id,name,slug,parent',
      per_page: 20,
    })
  },
  [search, restBase],
)
```

This way, clicking the field and clearing the input shows all terms. The `useContentSearch` hook already handles empty queries correctly — it simply omits the `search` param from the URL.

### 5. UserField and PostObjectField empty-query handling

Same pattern as TaxonomyField — `handleSearch` should allow empty queries to return initial results instead of clearing. This enables "show latest items on focus" behavior.

### Files to examine

- `src/hooks/useContentSearch.ts` — `mapSearchResult` function (lines 5-22)
- `src/components/fields/TaxonomyField.tsx` — `handleSearch` (lines 124-136)
- `src/components/fields/MenuField.tsx` — endpoint (line 57), error handling (lines 51-52, 86-91)
- `src/components/fields/UserField.tsx` — `handleSearch` (lines 69-81), `renderUserResult` (lines 35-48)
- `src/components/fields/PostObjectField.tsx` — `handleSearch`
- `src/components/ui/search-combobox.tsx` — verify `item.title` display still works after mapping fix

### Patterns to follow

- Keep `mapSearchResult` as the single mapping point — don't add per-field mappers
- Maintain the `TextFieldProps` string-in/string-out contract
- If a custom PHP REST route is needed for menus, follow the existing plugin structure in `site/web/app/plugins/wp-component-editor/`

### Testing considerations

- `npm run type-check` — zero errors
- `npm run test --` — all tests pass; update mocks that rely on the old `title` mapping behavior
- Test that `mapSearchResult` correctly falls back to `name` when `title` is absent
- Test MenuField error display is distinct from permission-denied display
- Test that empty-query search calls are made (not cleared) in TaxonomyField, UserField, PostObjectField
