# Predecessor Output — wpi-5-3

This task depends on `wpi-5-1` (TanStack Query + apiFetch bootstrap) and `wpi-5-2` (PostObjectField + TaxonomyField migration with usePostSearch + useTermSearch). The new hooks established a pattern; this task follows the same pattern for the remaining three consumers and then deletes the legacy hook.

## Runtime-read protocol

Before writing any code:

1. **Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/predecessor-output.md` FIRST.** This is the canonical predecessor-output document emitted by wpi-5-1's documentation step (collapses Public API Surface + Deviations into a single source). Use it as your primary anchor for the foundation surface.

2. Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md` for any detail not covered by `predecessor-output.md`.

3. Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-2/handoffs/generator-result-{latest}.md`. The Public API Surface section names:
   - The exact public-API shape of `usePostSearch` and `useTermSearch` (function signature, return shape, query key shape, parse:false-and-Response-discrimination pattern).
   - Any deviations (e.g., a different error-throwing shape than the wpi-5-2 prompt's reference).
   - The Vitest test-wrapper pattern (`createWrapper()` with `QueryClientProvider` + retry-disabled).

4. Read `src/hooks/usePostSearch.ts` and `src/hooks/useTermSearch.ts` at HEAD. These are the canonical hook patterns. Your new hooks (`useUserSearch`, `useMenuList`) mirror them.

5. Read `src/components/fields/PostObjectField.tsx` and `src/components/fields/TaxonomyField.tsx` at HEAD. These show the field-component migration pattern (local search state + hook consumption + SearchCombobox binding). Mirror this for UserField. MenuField mirrors it minus the search-term state (since fetch is on-mount, search is empty-string).

6. Read each of the three field components you are migrating:
   - `src/components/fields/UserField.tsx`
   - `src/components/fields/MenuField.tsx`
   - `src/components/fields/LinkField.tsx`

   Quote each `useContentSearch` consumption site and the surrounding callback/effect that drives it.

## REST routes consumed

- `useUserSearch` wraps `/wp/v2/users` (or `/wp/v2/users?who=authors` for users without `list_users` capability). Field selection: `_fields=id,name,slug,avatar_urls`. Pagination via `useInfiniteQuery` and `X-WP-TotalPages`. Same Response-handling pattern as `usePostSearch`.

- `useMenuList` wraps `/wp/v2/menus`. This endpoint returns a finite list of all menus (not paginated for typical sites). Use `useQuery`, NOT `useInfiniteQuery`. Field selection: `_fields=id,name,slug,locations`. Fetched on mount, not on search.

- LinkField's page search reuses `/wp/v2/search` with `subtype=page` — exactly the same shape as `usePostSearch`. LinkField can consume `usePostSearch` directly with `postType: 'page'`, OR a wrapping `useLinkPageSearch` helper that just preconfigures `postType`. Recommendation: consume `usePostSearch` directly with `postType: 'page'`. A wrapping helper is premature abstraction (`premature-abstraction` lesson) for a single call site.

## Public-API contracts for new hooks

### `src/hooks/useUserSearch.ts`

```ts
export interface UseUserSearchOptions {
  search: string
  restrictToAuthors?: boolean   // if true, queries /wp/v2/users?who=authors
  perPage?: number              // default 10
  enabled?: boolean
}

export interface UserSearchResult {
  id: number
  name: string
  slug: string
  avatar_urls: Record<string, string>
}

export function useUserSearch(options: UseUserSearchOptions): {
  results: UserSearchResult[]
  loading: boolean
  error: unknown
  hasNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}
```

The `restrictToAuthors` option is the cleaner contract than passing a raw endpoint URL: the hook owns the URL composition, the field owns the capability decision. Query key: `['wp', 'users', { search, restrictToAuthors: boolean, perPage }]`.

Alternative shape — generator's call: instead of `restrictToAuthors`, take a `roles?: string[]` option that maps to the `roles=` query parameter and use `who=authors` only when explicitly requested via that array. The spec.md's Phase 5 Requirements section shows `['wp', 'users', { search, roles }]` as the query key, which suggests the roles-based shape. Either is acceptable; record the choice as a deviation if you depart from `restrictToAuthors`.

### `src/hooks/useMenuList.ts`

```ts
export interface UseMenuListOptions {
  enabled?: boolean   // default true; field component gates on hasPermission
}

export interface MenuResult {
  id: number
  name: string
  slug: string
  locations: string[]
}

export function useMenuList(options?: UseMenuListOptions): {
  results: MenuResult[]
  loading: boolean
  error: unknown
}
```

`useQuery`, not `useInfiniteQuery`. Query key: `['wp', 'menus', { search: '' }]` per spec.md, or just `['wp', 'menus']` if the search dimension isn't used (recommendation: keep `{ search: '' }` to match the canonical four-segment shape across all four hooks). No `hasNextPage` / `fetchNextPage` — finite list.

The hook fires on mount when `enabled` is true. The QueryClient's defaults (`staleTime: 30_000`, `refetchOnMount: 'always'`, `refetchOnWindowFocus: true`) apply: opening the field after 30+ seconds away will trigger a refetch, matching the "always-live" spec requirement.

**Do NOT set `staleTime: Infinity`** for `useMenuList`. The spec's cache-coherence requirement is "refetch on focus + refetch on mount" — `staleTime: Infinity` would suppress the focus refetch even though `refetchOnWindowFocus: true` is set, because the data is "never stale". The QueryClient default of 30s gives the right UX.

## Deletion contract

After all three field migrations land and the two new hooks ship:

1. `src/hooks/useContentSearch.ts` — DELETE.
2. `src/hooks/useContentSearch.test.tsx` — DELETE.

After deletion, run:

```bash
rg useContentSearch src/
rg 'from.*useContentSearch' src/
```

Both MUST return zero results. If either returns non-zero, a consumer was missed — either:

- A field component you thought you migrated still has a stale import (delete it).
- A non-field consumer exists that the original audit missed (migrate it in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`).

Do NOT delete with shim: leaving a `useContentSearch.ts` file with `throw new Error('removed')` or `console.warn('deprecated')` violates `refactors-replace` (weight 4). The hook either ships or it does not.

## Lessons applied — predecessor anchors

- **`refactors-replace` (weight 4)** — anchors the COMPLETE deletion. The deletion is the task's signature; partial cleanup is a violation.
- **`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)** — anchors the cross-task discipline: wpi-5-2 left useContentSearch live as scaffolding; wpi-5-3's deliverable INCLUDES the cleanup of that scaffolding (the hook deletion + final consumer migrations), not as a follow-on review-fix.

The Lessons Applied section of your handoff must enumerate both by id with grounding artefacts.
