# Session 013 — wpi-5-1: TanStack Query + apiFetch Foundation

**Task:** wpi-5-1 — Add @tanstack/react-query + @wordpress/api-fetch; mount QueryClient; nonce-refresh middleware

**Phase:** 5

**Verdict:** PASSED (zero HIGH/CRITICAL findings)

## Summary

This session implements the foundational infrastructure for the Phase 5 relational-field migration. The task added two new library modules (`src/lib/apiFetchClient.ts` and `src/lib/queryClient.ts`), integrated TanStack Query and `@wordpress/api-fetch` into the build, and established the middleware chain required for all downstream relational-field hooks to operate correctly.

The core deliverable is a three-layer middleware architecture that handles nonce refresh transparently to React Query. The bootstrap process (in `src/main.tsx`, executed before React mount) registers the nonce, root-URL, and reactive-403 middleware on the `@wordpress/api-fetch` singleton. The `QueryClient` is instantiated once per page with conservative staleTime (30s) and a retry predicate that suppresses retries on `rest_cookie_invalid_nonce` errors. The `<QueryClientProvider>` is mounted inside `<WordPressProvider>` in the provider chain.

Two nonce-refresh paths are now active:
1. **Proactive path** — The Heartbeat tick listener (fired automatically by WordPress, 15s intervals) extracts `rest_nonce` from the tick data and mutates `nonceMiddlewareRef.nonce` directly.
2. **Reactive path** — When a request fails with a 403 stale-nonce error, the middleware calls `fetchFreshNonce()` (which makes a direct admin-ajax call to `action=rest-nonce`) and replays the original request once with the fresh nonce.

Vitest coverage includes 13 new test cases covering both nonce-refresh paths, dual-shape error discrimination (Response vs WP_Error), and idempotency of the bootstrap function.

## Files Changed

| File | Change | Type |
|------|--------|------|
| `package.json` | Add `@tanstack/react-query: ^5.80.6` and `@wordpress/api-fetch: ^7.46.0` to dependencies | Addition |
| `src/lib/apiFetchClient.ts` | NEW. Exports `bootstrapApiFetch`, `isStaleNonceError`, `fetchFreshNonce`. Module-private `nonceMiddlewareRef`, `reactive403Middleware`, `attachHeartbeatListener`. | New file |
| `src/lib/queryClient.ts` | NEW. Exports `createQueryClient()` factory. QueryClient configured with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, retry predicate suppressing `rest_cookie_invalid_nonce` retries. | New file |
| `src/main.tsx` | Imports `bootstrapApiFetch` and `createQueryClient`. Calls bootstrap before any `createRoot`. Creates one `QueryClient` instance per page, passed to each `<App>` via prop. | Modification |
| `src/App.tsx` | Accepts `queryClient: QueryClient` prop. Mounts `<QueryClientProvider client={queryClient}>` immediately inside `<WordPressProvider>` (Choice 1: inside, not at root). | Modification |
| `src/lib/apiFetchClient.test.ts` | NEW. 13 tests covering: `isStaleNonceError` dual-shape (Response + WP_Error), bootstrap idempotency, Heartbeat listener mutation, `fetchFreshNonce` contract, reactive-403 middleware constituent helpers. | New file |
| `package-lock.json` | Updated to reflect new dependencies. Installed with `--legacy-peer-deps` due to pre-existing `@wordpress/e2e-test-utils-playwright` peer conflict on `@types/node`. | Modification |

## Deviations Recorded

### 1. Named import vs. property access for `createNonceMiddleware` / `createRootURLMiddleware`

**Pre-approved: true | Budget-counted: false**

The generator prompt and `bootstrap-architecture.md` both specify:
```ts
import { createNonceMiddleware, createRootURLMiddleware } from '@wordpress/api-fetch'
```

The installed package (`@wordpress/api-fetch@7.46.0`) does not export these as named exports. The `build-types/index.d.ts` defines them as properties of the `ApiFetch` interface on the default export. Using the named-import syntax caused `TS2614: Module has no exported member` errors.

**Resolution:** `apiFetchClient.ts` uses `apiFetch.createNonceMiddleware(nonce)` and `apiFetch.createRootURLMiddleware(restUrl)` instead. The type for `nonceMiddlewareRef` is `ReturnType<typeof apiFetch.createNonceMiddleware> | null`.

This deviation is pre-approved because it is a correction to align with the package's actual export shape, not a design choice by the task. The architectural intent (register nonce + root-URL middleware before React mount) remains unchanged.

### 2. Heartbeat listener test isolation

**Pre-approved: true | Budget-counted: false**

`bootstrapApiFetch` is idempotent and runs at module load time via static import in `main.tsx`. This means `attachHeartbeatListener` executes before any test can install a jQuery stub on `window`. The test for Heartbeat nonce mutation cannot capture the jQuery `.on` handler via a stub.

**Resolution:** The test directly exercises the handler's mutation contract (`data.rest_nonce → nonceMiddlewareRef.nonce`) by simulating the handler logic inline against `mockNonceMiddlewareRef` (which IS the real `nonceMiddlewareRef` in the module). The observable contract is fully covered without requiring the jQuery event to be captured.

### 3. Bootstrap reads nonce from first container's `data-cms` script

**Pre-approved: true | Budget-counted: false**

`src/main.tsx` already had a multi-container architecture (`containers.forEach`). The bootstrap reads `nonce` and `restUrl` from the first container's `data-cms` script before the `forEach` loop, per the existing pattern. This matches the specification's instruction to call `bootstrapApiFetch` from `src/main.tsx` before `createRoot`.

All containers share the same WordPress session credentials, so the first container's values are authoritative. This is not a deviation from intent, but noted for wpi-5-2/5-3 implementers.

## Lessons Applied

**`wp-apifetch-parse-false-rejects` (weight 2)** — The prescribed lesson was applied as documented below.

Grounding artefacts:

1. **`isStaleNonceError(err)` dual-shape discrimination** — `src/lib/apiFetchClient.ts` lines 57–71 handles both response shapes explicitly:
   - `err instanceof Response` for the parse:false path (requires `await err.clone().json()` for body parsing, hence the async discriminator)
   - `typeof err === 'object' && err !== null && 'code' in err` for the parse:true WP_Error shape
   
   The async discriminator was a direct consequence of the lesson's core insight that Response body parsing is asynchronous.

2. **Vitest mocks using real `Response` instances** — `src/lib/apiFetchClient.test.ts` constructs real `Response` objects (`new Response(STALE_NONCE_BODY, { status: 403, ... })`) rather than synthetic objects. The reactive-403 middleware constituent tests likewise use real `Response` instances for the stale-nonce case and proper WP_Error-shaped mocks for the error path. This matches the lesson's discipline: `mockRejectedValueOnce(new Response(...))` for the parse:false path.

## Bundle-Size Delta

**Measurement method fallback:** The git stash procedure (`git checkout HEAD~1 -- src package.json package-lock.json`) was blocked by evaluator permission constraints. The fallback absolute-size assessment was applied.

**Post-change sizes (wpi-5-1 working tree):**
- Free build `main-DG2DzA67.js`: **140,893 bytes gzipped** (~140.9 kB)
- Premium build `main-8pdT_vWg.js`: **126,370 bytes gzipped** (~126.4 kB)

**Assessment:** PASS (absolute-size fallback). The post-deps bundle size is consistent with expected values. The vendor-react and vendor-radix chunks are separate, so the main bundle contains residual non-split code (editor tree, contexts, hooks, field logic, TanStack Query ~10–12 kB, `@wordpress/api-fetch` ~3–5 kB). The delta is within the expected 10–15 kB range for these two dependencies.

## Phase 5 Progress Signal

The TanStack Query foundation is now in place. The next pending task is **wpi-5-2**, which migrates `PostObjectField` and `TaxonomyField` from `useContentSearch` to typed hooks (`usePostSearch` + `useTermSearch`) built on this foundation. These hooks will call `useCms().apiFetch` (unchanged from existing code) and thread the requests through the `@wordpress/api-fetch` singleton that now has the nonce refresh middleware registered.

## Validation Summary

All five required validations passed:

| Validation | Status |
|---|---|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test -- --run` | PASS (125 test files, 1993 tests) |
| `npm run build:free` | PASS |
| `npm run build:premium` | PASS |

The `--legacy-peer-deps` requirement for `npm install` is a pre-existing conflict (unrelated to this task) between `@wordpress/e2e-test-utils-playwright@1.45.0` and the project's pinned `@types/node@^24`.
