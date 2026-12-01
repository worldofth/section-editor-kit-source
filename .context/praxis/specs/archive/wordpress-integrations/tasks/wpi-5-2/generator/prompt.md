# Generator — wpi-5-2: PostObjectField + TaxonomyField migration

You are a generator implementing Phase 5's second task in the `wordpress-integrations` spec. Your deliverable migrates `PostObjectField` and `TaxonomyField` from the legacy `useContentSearch` hook to two new typed TanStack Query hooks (`usePostSearch`, `useTermSearch`) built on the `@wordpress/api-fetch` + `@tanstack/react-query` foundation that wpi-5-1 established. The two new hooks are colocated with Vitest unit tests; the two field components retain their existing SearchCombobox UI binding but consume the new hooks.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that directory unless absolute.

## Scope boundary — non-negotiable

**This task migrates ONLY `PostObjectField.tsx` and `TaxonomyField.tsx`.** `UserField.tsx`, `MenuField.tsx`, and `LinkField.tsx` continue to consume `useContentSearch` unchanged. Their migration lives in wpi-5-3.

**This task does NOT delete `src/hooks/useContentSearch.ts`.** Three consumers (UserField, MenuField, LinkField) still call it after this task lands. Its deletion is wpi-5-3's responsibility, after all consumers are migrated. Touching `useContentSearch.ts` or its test in this task is a scope-boundary violation.

**`rg useContentSearch src/` MUST still return non-zero results after this task.** Verify with the evaluator's coexistence audit.

## Context to read first (in this order)

1. **`generator/predecessor-output.md`** (this folder) — the runtime-read protocol for wpi-5-1's foundation (the actual function names, module paths, and middleware chain shape are recorded in wpi-5-1's handoff). Read first; do not import from `src/lib/apiFetchClient.ts` or `src/lib/queryClient.ts` until you have confirmed the surface.

2. **The wpi-5-1 generator handoff** — `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md`. Public API Surface section and Deviations section.

3. **`src/hooks/useContentSearch.ts`** — the current hook. Read its public API (`{ search, results, loading, error }`), its debounce behaviour (300ms), its pagination support (via `per_page` option), and its mapSearchResult function. The new typed hooks supersede this but the SearchCombobox UI binding contract (loading, error, results array) must be preserved so the field components don't need UI rewrites.

4. **`src/components/fields/PostObjectField.tsx`** — file being migrated. Quote the `useContentSearch` consumption call site, the `handleSearch` callback, the `handleSelect` mapping, and the props passed to `<SearchCombobox>`. Your migration keeps the SearchCombobox binding intact and only swaps the hook.

5. **`src/components/fields/TaxonomyField.tsx`** — file being migrated. Same shape, plus the hierarchical ordering helper (`buildHierarchicalOrder(results)`). The hierarchical sort happens in the field component, not the hook — the hook returns raw terms.

6. **`src/components/fields/PostObjectField.test.tsx`** and **`src/components/fields/TaxonomyField.test.tsx`** — existing test files. These will need updates: mocks change from `useContentSearch` to the typed hook mocks. Read both to understand the existing assertion shapes.

7. **`src/hooks/usePreview.ts`** (or any existing hook in `src/hooks/`) — example of the project's hook authoring conventions (named export, file naming, JSDoc style, colocated test naming).

8. **The lessons index** at `.context/praxis/lessons/index.yaml`, then the FULL detail of the prescribed lesson:
   - `mock-referential-stability` (weight 2)

   Read `.context/praxis/lessons/mock-referential-stability.md` before drafting the Vitest tests. The lesson is the architectural anchor for the mock-object construction pattern in `usePostSearch.test.ts` and `useTermSearch.test.ts`.

## What to build

### (1) Create `src/hooks/usePostSearch.ts`

The hook wraps `useInfiniteQuery` and returns a shape compatible with the existing SearchCombobox bindings. Reference shape:

```ts
import { useInfiniteQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

export interface UsePostSearchOptions {
  search: string
  postType?: string | string[]
  perPage?: number
  enabled?: boolean
}

export interface PostSearchResult {
  id: number
  title: string
  subtype: string
  url: string
}

interface PostSearchPage {
  items: PostSearchResult[]
  totalPages: number
  currentPage: number
}

const DEFAULT_PER_PAGE = 10

export function usePostSearch(options: UsePostSearchOptions) {
  const { search, postType, perPage = DEFAULT_PER_PAGE, enabled = true } = options

  const subtype = Array.isArray(postType) ? postType.join(',') : postType

  const query = useInfiniteQuery<PostSearchPage>({
    queryKey: ['wp', 'posts', { search, subtype: subtype ?? 'any', perPage }],
    initialPageParam: 1,
    enabled: enabled && search.trim().length > 0,  // gate: empty search returns no results
    getNextPageParam: (lastPage) =>
      lastPage.currentPage < lastPage.totalPages ? lastPage.currentPage + 1 : undefined,
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams()
      params.set('search', search)
      params.set('_fields', 'id,title,subtype,url')
      params.set('per_page', String(perPage))
      params.set('page', String(pageParam))
      if (subtype) params.set('subtype', subtype)

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/search?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Post search failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      const items = (await response.json()) as Array<{ id: number; title: { rendered?: string } | string; subtype: string; url: string }>
      const totalPages = Number(response.headers.get('X-WP-TotalPages')) || 1

      return {
        items: items.map((item) => ({
          id: item.id,
          title: typeof item.title === 'string' ? item.title : (item.title?.rendered ?? ''),
          subtype: item.subtype,
          url: item.url,
        })),
        totalPages,
        currentPage: Number(pageParam),
      }
    },
  })

  const results = query.data?.pages.flatMap((p) => p.items) ?? []

  return {
    results,
    loading: query.isLoading || query.isFetching,
    error: query.error,
    hasNextPage: query.hasNextPage ?? false,
    fetchNextPage: query.fetchNextPage,
  }
}
```

Adapt as needed for the actual `apiFetch` surface (the predecessor's handoff may have chosen a slightly different import path or shape).

### (2) Create `src/hooks/useTermSearch.ts`

```ts
import { useInfiniteQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

export interface UseTermSearchOptions {
  taxonomy: string
  search: string
  perPage?: number
  enabled?: boolean
}

export interface TermSearchResult {
  id: number
  name: string
  slug: string
  parent: number
}

const DEFAULT_PER_PAGE = 20

export function useTermSearch(options: UseTermSearchOptions) {
  // Same pattern as usePostSearch but for /wp/v2/{taxonomy}.
  // Returns raw terms (the field component applies hierarchical sort).
  // ...
}
```

Two differences from `usePostSearch`:

- Query path: `/wp/v2/${taxonomy}?...` (where `taxonomy` is the REST base — e.g., `categories`, `tags`, or a custom taxonomy's `rest_base`).
- The `enabled` gate is different: terms typeahead allows an empty search to return all terms (since taxonomies are typically small). Default `enabled: true` regardless of `search.trim().length`.
- Field mapping: `_fields=id,name,slug,parent`.

### (3) Create colocated tests

`src/hooks/usePostSearch.test.ts` and `src/hooks/useTermSearch.test.ts`. Each must cover:

- **Initial fetch**: when `search` is non-empty (and `enabled !== false`), the hook makes one apiFetch call with the expected URL parameters.
- **Pagination via `fetchNextPage`**: after the initial fetch, calling `fetchNextPage` issues a second apiFetch with `page=2` in the URL parameters.
- **Result mapping**: the hook returns a flattened `results` array of typed items (with the expected `id`, `title`/`name`, etc. fields).
- **Empty search gate** (PostObjectField only): when `search.trim().length === 0`, no apiFetch call is made and `results` is an empty array.
- **Error path**: when apiFetch rejects with a `Response` (status 500), the hook surfaces `error` with the parsed error code. Use `mockRejectedValueOnce(new Response('{"code":"rest_error","message":"..."}', { status: 500 }))`.
- **Stable-mock discipline** (per lesson `mock-referential-stability`, weight 2): mock return values are module-level constants. Do NOT construct inline objects inside `mockResolvedValueOnce({ ... })` for values that the component will reference in dep arrays. The pattern:

   ```ts
   // At top of test file:
   const POST_SEARCH_RESPONSE_BODY = [
     { id: 1, title: 'Hello', subtype: 'post', url: '/hello' },
     { id: 2, title: 'World', subtype: 'page', url: '/world' },
   ]
   const POST_SEARCH_RESPONSE = new Response(JSON.stringify(POST_SEARCH_RESPONSE_BODY), {
     status: 200,
     headers: { 'X-WP-TotalPages': '3' },
   })

   // In test:
   mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE.clone())  // .clone() for each test re-use
   ```

   For tests that exercise multi-page pagination, separate constants per page.

Use `renderHook` from `@testing-library/react` with a wrapper that mounts the QueryClient:

```ts
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },  // disable retry in tests for fast failure
  })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

// In test:
const { result } = renderHook(() => usePostSearch({ search: 'hello' }), { wrapper: createWrapper() })
await waitFor(() => expect(result.current.loading).toBe(false))
expect(result.current.results).toEqual([...])
```

### (4) Migrate `src/components/fields/PostObjectField.tsx`

Replace the `useContentSearch` consumption with `usePostSearch`. The change is surgical:

- Remove `import { useContentSearch } from '@/hooks/useContentSearch'`.
- Add `import { usePostSearch } from '@/hooks/usePostSearch'`.
- Replace `const { search, results, loading, error } = useContentSearch()` with hook consumption that drives off a local `search` state:

   ```tsx
   const [searchTerm, setSearchTerm] = useState('')
   const { results, loading, error } = usePostSearch({
     search: searchTerm,
     postType: subtypes,  // existing variable from field config
     perPage: 10,
   })

   const handleSearch = useCallback((query: string) => {
     setSearchTerm(query)
   }, [])
   ```

   The `handleSearch` shape stays a `(query: string) => void` so the SearchCombobox's `onSearch` prop continues to work. The hook re-issues queries when `searchTerm` changes (debounced by TanStack Query's natural `staleTime`-aware behaviour; the previous 300ms debounce in `useContentSearch` is replaced by query-key-driven re-fetching with `keepPreviousData`).

- The `handleSelect` callback is unchanged — it maps a `PostSearchResult` to the field's stored value shape.
- The SearchCombobox props (`onSearch={handleSearch}`, `results={results}`, `loading={loading}`, `error={error}`) stay structurally the same.

### (5) Migrate `src/components/fields/TaxonomyField.tsx`

Same shape as PostObjectField, but use `useTermSearch` with the `taxonomy` (REST base) and `search` parameters. The hierarchical ordering helper (`buildHierarchicalOrder(results)` or equivalent) stays in the field component — pass the hook's `results` through it before binding to the UI.

If the field component supports multi-select, the selection state and SearchCombobox multi-select binding are unchanged.

### (6) Update `PostObjectField.test.tsx` and `TaxonomyField.test.tsx`

The existing tests mock `useContentSearch`. Replace those mocks with mocks of the new hooks:

```ts
vi.mock('@/hooks/usePostSearch', () => ({
  usePostSearch: vi.fn(() => MOCK_RETURN),
}))
```

Where `MOCK_RETURN` is a module-level constant (per `mock-referential-stability`). Update assertions to match the new hook's return shape (`results`, `loading`, `error`, `hasNextPage`, `fetchNextPage`).

If the existing tests assert on `search()` calls (the old hook's imperative `search(...)` function), translate those to assertions on the hook being called with the expected `{ search, postType, perPage }` options.

### (7) Run validations locally

Before declaring done:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test src/hooks/usePostSearch
cd /data/projects/wp-component-editor/ && npm run test src/hooks/useTermSearch
cd /data/projects/wp-component-editor/ && npm run test src/components/fields/PostObjectField
cd /data/projects/wp-component-editor/ && npm run test src/components/fields/TaxonomyField
cd /data/projects/wp-component-editor/ && npm run test
```

Per lesson `test-failures-never-out-of-scope` (weight 5, embedded by reference), green is green, red is red. Fix any failure in scope or escalate as a blocker.

## Predecessor output — quick reference

Before drafting code:

1. Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md`'s Public API Surface section.
2. Read `src/lib/apiFetchClient.ts` at HEAD (the actual file produced by wpi-5-1) to confirm what's exported.
3. Read `src/App.tsx` to confirm where `<QueryClientProvider>` is mounted.

If wpi-5-1 deviated from its planned shape (e.g., a different export name, a different QueryClientProvider mount point), adapt your code to reality. Do not work from the wpi-5-1 prompt's expected shape — work from the actual code.

## Lessons applied — enumerate by id in your handoff

The task's `lessons` array names one prescribed lesson; enumerate it in the handoff's Lessons Applied section with grounding artefacts:

- **`mock-referential-stability` (weight 2)** — grounding artefact: the Vitest mock setup in `usePostSearch.test.ts` and `useTermSearch.test.ts` declares mock return values as module-level constants (e.g., `const POST_SEARCH_RESPONSE_BODY = [...]` at top of file) rather than inline objects passed to `mockResolvedValueOnce({ ... })`. Stability matters here because the field components feed hook returns into React dep arrays (e.g., `useCallback(handleSelect, [results])`), and an inline-object mock would cause referential instability across rerenders.

If the lessons array contains additional lessons when you read it, enumerate each.

## Output format

Write your handoff to `handoffs/generator-result-{N}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files Changed** — full list with one-line description.
- **Public API Surface** — exports of `src/hooks/usePostSearch.ts` and `src/hooks/useTermSearch.ts` (function signatures + return shape), so wpi-5-3 can pattern-match.
- **Deviations** — any departure from the prompt or this static context.
- **Coexistence Audit** — confirm `rg useContentSearch src/` still returns non-zero (UserField, MenuField, LinkField still consume it).
- **Lessons Applied** — enumerate `mock-referential-stability` by id with grounding artefact.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction you hit (e.g., `apiFetch({ parse: false })` rejection-handling discovery, TanStack Query `useInfiniteQuery` API surface, test-wrapper boilerplate, pagination header reading).

## What you do NOT do

- You do NOT run `git commit` or stage files. The orchestrator owns commits.
- You do NOT modify `src/components/fields/UserField.tsx`, `MenuField.tsx`, `LinkField.tsx`. Those are wpi-5-3's scope.
- You do NOT delete or modify `src/hooks/useContentSearch.ts`. Three consumers still use it after this task; deletion is wpi-5-3.
- You do NOT modify `WordPressProvider.tsx`'s existing `apiFetch`. The new `@wordpress/api-fetch` npm-package middleware (registered in wpi-5-1) coexists with `useCms().apiFetch`.
- You do NOT write progress entries or update task status. The documentation step handles that.
- You do NOT classify any failure as "baseline: true" and pass with caveats.
