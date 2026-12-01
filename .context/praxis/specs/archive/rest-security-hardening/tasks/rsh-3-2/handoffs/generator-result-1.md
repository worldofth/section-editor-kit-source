# Generator Result — rsh-3-2

## Outcome decision: B

The React `apply-all` / `preview` callers are **single-shot** — each issues one fetch and renders/applies the whole response, with no cursor loop and no `next_offset`/`complete` handling — so a client-facing offset/batch contract (Outcome A) would force a React change and violate spec assumption A5. The per-request work is therefore bounded **inside the handler** in bounded chunks, the single-request wire contract is preserved unchanged, and optional inert-when-absent `offset`/`batch_size` params are added for a future client to opt into looping. Zero `.ts`/`.tsx` files are touched.

### Grep evidence (verbatim, live source)

The sole caller island is `src/admin/mass-migration/MassMigrationPage.tsx`. Its three relevant fetches:

- **Preview** (`src/admin/mass-migration/MassMigrationPage.tsx:273`):
  ```
  wp.apiFetch<PreviewResponse>({ path: `/sek/v1/migrations/preview?${param}` })
    .then((resp: PreviewResponse) => { if (cancelled) return; previewDispatch({ type: 'fetch_success', data: resp }) })
  ```
  Single fetch inside a `useEffect`; the whole `resp` is dispatched to state and rendered. No loop, no cursor.
- **Preview background refresh** (`MassMigrationPage.tsx:306`): identical single-fetch shape, re-triggered by a `previewRefreshKey` counter — still one fetch per run, no cursor.
- **Apply-all** (`MassMigrationPage.tsx:348`):
  ```
  const resp = await wp.apiFetch<ApplyAllResponse>({ path: '/sek/v1/migrations/apply-all', method: 'POST', data: { scope } })
  setApplyAllStatus({ status: 'done', response: resp })
  ```
  A single `await`; the whole `resp` is stored. No loop.

The response type contracts confirm the absence of any pagination cursor: `PreviewResponse` (`MassMigrationPage.tsx:103`) is `{ pending_changes, failures }`; `ApplyAllResponse` (`MassMigrationPage.tsx:127`) is `{ scope, processed, failed, results }`. Neither declares `next_offset`/`complete`, so the client could not consume a cursor even if the server emitted one.

### Rejected outcomes (one-sentence rationale each)

- **Outcome A rejected**: it requires the caller to loop on `next_offset`/`complete`, but the callers are single-shot (evidence above), so adopting a client-driven contract would force a React change — a direct A5 violation.
- **Outcome C rejected**: the per-request work *can* be bounded entirely server-side (internal chunked sweep, wire contract unchanged), so no caller change is unavoidable and the escalation path does not apply — the `manage_options` gate on both routes (admin-only caller, not a public DoS vector) is what makes internal chunking acceptable for v1.

## What was implemented

The unbounded content-type fetch in `resolveScopeResources()` — `get_posts(['posts_per_page' => -1, ...])`, which loaded **every** matching published post's id in one shot — was removed. In its place:

1. **`resolveScopeResources()`** no longer eagerly enumerates content-type posts. For content-type scope it now returns `postIds => []` plus a new `wpPostTypes` key carrying the resolved WP post type slug(s); section scope is unchanged (its `postIds` come pre-enumerated from the usage index and are already usage-bounded). The single-post `handleMigrationsApply` caller ignores `postIds` entirely (it targets one `post_id`), so `[]` is correct for all three callers.

2. **`fetchContentTypePostIdsPage($wpPostTypes, $offset, $limit)`** — a new private helper that fetches one bounded page of published post ids via `get_posts(['posts_per_page' => $limit, 'offset' => $offset, 'orderby' => 'ID', 'order' => 'ASC', 'fields' => 'ids', ...])`. `orderby => ID ASC` gives the deterministic, non-overlapping ordering pagination requires.

3. **`sweepContentTypePosts($wpPostTypes, $request, callable $perPost)`** — drives the content-type sweep in two modes:
   - **Inert (offset & batch_size both absent → both null)**: full internal sweep in bounded chunks of `migrationsSweepChunkSize()` (default 100), invoking `$perPost` per post and freeing per-chunk state between iterations. Returns `next_offset => null` so the handler emits its **unchanged** wire response. This is the path the current single-shot React callers hit.
   - **Paginated (either param supplied)**: processes exactly one page and returns concrete `next_offset`/`complete` so a future client can drive the loop.

4. **`migrationsSweepChunkSize()`** — resolves the internal chunk size (default `MIGRATIONS_SWEEP_CHUNK_SIZE = 100`), overridable via the `sek_migrations_sweep_chunk_size` filter, always clamped to `[1, MIGRATIONS_SWEEP_MAX_BATCH]` (200). The filter is the seam the PHPUnit chunking test uses to observe the internal loop.

5. **Both handlers refactored**: `handleMigrationsPreview` and `handleMigrationsApplyAll` now hoist their per-post loop body into a `$processPost` closure (behaviour byte-identical to the prior inline body — `continue` became `return`). Section scope iterates `$postIds` and processes whole; content-type scope calls `sweepContentTypePosts()`. Pagination fields (`next_offset`, `complete`) are appended to the response **only** when the caller opted into paging, so the absent-param response stays byte-identical to the pre-rsh-3-2 shape.

6. **Route registrations**: a shared `$sweepPaginationArgs` snippet adds optional `offset` (integer, min 0) and `batch_size` (integer, min 1, max 200) args to both `/migrations/preview` and `/migrations/apply-all`, mirroring `usage/rebuild`'s schema **except** that `default` is deliberately omitted (see Deviations #2).

### Pagination / chunk shape

- **Internal chunk size**: default **100** (`MIGRATIONS_SWEEP_CHUNK_SIZE`), filter-overridable, clamped to `[1, 200]`.
- **Client-facing `batch_size`**: min **1**, max **200** (`MIGRATIONS_SWEEP_MAX_BATCH`, mirrors `usage/rebuild`); above max → 400 via `rest_validate_request_arg`.
- **Client-facing `offset`**: min **0**; negative → 400.
- **Ordering guarantee**: `orderby => ID, order => ASC` on every page fetch — stable across chunks/pages so posts never overlap or get skipped.
- **`complete` derivation**: `count(page) < limit` (natural end-of-set signal), NOT a `COUNT(*)` comparison — this avoids a second `wp_posts` reference (see mysql confirmation below), at the cost of one extra empty page when the total is an exact multiple of the batch size.
- **Wire contract (Outcome B)**: unchanged when `offset`/`batch_size` are absent — verified by tests asserting the response has **no** `next_offset`/`complete` keys and that the full set of posts is processed in one dispatch. Params are inert-when-absent (no `default` in the schema → `get_param()` returns null → full sweep).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — Added `MIGRATIONS_SWEEP_CHUNK_SIZE` (100) and `MIGRATIONS_SWEEP_MAX_BATCH` (200) constants with rationale docblocks. Added the shared `$sweepPaginationArgs` snippet and attached `offset`/`batch_size` to the `migrations/preview` and `migrations/apply-all` route registrations. Removed the unbounded `posts_per_page => -1` fetch from `resolveScopeResources()`'s content-type branch; return `wpPostTypes` and `postIds => []` for content-type. Added `fetchContentTypePostIdsPage()`, `migrationsSweepChunkSize()`, and `sweepContentTypePosts()`. Refactored `handleMigrationsPreview` and `handleMigrationsApplyAll` to run the per-post body via a `$processPost` closure driven by the section loop (whole) or the content-type chunked sweep, and to append pagination fields only in paginated mode.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsBoundTest.php` — **New** test file (8 tests, 54 assertions) pinning the bound + correctness for both sweeps (see test contract below).

## Single-table-reference confirmation (mysql-temporary-table-reopen non-regression)

The new id fetch (`fetchContentTypePostIdsPage`) is a single `get_posts()` SELECT against `wp_posts` with a bounded `LIMIT`/`OFFSET` — no JOIN, no UNION, no correlated subquery, and **no companion `COUNT(*)` query**. Completeness (`complete`) is derived from `count(page) < limit` rather than a total-count comparison, so no statement references `wp_posts` twice. This is the safe, single-reference shape the lesson prescribes; the WP TEMPORARY-table reopen trap cannot fire.

## Test contract

New file `RestEndpointsBoundTest.php` (premium suite, `extends \WP_UnitTestCase`, `self::factory()`, stub `ConfigLoader` for `content-type:page` with a `heading → new_heading` move rule — mirrors `RestEndpointsScaleTest`'s host-path-free stub idiom):

| Test | Pins |
|---|---|
| `test_apply_all_full_sweep_is_inert_when_pagination_absent` | Inert-when-absent: 5 posts, no params → `processed=5`, response has **no** `next_offset`/`complete`; Layer 2 confirms every post migrated once. |
| `test_apply_all_full_sweep_chunks_internally` | Internal chunking seam: `sek_migrations_sweep_chunk_size` filter → 2, `sek_migrations_sweep_chunk` action counted → exactly 3 chunk fetches (2+2+1) for 5 posts, all processed. |
| `test_apply_all_paginated_bounds_each_page_and_covers_all_once` | Client-driven paging: 3 dispatches (`batch_size=2`) return bounded `processed` (2,2,1), correct `next_offset` (2,4,5), `complete` only on the last page; union of `results[].post_id` covers all 5 exactly once (no drop / double-apply). |
| `test_apply_all_rejects_batch_size_above_max` | `batch_size=1000` → 400. |
| `test_apply_all_rejects_negative_offset` | `offset=-5` → 400. |
| `test_preview_full_sweep_is_inert_when_pagination_absent` | Preview inert-when-absent: 5 posts, no params → 5 `pending_changes`, no cursor keys. |
| `test_preview_paginated_bounds_each_page_and_covers_all_once` | Preview paging bounds each page's `pending_changes` (2,2,1), correct cursor, union covers all 5 once. |
| `test_preview_rejects_batch_size_above_max` | `batch_size=1000` → 400 (symmetric to apply-all). |

**`make test` (both suites, unconditional `WP_TESTS_LOAD_SEK_PRO=1`)**: free 644 tests / 3269 assertions (1 pre-existing unrelated skip); premium **312** tests / 1643 assertions (304 pre-rsh-3-2 + 8 new), all OK. No baseline-red pass-through. The pre-existing `RestEndpointsScaleTest` (100 posts, `content-type:page`, default params) still passes — the full internal sweep processes all 100 via one chunk of 100.

## Zero `.ts`/`.tsx` confirmation (A5)

`git diff --name-only` returns only `RestController.php`; the new test file is the sole untracked addition. Zero TypeScript files in the diff. A5 holds — the hardening is entirely server-side.

## Deviations

- **id: 1** (Outcome selection — pre-approved, not budget-counted)
  - description: "Outcome B selected: the React apply-all/preview callers are single-shot (`src/admin/mass-migration/MassMigrationPage.tsx:273` preview, `:348` apply-all — single fetch, whole response rendered/stored, response types `PreviewResponse`/`ApplyAllResponse` carry no `next_offset`/`complete`). Per-request work is bounded via an internal chunked sweep; the single-request wire contract is unchanged and optional inert-when-absent `offset`/`batch_size` params are added for future client looping. A5 holds — zero React/TS edits."
  - pre_approved: true
  - budget_counted: false

- **id: 2** (Schema divergence from `usage/rebuild` — budget-counted)
  - description: "The `offset`/`batch_size` args deliberately OMIT the `default` key that `usage/rebuild`'s schema declares. Outcome B's inert-when-absent semantics require distinguishing 'param absent' (→ full internal sweep, unchanged wire contract) from 'param supplied' (→ single page + cursor); a `default` would make `get_param()` return a non-null value even when absent, silently switching every current single-shot request into single-page mode and breaking the wire contract (an A5 violation). This is the one intentional divergence from the 'mirror usage/rebuild's schema exactly' guidance, forced by the Outcome B contract. All other schema facets (type integer, min/max, `absint`, `rest_validate_request_arg`) mirror `usage/rebuild`."
  - pre_approved: false
  - budget_counted: true

## Coordination notes

- **Section-scope path left un-paged (in-scope-boundary confirmation, not a deferral)**: `resolveScopeResources()`'s section-scope branch enumerates posts via `GlobalSectionsRepository::findAffectedPagesByHandle()`, which itself still uses `get_posts(['posts_per_page' => -1, ...])` — but scoped by `post__in` to the distinct post ids that actually reference the handle (a usage-index-bounded set, not "every post of a type"). Per the architectural-question's explicit scope boundary ("Out of scope: the section-scope path if it is already bounded"), this task bounds only the content-type sweep's unbounded fetch. The section-scope `posts_per_page => -1` remains as a possible follow-up hardening candidate if the usage table is ever driven to extreme size, but it is not this task's surface.
- No sibling-task file was edited; the only files touched are `RestController.php` (rsh-3-1's surface, but the edited sites — `resolveScopeResources` + the two sweep handlers + route args — are disjoint from rsh-3-1's `ids[]`/`value_override`/list-`LIMIT` edits).

## Lessons applied

- **`spec-assumption-verification` (weight 3)**: Did not infer the caller shape from the plan — grepped `src/` live and read `MassMigrationPage.tsx`'s actual control flow (single `wp.apiFetch` per fetch, whole response rendered) plus the response type declarations before categorising. The empirical caller shape decided Outcome B.
- **`three-outcome-diagnostic-framework` (weight 5)**: Recorded the outcome via the mandatory dual-recording — a named `## Outcome decision: B` heading (above) AND `deviations[0]` with `pre_approved: true, budget_counted: false`. Named both rejected outcomes with a one-sentence rationale each. Implemented only Outcome B's action path.
- **`handoff-runtime-read` (weight 5)**: Re-read rsh-3-1's `generator-result-1.md` at runtime for the current file shape and its cap values (100 / 65536 / 100 / 500) and relocated every edit site by structural marker (grep for method names / `posts_per_page => -1`), not by the prompt's advisory line numbers, which had drifted.
- **`mysql-temporary-table-reopen` (weight 2)**: The new paged fetch is single-table-reference; `complete` derives from `count(page) < limit` so no companion COUNT query aliases `wp_posts` a second time.
- **`premium-suite-default-test` (weight 2)**: Ran unqualified `make test`; both suites executed unconditionally.
- **`test-failures-never-out-of-scope` (weight 5)**: Both suites green with no baseline-red pass-through; the 1 free-suite skip is pre-existing and unrelated (present in rsh-3-1's run).

## Process reflection

See `handoffs/process-reflection-generator.md`.
</content>
</invoke>
