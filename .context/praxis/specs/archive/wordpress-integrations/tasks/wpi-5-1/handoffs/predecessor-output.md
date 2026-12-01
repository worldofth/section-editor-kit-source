# Predecessor Output — wpi-5-1 (for wpi-5-2 / wpi-5-3 / wpi-5-4)

This document is the canonical, terse summary of the public-API surface and architectural choices established by wpi-5-1. Downstream tasks (wpi-5-2, wpi-5-3, wpi-5-4, wpi-5-review) should read this file as the primary reference before consulting the full generator result for implementation detail.

## Public API Surface

### `src/lib/apiFetchClient.ts`

- **`bootstrapApiFetch(nonce: string, restUrl: string): void`**
  - Registers three middleware on the `@wordpress/api-fetch` singleton: nonce middleware, root-URL middleware, and reactive-403 middleware.
  - Idempotent guard: calling twice is safe (second call returns immediately).
  - **Must be called exactly once before React mounts.** Currently invoked from `src/main.tsx` before `containers.forEach`.
  - Attaches the Heartbeat listener for proactive nonce refresh.

- **`isStaleNonceError(err: unknown): Promise<boolean>`**
  - Discriminates stale REST nonce errors across both `@wordpress/api-fetch` response shapes:
    - **parse:false path** (default): receives a `Response` instance on non-2xx. Checks `status === 403` and parses body JSON to check `code === 'rest_cookie_invalid_nonce'`.
    - **parse:true path**: receives a WP_Error-shaped object. Checks `err.code === 'rest_cookie_invalid_nonce'` directly.
  - Async because the parse:false path requires `await response.clone().json()` for body parsing.
  - Returns `true` for stale-nonce errors, `false` for all other error shapes.

- **`fetchFreshNonce(): Promise<string>`**
  - Fetches a fresh nonce from `/wp-admin/admin-ajax.php?action=rest-nonce`.
  - Uses `window.fetch` directly (not `apiFetch`, avoiding infinite recursion).
  - Returns the trimmed nonce string.
  - Rethrows on network failure (rejection propagates to the caller).

### `src/lib/queryClient.ts`

- **`createQueryClient(): QueryClient`**
  - Factory function returning a `QueryClient` instance configured with:
    - `staleTime: 30_000` — data is fresh for 30 seconds after successful fetch
    - `refetchOnWindowFocus: true` — refetch when window regains focus
    - `refetchOnMount: 'always'` — refetch every time a component mounts a query
    - `placeholderData: keepPreviousData` — avoid showing stale UI during refetch
    - `retry: (failureCount, error) => { if (error.code === 'rest_cookie_invalid_nonce') return false; return failureCount < 2; }` — suppress auto-retry on nonce errors (the reactive middleware handles retry)
  - Called once per page from `src/main.tsx`, before mounting any components.
  - The same instance is passed to all `<App>` components on a page via prop.

### `src/main.tsx` modifications

- Imports `bootstrapApiFetch` from `src/lib/apiFetchClient.ts` and `createQueryClient` from `src/lib/queryClient.ts`.
- Calls `bootstrapApiFetch(firstCmsData.nonce, firstCmsData.restUrl)` synchronously **before** any `createRoot(...).render(...)` call.
  - `firstCmsData` is parsed from the first container's `data-cms` script tag (existing pattern).
  - All containers share the same WordPress session credentials, so the first container's nonce/restUrl are authoritative for the page.
- Creates one `QueryClient` instance via `createQueryClient()` (also before `createRoot`).
- Passes the `QueryClient` instance to each `<App>` component via a `queryClient` prop.

### `src/App.tsx` modifications

- Accepts `queryClient: QueryClient` prop from `main.tsx`.
- Mounts `<QueryClientProvider client={queryClient}>` **immediately inside** `<WordPressProvider>` (after `WordPressProvider` element opens, before `FeatureFlagsProvider`).
  - This is **Choice 1** from the architecture spec: QueryClientProvider inside WordPressProvider, not at React root.
  - Consequence: hooks below can access `useCms()` and `useQuery` in the same component without provider nesting issues.

## Architectural Choices Landed

### QueryClientProvider placement

**Inside `WordPressProvider`** — The provider is mounted as the first child element inside `<WordPressProvider>`, wrapping `<FeatureFlagsProvider>` and all content below.

**Rationale:** Downstream relational-field hooks need to call `useCms()` to access `apiFetch`, and `useCms()` is provided by `WordPressProvider`. Placing `QueryClientProvider` inside ensures that all descendants can use both `useQuery` and `useCms()` together without nested provider conflicts.

### WP Heartbeat integration shape

**Heartbeat tick listener registered unconditionally** — The `attachHeartbeatListener` function is called from `bootstrapApiFetch` and registers a jQuery `.on('heartbeat-tick')` listener that fires every time WordPress's native Heartbeat mechanism ticks (~15s intervals).

**Listener behaviour:**
- Reads `rest_nonce` from the tick data (WordPress injects this automatically if no plugins suppress it).
- Mutates `nonceMiddlewareRef.nonce` directly (the nonce middleware uses this value for every request).

**Fallback path:** If the Heartbeat does not emit `rest_nonce` (because a plugin suppresses it), the reactive 403 middleware will catch a stale-nonce error on the next request and call `fetchFreshNonce()` to acquire a fresh nonce synchronously.

**No PHP filter was added.** The WP Heartbeat already emits `rest_nonce` by default; no plugin-level modification was required.

### cmsData passing mechanism

**Existing parser is unchanged** — `src/contexts/WordPressProvider.tsx` continues to parse the `data-cms` script tag and delegate REST calls through `window.wp.apiFetch`. No earlier-parse step was added.

The bootstrap process reads from the `data-cms` script once at module-load time (in `main.tsx`) to extract the initial nonce and restUrl. The `apiFetch` singleton is configured with these values before React mounts. Subsequently, all API calls (whether from React Query hooks or direct `apiFetch` calls) route through the registered middleware chain.

## Deviations Recorded

Three deviations from the architecture specification were recorded:

1. **`createNonceMiddleware` / `createRootURLMiddleware` as property access**
   - Pre-approved: true | Budget-counted: false
   - The package exports these as properties on the default export, not named exports.
   - `apiFetchClient.ts` uses `apiFetch.createNonceMiddleware(nonce)` instead of `import { createNonceMiddleware }`.

2. **Heartbeat listener test isolation via simulation**
   - Pre-approved: true | Budget-counted: false
   - The module initializes at import time, so jQuery stubs cannot intercept the real handler registration.
   - Tests verify the handler mutation contract directly against `mockNonceMiddlewareRef` (same object as module-scope ref).

3. **Bootstrap reads from first container only**
   - Pre-approved: true | Budget-counted: false
   - Multi-container page architecture already existed.
   - Bootstrap reads nonce/restUrl from the first container's `data-cms` script (all containers share session).

## What Downstream Tasks Should Read

1. **This file** for the bootstrap function names, middleware registration shape, and provider placement choice.
2. **`src/lib/apiFetchClient.ts`** for the actual middleware implementation and the `isStaleNonceError` dual-shape logic.
3. **`src/lib/queryClient.ts`** for the QueryClient defaults — downstream hooks do NOT override these.
4. **`src/main.tsx`** to see where `bootstrapApiFetch` and `createQueryClient` are called.
5. **`src/App.tsx`** to see where `<QueryClientProvider>` is mounted inside `<WordPressProvider>`.
6. **The full `generator-result-1.md`** if implementation details (e.g., middleware ordering, reactive 403 retry logic) need clarification.

## Scope Boundary

No changes were made to:
- `src/components/fields/PostObjectField.tsx`
- `src/components/fields/TaxonomyField.tsx`
- `src/components/fields/UserField.tsx`
- `src/components/fields/MenuField.tsx`
- `src/components/fields/LinkField.tsx`
- `src/hooks/useContentSearch.ts`
- `src/contexts/WordPressProvider.tsx` (apiFetch delegation unchanged)

All middleware registration is transparent to existing code. Downstream tasks begin by creating `usePostSearch` and `useTermSearch` hooks that leverage the new `@tanstack/react-query` infrastructure and call `useCms().apiFetch` as they do today.
