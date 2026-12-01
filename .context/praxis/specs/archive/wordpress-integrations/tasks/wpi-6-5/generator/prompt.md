# Generator — wpi-6-5: useRegisteredShortcodes TanStack Query hook

You are a generator implementing a single TanStack Query hook + paired Vitest tests. The hook fetches the list of WordPress-registered shortcodes from the premium plugin's REST endpoint (`GET /wce/v1/shortcodes/registered`, registered by wpi-6-2). No component consumes the hook in this task — wpi-6-6 ships the first consumer.

Working directory: `/data/projects/wp-component-editor/`

## What to Build

### 1. New hook file: `src/hooks/useRegisteredShortcodes.ts`

Mirror the canonical pattern from `src/hooks/usePostSearch.ts` (lines 38-108). Read that file first.

Key adaptations from the post-search pattern:

- **`useQuery` not `useInfiniteQuery`** — the shortcodes endpoint returns a finite, unpaginated list of registered shortcode tags.
- **Query key**: `['wce', 'shortcodes', 'registered']`. Namespace `'wce'` (not `'wp'`) because this is our own REST endpoint, not WordPress-native.
- **No `enabled` gate based on input** — the hook should fire immediately on mount and refresh per the QueryClient's default `refetchOnMount: 'always'` (configured by wpi-5-1's `createQueryClient`).
- **No pagination params**, no `perPage`, no `getNextPageParam`.
- **Response transformation**: REST returns `{shortcodes: [{tag: string}]}` (sorted ASC by wpi-6-2's handler). The hook returns the bare `shortcodes` array for ergonomic consumption.

Canonical implementation shape:

```ts
/**
 * useRegisteredShortcodes.ts
 *
 * Typed TanStack Query hook for the premium plugin's
 * GET /wce/v1/shortcodes/registered endpoint (registered by wpi-6-2).
 *
 * Returns the list of WordPress-registered shortcode tags for consumption
 * by ShortcodeField's tag-picker typeahead (wpi-6-6).
 *
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 */

import { useQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

export interface RegisteredShortcode {
  tag: string
}

interface RegisteredShortcodesResponse {
  shortcodes: RegisteredShortcode[]
}

export interface UseRegisteredShortcodesOptions {
  enabled?: boolean
}

export function useRegisteredShortcodes(options: UseRegisteredShortcodesOptions = {}) {
  const { enabled = true } = options

  const query = useQuery<RegisteredShortcode[]>({
    queryKey: ['wce', 'shortcodes', 'registered'],
    enabled,
    queryFn: async () => {
      let response: Response
      try {
        response = (await apiFetch({
          path: '/wce/v1/shortcodes/registered',
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Registered shortcodes fetch failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      const data = (await response.json()) as RegisteredShortcodesResponse
      return data.shortcodes ?? []
    },
  })

  return {
    shortcodes: query.data ?? [],
    loading: query.isLoading || query.isFetching,
    error: query.error,
  }
}
```

### 2. Vitest tests: `src/hooks/useRegisteredShortcodes.test.ts`

Coverage required:

1. **Query key shape correctness** — assert the hook registers with `['wce', 'shortcodes', 'registered']`.
2. **Successful response transformation** — mock `apiFetch` to return a Response stub with `{shortcodes: [{tag: 'contact-form-7'}, {tag: 'embed'}]}`; assert the hook surfaces `shortcodes: [{tag: 'contact-form-7'}, {tag: 'embed'}]`.
3. **Error path (Response rejection)** — mock `apiFetch` to reject with a 500 Response stub; assert the hook's `error` is set with the discriminated shape (`status`, `code` properties when WP_Error-shaped body is present).
4. **Error path (non-Response error)** — mock `apiFetch` to reject with a plain `Error('network')`; assert the hook re-throws (the catch block's `throw err` path).
5. **Loading state during in-flight query** — assert `loading: true` while the queryFn promise is pending.

### 3. Test patterns — vi.hoisted for apiFetch mock

Per the universal lesson `vi-hoisted-for-vi-mock-factory`, the apiFetch mock MUST be declared via `vi.hoisted` so the `vi.mock` factory can reference it:

```ts
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ReactNode } from 'react'

const { mockApiFetch } = vi.hoisted(() => ({
  mockApiFetch: vi.fn(),
}))

vi.mock('@wordpress/api-fetch', () => ({
  default: mockApiFetch,
}))

import { useRegisteredShortcodes } from './useRegisteredShortcodes'

function makeWrapper() {
  // Each test gets a fresh QueryClient to prevent cache leakage across tests.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnMount: 'always', refetchOnWindowFocus: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useRegisteredShortcodes', () => {
  beforeEach(() => {
    mockApiFetch.mockReset()
  })

  it('returns shortcodes from the REST response', async () => {
    const mockResponse = new Response(
      JSON.stringify({ shortcodes: [{ tag: 'contact-form-7' }, { tag: 'embed' }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    )
    mockApiFetch.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.shortcodes).toEqual([{ tag: 'contact-form-7' }, { tag: 'embed' }])
    expect(result.current.error).toBeNull()
  })

  // ... remaining tests follow the same shape
})
```

The `vi.hoisted` block is non-negotiable. A factory that closes over a module-level `const mockApiFetch = vi.fn()` throws `ReferenceError: Cannot access 'mockApiFetch' before initialization` on first test run.

Mock return values that need to be referenced across tests (e.g., stable response stubs) should also be declared inside `vi.hoisted` or as module-level constants per the `mock-referential-stability` lesson — never as inline closures inside `it` blocks where they would be re-created per test and cause referential-instability issues in dep arrays.

### 4. Wrapper helper

The `makeWrapper()` factory creates a fresh `QueryClient` per test so cache state doesn't leak across tests. This is the canonical Vitest pattern for TanStack-Query-consuming hooks. Do NOT share a QueryClient instance across tests — cached data from one test will surface as stale data in another, producing non-deterministic failures.

For the QueryClient inside the wrapper, use minimal options (`retry: false`, `refetchOnMount: 'always'`, `refetchOnWindowFocus: false`) — these short-circuit production behaviour that would slow tests or introduce flakes. Do NOT use the production `createQueryClient` factory from `src/lib/queryClient.ts` — that factory includes `retry: (attempt, err) => ...` which is fine in production but adds friction to error-path tests.

## Boundaries

- **No ShortcodeField component.** wpi-6-6.
- **No FieldRenderer.tsx, FieldType union, or schema regeneration changes.** wpi-6-6.
- **No vite-plugins/feature-flags.d.ts ambient declaration changes.** wpi-6-6.
- **No PHP modifications.**
- **No tests that mount real React components.** This task tests the hook in isolation via `renderHook`.

## Verification (Generator-Side Self-Checks)

1. **Hook file path**: `src/hooks/useRegisteredShortcodes.ts` exists.
2. **Test file path**: `src/hooks/useRegisteredShortcodes.test.ts` exists.
3. **`useQuery` (not `useInfiniteQuery`)**: read the hook body and confirm.
4. **Query key**: `['wce', 'shortcodes', 'registered']` literal — `rg -F "['wce', 'shortcodes', 'registered']" src/hooks/useRegisteredShortcodes.ts` returns exactly one match (the queryKey declaration).
5. **`vi.hoisted` usage**: `rg -F 'vi.hoisted' src/hooks/useRegisteredShortcodes.test.ts` returns at least one match.
6. **Five test scenarios**: `rg -F "it('" src/hooks/useRegisteredShortcodes.test.ts | wc -l` returns at least 5.

7. **Bundle compile-time pre-check (build:premium)**: although `build:free` and `build:premium` are NOT in this task's validations array (no consumer of the hook exists yet, so tree-shake checks belong to wpi-6-6), run `npm run build:premium` AT MINIMUM as a pre-handoff sanity check. The hook imports `@tanstack/react-query` and `@wordpress/api-fetch`; if either import fails to resolve at build time (e.g., subtle TypeScript-vs-Vite-resolver mismatch on the apiFetch default-export shape), the failure surfaces here at a small cost rather than blocking wpi-6-6's iteration.

   ```bash
   cd /data/projects/wp-component-editor/ && npm run build:premium
   ```

   This is a generator-side self-check, NOT a formal validation. If it fails, fix the issue before writing the handoff (do not pass through). Document the build:premium pre-check in the handoff's "Notes" section so the evaluator knows it ran and passed.

## Predecessor Output

- **wpi-5-1** (passed): `bootstrapApiFetch(nonce, restUrl)` in `src/lib/apiFetchClient.ts` registers middleware before React mount. QueryClient mounted via `<QueryClientProvider>` inside `<WordPressProvider>` (`App.tsx:207`). `createQueryClient()` factory at `src/lib/queryClient.ts` provides the production-default options. Hooks routing through apiFetch get the full middleware chain transparently.
- **wpi-6-2** (passed once it lands; not yet at this prompt's time): `GET /wce/v1/shortcodes/registered` returns `{shortcodes: [{tag: string}]}` sorted ASC. Permission floor `edit_posts`. Path `/wce/v1/shortcodes/registered`.

## Lessons

The task's `lessons` array lists `[mock-referential-stability]`. Apply:

- **`mock-referential-stability` (weight 2)**: any mock return values referenced across tests (response stubs, error shapes) must be declared as module-level constants or via `vi.hoisted`, never as inline closures inside `it` blocks. The canonical failure mode is hook re-renders triggered by mock-instance changes producing dep-array thrashing — a non-issue for `useQuery` in isolation, but the discipline applies uniformly across the test suite.

Universal lessons load-bearing here:

- **`vi-hoisted-for-vi-mock-factory`** (universal) — `vi.mock` factories cannot reference module-level `const`s; the apiFetch mock declaration MUST be wrapped in `vi.hoisted`.
- **`wp-apifetch-parse-false-rejects`** (already prescribed in wpi-5-1's lesson list, applies here too) — non-2xx with `parse:false` rejects with the raw Response; the hook's catch block discriminates and re-throws with the WP_Error-shaped fields.
- **`handoff-runtime-read`** — read `src/hooks/usePostSearch.ts` and `src/lib/queryClient.ts` at runtime to confirm the canonical pattern.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md`:

1. **What was implemented** — the hook + the 5 named test scenarios
2. **Files changed** — `src/hooks/useRegisteredShortcodes.ts` (new), `src/hooks/useRegisteredShortcodes.test.ts` (new)
3. **Deviations** — typically none for this narrow task; document any
4. **Lessons applied** — enumerate `mock-referential-stability` + the universals

After all work, write `handoffs/process-reflection-generator.md`.
