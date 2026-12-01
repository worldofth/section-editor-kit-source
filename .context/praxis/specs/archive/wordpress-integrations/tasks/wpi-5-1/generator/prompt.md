# Generator — wpi-5-1: TanStack Query + apiFetch bootstrap

You are a generator implementing Phase 5's first task in the `wordpress-integrations` spec. Your deliverable is the foundation infrastructure for the relational-field migration: add `@tanstack/react-query` and `@wordpress/api-fetch` as dependencies, register the apiFetch middleware before React mount (nonce + root URL + reactive 403 fallback), wire up WP Heartbeat nonce refresh, mount `QueryClientProvider` inside the existing provider chain, and ship Vitest coverage for the middleware module.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that directory unless absolute.

## Scope boundary — non-negotiable

**This task does NOT modify any relational field component.** `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`, and `LinkField.tsx` all continue to consume `useContentSearch` against `useCms().apiFetch` unchanged. Their migration lives in wpi-5-2 and wpi-5-3.

**This task does NOT modify `src/hooks/useContentSearch.ts` or its tests.** The hook continues to live and ship as-is. Its deletion is wpi-5-3's responsibility.

**This task does NOT modify `src/contexts/WordPressProvider.tsx`'s `apiFetch` implementation.** The provider's `apiFetch` (which delegates to `window.wp.apiFetch`) remains. The new `@wordpress/api-fetch` npm package coexists side-by-side; later tasks decide per-call which to use.

Editing any of those files in this task is a scope-boundary violation that the evaluator will fail.

## Context to read first (in this order)

1. **`generator/bootstrap-architecture.md`** (this folder) — the three architectural choices that drive this task (QueryClientProvider placement, middleware-registration-before-mount, dual-defence nonce refresh). Load-bearing; read fully before drafting any code.

2. **`src/main.tsx`** — bootstrap entrypoint. Identify the existing `createRoot(...).render(...)` call and the `cmsData` parsing site. Your middleware registration runs synchronously before `createRoot` fires.

3. **`src/App.tsx`** — provider hierarchy. Locate `<WordPressProvider>` and confirm its children stack. The new `<QueryClientProvider>` mounts immediately inside `WordPressProvider`.

4. **`src/contexts/WordPressProvider.tsx`** — the existing CMS context shape (what `useCms()` returns: `apiFetch`, `capabilities`, `postId`, etc.). Do NOT modify this file; just confirm the shape so the QueryClient mount sits in the right place.

5. **`package.json`** — the existing `dependencies` block. Add the two new packages following the existing version-pin style (`^X.Y.Z` for major-loose ranges).

6. **The lessons index** at `.context/praxis/lessons/index.yaml`, then the FULL detail of the prescribed lesson:
   - `wp-apifetch-parse-false-rejects` (weight 2)

   Read `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` before drafting the reactive 403 middleware and its Vitest mocks. The lesson is the architectural anchor for the dual-shape error discrimination in `isStaleNonceError(err)`.

## What to build

### (1) Add npm dependencies

Append to `package.json`'s `dependencies` block:

- `@tanstack/react-query` at the latest v5 line (use `^5`).
- `@wordpress/api-fetch` at the latest version (use `latest` or the current major; confirm by running `npm view @wordpress/api-fetch version` before committing).

Regenerate the lockfile with the project's package manager (`npm install` if package-lock.json is the lockfile; check which manager is in use by inspecting the lockfile presence). Commit `package.json` + the lockfile together.

### (2) Create `src/lib/apiFetchClient.ts`

This new module holds the module-scope nonce-middleware reference, the Heartbeat listener, the reactive 403 middleware, and the `fetchFreshNonce()` + `isStaleNonceError(err)` helpers.

The recommended public shape:

```ts
// src/lib/apiFetchClient.ts
import apiFetch from '@wordpress/api-fetch'
import { createNonceMiddleware, createRootURLMiddleware } from '@wordpress/api-fetch'

type StaleNonceErrorShape = { code?: string; message?: string }

let nonceMiddlewareRef: ReturnType<typeof createNonceMiddleware> | null = null

export function bootstrapApiFetch(nonce: string, restUrl: string): void {
  if (nonceMiddlewareRef) return  // idempotent guard for StrictMode dev double-invoke
  nonceMiddlewareRef = createNonceMiddleware(nonce)
  apiFetch.use(createRootURLMiddleware(restUrl))
  apiFetch.use(nonceMiddlewareRef)
  apiFetch.use(reactive403Middleware)
  attachHeartbeatListener()
}

export async function isStaleNonceError(err: unknown): Promise<boolean> {
  if (err instanceof Response) {
    if (err.status !== 403) return false
    try {
      const body = (await err.clone().json()) as StaleNonceErrorShape
      return body?.code === 'rest_cookie_invalid_nonce'
    } catch {
      return false
    }
  }
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return (err as StaleNonceErrorShape).code === 'rest_cookie_invalid_nonce'
  }
  return false
}

// ... reactive403Middleware, fetchFreshNonce, attachHeartbeatListener implementations
```

Implementation details — choose your own shapes but observe these contracts:

- **`bootstrapApiFetch(nonce, restUrl)`** is called exactly once from `src/main.tsx` before `createRoot`. The idempotent guard inside protects against StrictMode dev double-render.
- **`reactive403Middleware`** is a `next`-style middleware that awaits `next(options)`; on rejection, calls `await isStaleNonceError(err)` (note: the discriminator is async because Response body parsing is async); if stale-nonce, calls `fetchFreshNonce()`, reassigns `nonceMiddlewareRef.nonce`, replays `next(options)` exactly once; on second failure or non-stale-nonce error, rethrows.
- **`fetchFreshNonce()`** issues a `fetch('/wp-admin/admin-ajax.php?action=rest-nonce', { credentials: 'same-origin' })`, reads `await response.text()`, returns the trimmed string. If the fetch itself fails (e.g., logged out), rethrows so the caller surfaces the error.
- **`attachHeartbeatListener()`** uses `window.jQuery(document).on('heartbeat-tick', (_event, data) => ...)` wrapped in try/catch (jQuery may be undefined in tests). When `data?.rest_nonce` is a non-empty string, reassign `nonceMiddlewareRef.nonce`.

### (3) Create `src/lib/queryClient.ts`

```ts
// src/lib/queryClient.ts
import { QueryClient, keepPreviousData } from '@tanstack/react-query'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        refetchOnMount: 'always',
        placeholderData: keepPreviousData,
        retry: (attempt, err) => {
          const code = (err as { code?: string } | null)?.code
          if (code === 'rest_cookie_invalid_nonce') return false  // middleware already replayed
          return attempt < 2
        },
      },
    },
  })
}
```

The literal config values come from spec.md's Phase 5 Requirements section. Embed inline rationale only where the value is non-obvious (e.g., the retry predicate's stale-nonce check warrants a one-line comment).

### (4) Wire into `src/main.tsx`

Modify the bootstrap to:

1. Parse `cmsData` (or use the existing parsing — read first).
2. Call `bootstrapApiFetch(cmsData.nonce, cmsData.restUrl)` synchronously, before any other work.
3. Create the `QueryClient`: `const queryClient = createQueryClient()`.
4. Pass `queryClient` to `<App queryClient={queryClient} ... />` (or wire it directly inside `App.tsx`; pick the cleaner of the two against the existing prop shape).
5. The existing `createRoot(...).render(...)` call runs as before, just with the new prop.

### (5) Wire `<QueryClientProvider>` into `src/App.tsx`

Inside `<WordPressProvider>`, wrap the existing children with `<QueryClientProvider client={queryClient}>...</QueryClientProvider>`. The placement is between `WordPressProvider` and `FeatureFlagsProvider` per `bootstrap-architecture.md` Choice 1.

Import: `import { QueryClientProvider } from '@tanstack/react-query'`.

### (6) Vitest coverage — `src/lib/apiFetchClient.test.ts`

Cover the middleware module. Required test cases:

- **Heartbeat listener mutation**: simulate a `heartbeat-tick` event with `data.rest_nonce = 'new-nonce-abc'`; assert `nonceMiddlewareRef.nonce === 'new-nonce-abc'` afterward.
- **Reactive 403 middleware happy path**: first `next()` call rejects with a stale-nonce error; `fetchFreshNonce` returns `'fresh-xyz'`; second `next()` call resolves with the original response; final result equals the resolved value; `nonceMiddlewareRef.nonce === 'fresh-xyz'`.
- **Reactive 403 middleware non-stale-nonce rejection**: `next()` rejects with a non-stale-nonce error (e.g., 500 server error); middleware re-throws without calling `fetchFreshNonce`.
- **`isStaleNonceError(Response)` discrimination** (per lesson `wp-apifetch-parse-false-rejects`): a `Response` with status 403 and JSON body `{ code: 'rest_cookie_invalid_nonce' }` → `true`. A `Response` with status 500 → `false`. A `Response` with status 403 and JSON body `{ code: 'rest_forbidden' }` → `false`.
- **`isStaleNonceError(WPErrorShape)` discrimination**: a plain object `{ code: 'rest_cookie_invalid_nonce', message: '...' }` → `true`. A plain object `{ code: 'rest_forbidden' }` → `false`.
- **`bootstrapApiFetch` idempotency**: calling twice does not double-register middleware. (Mock `apiFetch.use` and assert call count.)

Mock pattern (per lesson `mock-referential-stability` — implicitly applied even though not in the prescribed-lessons list):

```ts
// Module-level constants, not inline objects
const STALE_NONCE_BODY = '{"code":"rest_cookie_invalid_nonce","message":"..."}'
const FRESH_NONCE = 'fresh-xyz'

vi.mock('@wordpress/api-fetch', () => ({
  default: { use: vi.fn() },
  createNonceMiddleware: vi.fn((nonce) => ({ nonce })),
  createRootURLMiddleware: vi.fn(),
}))
```

### (7) Verify dependencies installed and types resolve

Run `npm run type-check` and `npm run lint` locally before declaring done. Fix any issues these surface. Per lesson `test-failures-never-out-of-scope` (weight 5 — embedded by reference in the project's CLAUDE.md), red is red; do not classify any failure as "baseline" and move on.

## Predecessor output

Phase 5 has NO Phase 5 predecessors — this task is the first in the phase, and `tasks/index.yaml` shows `dependencies: []`. However, two cross-phase concerns are worth noting:

- **`window.wpceData` shape** (from prior phases' PHP localisation): the global is already populated with `nonce`, `restUrl`, `postId`, and other fields. Read it via the parser already in `src/main.tsx` rather than touching `window.wpceData` directly. Confirm the property names with the parser site before referencing them.
- **`WPSEO_VERSION` / Yoast** (wpi-4-1 / wpi-4-2): unrelated to this task. Their existence on the page does not affect this task.

## Lessons applied — enumerate by id in your handoff

The task's `lessons` array names one prescribed lesson; enumerate it in the handoff's Lessons Applied section with grounding artefacts:

- **`wp-apifetch-parse-false-rejects` (weight 2)** — grounding artefact: the `isStaleNonceError(err)` function's dual-shape discrimination (Response when `parse: false`, plain object when `parse: true`) and the Vitest mocks using `mockRejectedValueOnce(new Response(...))` for the parse:false path. The lesson anchors the choice to write an async discriminator (since Response body parsing requires `await`), and the test discipline of using real `Response` instances rather than synthetic `{ status, ... }` resolves.

If the lessons array is empty when you read it (it should NOT be — verify against `tasks/index.yaml`), do not invent prescribed lessons. State explicitly: "The lessons array contains one prescribed lesson which was applied as described above." Opening with "No lessons were prescribed" when the array is non-empty is a fail-eligible audit gap.

## Output format

Write your handoff to `handoffs/generator-result-{N}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files Changed** — full list with one-line description of what changed in each.
- **Public API Surface** — the exports of `src/lib/apiFetchClient.ts` and `src/lib/queryClient.ts` with their signatures, so wpi-5-2 / wpi-5-3 can build against them.
- **Deviations** — any architectural choice that departed from `bootstrap-architecture.md` or this prompt, with rationale. Three pre-approved deviation candidates the prompt anticipates:
  - QueryClientProvider placement at React root vs inside WordPressProvider — if you mount at the React root for any reason, record as a deviation.
  - The Heartbeat PHP filter (if `rest_nonce` is not in tick data by default) — adding `add_filter('heartbeat_send', ...)` to the free plugin's bootstrap is a deviation since this task's scope is supposedly JS-only; if you make the addition, record it.
  - The cmsData passing mechanism if you re-parse the `data-cms` script tag earlier in `main.tsx` rather than reusing the existing parser.

  Mark these `pre_approved: true, budget_counted: false` if you adopt them with the rationale above.

- **Lessons Applied** — enumerate `wp-apifetch-parse-false-rejects` by id with the grounding artefact above.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction you hit (e.g., StrictMode dev-mode double-bootstrap, Heartbeat data shape discovery, lockfile churn).

## What you do NOT do

- You do NOT run `git commit` or stage files. The orchestrator owns commits.
- You do NOT modify field components (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`, `LinkField`) or `useContentSearch.ts`. Those are explicitly out of scope.
- You do NOT modify `WordPressProvider.tsx`'s `apiFetch` implementation. The new npm-package middleware coexists side-by-side.
- You do NOT write progress entries or update task status. The documentation step handles that.
- You do NOT classify any failure as "baseline: true" and pass with caveats. Per `test-failures-never-out-of-scope` (weight 5, embedded by reference in the project), if `npm run type-check` or `npm run lint` or `npm run test` or `npm run build:free` or `npm run build:premium` returns red, fix it in scope or escalate as a blocker. Green is green, red is red.
