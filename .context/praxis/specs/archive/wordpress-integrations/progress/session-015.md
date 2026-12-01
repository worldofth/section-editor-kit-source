# Session 15 — wpi-5-3 Documentation

**Task ID + Title**: wpi-5-3 — Migrate UserField, MenuField, LinkField to typed hooks; delete useContentSearch

**Phase**: 5

**Verdict**: PASSED

## Summary

Phase 5's refactor-replace arc is complete. Two new TanStack Query hooks were created (`useUserSearch` for user-list filtering with optional author-only gating, `useMenuList` for mount-time menu enumeration), and the three remaining `useContentSearch` consumers were migrated to use them. The final step was deletion of the legacy `useContentSearch.ts` hook file and its colocated test, with both deletion sweeps (`rg useContentSearch src/` and `rg 'from.*useContentSearch' src/`) returning zero matches.

The task also contained a scope expansion: while the phase originally planned migrations for UserField and MenuField only, the audit discovered LinkField as a fifth `useContentSearch` consumer during narration. LinkField migration was folded into this task as a refactor-replace candidate, satisfying the refactors-replace discipline (weight 4) by completing all consumer migrations in one pass before removing the scaffolding. This scope decision was documented as a deviation and grounded in the predecessor-scaffolding-cleanup-at-contract-shift lesson (weight 2): wpi-5-2 intentionally left `useContentSearch` live for downstream tasks; wpi-5-3 removes the scaffolding atomically rather than deferring cleanup.

The three field-component rewrites all follow the typed-hook discipline established in wpi-5-2: UserField uses `useUserSearch` with a `restrictToAuthors` boolean capability gate; MenuField's mount-time search call was replaced by `useMenuList({ enabled: hasPermission })` with no side effect needed; LinkField uses `usePostSearch` directly with `postType: 'page'` per predecessor guidance and maps `PostSearchResult.subtype → SearchResult.type` via a local `useMemo` adapter. All three field tests were updated from `vi.mock('@/hooks/useContentSearch')` to per-hook mocks using the `vi.hoisted` pattern established in wpi-5-2.

## Files Changed

| File | Change | Scope |
|------|--------|-------|
| `src/hooks/useUserSearch.ts` | NEW | In-scope |
| `src/hooks/useUserSearch.test.ts` | NEW | In-scope |
| `src/hooks/useMenuList.ts` | NEW | In-scope |
| `src/hooks/useMenuList.test.ts` | NEW | In-scope |
| `src/components/fields/UserField.tsx` | MODIFIED — migrated to useUserSearch | In-scope |
| `src/components/fields/UserField.test.tsx` | MODIFIED — test updated for useUserSearch | In-scope |
| `src/components/fields/MenuField.tsx` | MODIFIED — migrated to useMenuList, useEffect removed | In-scope |
| `src/components/fields/MenuField.test.tsx` | MODIFIED — test updated for useMenuList | In-scope |
| `src/components/fields/LinkField.tsx` | MODIFIED — migrated to usePostSearch | In-scope |
| `src/components/fields/LinkField.test.tsx` | MODIFIED — test updated for usePostSearch | In-scope |
| `src/hooks/usePostSearch.ts` | MODIFIED — doc-comment cleanup | Nominally out-of-scope (wpi-5-2 deliverable) |
| `src/hooks/useTermSearch.ts` | MODIFIED — doc-comment cleanup | Nominally out-of-scope (wpi-5-2 deliverable) |
| `src/hooks/useContentSearch.ts` | **DELETED** | In-scope |
| `src/hooks/useContentSearch.test.tsx` | **DELETED** | In-scope |

**Highlighted deletions**: The legacy `useContentSearch.ts` hook and its test file are removed entirely, with no shim or deprecation warning left in place. Both deletion sweeps return zero.

## Deviations

### 1. `restrictToAuthors?: boolean` shape chosen over `roles?: string[]`

**Status**: Recorded (non-functional deviation)

UserField's capability gate uses `restrictToAuthors: !capabilities.list_users` (binary) instead of `roles?: string[]`. The field component's gate is binary (`capabilities.list_users` true/false), so the boolean maps cleanly without array construction. The `roles=` parameter exists on the REST endpoint but is not needed for current field behaviour. No design downside at this call site.

### 2. Doc-comment string cleanup in wpi-5-2 hook files

**Status**: Recorded (non-functional deviation)

The files `usePostSearch.ts` and `useTermSearch.ts` (wpi-5-2 deliverables) contained doc-comment lines reading "Replaces the useContentSearch usage in...". These were updated to "Replaces the legacy hook usage in..." to satisfy the `rg useContentSearch src/` zero-result requirement. wpi-5-2's handoff had noted these as acceptable comment references, but the prompt's literal requirement takes precedence. This is a non-functional change. Classified as Low finding by evaluator and documented here for clarity.

### 3. LinkField scope expansion

**Status**: Pre-approved (budget_counted: false, pre_approved: true)

LinkField migration was not originally in the Phase 5 scope-plan but was discovered during narration as a fifth consumer of `useContentSearch`. Its migration was folded into wpi-5-3 to satisfy refactors-replace discipline: all five consumers must be migrated before the legacy hook is deleted. The grounding artefact is the scope-boundary audit in the evaluator's handoff (confirmed no unintended files modified beyond the three field components, two new hooks, and their tests, plus doc-comment cleanup in wpi-5-2 files). No additional feature scope was added; only the remaining `useContentSearch` consumer was migrated.

## Lessons Applied

### `refactors-replace` (weight 4)

**Grounding artefact**: `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` are physically deleted. Both `rg useContentSearch src/` and `rg 'from.*useContentSearch' src/` return zero. No shim, no deprecation warning.

The pattern: all five consumers of the legacy hook (PostObject, Taxonomy from wpi-5-2; User, Menu, Link from wpi-5-3) were migrated to typed hooks before the hook was removed. The deletion is the task's signature — deferred from wpi-5-2 intentionally (three consumers still needed it) and completed atomically here.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

**Grounding artefact**: wpi-5-2 intentionally left `useContentSearch` live as scaffolding for the remaining three consumers (User, Menu, Link). wpi-5-3's deliverable completes the contract shift by migrating all three consumers AND removing the scaffolding in one atomic pass, not as a deferred follow-on review-fix. The cleanup is IN scope per this task's handoff and the evaluator's cross-task audit.

## Deletion-Sweep Result

```
$ rg useContentSearch src/
(no output — zero matches)
```

The legacy hook is gone. No orphaned imports, no comment references at file scope (doc-comment cleanup was applied), no scaffolding remains.

## Phase 5 Progress Signal

All four relational fields (PostObjectField, TaxonomyField, UserField, MenuField) and LinkField's page-search now consume typed TanStack Query hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`). The `useContentSearch` legacy hook has been deleted. The next pending task is **wpi-5-4**, which exercises all four migrated fields via agent-browser on the docker site, testing focus refetch, mount refetch, and stale-nonce simulation.

## Validations

| Validation | Status | Notes |
|---|---|---|
| `npm run type-check` | PASS | Clean — no output |
| `npm run lint` | PASS | Clean — no output |
| `npm run test -- --run` | PASS | 128 test files, 2021 tests all green |
| `rg useContentSearch src/` | ZERO | Deletion proof |
| `rg 'from.*useContentSearch' src/` | ZERO | Deletion proof |
