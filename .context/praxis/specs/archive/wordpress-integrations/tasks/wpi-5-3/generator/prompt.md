# Generator — wpi-5-3: UserField + MenuField + LinkField migration; delete useContentSearch

You are a generator implementing Phase 5's third task in the `wordpress-integrations` spec. Your deliverable migrates the three remaining `useContentSearch` consumers (`UserField`, `MenuField`, `LinkField`) onto typed TanStack Query hooks, then deletes the legacy `useContentSearch` hook entirely. This is the canonical refactor-replaces pattern: the new approach lands, the old approach is removed, the grep sweep returns zero.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that directory unless absolute.

## Scope — the deletion is non-negotiable

After this task lands:

- `src/hooks/useContentSearch.ts` MUST be deleted.
- `src/hooks/useContentSearch.test.tsx` MUST be deleted.
- `rg useContentSearch src/` MUST return zero results.
- `rg 'from.*useContentSearch' src/` MUST return zero results.

A partial deletion (keeping a shim, leaving a deprecation warning, leaving one consumer un-migrated) is a refactor-replaces violation (lesson weight 4) and an evaluator fail.

If during migration you discover a consumer the audit missed (one outside the listed five: PostObject, Taxonomy, User, Menu, Link), migrate it in scope per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` discipline. Record the discovery as a deviation. Do NOT escalate to a follow-up task.

## Context to read first (in this order)

1. **`generator/predecessor-output.md`** (this folder) — runtime-read protocol for wpi-5-1 + wpi-5-2, public-API contracts for the new hooks, deletion contract.

2. **The wpi-5-1 generator handoff** — `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md`.

3. **The wpi-5-2 generator handoff** — `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-2/handoffs/generator-result-{latest}.md`. The Public API Surface section and the test-wrapper pattern from wpi-5-2 are your templates.

4. **`src/hooks/usePostSearch.ts`** at HEAD — the canonical hook pattern.
5. **`src/hooks/useTermSearch.ts`** at HEAD — second example of the pattern.
6. **`src/hooks/usePostSearch.test.ts`** and **`useTermSearch.test.ts`** — the canonical test patterns.
7. **`src/components/fields/PostObjectField.tsx`** and **`TaxonomyField.tsx`** at HEAD — the canonical field-migration pattern.

8. **The three field components being migrated**:
   - `src/components/fields/UserField.tsx` — note the capability-gated endpoint (`capabilities.list_users` → `/wp/v2/users` vs `/wp/v2/users?who=authors`).
   - `src/components/fields/MenuField.tsx` — note the mount-time fetch (the `useEffect` that fires on `hasPermission`).
   - `src/components/fields/LinkField.tsx` — note the page-only search (`subtype: 'page'` in the search options).

9. **The three field-component tests**: `UserField.test.tsx`, `MenuField.test.tsx`, `LinkField.test.tsx`. Update their mocks alongside the migrations.

10. **The lessons index** at `.context/praxis/lessons/index.yaml`, then the FULL detail of each prescribed lesson:
    - `refactors-replace` (weight 4)
    - `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

    Read both `.context/praxis/lessons/refactors-replace.md` and `.context/praxis/lessons/predecessor-scaffolding-cleanup-at-contract-shift.md`. They are the architectural anchors for this task.

## What to build

### (1) Create `src/hooks/useUserSearch.ts`

Mirror `usePostSearch.ts`. The hook wraps `useInfiniteQuery` against `/wp/v2/users`. The endpoint resolution depends on a `restrictToAuthors` option:

```ts
const path = restrictToAuthors ? '/wp/v2/users?who=authors&...' : '/wp/v2/users?...'
```

Query key: `['wp', 'users', { search, restrictToAuthors, perPage }]`. Field selection: `_fields=id,name,slug,avatar_urls`. Same Response-handling pattern as usePostSearch (parse:false, try/catch on apiFetch, err instanceof Response on rejection).

Alternative shape (the spec's `['wp', 'users', { search, roles }]`): if you prefer the `roles?: string[]` option that maps to `?roles=...` query parameter, choose it and record the choice in your handoff's Deviations section. The `who=authors` shape is the safer default because it matches what `UserField.tsx` already does.

Empty-search gate: like usePostSearch, gate via `enabled: enabled && search.trim().length > 0`.

### (2) Create `src/hooks/useMenuList.ts`

`useQuery`, NOT `useInfiniteQuery`. The hook wraps `/wp/v2/menus`. Query key: `['wp', 'menus', { search: '' }]`. Field selection: `_fields=id,name,slug,locations`. `per_page=100` (matches the existing MenuField behaviour of "load everything").

```ts
import { useQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

export interface UseMenuListOptions {
  enabled?: boolean
}

export function useMenuList(options: UseMenuListOptions = {}) {
  const { enabled = true } = options

  const query = useQuery({
    queryKey: ['wp', 'menus', { search: '' }],
    enabled,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('_fields', 'id,name,slug,locations')
      params.set('per_page', '100')

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/menus?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Menu list failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      return (await response.json()) as Array<{ id: number; name: string; slug: string; locations: string[] }>
    },
  })

  return {
    results: query.data ?? [],
    loading: query.isLoading || query.isFetching,
    error: query.error,
  }
}
```

**Critical**: do NOT set `staleTime: Infinity` here. The QueryClient default (`staleTime: 30_000` + `refetchOnWindowFocus: true` + `refetchOnMount: 'always'`) is the cache-coherence story the spec requires. Setting Infinity defeats the focus refetch.

### (3) Create colocated tests

`src/hooks/useUserSearch.test.ts` and `src/hooks/useMenuList.test.ts`. Mirror the wpi-5-2 patterns:

- Module-level constants for mock response bodies (per `mock-referential-stability`, implicit).
- `createWrapper()` providing a `QueryClientProvider` with retry disabled for test speed.
- For `useUserSearch`: initial fetch, fetchNextPage, error path, capability variation (restrictToAuthors=true sends `who=authors`).
- For `useMenuList`: initial fetch, error path, `enabled: false` short-circuit (no fetch fires), shape of results.

### (4) Migrate `src/components/fields/UserField.tsx`

Replace `useContentSearch` consumption with `useUserSearch`. The capability gate moves from the call-site endpoint composition to the hook option:

```tsx
const capabilities = useCmsCapabilities()
const [searchTerm, setSearchTerm] = useState('')

const { results, loading, error } = useUserSearch({
  search: searchTerm,
  restrictToAuthors: !capabilities.list_users,  // when no list_users cap, restrict to authors
  perPage: 10,
})

const handleSearch = useCallback((query: string) => setSearchTerm(query), [])
```

The SearchCombobox binding stays structurally the same. The avatar render in results stays the same.

### (5) Migrate `src/components/fields/MenuField.tsx`

Replace the `useContentSearch` consumption AND the mount-time `useEffect` with the `useMenuList` hook. The hook fires on mount automatically when `enabled` is true; the existing `useEffect` is no longer needed.

```tsx
const { results, loading, error } = useMenuList({ enabled: hasPermission })
```

Delete the `useEffect` that previously called `search('/wp/v2/menus', '', { ... })`. The hook subsumes it.

The dropdown / select UI binding stays the same.

### (6) Migrate `src/components/fields/LinkField.tsx`

Replace `useContentSearch` consumption with `usePostSearch`, hardcoding the postType:

```tsx
const [pageSearchTerm, setPageSearchTerm] = useState('')

const { results, loading, error } = usePostSearch({
  search: pageSearchTerm,
  postType: 'page',
  perPage: 10,
})

const handlePageSearch = useCallback((query: string) => setPageSearchTerm(query), [])
```

The handlePageSelect callback and the rest of LinkField's UI (which composes a link from page-ID + url + label + new-tab etc.) stays the same. Only the data-fetch substrate changes.

If LinkField has any other useContentSearch consumption (e.g., for users or terms — read the file to confirm), migrate each accordingly. Confirm `rg useContentSearch src/components/fields/LinkField.tsx` returns zero after your changes.

### (7) Update field-component tests

`UserField.test.tsx`, `MenuField.test.tsx`, `LinkField.test.tsx`: update mocks from `useContentSearch` to the new typed hooks. Use module-level constants for stable mock returns. The assertion shapes change to match the new hook returns (`results`, `loading`, `error`, `hasNextPage` where applicable).

### (8) Delete the legacy hook

After all three migrations are complete and all tests pass:

```bash
rm src/hooks/useContentSearch.ts
rm src/hooks/useContentSearch.test.tsx
```

Then run the deletion sweep:

```bash
cd /data/projects/wp-component-editor/ && rg useContentSearch src/
cd /data/projects/wp-component-editor/ && rg 'from.*useContentSearch' src/
```

Both MUST return zero results. If non-zero, find the orphan and migrate or remove it.

### (9) Update `src/contexts/CmsContext.tsx` or related types if needed

The `useContentSearch` hook imported `SearchResult` from `@/contexts/CmsContext`. After the deletion:

- If `SearchResult` is still consumed by other code, leave it in CmsContext.
- If `SearchResult` was only used by `useContentSearch` and its consumers (now migrated to typed result shapes), delete it from CmsContext too.

The grep sweep should catch any orphaned import. Run `rg 'SearchResult' src/` to assess.

### (10) Run validations locally

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

Per `test-failures-never-out-of-scope` (weight 5), red is red.

## Predecessor output — quick reference

Read both predecessor handoffs and the actual hook source files before writing. wpi-5-2 may have refined the error-shape, the test wrapper, or the result-mapping; mirror those refinements in wpi-5-3's new hooks.

## Lessons applied — enumerate by id in your handoff

The task's `lessons` array names TWO prescribed lessons; enumerate both in the handoff's Lessons Applied section with grounding artefacts:

- **`refactors-replace` (weight 4)** — grounding artefact: the complete deletion of `src/hooks/useContentSearch.ts` and its test file, with `rg useContentSearch src/` returning zero. The handoff must include the actual `rg` output (or a note that it returned zero) and the list of files deleted.

- **`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)** — grounding artefact: the cross-task cleanup discipline. wpi-5-2 left `useContentSearch` live (three consumers still called it after wpi-5-2 landed); wpi-5-3 includes the cleanup in scope (the final three field migrations + the hook + test deletion), NOT as a follow-on review-fix. The handoff names this discipline explicitly: "wpi-5-2 was scope-limited to PostObject + Taxonomy intentionally, leaving useContentSearch as scaffolding for the remaining consumers; wpi-5-3's deliverable completes the contract shift by migrating the remaining consumers and removing the scaffolding in one pass."

If the lessons array contains additional lessons when you read it, enumerate each.

## Output format

Write your handoff to `handoffs/generator-result-{N}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files Changed** — full list with one-line description. Include the DELETED files (`useContentSearch.ts`, `useContentSearch.test.tsx`) explicitly.
- **Public API Surface** — exports of `src/hooks/useUserSearch.ts` and `src/hooks/useMenuList.ts`.
- **Deletion sweep output** — verbatim `rg useContentSearch src/` and `rg 'from.*useContentSearch' src/` output (must be empty).
- **Deviations** — any departure from the prompt or static context.
- **Lessons Applied** — enumerate both prescribed lessons by id with grounding artefacts.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction (e.g., LinkField's multiple `useContentSearch` call sites if any, MenuField's mount-time-fetch translation to `useQuery`, capability-gate placement decisions, SearchResult type cleanup decisions).

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT leave `useContentSearch` as a shim or deprecation-warning module. Delete it cleanly.
- You do NOT modify `src/components/fields/PostObjectField.tsx` or `TaxonomyField.tsx`. They were already migrated by wpi-5-2.
- You do NOT modify `src/lib/apiFetchClient.ts` or `src/lib/queryClient.ts`. Those are wpi-5-1's deliverables.
- You do NOT modify `src/contexts/WordPressProvider.tsx`'s existing `apiFetch`. The legacy `useCms().apiFetch` was a consumer of useContentSearch; after this task, no field-component consumer of `useCms().apiFetch` exists for relational fields. The provider's `apiFetch` may remain for other (non-relational) consumers — do NOT delete it unless `rg 'useCms.*apiFetch' src/` confirms zero consumers.
- You do NOT classify any failure as "baseline: true" and pass with caveats.
