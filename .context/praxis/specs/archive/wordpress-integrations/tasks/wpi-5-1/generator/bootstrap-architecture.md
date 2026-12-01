# Bootstrap Architecture — wpi-5-1

This file pre-resolves three load-bearing architectural choices for the TanStack Query + `@wordpress/api-fetch` foundation. Read it before writing any code.

## Choice 1 — `QueryClientProvider` placement

The existing provider chain in `src/App.tsx` is (outer → inner):

```
PortalContainerProvider
  Toaster
  WordPressProvider                      ← apiFetch / nonce / cmsData live here
    FeatureFlagsProvider
      FieldTypesProvider
        ConfigProvider
          EditorStateProvider
            HistoryProvider
              ValidationProvider
                AppContent (renders <FieldRenderer />, where relational fields live)
```

**Mount `QueryClientProvider` immediately INSIDE `WordPressProvider`** (between `WordPressProvider` and `FeatureFlagsProvider`). Rationale:

- The four typed query hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList` — coming in wpi-5-2/5-3) consume `apiFetch` from `useCms()`, which is `WordPressProvider`'s context. `QueryClientProvider` must sit INSIDE that boundary so `useCms()` resolves correctly inside any query hook.
- Mounting it at the React-root level (outside `<App>` in `src/main.tsx`, before `<StrictMode>`) is also acceptable IF the QueryClient itself is created in `src/main.tsx` and the `apiFetch` configuration is independent of React context. This task takes that approach for `apiFetch` middleware registration (which must run BEFORE any React mount), but mounts `QueryClientProvider` inside `WordPressProvider` rather than at the root, to keep React-context co-located.

**Anti-pattern** — mounting `QueryClientProvider` inside `AppContent` or any provider that sits below `WordPressProvider`. Doing so breaks the `useQuery` calls in relational fields because the QueryClient context becomes unavailable when fields render.

## Choice 2 — `apiFetch` middleware registration runs BEFORE React mount

`@wordpress/api-fetch` is a module-level singleton with a chain of registered middleware. Calls to `apiFetch()` walk the chain in registration order. Middleware MUST be registered before the first `apiFetch()` call fires.

The middleware registration site is `src/main.tsx`, executed synchronously before `createRoot(...).render(...)`:

```ts
// src/main.tsx — order matters
import apiFetch from '@wordpress/api-fetch'
// ... existing imports

// 1. Register middleware (synchronous, module-scope effects).
//    NOTE: @wordpress/api-fetch v7+ does NOT expose createNonceMiddleware /
//    createRootURLMiddleware as named exports. They are properties on the
//    default export. The named-import form throws TS2614 at compile time.
const nonceMiddleware = apiFetch.createNonceMiddleware(cmsData.nonce)
apiFetch.use(apiFetch.createRootURLMiddleware(cmsData.restUrl))
apiFetch.use(nonceMiddleware)
apiFetch.use(reactive403Middleware)  // see Choice 3

// 2. Export the nonceMiddleware reference for the Heartbeat listener to mutate .nonce
// (Held at module scope in the new src/lib/apiFetchClient.ts module.)

// 3. NOW mount React
createRoot(rootElement).render(
  <StrictMode>
    <App ... />
  </StrictMode>,
)
```

**The nonce-middleware reference is held at module scope.** `createNonceMiddleware(initialNonce)` returns a middleware function with a mutable `.nonce` property. Both the Heartbeat tick listener (proactive refresh) and the reactive 403 middleware (reactive refresh) reassign `.nonce` on that same reference. The reference lives in `src/lib/apiFetchClient.ts` and is imported into `src/main.tsx` for registration.

**Anti-pattern** — registering middleware inside a React `useEffect` (e.g., a `useApiFetchBootstrap` hook). React effects fire AFTER the first render, by which time `useQuery` calls may have already triggered an unauthenticated fetch. The registration must be a synchronous module-level side-effect of `src/main.tsx`'s top-level execution.

## Choice 3 — Nonce-refresh: Heartbeat (proactive) + reactive 403 fallback (dual defence)

WordPress nonces have a default lifetime of 12–24 hours. Two refresh mechanisms cover the full failure-mode space:

### 3a — Proactive: WordPress Heartbeat

WordPress's Heartbeat API ticks every 60 seconds in active editor sessions and exposes `data.rest_nonce` in the tick event payload (or it can be made to via a `heartbeat_send` PHP filter — verify whether the WordPress install already exposes `rest_nonce` in Heartbeat ticks; if not, the PHP filter is the proper add).

```ts
// src/lib/apiFetchClient.ts
jQuery(document).on('heartbeat-tick', (_event, data) => {
  if (data?.rest_nonce && typeof data.rest_nonce === 'string') {
    nonceMiddleware.nonce = data.rest_nonce
  }
})
```

Wrap this in a defensive try/catch: jQuery may be absent in some test contexts, and the data shape varies by WP version.

### 3b — Reactive: 403 catch-and-replay middleware

For edge cases where Heartbeat hasn't ticked yet (e.g., nonce expires between two consecutive `apiFetch` calls within 60s of session start), a reactive middleware catches the 403 + `rest_cookie_invalid_nonce` response and replays the request with a freshly-fetched nonce.

```ts
// src/lib/apiFetchClient.ts
const reactive403Middleware: ApiFetchMiddleware = async (options, next) => {
  try {
    return await next(options)
  } catch (err) {
    if (isStaleNonceError(err)) {
      const freshNonce = await fetchFreshNonce()
      nonceMiddleware.nonce = freshNonce
      return await next(options)  // single replay; QueryClient retry predicate prevents loop
    }
    throw err
  }
}
```

`isStaleNonceError(err)` discriminates the response shape: when `parse: true` (default), the err is a `WP_Error`-shaped object with `code === 'rest_cookie_invalid_nonce'`; when `parse: false`, the err is a raw `Response` with status 403, and the body must be parsed via `await err.clone().json()` then `.code` checked. The middleware MUST handle both shapes (per lesson `wp-apifetch-parse-false-rejects`).

`fetchFreshNonce()` calls `admin-ajax.php?action=rest-nonce` (a WordPress core endpoint that returns the current nonce for the logged-in user). The response is plain text containing the nonce string.

**Anti-pattern** — replaying inside the QueryClient's retry callback. The retry callback fires after the middleware chain throws, by which time the request shape may not be cleanly replayable (one-off side effects in middleware). Replaying in the middleware itself keeps the replay close to the failure point.

**Retry predicate complements (not duplicates) the reactive middleware.** The QueryClient is configured with:

```ts
retry: (attempt, err) => err?.code !== 'rest_cookie_invalid_nonce' && attempt < 2
```

This means: do NOT retry on stale-nonce errors at the QueryClient layer (the middleware already replayed once); DO retry generic network errors up to 2 attempts. The two layers together cover stale-nonce (middleware) + transient network (QueryClient).

## What does NOT change in this task

- `src/contexts/WordPressProvider.tsx` keeps its existing `apiFetch` implementation that delegates to `window.wp.apiFetch`. Existing consumers (including the still-live `useContentSearch` hook) continue to use it unchanged. The new `@wordpress/api-fetch` npm package coexists side-by-side.
- `src/hooks/useContentSearch.ts` is NOT touched. It still consumes `useCms().apiFetch`. Its deletion happens in wpi-5-3 after all consumers are migrated.
- No relational field component (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`, `LinkField`) is modified in this task. Their migration happens in wpi-5-2 and wpi-5-3.
- No change to PHP code, REST routes, or `_wce_data` shape.

## What DOES change

- `package.json`: add `@tanstack/react-query: ^5` and `@wordpress/api-fetch: latest` to `dependencies`.
- `package-lock.json` / `pnpm-lock.yaml`: regenerated by the package-manager install.
- `src/main.tsx`: import `apiFetch` and middleware factories; register middleware synchronously before `createRoot(...).render(...)`.
- `src/lib/apiFetchClient.ts`: NEW file. Holds the nonce-middleware reference, the Heartbeat tick listener, the reactive 403 middleware, the `fetchFreshNonce()` helper, the `isStaleNonceError(err)` discriminator.
- `src/lib/queryClient.ts`: NEW file. Exports a `createQueryClient()` factory returning a `QueryClient` configured with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, and the retry predicate above.
- `src/App.tsx` (or wherever `WordPressProvider` is rendered): wrap children with `<QueryClientProvider client={queryClient}>` inside the existing `WordPressProvider`. The `queryClient` instance is created once in `src/main.tsx` and passed down, OR created inline via `useMemo` in `App` — either is acceptable; the static-context's recommendation is to create it in `src/main.tsx` and pass it via props to keep React Strict Mode safe (two renders in dev mode would otherwise create two QueryClient instances if `useMemo` is the construction site).
- `src/lib/apiFetchClient.test.ts`: NEW Vitest file. Mocks `window.fetch` (or `@wordpress/api-fetch` directly), asserts the Heartbeat listener mutation, asserts the 403 → replay path, asserts the WP_Error vs Response shape discrimination.

## Verification before drafting

Before writing any code, confirm:

1. `cmsData.nonce` is in scope at `src/main.tsx`'s middleware registration site. The current shape passes `cmsData` to `<App cmsData={cmsData} />`; you may need to either parse the `data-cms` script tag earlier in `src/main.tsx`'s body or pass `cmsData.nonce` and `cmsData.restUrl` to the new `src/lib/apiFetchClient.ts` via a setup function called before `createRoot`. Pick whichever is cleaner against the existing `src/main.tsx` shape.
2. The Heartbeat API is actually emitting `rest_nonce` in this WP install. If it is not (verify via DevTools console: `jQuery(document).on('heartbeat-tick', (_e, d) => console.log(d))` for one tick window), add a small PHP filter `add_filter('heartbeat_send', fn($r) => ['rest_nonce' => wp_create_nonce('wp_rest'), ...$r])` in the free plugin's bootstrap. Note this as a deviation if needed.
3. `admin-ajax.php?action=rest-nonce` is a real WordPress core endpoint (it is — added in WP 4.5). No extra registration needed.

## Lessons applied

- **`wp-apifetch-parse-false-rejects` (weight 2)** — anchors the dual-shape error handling in `isStaleNonceError(err)`: WP_Error-shape object when `parse: true`, raw `Response` when `parse: false`. Both must be discriminated. Test mocks must use `mockRejectedValueOnce(new Response(...))` and `mockRejectedValueOnce({ code: '...', ... })` separately.
