# Evaluator Result — wpi-5-3: UserField + MenuField + LinkField migration; delete useContentSearch

## Verdict

**PASS**

All Phase 1 mechanical checks are green. Phase 1.5 deletion sweeps return zero. Phase 3 has zero High or Critical findings. One Low finding (doc-comment edits to wpi-5-2 deliverables) is documented below and explicitly pre-disclosed by the generator as Deviation #2.

---

## Phase 1 — Mechanical checks

| Check | Command | Exit code | Status | Notes |
|-------|---------|-----------|--------|-------|
| type-check | `npm run type-check` | 0 | PASS | No output — clean |
| lint | `npm run lint` | 0 | PASS | No output — clean |
| test | `npm run test -- --run` | 0 | PASS | 128 test files, 2021 tests all green |

### Test output summary (tail)

```
 Test Files  128 passed (128)
       Tests  2021 passed (2021)
    Start at  16:34:59
    Duration  21.05s (transform 14.55s, setup 11.48s, import 73.21s, tests 149.30s, environment 88.15s)
```

No FAIL lines. The `act(...)` warnings in stderr are pre-existing (MassMigrationPage, OEmbedField, UsageListPopup) — all those test files pass, the warnings are not regressions from this task.

---

## Phase 1.5 — Deletion-completeness sweep

### `rg useContentSearch src/`

```
(no output — exit code 1 = zero matches)
```

### `rg 'from.*useContentSearch' src/`

```
(no output — exit code 1 = zero matches)
```

Both sweeps return zero. The empty output IS the deletion proof.

### Physical file confirmation

```
$ ls src/hooks/useContentSearch.ts 2>&1 || echo "DELETED"
"src/hooks/useContentSearch.ts": No such file or directory (os error 2)
DELETED

$ ls src/hooks/useContentSearch.test.tsx 2>&1 || echo "DELETED"
"src/hooks/useContentSearch.test.tsx": No such file or directory (os error 2)
DELETED
```

Both files are physically absent. No shim file exists at either path.

---

## Phase 3 — Qualitative review

### 3.1 — Hook public API contracts

**`useUserSearch.ts`**: Confirmed.
- Uses `useInfiniteQuery`.
- Query key: `['wp', 'users', { search, restrictToAuthors, perPage }]` — matches spec.
- `enabled: enabled && search.trim().length > 0` — correct empty-search gate.
- Returns `{ results, loading, error, hasNextPage, fetchNextPage }` — matches `usePostSearch` shape.
- `restrictToAuthors` option maps to `?who=authors` — well-documented in the hook file.
- No `staleTime` override; QueryClient defaults apply.

**`useMenuList.ts`**: Confirmed.
- Uses `useQuery` (NOT `useInfiniteQuery`).
- Query key: `['wp', 'menus', { search: '' }]` — matches predecessor-output recommendation.
- **`staleTime: Infinity` is NOT set** — the doc-comment in the hook file explicitly warns against it ("NOTE: Do NOT set staleTime: Infinity"). QueryClient defaults (`staleTime: 30_000`, `refetchOnWindowFocus: true`) apply. The "always-live" requirement is satisfied.
- Returns `{ results, loading, error }` with no `hasNextPage`/`fetchNextPage`.

**Anti-pattern check**: `staleTime: Infinity` — NOT present. No High finding.

### 3.2 — Field component migration fidelity

**UserField.tsx**: Confirmed.
- Imports `useUserSearch` (not `useContentSearch`).
- Capability gate: `restrictToAuthors: !capabilities.list_users` — binary gate correctly mapped.
- `useMemo` adapter maps `UserSearchResult.avatar_urls['96']` → `SearchResult.avatar`, with fallback chain `['96'] ?? ['48'] ?? Object.values(...)[0] ?? ''`.
- Avatar render in `renderUserResult` preserved.
- Local `searchTerm` state drives the hook; `handleSearch` is a setter.

**MenuField.tsx**: Confirmed.
- The mount-time `useEffect` calling `search('/wp/v2/menus', '', ...)` is DELETED. Neither `useEffect` nor any remnant of the old search call exists.
- Uses `useMenuList({ enabled: hasPermission })` — hook fires on mount when enabled.
- `handleSelect` reads directly from `MenuResult` shape (`selected.name`, `selected.slug`, `selected.locations`) — no `name ?? title` coercion needed.
- Error normalised from `unknown` to `string | null`.

**LinkField.tsx**: Confirmed.
- Imports `usePostSearch` directly with `{ search: pageSearchTerm, postType: 'page', perPage: 10 }`.
- Local `pageSearchTerm` state drives the hook; `handlePageSearch` is a setter.
- `useMemo` adapter maps `PostSearchResult.subtype → SearchResult.type`, following the PostObjectField pattern.
- No wrapper abstraction (`useLinkPageSearch`) created — correct per predecessor recommendation.
- Link composition UI unchanged.

### 3.3 — Test coverage updates

**Field component tests** (`UserField.test.tsx`, `MenuField.test.tsx`, `LinkField.test.tsx`):
- All three updated from `vi.mock('@/hooks/useContentSearch')` to the new typed hook mocks (`mockUseUserSearch`, `mockUseMenuList`, `mockUsePostSearch`).
- `vi.hoisted`-based mocks with module-level constants for `MOCK_RETURN_EMPTY` and result arrays.
- Tests assert on hook options (e.g., `{ restrictToAuthors: false }`, `{ enabled: true }`, `{ postType: 'page', perPage: 10 }`) rather than imperative `search()` call signatures.

**New hook tests**:
- `useUserSearch.test.ts`: 12 tests — initial fetch, empty-search gate, whitespace gate, `enabled: false`, `restrictToAuthors: true/false` URL params, flattened results shape, `hasNextPage`, `fetchNextPage`, multi-page flatten, error (403 Response rejection), distinct query keys for different `restrictToAuthors` values. Good coverage.
- `useMenuList.test.ts`: 8 tests — URL params on mount, typed results shape, `enabled: false` short-circuit, empty-results before load, error (403 Response rejection), non-Response error passthrough, missing `locations` defaults to `[]`, absence of `hasNextPage`/`fetchNextPage`. All required cases covered.

### 3.4 — Deletion-discipline (refactors-replace)

- No shim at `src/hooks/useContentSearch.ts` — confirmed DELETED.
- No `throw new Error('removed')` or `console.warn('deprecated')` pattern — confirmed absent.
- No `// TODO: remove useContentSearch` comments in any field component — confirmed by sweep (zero results).
- `SearchResult` in `CmsContext.tsx` is retained and all references are intentional consumers: `SearchCombobox` (props), `PostObjectField`, `TaxonomyField`, `UserField`, `LinkField`. No orphans found.

### 3.5 — Cross-task cleanup audit (predecessor-scaffolding-cleanup-at-contract-shift)

The generator's handoff names the scaffolding explicitly:

> "wpi-5-2 was scope-limited to PostObject + Taxonomy intentionally, leaving `useContentSearch` as scaffolding for the remaining consumers; wpi-5-3's deliverable completes the contract shift by migrating the remaining consumers and removing the scaffolding in one pass."

The handoff is explicit that User, Menu, and Link were migrated IN scope alongside the deletion (not as a follow-up review-fix). The Lessons Applied section names `predecessor-scaffolding-cleanup-at-contract-shift` by id with grounding artefacts (wpi-5-2 = predecessor intentionally leaving scaffolding live; wpi-5-3 = successor removing it atomically). No Medium finding.

### 3.6 — Scope-boundary audit

Working-tree diff shows the following files modified:

**In-scope (expected):**
- `src/hooks/useUserSearch.ts` — NEW (in scope)
- `src/hooks/useMenuList.ts` — NEW (in scope)
- `src/hooks/useUserSearch.test.ts` — NEW (in scope)
- `src/hooks/useMenuList.test.ts` — NEW (in scope)
- `src/components/fields/UserField.tsx` — MODIFIED (in scope)
- `src/components/fields/MenuField.tsx` — MODIFIED (in scope)
- `src/components/fields/LinkField.tsx` — MODIFIED (in scope)
- `src/components/fields/UserField.test.tsx` — MODIFIED (in scope)
- `src/components/fields/MenuField.test.tsx` — MODIFIED (in scope)
- `src/components/fields/LinkField.test.tsx` — MODIFIED (in scope)
- `src/hooks/useContentSearch.ts` — DELETED (in scope)
- `src/hooks/useContentSearch.test.tsx` — DELETED (in scope)

**Nominally out-of-scope (wpi-5-2 deliverables):**
- `src/hooks/usePostSearch.ts` — single doc-comment line: `"Replaces the useContentSearch usage"` → `"Replaces the legacy hook usage"`. Non-functional.
- `src/hooks/useTermSearch.ts` — identical single-line doc-comment change.

**Verdict on out-of-scope touches**: LOW finding. The changes are single-line cosmetic doc-comment updates strictly required by the `rg useContentSearch src/` zero-result gate. The generator disclosed this as Deviation #2 and justified it correctly (literal prompt requirement takes precedence over wpi-5-2 handoff's "acceptable comment references" note). No functional behaviour was changed. The scope-boundary rule is `PostObjectField.tsx`, `TaxonomyField.tsx`, `apiFetchClient.ts`, `queryClient.ts` — none of those were modified.

**Confirmed NOT modified:**
- `src/components/fields/PostObjectField.tsx` — no diff
- `src/components/fields/TaxonomyField.tsx` — no diff
- `src/lib/apiFetchClient.ts` — no diff
- `src/lib/queryClient.ts` — no diff

### 3.7 — Lessons enumeration discipline

Both prescribed lessons are present in the handoff's "Lessons Applied" section, enumerated by id, with specific grounding artefacts:

| Lesson id | Present | Grounding artefacts named |
|-----------|---------|--------------------------|
| `refactors-replace` (weight 4) | Yes | `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` named as deleted; both deletion sweeps returning zero cited; no-shim discipline explicitly stated; five-consumer audit pattern described |
| `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) | Yes | wpi-5-2 named as predecessor (scaffolded `useContentSearch` live intentionally); wpi-5-3 named as successor (atomic deletion + migration); cross-task pattern described accurately |

No Medium finding.

---

## Findings summary

| # | Severity | Location | Description | Required fix |
|---|----------|----------|-------------|--------------|
| 1 | Low | `src/hooks/usePostSearch.ts:7`, `src/hooks/useTermSearch.ts:7` | Doc-comment in two wpi-5-2 deliverables updated to remove "useContentSearch" string. Single-line cosmetic change. Generator disclosed as Deviation #2. | None — change was required by the zero-result sweep gate and is non-functional. |

Zero High or Critical findings.

---

## Process reflection

See `handoffs/process-reflection-evaluator.md`.
