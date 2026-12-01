# Predecessor Output — ftc-7-1

ftc-7-1 removed the empty-search length-gate from `usePostSearch` and `useUserSearch`. The change is the entire reason this spot-check spec exists: the spec regression-pins ftc-7-1's correctness.

Read the current state of every file referenced below at runtime — line numbers may have drifted since this static context was authored.

## Hook fixes (the regression target)

### `src/hooks/usePostSearch.ts`

The `useInfiniteQuery({ enabled, … })` clause at lines 43–48 now passes `enabled` directly. The inline comment at lines 46–47 documents the empty-search behaviour:

```typescript
const query = useInfiniteQuery<PostSearchPage>({
  queryKey: ['wp', 'posts', { search, subtype: subtype ?? 'any', perPage }],
  initialPageParam: 1,
  // Empty search returns the first page of /wp/v2/search results — opening
  // a dropdown without typing surfaces the loading state and result list.
  enabled,
  …
```

**Pre-ftc-7-1 (the regressed shape this spec must catch)** — the line read approximately:

```typescript
enabled: enabled && search.trim().length > 0,
```

If this regression is reintroduced, the `useInfiniteQuery` is disabled when the user opens the dropdown without typing — no fetch fires, no `data-testid="search-loading"` spinner renders, no result list resolves, and the Layer 1 `getByRole('option', …)` assertion times out.

### `src/hooks/useUserSearch.ts`

Identical change at lines 43–48. Same regression shape if reverted.

## SearchCombobox rendering (the UI surface)

### `src/components/ui/search-combobox.tsx`

- Line 130: `showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)`. The OR-chain includes `loading`, which means the dropdown surface opens DURING the in-flight empty-search fetch (not just after results arrive).
- Line 149: `data-testid="search-combobox-disabled"` — disabled state display (not relevant to this spec).
- Line 192: `data-testid="search-loading"` — the Loader2 spinner that renders when `loading=true`. The spec MAY assert on this mid-flight, but the load-bearing Layer 1 assertion targets the resolved options list (a mid-flight spinner alone doesn't prove the fetch succeeded).

## Callers (no production-code changes needed)

All three production callers depend solely on the prop-driven `enabled` flag. None passes `enabled: false` dependent on search length, so the fix is safe across all consumers:

- `src/components/fields/PostObjectField.tsx` line 67 — calls `usePostSearch({ search: searchTerm, postType: subtypes, perPage: 10 })` — no `enabled` prop.
- `src/components/fields/LinkField.tsx` line 79 — calls `usePostSearch({ search: pageSearchTerm, postType: 'page', perPage: 10 })` — page-search variant only when `linkData.type === 'page'`.
- `src/components/fields/UserField.tsx` line 55 — calls `useUserSearch({ search: searchTerm, restrictToAuthors: !capabilities.list_users, perPage: 10 })` — no `enabled` prop.

This spec targets the `post-object` path (PostObjectField). The same regression would affect UserField and LinkField (page variant) symmetrically, but the spec only exercises one path — Phase 8 (kitchen-sink extensions) covers cross-field-type coverage at the Layer 1/2 shape level.

## Existing fixture surface (no fixture authoring required)

### `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (lines 1–9)

```yaml
preview: true
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
      - migrations-top-of-page-test
```

The `wce_e2e_test` post type already binds `kitchen-sink-premium`. The spec creates a `wce_e2e_test` post via REST POST `/wp-json/wp/v2/wce_e2e_test` and navigates to its edit screen.

### `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` (lines 22–37)

```yaml
  # ── Relational fields (ftc-8-2) ───────────────────────────────────────────

  - label: Referenced Post
    handle: referenced_post
    type: post-object
    description: A single-post relational selector for kitchen-sink coverage
  …
  - label: Referenced User
    handle: referenced_user
    type: user
    description: A single-user relational selector for kitchen-sink coverage
```

The `referenced_post` post-object field is present. Opening it on a freshly-created `wce_e2e_test` post drives the empty-search code path (the post has no `_wce_data`, so `value` is null, so SearchCombobox renders rather than a selected-chip).

## Reachability summary (the data flow this spec walks)

REST POST creates `wce_e2e_test` post → server emits empty `_wce_data` → admin edit screen mounts → React island loads `kitchen-sink-premium` config → `PostObjectField` renders with `value=null` → SearchCombobox shows → user clicks (no typing) → `usePostSearch({ search: '', enabled: true })` triggers `useInfiniteQuery` (gate is removed) → REST GET `/wp/v2/search?search=&type=post&subtype=…` → results returned → SearchCombobox option list contains the new post.

If the gate is reintroduced, the `useInfiniteQuery` is disabled at the `search=""` state, no fetch, no options — and the Layer 1 assertion fails.

## Cross-source schema parity counts (expected at runtime)

| Identifier | Where it appears | Expected count (≥) |
|---|---|---|
| `wce_e2e_test` (post type slug) | spec REST URLs + mu-plugin `register_post_type` | ≥ 1 each |
| `referenced_post` (field handle) | kitchen-sink-premium.yaml + (optionally) spec if filtered | ≥ 1 in fixture |
| `kitchen-sink-premium` (section handle) | wce_e2e_test.yaml + kitchen-sink-premium.yaml | ≥ 1 each |

Run `rg -F` at runtime to confirm each pair before authoring.

## What's NOT in scope for this task

- No edits to `src/hooks/usePostSearch.ts` (or any production source).
- No edits to committed fixtures.
- No new fixtures.
- No agent-browser orchestration (Playwright is the right tool — see the Live-vs-Synthetic Browser-Gate Pre-Check section in the generator prompt).
- No coverage of UserField or LinkField — those are Phase 8 territory.

## Scope Expansion Record

Originally scoped out at task-authoring time; in-conversation user approval during iter-4/iter-5 expanded scope to include one fixture edit (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — `options.post_type: wce_e2e_test`) and two mu-plugin extensions to `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (`exclude_from_search => false` on the `wce_e2e_test` post type registration + a `WCE_E2E_Post_Search_Handler` subclass registered via the `wp_rest_search_handlers` filter). The expansion was approved per the user guidance "the change needed to get this to work is always in scope" and is recorded as a single `implementation_approach` deviation entry on `ftc-9-1` in `tasks/index.yaml` with `pre_approved: true, budget_counted: false`. See that deviation entry for the canonical scope amendment; the "No edits to committed fixtures" / "No new fixtures" statements above reflect the original authoring-time scope only.
