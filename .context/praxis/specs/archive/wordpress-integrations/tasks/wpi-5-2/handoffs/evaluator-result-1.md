# Evaluator Result — wpi-5-2: PostObjectField + TaxonomyField migration

## Verdict: PASS

All three mechanical checks passed green. All eight qualitative dimensions returned zero High or Critical findings.

---

## Mechanical Checks

| Check | Command | Exit Code | Result |
|-------|---------|-----------|--------|
| type-check | `npm run type-check` | 0 | PASS |
| lint | `npm run lint` | 0 | PASS |
| test (full suite) | `npm run test -- --run` | 0 | PASS — 127 files, 2013 tests |
| test (usePostSearch) | `npm run test -- src/hooks/usePostSearch --run` | 0 | PASS — 12 tests |
| test (useTermSearch) | `npm run test -- src/hooks/useTermSearch --run` | 0 | PASS — 10 tests |
| test (PostObjectField) | `npm run test -- src/components/fields/PostObjectField --run` | 0 | PASS — 15 tests |
| test (TaxonomyField) | `npm run test -- src/components/fields/TaxonomyField --run` | 0 | PASS — 19 tests |

### Vitest discovery confirmation

Both new hook test files were confirmed to run in the full suite and explicitly:
- `src/hooks/usePostSearch.test.ts` — 12 tests
- `src/hooks/useTermSearch.test.ts` — 10 tests

Neither was silently skipped.

---

## Phase 2 — Browser Validation

SKIPPED. Not in this task's `validations` array. Browser validation lands at wpi-5-4.

---

## Qualitative Findings

No findings. All dimensions rated below returned zero issues.

### Dimension 3.1 — Hook public API contract

- Both `usePostSearch` and `useTermSearch` are named exports with no default export. Consistent with `src/hooks/` convention.
- Return shape: `{ results: T[], loading: boolean, error: unknown, hasNextPage: boolean, fetchNextPage: () => Promise<unknown> }` — matches spec exactly.
- Query keys: `['wp', 'posts', { search, subtype, perPage }]` and `['wp', 'terms', { taxonomy, search, perPage }]` — both begin with the canonical `['wp', ...]` prefix.
- `enabled` flag honoured in both hooks. `usePostSearch` adds `&& search.trim().length > 0` guard (empty/whitespace gate). `useTermSearch` honours the `enabled` prop but does not add an empty-search gate (terms allow empty typeahead — correct per spec).

### Dimension 3.2 — apiFetch + Response handling

- Both hooks call `apiFetch({ path: ..., parse: false })` and cast the resolved value to `Response`.
- `catch` block discriminates `err instanceof Response` correctly.
- Body parsed via `err.clone().json()` (`.clone()` present — stream consumption hazard avoided).
- Error re-thrown with `status` and `code` properties on the Error object.
- No stale-nonce replay in either hook (wpi-5-1 middleware handles it).
- No per-hook `retry` configuration — relies on the QueryClient defaults from wpi-5-1.

### Dimension 3.3 — Field component migration fidelity

**PostObjectField.tsx:**
- `useContentSearch` import removed; `usePostSearch` import added from `@/hooks/usePostSearch`.
- `useState` for `searchTerm` added; hook called with `{ search: searchTerm, postType: subtypes, perPage: 10 }`.
- `handleSearch` is a simple `setSearchTerm(query)` wrapped in `useCallback`.
- `useMemo` adapter maps `PostSearchResult[]` → `SearchResult[]` (subtype → type).
- `SearchCombobox` bindings (`onSearch`, `results`, `loading`, `error`) structurally compatible.
- `handleSelect` maps `SearchResult` → `PostObjectData` identically to the pre-migration contract.

**TaxonomyField.tsx:**
- `useContentSearch` import removed; `useTermSearch` import added from `@/hooks/useTermSearch`.
- `useState` for `searchTerm` added; hook called with `{ taxonomy: restBase, search: searchTerm, perPage: 20 }`.
- `handleSearch` is a simple `setSearchTerm(query)` wrapped in `useCallback`.
- `useMemo` adapter maps `TermSearchResult[]` → `SearchResult[]` (name → title, parent preserved).
- `buildHierarchicalOrder(results)` still runs on the mapped `SearchResult[]` results before binding to `SearchCombobox`. Hierarchical ordering preserved.
- `handleSelect` callback unchanged in contract.

### Dimension 3.4 — Test mock discipline (mock-referential-stability)

All four test files follow the module-level constant pattern:

- **`usePostSearch.test.ts`**: `POST_SEARCH_RESPONSE_PAGE_1` and `POST_SEARCH_RESPONSE_PAGE_2` are module-level `Response` objects. Tests use `.clone()` per re-use (Response body stream is single-use). `vi.hoisted` used to satisfy Vitest's hoist constraint.
- **`useTermSearch.test.ts`**: `TERM_SEARCH_RESPONSE_PAGE_1` and `TERM_SEARCH_RESPONSE_PAGE_2` at module level. Same `.clone()` pattern.
- **`PostObjectField.test.tsx`**: `MOCK_RETURN_EMPTY`, `MOCK_FETCH_NEXT_PAGE`, and `SEARCH_RESULTS` all declared at module level. `mockUsePostSearch` created via `vi.hoisted`. `MOCK_RETURN_EMPTY` reused as the `beforeEach` default via `mockUsePostSearch.mockReturnValue(MOCK_RETURN_EMPTY)`.
- **`TaxonomyField.test.tsx`**: `MOCK_RETURN_EMPTY`, `MOCK_FETCH_NEXT_PAGE`, `HIERARCHICAL_RESULTS`, and `FLAT_RESULTS` all at module level. `mockUseTermSearch` created via `vi.hoisted`. Same `beforeEach` default pattern.

No inline-object mocks appear in dep-array positions. No referential stability risk detected.

### Dimension 3.5 — Vitest coverage adequacy

| Case | usePostSearch.test.ts | useTermSearch.test.ts |
|------|-----------------------|----------------------|
| Initial fetch with expected URL params | ✓ (line 71) | ✓ (line 71) |
| `fetchNextPage` issues page=2 | ✓ (line 180) | ✓ (line 173) |
| Result mapping (typed items) | ✓ (line 131) | ✓ (line 126) |
| Empty-search gate | ✓ (line 93 — `search: ''`) | N/A (empty search allowed) |
| Error path — `Response` rejection | ✓ (line 218, `mockRejectedValueOnce(new Response(..., { status: 500 }))`) | ✓ (line 211, same pattern) |

All required cases present. No missing coverage.

### Dimension 3.6 — Coexistence audit (useContentSearch must remain)

`rg useContentSearch src/` output (non-zero, confirmed):

```
src/hooks/useContentSearch.test.tsx  (16 matches — hook itself + test describe block + 14 renderHook calls)
src/hooks/useTermSearch.ts           (doc comment reference only)
src/hooks/usePostSearch.ts           (doc comment reference only)
src/hooks/useContentSearch.ts        (the hook definition)
src/components/fields/MenuField.test.tsx   (vi.mock + usage)
src/components/fields/UserField.test.tsx   (vi.mock + usage)
src/components/fields/UserField.tsx        (import + consumption)
src/components/fields/LinkField.tsx        (import + consumption)
src/components/fields/MenuField.tsx        (import + consumption)
src/components/fields/LinkField.test.tsx   (vi.mock + usage)
```

Total: 10 files matched (exceeds the expected minimum of 7). `useContentSearch.ts` and `useContentSearch.test.tsx` exist untouched. `UserField`, `MenuField`, `LinkField` all still consume `useContentSearch`. No Critical finding.

### Dimension 3.7 — Scope-boundary discipline

`git status` at evaluation time shows the generator's work is uncommitted (working-tree + untracked files). Files modified/added are exclusively:

**Modified (working tree):**
- `src/components/fields/PostObjectField.tsx` — in scope
- `src/components/fields/PostObjectField.test.tsx` — in scope
- `src/components/fields/TaxonomyField.tsx` — in scope
- `src/components/fields/TaxonomyField.test.tsx` — in scope

**Untracked (new files):**
- `src/hooks/usePostSearch.ts` — in scope
- `src/hooks/usePostSearch.test.ts` — in scope
- `src/hooks/useTermSearch.ts` — in scope
- `src/hooks/useTermSearch.test.ts` — in scope

Out-of-scope files verified clean (no diff):
- `src/components/fields/UserField.tsx` — unchanged
- `src/components/fields/MenuField.tsx` — unchanged
- `src/components/fields/LinkField.tsx` — unchanged
- `src/hooks/useContentSearch.ts` — unchanged
- `src/contexts/WordPressProvider.tsx` — unchanged
- `src/lib/apiFetchClient.ts` — unchanged (wpi-5-1 deliverable)
- `src/lib/queryClient.ts` — unchanged (wpi-5-1 deliverable)

No out-of-scope edits. No Critical finding.

### Dimension 3.8 — Lessons enumeration discipline

The handoff's Lessons Applied section enumerates `mock-referential-stability` by id (not just description) and names specific grounding artefacts:

1. `POST_SEARCH_RESPONSE_PAGE_1` / `POST_SEARCH_RESPONSE_PAGE_2` — `usePostSearch.test.ts`
2. `TERM_SEARCH_RESPONSE_PAGE_1` / `TERM_SEARCH_RESPONSE_PAGE_2` — `useTermSearch.test.ts`
3. `MOCK_RETURN_EMPTY`, `SEARCH_RESULTS`, `MOCK_FETCH_NEXT_PAGE` — `PostObjectField.test.tsx`
4. `MOCK_RETURN_EMPTY`, `HIERARCHICAL_RESULTS`, `FLAT_RESULTS`, `MOCK_FETCH_NEXT_PAGE` — `TaxonomyField.test.tsx`

Lesson enumeration requirement satisfied. No Medium finding.

---

## Status Block

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

verdict: pass
iteration: 1
```

---

## Notes for wpi-5-3

Per the generator's coordination notes:
- `vi.hoisted` pattern for field component tests is the correct approach in this codebase. wpi-5-3 should adopt it for `useUserSearch`, `useMenuSearch`, `useLinkSearch` field component test mocks.
- `SearchCombobox` accepts `error: string | null` — downstream hooks returning `error: unknown` (all TanStack Query hooks) need the inline normalisation pattern used in PostObjectField.tsx and TaxonomyField.tsx.
- Empty-search gate (`search.trim().length > 0`) applies to post search but NOT term search. Verify the correct gate for each new hook in wpi-5-3.
