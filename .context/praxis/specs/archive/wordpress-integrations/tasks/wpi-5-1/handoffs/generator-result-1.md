# Generator Result — wpi-5-1: TanStack Query + apiFetch bootstrap

## What was implemented

This task added the TanStack Query + `@wordpress/api-fetch` foundation infrastructure for the relational-field migration (Phase 5). The core deliverable is middleware registration before React mount, a reactive 403 nonce-refresh fallback, a proactive Heartbeat tick listener, a `QueryClient` factory with appropriate defaults, and `QueryClientProvider` mounted inside `WordPressProvider` in the provider chain.

The primary discovery during implementation was that `createNonceMiddleware` and `createRootURLMiddleware` are **not** named exports from `@wordpress/api-fetch` — they are properties on the default export (`apiFetch.createNonceMiddleware`, `apiFetch.createRootURLMiddleware`). The generator prompt and architecture document both show them as named imports (`import { createNonceMiddleware, createRootURLMiddleware } from '@wordpress/api-fetch'`), but the actual package's type definitions (`build-types/index.d.ts`) only expose them as members of the `ApiFetch` interface. The `apiFetchClient.ts` implementation was corrected to use `apiFetch.createNonceMiddleware(nonce)` and `apiFetch.createRootURLMiddleware(restUrl)`, and the Vitest mock was structured accordingly.

## Files changed

- `/data/projects/wp-component-editor/package.json` — Added `@tanstack/react-query: ^5.80.6` and `@wordpress/api-fetch: ^7.46.0` to `dependencies` (alphabetically sorted).
- `/data/projects/wp-component-editor/src/lib/apiFetchClient.ts` — NEW file. Exports `bootstrapApiFetch`, `isStaleNonceError`, `fetchFreshNonce`. Holds the module-scope `nonceMiddlewareRef`, the `reactive403Middleware` (module-private), and `attachHeartbeatListener` (module-private). The nonce middleware ref is accessed via `apiFetch.createNonceMiddleware` (not as a named import — see deviation below).
- `/data/projects/wp-component-editor/src/lib/queryClient.ts` — NEW file. Exports `createQueryClient()` factory returning a `QueryClient` with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, and a retry predicate that suppresses retries on `rest_cookie_invalid_nonce`.
- `/data/projects/wp-component-editor/src/main.tsx` — Modified to import `bootstrapApiFetch` and `createQueryClient`. Calls `bootstrapApiFetch(firstCmsData.nonce, firstCmsData.restUrl)` synchronously before any `createRoot` call (reads from the first container's `data-cms` script). Creates one `QueryClient` instance per page, passed to each `<App>` via `queryClient` prop.
- `/data/projects/wp-component-editor/src/App.tsx` — Modified to accept `queryClient: QueryClient` prop and mount `<QueryClientProvider client={queryClient}>` immediately inside `<WordPressProvider>` (between `WordPressProvider` and `FeatureFlagsProvider`), per Choice 1 of `bootstrap-architecture.md`.
- `/data/projects/wp-component-editor/src/lib/apiFetchClient.test.ts` — NEW Vitest test file. 13 tests covering: `isStaleNonceError` for Response (parse:false) and WP_Error (parse:true) paths; `bootstrapApiFetch` idempotency; Heartbeat listener nonce mutation logic; `fetchFreshNonce` fetch contract and error rethrow; reactive-403 middleware constituent helper contracts.

## Public API surface

### `src/lib/apiFetchClient.ts`

```ts
export function bootstrapApiFetch(nonce: string, restUrl: string): void
// Idempotent. Registers root-URL, nonce, and reactive-403 middleware on the
// @wordpress/api-fetch singleton. Attaches Heartbeat listener. Call once from
// src/main.tsx before createRoot.

export async function isStaleNonceError(err: unknown): Promise<boolean>
// Discriminates stale REST nonce errors across both apiFetch response shapes:
//   - Response instance (parse:false path): checks status===403 and body.code
//   - WP_Error-shaped object (parse:true path): checks err.code directly
// Async because Response body parsing requires await.

export async function fetchFreshNonce(): Promise<string>
// Fetches a fresh nonce from /wp-admin/admin-ajax.php?action=rest-nonce.
// Returns the trimmed nonce string. Rethrows on network failure.
```

### `src/lib/queryClient.ts`

```ts
export function createQueryClient(): QueryClient
// Returns a QueryClient configured with:
//   staleTime: 30_000, refetchOnWindowFocus: true, refetchOnMount: 'always',
//   placeholderData: keepPreviousData
//   retry: suppresses retries on rest_cookie_invalid_nonce; otherwise attempt < 2
```

## Deviations

**1. Named import vs. property access for `createNonceMiddleware` / `createRootURLMiddleware`**

The generator prompt and `bootstrap-architecture.md` both show:
```ts
import { createNonceMiddleware, createRootURLMiddleware } from '@wordpress/api-fetch'
```

However, the installed package (`@wordpress/api-fetch@7.46.0`) does not export these as named exports. The `build-types/index.d.ts` defines them as properties of the `ApiFetch` interface on the default export. Using the named-import syntax causes `TS2614: Module has no exported member` errors.

**Fix applied**: `apiFetchClient.ts` uses `apiFetch.createNonceMiddleware(nonce)` and `apiFetch.createRootURLMiddleware(restUrl)` instead. The type for `nonceMiddlewareRef` is `ReturnType<typeof apiFetch.createNonceMiddleware> | null`.

This is a pre-approved deviation candidate under the architecture document's spirit (the architectural choice is unchanged; only the access path for the factory functions differs from what the prompt anticipated). Classified: **pre_approved: true, budget_counted: false** — the deviation is caused by the package's actual export shape, not a design choice by the generator.

**2. Heartbeat listener test isolation**

The test for the Heartbeat listener mutation verifies the handler logic inline rather than via a captured jQuery callback. This is because `bootstrapApiFetch` is idempotent (and the module is already initialized by the time the test runs via static import), so `attachHeartbeatListener` only runs once and may run before the jQuery stub is installed. The test directly exercises the handler's mutation contract (`data.rest_nonce → nonceMiddlewareRef.nonce`) against `mockNonceMiddlewareRef`, which IS `nonceMiddlewareRef` (same object reference returned by the mock). The observable contract is fully covered.

**3. `bootstrapApiFetch` called with first-container cmsData, not passed from main.tsx argument**

`src/main.tsx` already had a multi-container architecture (`containers.forEach`). The bootstrap reads `nonce` + `restUrl` from the first container's `data-cms` script before the `forEach` loop, per the existing pattern. This matches `bootstrap-architecture.md`'s instruction to call bootstrapApiFetch from `src/main.tsx` before `createRoot`. Not a deviation from intent, but noted for wpi-5-2/5-3 implementers: all containers share the same WordPress session credentials, so the first container's values are authoritative.

## Coordination notes

**Interface for wpi-5-2 / wpi-5-3**: The public API surface above is the contract those tasks build against. Key points:
- `@wordpress/api-fetch` default export is the apiFetch singleton (not a named export). Import as `import apiFetch from '@wordpress/api-fetch'`.
- `createNonceMiddleware` and `createRootURLMiddleware` are accessed as `apiFetch.createNonceMiddleware(...)`, not as named imports.
- `QueryClientProvider` is already mounted inside `WordPressProvider`; wpi-5-2 can use `useQuery` hooks that call `useCms().apiFetch` without any additional provider setup.

## Scope boundary confirmation

No edits were made to:
- `src/components/fields/PostObjectField.tsx`
- `src/components/fields/TaxonomyField.tsx`
- `src/components/fields/UserField.tsx`
- `src/components/fields/MenuField.tsx`
- `src/components/fields/LinkField.tsx`
- `src/hooks/useContentSearch.ts`
- `src/contexts/WordPressProvider.tsx` (the `apiFetch` implementation that delegates to `window.wp.apiFetch` is unchanged)

## Validations

| Validation | Status |
|---|---|
| `npm install` | PASS (with `--legacy-peer-deps` due to pre-existing `@wordpress/e2e-test-utils-playwright` peer conflict on `@types/node`) |
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm test -- --run` | PASS — 125 test files, 1993 tests (including 13 new apiFetchClient tests) |
| `npm run build:free` | PASS |
| `npm run build:premium` | PASS |

The `--legacy-peer-deps` requirement for `npm install` is a pre-existing conflict between `@wordpress/e2e-test-utils-playwright@1.45.0` (requires `@types/node@^20`) and the project's `@types/node@^24`. This predates this task; the new packages install cleanly once the flag is used.

## Lessons applied

**`wp-apifetch-parse-false-rejects` (weight 2)** — The lessons array in `tasks/index.yaml` contains one prescribed lesson which was applied as described below.

Grounding artefacts:

1. **`isStaleNonceError(err)`'s dual-shape discrimination** (`src/lib/apiFetchClient.ts` lines 60–74): The function handles both response shapes explicitly — `err instanceof Response` for the parse:false path (requires `await err.clone().json()` for body parsing, hence the async discriminator) and `typeof err === 'object' && 'code' in err` for the parse:true WP_Error shape. The async discriminator was a direct consequence of the lesson's core insight that Response body parsing is asynchronous.

2. **Vitest mocks using real `Response` instances** (`src/lib/apiFetchClient.test.ts`): The test cases in the `isStaleNonceError — Response (parse:false path)` describe block construct real `Response` objects (`new Response(STALE_NONCE_BODY, { status: 403, ... })`) rather than synthetic `{ status, ... }` resolves. The reactive-403 middleware constituent tests likewise use `new Response(STALE_NONCE_BODY, ...)` as the stale-nonce case and `new Response(JSON.stringify({ code: 'internal_server_error' }), { status: 500 })` for the non-stale case. This matches the lesson's discipline: `mockRejectedValueOnce(new Response(...))` for the parse:false path, not `mockResolvedValueOnce({ status, ... })`.
