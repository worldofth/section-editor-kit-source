# Generator Result — wpi-6-5 (Iteration 1)

## What was implemented

### Hook: `src/hooks/useRegisteredShortcodes.ts`

A new TanStack Query `useQuery` hook that fetches the list of WordPress-registered shortcode tags from the premium plugin's `GET /wce/v1/shortcodes/registered` endpoint (registered by wpi-6-2).

Key design points:
- Uses `useQuery` (not `useInfiniteQuery`) — the endpoint returns a finite, unpaginated list.
- Query key: `['wce', 'shortcodes', 'registered']` — namespaced under `'wce'` (not `'wp'`) because this is the project's own REST endpoint.
- No `enabled` gate based on user input — fires immediately on mount. Accepts an optional `enabled` option for consumers that need to delay the query.
- Response transformation: REST returns `{ shortcodes: [{tag: string}] }`; hook returns the bare `shortcodes` array.
- Error path: `parse: false` + `try/catch` with `err instanceof Response` discrimination. Non-Response errors are re-thrown as-is. Response errors are wrapped with `status` + `code` fields (WP_Error-shaped).
- Return shape: `{ shortcodes, loading, error }`.

### Tests: `src/hooks/useRegisteredShortcodes.test.ts`

Five test scenarios, all passing (5/5):

1. **Query key shape correctness** — confirms the hook calls apiFetch with `path: '/wce/v1/shortcodes/registered'` and `parse: false`, which is the observable signal that the query key + queryFn were registered correctly.
2. **Successful response transformation** — mock apiFetch resolves with `{shortcodes: [{tag: 'contact-form-7'}, {tag: 'embed'}]}`; asserts `shortcodes` matches, `error` is null.
3. **Error path (Response rejection)** — mock apiFetch rejects with a 500 Response stub containing `code: 'rest_server_error'`; asserts `err` is an `Error` instance with `status: 500` and `code: 'rest_server_error'`.
4. **Error path (non-Response error)** — mock apiFetch rejects with `new Error('network')`; asserts the caught error has `message: 'network'` and no `status` property (plain re-throw path).
5. **Loading state during in-flight query** — uses a deferred promise; asserts `loading: true` before resolution, then `loading: false` after.

## Files changed

- `src/hooks/useRegisteredShortcodes.ts` — **new**
- `src/hooks/useRegisteredShortcodes.test.ts` — **new**

No existing files were modified.

## Verification checks

| Check | Result |
|---|---|
| Hook file path exists | PASS |
| Test file path exists | PASS |
| `useQuery` (not `useInfiniteQuery`) | PASS — `rg -F 'useInfiniteQuery' src/hooks/useRegisteredShortcodes.ts` returns no match |
| Query key literal | PASS — exactly one match: `queryKey: ['wce', 'shortcodes', 'registered']` |
| `vi.hoisted` usage | PASS — `rg -F 'vi.hoisted' src/hooks/useRegisteredShortcodes.test.ts` returns match |
| Five test scenarios | PASS — `rg -F "it('" src/hooks/useRegisteredShortcodes.test.ts \| wc -l` = 5 |
| Vitest run | PASS — 5/5 tests green |

## Notes — build:premium pre-check

`npm run build:premium` ran to completion with no TypeScript or Vite errors. The hook's imports (`@tanstack/react-query`, `@wordpress/api-fetch`) resolved cleanly. Since no component yet consumes the hook (wpi-6-6 ships the first consumer), the hook was tree-shaken from the bundle — this is expected and correct. The build itself validates that the import paths, TypeScript types, and module resolution are all sound.

## Deviations

None. The implementation matches the canonical shape prescribed in the generator prompt exactly.

## Lessons applied

- **`mock-referential-stability`** (weight 3): Response body constants and stub objects declared at module level (`SHORTCODES_BODY`, `SHORTCODES_RESPONSE`, `ERROR_500_RESPONSE`) rather than inline inside `it` blocks.
- **`vi-hoisted-for-vi-mock-factory`** (weight 2): `mockApiFetch` declared via `vi.hoisted(() => ({ mockApiFetch: vi.fn() }))` so the `vi.mock` factory can close over it without a `ReferenceError`.
- **`wp-apifetch-parse-false-rejects`** (weight 3): `parse: false` used; `try/catch` with `err instanceof Response` discrimination; test error paths use `mockRejectedValueOnce(new Response(...))` not `mockResolvedValueOnce({ status: ... })`.
- **`handoff-runtime-read`** (weight 5): `src/hooks/usePostSearch.ts` and `src/lib/queryClient.ts` were read at runtime before implementing to confirm the canonical pattern and the production `createQueryClient` options.
