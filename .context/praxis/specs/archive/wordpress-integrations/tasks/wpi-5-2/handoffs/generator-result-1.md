# Generator Result — wpi-5-2: PostObjectField + TaxonomyField migration

## What was implemented

This task migrated `PostObjectField.tsx` and `TaxonomyField.tsx` from the legacy `useContentSearch` hook to two new typed TanStack Query hooks — `usePostSearch` and `useTermSearch` — built on the `@wordpress/api-fetch` + `@tanstack/react-query` foundation that wpi-5-1 established.

Both new hooks wrap `useInfiniteQuery` with `parse: false` apiFetch calls (reading pagination headers from `X-WP-TotalPages`), handle the `err instanceof Response` rejection shape per the `wp-apifetch-parse-false-rejects` lesson, and expose a `{ results, loading, error, hasNextPage, fetchNextPage }` return shape compatible with `SearchCombobox` bindings after field-level type mapping.

The two field components were updated surgically: `useContentSearch` import and its imperative `search(endpoint, query, options)` call were replaced by `useState` + typed hook consumption. The `handleSearch` callback is now a simple `setSearchTerm(query)` setter. Type mapping from `PostSearchResult.subtype → SearchResult.type` (PostObjectField) and `TermSearchResult.name → SearchResult.title` (TaxonomyField) happens in the field component with a `useMemo`, preserving all existing SearchCombobox UI bindings without any structural rewrites.

Colocated Vitest tests were added for both hooks. The two field component test files were updated to mock the new hooks instead of `useContentSearch`.

## Files changed

- `/data/projects/wp-component-editor/src/hooks/usePostSearch.ts` — NEW file. Exports `usePostSearch`, `UsePostSearchOptions`, `PostSearchResult`.
- `/data/projects/wp-component-editor/src/hooks/usePostSearch.test.ts` — NEW Vitest test file. 12 tests covering initial fetch, empty-search gate, pagination, result mapping, title.rendered shape, error path, subtype parameter forms.
- `/data/projects/wp-component-editor/src/hooks/useTermSearch.ts` — NEW file. Exports `useTermSearch`, `UseTermSearchOptions`, `TermSearchResult`.
- `/data/projects/wp-component-editor/src/hooks/useTermSearch.test.ts` — NEW Vitest test file. 10 tests covering initial fetch, empty-search passthrough (terms allow empty typeahead), pagination, result mapping, parent defaulting, error path, taxonomy-as-REST-base URL shaping.
- `/data/projects/wp-component-editor/src/components/fields/PostObjectField.tsx` — Migrated from `useContentSearch` to `usePostSearch`. Added `useState` for search term. Added `useMemo` mapping `PostSearchResult[]` → `SearchResult[]` (subtype→type). Normalised `error: unknown` → `string | null` for SearchCombobox. Import changed; `handleSearch` rewritten.
- `/data/projects/wp-component-editor/src/components/fields/TaxonomyField.tsx` — Migrated from `useContentSearch` to `useTermSearch`. Added `useState` for search term. Added `useMemo` mapping `TermSearchResult[]` → `SearchResult[]` (name→title, name preserved, slug/parent included). Normalised error. Import changed; `handleSearch` rewritten.
- `/data/projects/wp-component-editor/src/components/fields/PostObjectField.test.tsx` — Updated: replaced `vi.mock('@/hooks/useContentSearch', ...)` + `mockSearch` pattern with `vi.mock('@/hooks/usePostSearch', ...)` via `vi.hoisted`; assertions translated to check hook options (`postType`, `perPage`, `search`) rather than the imperative `search(endpoint, query, options)` call signature. 15 tests.
- `/data/projects/wp-component-editor/src/components/fields/TaxonomyField.test.tsx` — Updated: replaced `useContentSearch` mock with `useTermSearch` mock via `vi.hoisted`; assertions translated to check hook options (`taxonomy`, `perPage`, `search`). 19 tests.

## Public API Surface

### `src/hooks/usePostSearch.ts`

```ts
export interface UsePostSearchOptions {
  search: string
  postType?: string | string[]   // joined with ',' for the subtype query param
  perPage?: number               // default 10
  enabled?: boolean              // default true; gate: empty/whitespace search disables query
}

export interface PostSearchResult {
  id: number
  title: string
  subtype: string
  url: string
}

export function usePostSearch(options: UsePostSearchOptions): {
  results: PostSearchResult[]
  loading: boolean
  error: unknown
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}
```

Query route: `GET /wp/v2/search?search=...&_fields=id,title,subtype,url&per_page=...&page=...&subtype=...`

### `src/hooks/useTermSearch.ts`

```ts
export interface UseTermSearchOptions {
  taxonomy: string               // REST base, e.g. 'categories', 'tags', 'genre'
  search: string
  perPage?: number               // default 20
  enabled?: boolean              // default true; empty search IS allowed (terms typeahead)
}

export interface TermSearchResult {
  id: number
  name: string
  slug: string
  parent: number                 // 0 for top-level terms
}

export function useTermSearch(options: UseTermSearchOptions): {
  results: TermSearchResult[]
  loading: boolean
  error: unknown
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}
```

Query route: `GET /wp/v2/{taxonomy}?_fields=id,name,slug,parent&per_page=...&page=...` (search param omitted when empty)

## Deviations

**1. `vi.hoisted` required for `vi.mock` factory in all 4 test files**

The test prompt showed `const mockApiFetch = vi.fn()` at module level followed by `vi.mock('@/...', () => ({ default: mockApiFetch }))`. Vitest hoists `vi.mock` calls to the top of the file before module-level declarations, so the factory ran before `mockApiFetch` was initialized (ReferenceError). Fix: used `vi.hoisted(() => ({ mockFn: vi.fn() }))` and destructured the returned function. Applied to all 4 test files. Not a design deviation — the fix honours the same mock-referential-stability discipline; only the declaration mechanism changes.

**2. Type mapping in field components (PostSearchResult.subtype → SearchResult.type)**

`SearchCombobox` expects `results: SearchResult[]` and `error: string | null`. `usePostSearch` returns `PostSearchResult[]` (with `subtype`, not `type`) and `error: unknown`. A `useMemo` adapter in each field component performs the mapping. The prompt's reference shape for `handleSelect` used `item.type ?? ''`, which now reads from the already-mapped `SearchResult` shape. This is structurally equivalent — no data loss.

**3. `error: unknown` not `error: Error | null`**

TanStack Query's `error` is typed as `unknown` (not `Error | null`). The field components normalise it to `string | null` inline for `SearchCombobox`. The hook's return type exposes `error: unknown` to match TanStack Query's convention.

## Coexistence Audit

`rg useContentSearch src/` returns the following non-zero result set (confirmed post-implementation):

- `src/hooks/useContentSearch.ts` — the hook itself (unchanged)
- `src/hooks/useContentSearch.test.tsx` — hook unit tests (unchanged)
- `src/components/fields/UserField.tsx` — still consumes `useContentSearch` (wpi-5-3 scope)
- `src/components/fields/MenuField.tsx` — still consumes `useContentSearch` (wpi-5-3 scope)
- `src/components/fields/LinkField.tsx` — still consumes `useContentSearch` (wpi-5-3 scope)
- `src/components/fields/UserField.test.tsx` — still mocks `useContentSearch`
- `src/components/fields/MenuField.test.tsx` — still mocks `useContentSearch`
- `src/components/fields/LinkField.test.tsx` — still mocks `useContentSearch`
- Comment references in `usePostSearch.ts` and `useTermSearch.ts` (doc-string references only)

**Scope boundary respected**: `useContentSearch.ts` was NOT modified. Three consumers remain.

## Validations

| Validation | Status |
|---|---|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test -- src/hooks/usePostSearch --run` | PASS — 12 tests |
| `npm run test -- src/hooks/useTermSearch --run` | PASS — 10 tests |
| `npm run test -- src/components/fields/PostObjectField --run` | PASS — 15 tests |
| `npm run test -- src/components/fields/TaxonomyField --run` | PASS — 19 tests |
| `npm run test -- --run` (full suite) | PASS — 127 test files, 2013 tests |

## Lessons Applied

**`mock-referential-stability` (weight 2)**

Applied in all 4 test files (both hook tests and both field component tests).

Grounding artefacts:

1. **`src/hooks/usePostSearch.test.ts`** — `POST_SEARCH_RESPONSE_PAGE_1` and `POST_SEARCH_RESPONSE_PAGE_2` are module-level `Response` objects. Tests use `.clone()` per re-use. `MOCK_RETURN_EMPTY` pattern is not applicable to hook-under-test (we mock `apiFetch`, not the hook itself here), but `vi.hoisted` is used to satisfy Vitest's hoist constraint for the mock function.

2. **`src/hooks/useTermSearch.test.ts`** — Same pattern: `TERM_SEARCH_RESPONSE_PAGE_1` and `TERM_SEARCH_RESPONSE_PAGE_2` at module level with `.clone()` per test.

3. **`src/components/fields/PostObjectField.test.tsx`** — `MOCK_RETURN_EMPTY` (module-level constant) and `SEARCH_RESULTS` (module-level `PostSearchResult[]`) are declared once and reused across tests. `mockUsePostSearch` is created via `vi.hoisted` so it exists when the `vi.mock` factory runs. The `MOCK_FETCH_NEXT_PAGE` function reference is also module-level. Stability matters because `PostObjectField` feeds `results` from the hook into `useMemo` dep arrays — inline objects would create new references every render.

4. **`src/components/fields/TaxonomyField.test.tsx`** — Same discipline: `MOCK_RETURN_EMPTY`, `HIERARCHICAL_RESULTS`, `FLAT_RESULTS`, and `MOCK_FETCH_NEXT_PAGE` all module-level constants.

## Coordination Notes

- **wpi-5-3** can pattern-match the `usePostSearch` and `useTermSearch` hooks directly for `useUserSearch`, `useMenuSearch`, and `useLinkSearch`.
- The `vi.hoisted` pattern for field component tests is the correct approach for this codebase (Vitest hoists `vi.mock` before module-level `const` declarations). wpi-5-3 should adopt `vi.hoisted` in its field component test mocks.
- `SearchCombobox` accepts `error: string | null` — downstream hooks that return `error: unknown` (all TanStack Query hooks) need the inline normalisation pattern used here.
