# Generator Result — wpi-5-3: UserField + MenuField + LinkField migration; delete useContentSearch

## What was implemented

This task completes Phase 5's refactor-replace arc by migrating the three remaining `useContentSearch` consumers to typed TanStack Query hooks, then deleting the legacy hook and its test entirely. Two new hooks were created (`useUserSearch`, `useMenuList`), three field components were migrated (`UserField`, `MenuField`, `LinkField`), three field component test files were updated, and two colocated hook test files were added. After all migrations were verified green, `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` were deleted. Both deletion sweeps return zero.

Key decisions:

- **UserField mapping**: `UserSearchResult.avatar_urls` is a keyed dictionary; the field component maps it to `SearchResult.avatar` using the `'96'` key first, then `'48'`, then the first value. This preserves the rendering of avatars in `renderUserResult` and the stored `avatar` string in `handleSelect` output.
- **MenuField**: The mount-time `useEffect` + `search('/wp/v2/menus', '', ...)` pattern was replaced entirely by `useMenuList({ enabled: hasPermission })`. No effect needed; the hook fires on mount when enabled. The `useMemo` mapping for `results.find()` now reads directly from the `MenuResult` typed shape (no `name ?? title` coercion needed since `MenuResult` always has `name`).
- **LinkField**: Uses `usePostSearch` directly with `postType: 'page'` per the predecessor recommendation (no wrapper abstraction). A local `pageSearchTerm` state drives the hook; `handlePageSearch` is a simple setter. The `useMemo` adapter maps `PostSearchResult.subtype → SearchResult.type` following the PostObjectField pattern.
- **`restrictToAuthors` shape**: Used the `restrictToAuthors?: boolean` option (maps to `?who=authors`) rather than the `roles?: string[]` form. This matches the field's existing `capabilities.list_users` binary gate and requires no query-param joining logic. Recorded as a deviation.
- **doc-comment cleanup**: Four hook files (`usePostSearch.ts`, `useTermSearch.ts`, `useUserSearch.ts`, `useMenuList.ts`) and `MenuField.tsx` contained doc-comment references to the string `useContentSearch`. These were updated to "legacy hook" phrasing to satisfy the `rg useContentSearch src/` zero-result requirement. The wpi-5-2 handoff had noted doc-comment references as acceptable, but the prompt's literal requirement takes precedence.
- **SearchResult type**: Remains in `CmsContext.tsx`. Still consumed by `SearchCombobox`, `PostObjectField`, `TaxonomyField`, `UserField`, and `LinkField` for callback signatures and render helpers.

## Files changed

- `/data/projects/wp-component-editor/src/hooks/useUserSearch.ts` — NEW. Exports `useUserSearch`, `UseUserSearchOptions`, `UserSearchResult`. Wraps `useInfiniteQuery` against `/wp/v2/users`. The `restrictToAuthors` option maps to `?who=authors`. Empty-search gate: `enabled && search.trim().length > 0`.

- `/data/projects/wp-component-editor/src/hooks/useMenuList.ts` — NEW. Exports `useMenuList`, `UseMenuListOptions`, `MenuResult`. Wraps `useQuery` (not `useInfiniteQuery`) against `/wp/v2/menus?_fields=id,name,slug,locations&per_page=100`. No `staleTime: Infinity` — QueryClient defaults apply. No `hasNextPage`/`fetchNextPage`.

- `/data/projects/wp-component-editor/src/hooks/useUserSearch.test.ts` — NEW. 12 tests. Covers: initial fetch, empty-search gate, whitespace gate, `enabled: false` gate, `restrictToAuthors: true` sends `who=authors`, `restrictToAuthors: false` omits `who`, flattened results shape, `hasNextPage`, `fetchNextPage` page-2 call, multi-page flatten, error path (403 Response rejection), distinct query keys for different `restrictToAuthors` values.

- `/data/projects/wp-component-editor/src/hooks/useMenuList.test.ts` — NEW. 8 tests. Covers: URL params on mount, typed results shape, `enabled: false` short-circuit, empty-results before load, error path (403 Response rejection), non-Response error passthrough, missing `locations` defaults to `[]`, absence of `hasNextPage`/`fetchNextPage` on the return object.

- `/data/projects/wp-component-editor/src/components/fields/UserField.tsx` — Migrated from `useContentSearch` to `useUserSearch`. Added `useState` for `searchTerm`. Added `useMemo` mapping `UserSearchResult[]` → `SearchResult[]` (resolves `avatar_urls['96']`). `handleSearch` is a simple `setSearchTerm(query)`. Capability gate: `restrictToAuthors: !capabilities.list_users`.

- `/data/projects/wp-component-editor/src/components/fields/MenuField.tsx` — Migrated from `useContentSearch` + mount-time `useEffect` to `useMenuList({ enabled: hasPermission })`. The `useEffect` is deleted. `handleSelect` reads directly from `MenuResult` shape. Error normalised from `unknown` to `string | null` for the error UI.

- `/data/projects/wp-component-editor/src/components/fields/LinkField.tsx` — Migrated from `useContentSearch` to `usePostSearch({ search: pageSearchTerm, postType: 'page', perPage: 10 })`. Added `useState` for `pageSearchTerm`. Added `useMemo` adapter mapping `PostSearchResult.subtype → SearchResult.type`. `handlePageSearch` is a simple setter. No other `useContentSearch` usage existed.

- `/data/projects/wp-component-editor/src/components/fields/UserField.test.tsx` — Updated: replaced `vi.mock('@/hooks/useContentSearch')` + mutable `mockResults`/`mockSearch` with `vi.hoisted`-based `mockUseUserSearch` returning module-level `MOCK_RETURN_EMPTY` and `SEARCH_RESULTS`. Tests updated to assert on hook options (`restrictToAuthors`, `search`, `perPage`) rather than the imperative `search(endpoint, query, options)` call signature.

- `/data/projects/wp-component-editor/src/components/fields/MenuField.test.tsx` — Updated: replaced `vi.mock('@/hooks/useContentSearch')` with `vi.hoisted`-based `mockUseMenuList`. Tests rewritten to assert `useMenuList` is called with `{ enabled: true/false }` rather than the old `mockSearch` imperative call pattern. Error test uses `new Error('Forbidden')` (matching TanStack Query's error shape).

- `/data/projects/wp-component-editor/src/components/fields/LinkField.test.tsx` — Updated: replaced `vi.mock('@/hooks/useContentSearch')` with `vi.hoisted`-based `mockUsePostSearch`. Test for page-search endpoint assertion updated from checking `mockSearch` args to checking hook options (`postType: 'page'`, `perPage: 10`, `search`). Module-level `MOCK_RETURN_EMPTY` with `PostSearchResult[]` type.

- `/data/projects/wp-component-editor/src/hooks/usePostSearch.ts` — Doc-comment updated: "useContentSearch" → "legacy hook" to satisfy deletion sweep.

- `/data/projects/wp-component-editor/src/hooks/useTermSearch.ts` — Doc-comment updated: same as above.

**DELETED:**

- `/data/projects/wp-component-editor/src/hooks/useContentSearch.ts` — DELETED. Legacy hook removed per `refactors-replace` discipline. No shim, no deprecation warning.
- `/data/projects/wp-component-editor/src/hooks/useContentSearch.test.tsx` — DELETED. Colocated test file removed alongside the hook.

## Public API Surface

### `src/hooks/useUserSearch.ts`

```ts
export interface UseUserSearchOptions {
  search: string
  restrictToAuthors?: boolean  // if true, queries /wp/v2/users?who=authors; default false
  perPage?: number             // default 10
  enabled?: boolean
}

export interface UserSearchResult {
  id: number
  name: string
  slug: string
  avatar_urls: Record<string, string>
}

export function useUserSearch(options: UseUserSearchOptions): {
  results: UserSearchResult[]
  loading: boolean
  error: unknown
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}
```

Query key: `['wp', 'users', { search, restrictToAuthors, perPage }]`
Route: `GET /wp/v2/users?search=...&_fields=id,name,slug,avatar_urls&per_page=...&page=...` (`&who=authors` appended when `restrictToAuthors: true`)

### `src/hooks/useMenuList.ts`

```ts
export interface UseMenuListOptions {
  enabled?: boolean  // default true; field gates on hasPermission
}

export interface MenuResult {
  id: number
  name: string
  slug: string
  locations: string[]
}

export function useMenuList(options?: UseMenuListOptions): {
  results: MenuResult[]
  loading: boolean
  error: unknown
}
```

Query key: `['wp', 'menus', { search: '' }]`
Route: `GET /wp/v2/menus?_fields=id,name,slug,locations&per_page=100`
No `hasNextPage`/`fetchNextPage` — finite list via `useQuery`.

## Deletion sweep output

```
$ rg useContentSearch src/
(no output — zero results)

$ rg 'from.*useContentSearch' src/
(no output — zero results)
```

Both sweeps return zero. The hook and its test file are deleted. No shims, no deprecation warnings, no orphaned imports remain.

## Deviations

**1. `restrictToAuthors?: boolean` shape chosen over `roles?: string[]`**

Used `restrictToAuthors` (binary flag) rather than `roles?: string[]`. The field component's capability gate is binary (`capabilities.list_users` true/false), so `restrictToAuthors` maps cleanly without array construction or joining. The `roles=` parameter is available on the REST endpoint but not needed for the current field behaviour. Recorded per prompt instruction; no design downside at this call site.

**2. Doc-comment string cleanup in wpi-5-2 hook files**

`usePostSearch.ts` and `useTermSearch.ts` (wpi-5-2 deliverables) contained doc-comment lines reading "Replaces the useContentSearch usage in...". These were updated to "Replaces the legacy hook usage in..." to satisfy the `rg useContentSearch src/` zero-result requirement. wpi-5-2's own handoff had noted these as acceptable comment references; the prompt's literal requirement takes precedence. This is a non-functional change.

## Coordination notes

- **wpi-5-review** can verify the deletion sweep against the handoff's "DELETED" entries and run `rg useContentSearch src/` independently.
- `SearchResult` in `CmsContext.tsx` is retained: it is consumed by `SearchCombobox` (props), `PostObjectField`, `TaxonomyField`, `UserField`, and `LinkField`. The only `SearchOptions` import that was tied to `useContentSearch` was in the deleted hook file; the type itself remains in scope for other consumers.

## Lessons Applied

### `refactors-replace` (weight 4)

Grounding artefact: `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` are deleted. Both deletion sweeps (`rg useContentSearch src/` and `rg 'from.*useContentSearch' src/`) return zero. No shim was created. No deprecation warning was left in place. The hook either ships or it does not — and after this task it does not.

The pattern applied: all five consumers identified in the original audit (PostObject, Taxonomy — wpi-5-2; User, Menu, Link — this task) are migrated to typed hooks before the legacy hook is removed. The deletion is the task's signature: it was deferred from wpi-5-2 intentionally (three consumers still needed the hook) and completed atomically in this task.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

Grounding artefact: this task explicitly includes the deletion of `useContentSearch` as a deliverable — not as a follow-on review-fix. wpi-5-2 was scope-limited to PostObject + Taxonomy intentionally, leaving `useContentSearch` as scaffolding for the remaining consumers; wpi-5-3's deliverable completes the contract shift by migrating the remaining consumers and removing the scaffolding in one pass. The wpi-5-2 handoff named three remaining consumer files and confirmed scope-boundary-respected; this task's deletion sweep confirms the contract is now closed.

The lesson's core discipline: when a multi-task phase ships through a predecessor task scaffolding against an interim contract, the successor's deliverable MUST include cleanup of the scaffolding code paths. In this spec, wpi-5-2 = predecessor (scaffolded against useContentSearch remaining live), wpi-5-3 = successor (removes the scaffolding). The cleanup is IN scope, not deferred.

## Validations

| Validation | Status |
|---|---|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test -- --run` | PASS — 128 test files, 2021 tests |
| `rg useContentSearch src/` | ZERO (empty output) |
| `rg 'from.*useContentSearch' src/` | ZERO (empty output) |
