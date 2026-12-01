# Session 014 — wpi-5-2: PostObjectField + TaxonomyField migration to typed hooks

**Task ID:** wpi-5-2 — Migrate PostObjectField and TaxonomyField to typed hooks (usePostSearch + useTermSearch)

**Phase:** 5 — TanStack Query migration for relational fields

**Verdict:** PASSED

---

## Summary

This task successfully migrated two relational field components from the legacy `useContentSearch` hook to two new typed TanStack Query hooks (`usePostSearch` and `useTermSearch`) built on the foundation established in wpi-5-1.

The implementation added `src/hooks/usePostSearch.ts` and `src/hooks/useTermSearch.ts`, both wrapping `useInfiniteQuery` with `parse: false` apiFetch calls to read pagination metadata from the `X-WP-TotalPages` response header. Both hooks handle the `err instanceof Response` rejection shape per the `wp-apifetch-parse-false-rejects` lesson and expose a return shape (`{ results, loading, error, hasNextPage, fetchNextPage }`) compatible with `SearchCombobox`.

The two field components (`PostObjectField.tsx` and `TaxonomyField.tsx`) were updated surgically: the imperative `useContentSearch` call was replaced with `useState` for search term management and binding to the new hooks. Type mapping happens in each field component via `useMemo` (PostSearchResult.subtype → SearchResult.type for posts; TermSearchResult.name → SearchResult.title for terms), preserving all existing SearchCombobox UI bindings without structural rewrites. Error normalization (`unknown` → `string | null`) also occurs in the field components inline.

Vitest tests were colocated with both hooks (12 tests for usePostSearch, 10 for useTermSearch) and both field components were updated to mock the new hooks via the `vi.hoisted` pattern (required for Vitest's hoist constraint on vi.mock factories). The pagination semantics are explicit: both hooks use `X-WP-TotalPages` header reading with `parse: false`, and `fetchNextPage` increments the page number on subsequent queries.

---

## Files Changed

| File | Type | Notes |
|------|------|-------|
| `/data/projects/wp-component-editor/src/hooks/usePostSearch.ts` | NEW | Exports usePostSearch, UsePostSearchOptions, PostSearchResult. Query: GET /wp/v2/search with subtype-aware field mapping. |
| `/data/projects/wp-component-editor/src/hooks/usePostSearch.test.ts` | NEW | 12 Vitest tests. Covers initial fetch, empty-search gate, pagination (X-WP-TotalPages), result mapping, error path (Response rejection). |
| `/data/projects/wp-component-editor/src/hooks/useTermSearch.ts` | NEW | Exports useTermSearch, UseTermSearchOptions, TermSearchResult. Query: GET /wp/v2/{taxonomy} with taxonomy as REST base. |
| `/data/projects/wp-component-editor/src/hooks/useTermSearch.test.ts` | NEW | 10 Vitest tests. Covers initial fetch, empty-search passthrough (terms allow typeahead), pagination, result mapping, parent defaulting, error path. |
| `/data/projects/wp-component-editor/src/components/fields/PostObjectField.tsx` | MODIFIED | Replaced useContentSearch with usePostSearch. Added useState for search term. Added useMemo for type mapping (subtype→type). Normalised error to string\|null. |
| `/data/projects/wp-component-editor/src/components/fields/PostObjectField.test.tsx` | MODIFIED | Replaced useContentSearch mock with usePostSearch mock via vi.hoisted. Updated assertions to check hook options (postType, perPage, search). 15 tests. |
| `/data/projects/wp-component-editor/src/components/fields/TaxonomyField.tsx` | MODIFIED | Replaced useContentSearch with useTermSearch. Added useState for search term. Added useMemo for type mapping (name→title). Hierarchical ordering preserved. |
| `/data/projects/wp-component-editor/src/components/fields/TaxonomyField.test.tsx` | MODIFIED | Replaced useContentSearch mock with useTermSearch mock via vi.hoisted. Updated assertions to check hook options (taxonomy, perPage, search). 19 tests. |

---

## Query Keys & Pagination Shape

### usePostSearch

**Query key:** `['wp', 'posts', { search, subtype, perPage }]`

**Endpoint:** `GET /wp/v2/search?search=...&_fields=id,title,subtype,url&per_page=...&page=...&subtype=...`

**Pagination:** Uses `X-WP-TotalPages` header (read via `parse: false` Response). `hasNextPage` is true when current page < total pages. `fetchNextPage` increments the page query param.

### useTermSearch

**Query key:** `['wp', 'terms', { taxonomy, search, perPage }]`

**Endpoint:** `GET /wp/v2/{taxonomy}?_fields=id,name,slug,parent&per_page=...&page=...` (search param omitted when empty)

**Pagination:** Same `X-WP-TotalPages` shape. `hasNextPage` logic identical. Terms allow empty search (typeahead).

---

## Test-Mock Approach (mock-referential-stability)

All four test files (both hooks, both field components) follow the module-level constant pattern per the `mock-referential-stability` lesson:

1. **usePostSearch.test.ts**: `POST_SEARCH_RESPONSE_PAGE_1` and `POST_SEARCH_RESPONSE_PAGE_2` are module-level Response objects. Tests use `.clone()` per re-use (Response body stream is single-use). `vi.hoisted(() => ({ mockApiFetch: vi.fn() }))` pattern satisfies Vitest's hoist constraint.

2. **useTermSearch.test.ts**: Identical pattern with `TERM_SEARCH_RESPONSE_PAGE_1` and `TERM_SEARCH_RESPONSE_PAGE_2`.

3. **PostObjectField.test.tsx**: `MOCK_RETURN_EMPTY`, `SEARCH_RESULTS`, and `MOCK_FETCH_NEXT_PAGE` all declared at module level. `mockUsePostSearch` is created via `vi.hoisted` so it exists when the `vi.mock` factory runs. Dep-array references are stable; no inline objects.

4. **TaxonomyField.test.tsx**: `MOCK_RETURN_EMPTY`, `HIERARCHICAL_RESULTS`, `FLAT_RESULTS`, and `MOCK_FETCH_NEXT_PAGE` all module-level. `mockUseTermSearch` created via `vi.hoisted`. Same pattern.

---

## Deviations

**1. vi.hoisted pattern for vi.mock factories**

The test prompt's reference pattern showed `const mockApiFetch = vi.fn()` at module level followed by `vi.mock('@/...', () => ({ default: mockApiFetch }))`. Vitest hoists `vi.mock` calls to the top of the file before module-level declarations, so the factory ran before `mockApiFetch` was initialized (ReferenceError). Fix: used `vi.hoisted(() => ({ mockFn: vi.fn() }))` and destructured the returned function. Applied to all 4 test files. This is not a design deviation — the fix honours the mock-referential-stability discipline; only the declaration mechanism changes to work with Vitest's hoist semantics.

**2. Type mapping in field components**

`SearchCombobox` expects `results: SearchResult[]` (with `type?: string`) and `error: string | null`. `usePostSearch` returns `PostSearchResult[]` (with `subtype`, not `type`) and `error: unknown`. A `useMemo` adapter in each field component performs the mapping. The prompt's reference shape for `handleSelect` used `item.type ?? ''`, which now reads from the already-mapped `SearchResult` shape. This is structurally equivalent — no data loss.

**3. `error: unknown` typing**

TanStack Query's `error` is typed as `unknown` (not `Error | null`). The field components normalise it to `string | null` inline for `SearchCombobox`. The hook's return type exposes `error: unknown` to match TanStack Query's convention.

---

## Coexistence Audit (useContentSearch remains)

Post-implementation audit confirms scope boundary respected. `rg useContentSearch src/` returns the following non-zero result set:

```
src/hooks/useContentSearch.ts                           (the hook itself — unchanged)
src/hooks/useContentSearch.test.tsx                     (hook unit tests — unchanged)
src/components/fields/UserField.tsx                     (still consumes useContentSearch)
src/components/fields/MenuField.tsx                     (still consumes useContentSearch)
src/components/fields/LinkField.tsx                     (still consumes useContentSearch)
src/components/fields/UserField.test.tsx               (still mocks useContentSearch)
src/components/fields/MenuField.test.tsx               (still mocks useContentSearch)
src/components/fields/LinkField.test.tsx               (still mocks useContentSearch)
src/hooks/usePostSearch.ts                              (doc-string reference only)
src/hooks/useTermSearch.ts                              (doc-string reference only)
```

**Scope boundary respected**: `useContentSearch.ts` was NOT modified. Three field-component consumers remain (UserField, MenuField, LinkField). Deletion is deferred to wpi-5-3.

---

## Validations

All mechanical checks passed green. Full suite (127 files, 2013 tests) and targeted test runs (usePostSearch 12, useTermSearch 10, PostObjectField 15, TaxonomyField 19) all passed.

| Validation | Status |
|---|---|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test -- src/hooks/usePostSearch --run` | PASS — 12 tests |
| `npm run test -- src/hooks/useTermSearch --run` | PASS — 10 tests |
| `npm run test -- src/components/fields/PostObjectField --run` | PASS — 15 tests |
| `npm run test -- src/components/fields/TaxonomyField --run` | PASS — 19 tests |
| `npm run test -- --run` (full suite) | PASS — 127 files, 2013 tests |

---

## Lessons Applied

### mock-referential-stability (weight 2)

Applied in all 4 test files (both hook tests and both field component tests).

**Grounding artefacts:**

1. **src/hooks/usePostSearch.test.ts**: `POST_SEARCH_RESPONSE_PAGE_1` and `POST_SEARCH_RESPONSE_PAGE_2` are module-level `Response` objects. Tests use `.clone()` per re-use. `vi.hoisted` is used to satisfy Vitest's hoist constraint for the mock function.

2. **src/hooks/useTermSearch.test.ts**: Same pattern: `TERM_SEARCH_RESPONSE_PAGE_1` and `TERM_SEARCH_RESPONSE_PAGE_2` at module level with `.clone()` per test.

3. **src/components/fields/PostObjectField.test.tsx**: `MOCK_RETURN_EMPTY` (module-level constant) and `SEARCH_RESULTS` (module-level `PostSearchResult[]`) are declared once and reused across tests. `mockUsePostSearch` is created via `vi.hoisted` so it exists when the `vi.mock` factory runs. The `MOCK_FETCH_NEXT_PAGE` function reference is also module-level. Stability matters because `PostObjectField` feeds `results` from the hook into `useMemo` dep arrays — inline objects would create new references every render.

4. **src/components/fields/TaxonomyField.test.tsx**: Same discipline: `MOCK_RETURN_EMPTY`, `HIERARCHICAL_RESULTS`, `FLAT_RESULTS`, and `MOCK_FETCH_NEXT_PAGE` all module-level constants.

---

## Phase 5 Progress Signal

**wpi-5-2 is the second of four implementation tasks in Phase 5.** After it passes, the pipeline advances to wpi-5-3, which migrates the remaining three field-component consumers (UserField, MenuField, LinkField) to new typed hooks (`useUserSearch`, `useMenuList`) and deletes the legacy `useContentSearch` hook entirely.

The PostObjectField and TaxonomyField migrations are in place. The next pending task is **wpi-5-3**, which completes the query-hook migration surface and cleans up the predecessor.

---

## Coordination Notes for wpi-5-3

- Pattern-match `usePostSearch` and `useTermSearch` directly for `useUserSearch` and `useMenuList` hooks.
- The `vi.hoisted` pattern for field component tests is the correct approach for this codebase. wpi-5-3 should adopt `vi.hoisted` in its field component test mocks.
- `SearchCombobox` accepts `error: string | null`. All downstream hooks returning `error: unknown` (all TanStack Query hooks) need the inline normalisation pattern used in PostObjectField.tsx and TaxonomyField.tsx.
- Empty-search gate (`search.trim().length > 0`) applies to post search but NOT term search. Verify the correct gate for each new hook.
