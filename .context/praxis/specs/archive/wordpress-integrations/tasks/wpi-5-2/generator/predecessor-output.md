# Predecessor Output — wpi-5-2

This task depends on `wpi-5-1` (TanStack Query + apiFetch bootstrap). The bootstrap chose specific names and shapes that this task must consume verbatim. Do NOT assume — runtime-read the predecessor's handoff before drafting any import.

## Runtime-read protocol

Before writing any code that imports from `src/lib/apiFetchClient.ts` or `src/lib/queryClient.ts`, do this:

1. **Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/predecessor-output.md` FIRST.** This is the canonical predecessor-output document emitted by wpi-5-1's documentation step. It collapses the Public API Surface + Deviations into a single source of truth. Use it as your primary anchor.

2. If `predecessor-output.md` is missing OR if a specific detail you need is not covered there, fall back to reading `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md`. The "Public API Surface" section names:
   - The exact module paths (typically `src/lib/apiFetchClient.ts` and `src/lib/queryClient.ts`, but verify).
   - The exported function names (e.g., `bootstrapApiFetch`, `createQueryClient`, or whatever the generator chose).
   - Whether the QueryClient is created in `src/main.tsx` and passed to `App` via a prop, OR constructed inside `App.tsx` via `useMemo`.
   - The shape of the apiFetch middleware chain (which middlewares are registered in what order).

3. Read the actual source files:
   - `src/lib/apiFetchClient.ts` — confirm the bootstrap-entry function name.
   - `src/lib/queryClient.ts` — confirm `createQueryClient()` (or alternate name) is exported.
   - `src/App.tsx` — locate the `<QueryClientProvider>` mount and confirm it wraps `<FieldRenderer>` (and thus all field components).
   - `src/main.tsx` — confirm middleware registration runs synchronously before `createRoot(...)`.

4. If wpi-5-1's deviations list includes any architectural choice that affects how query hooks consume the foundation (e.g., the QueryClient is constructed in main.tsx vs App.tsx; or the apiFetch is from a different module than expected), adapt your hook code accordingly.

## Expected API surface (subject to runtime confirmation)

The most likely shape, based on `wpi-5-1`'s prompt:

- `apiFetch` (default export from `@wordpress/api-fetch`) is registered with `createRootURLMiddleware`, `createNonceMiddleware`, and a reactive 403 middleware. Your hooks import `apiFetch` from `@wordpress/api-fetch` directly and call it — middleware applies automatically.
- `useQuery` and `useInfiniteQuery` from `@tanstack/react-query` work because `<QueryClientProvider>` wraps the field renderer.
- `keepPreviousData` from `@tanstack/react-query` is the literal value to pass as `placeholderData` if you override per-query (you generally should not — the QueryClient default already sets it).

## REST routes consumed (verified-existing, no changes)

PostObjectField's existing call site uses `/wp/v2/search` with the `subtype` query parameter for post-type filtering. Your `usePostSearch` hook wraps the same route. The route's pagination headers (`X-WP-Total`, `X-WP-TotalPages`) are standard WordPress REST headers — confirm by issuing a manual `curl` against the docker site if uncertain (`commands.json` has the URLs and admin credentials).

TaxonomyField's existing call site uses `/wp/v2/{restBase}` (where `restBase` is the taxonomy's REST base, e.g., `categories`, `tags`, or `wp/v2/category` for the default). Your `useTermSearch` hook wraps the same route. Hierarchical taxonomies return a `parent` field on each term; the existing field component sorts results into hierarchical order via `buildHierarchicalOrder(results)`. Preserve that ordering — the hook returns raw terms, the field component applies hierarchical sort.

## File contracts the hooks must satisfy

### `src/hooks/usePostSearch.ts`

```ts
import { useInfiniteQuery, keepPreviousData } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

export interface UsePostSearchOptions {
  search: string
  postType?: string | string[]   // 'subtype' query param; can be single or comma-joined
  perPage?: number               // default 10
  enabled?: boolean              // gate via React Query enabled flag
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

Internal shape: `useInfiniteQuery({ queryKey: ['wp', 'posts', options], queryFn: ({ pageParam }) => ..., getNextPageParam: (lastPage) => ... })`. `queryFn` calls `apiFetch({ path: '/wp/v2/search?...', parse: false })` to read pagination headers; on success, parse `await response.json()` for the body and `Number(response.headers.get('X-WP-TotalPages'))` for `getNextPageParam`'s decision; on rejection, the catch must handle `err instanceof Response` per `wp-apifetch-parse-false-rejects` (the wpi-5-1 reactive middleware handles 403s automatically, but other failures need re-throwing in a usable shape).

### `src/hooks/useTermSearch.ts`

```ts
export interface UseTermSearchOptions {
  taxonomy: string               // the REST base, e.g., 'category', 'post_tag'
  search: string
  perPage?: number               // default 20
  enabled?: boolean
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

Same internal shape as `usePostSearch`. The query path is `/wp/v2/${taxonomy}?...`. The `parent` field on each term is what the existing `buildHierarchicalOrder()` helper consumes; the hook returns raw terms, the field component applies sort.

## Lessons applied — predecessor anchor

The wpi-5-1 reactive 403 middleware shipped the dual-shape `isStaleNonceError(err)` discriminator. Your hooks DO NOT need to re-implement stale-nonce handling — the middleware already covers it. The query hooks' own try/catch handles:

- Non-stale 403/401 (authentication denied for other reasons): re-throw with a clear error shape so React Query's error state surfaces it.
- 404/500 (genuine server errors): re-throw similarly.
- Network failures (`TypeError: Failed to fetch`): re-throw.

The QueryClient's `retry` predicate (set in wpi-5-1) does NOT retry on `code === 'rest_cookie_invalid_nonce'` and retries up to 2 attempts for other errors. Your hooks do not configure their own retry.
