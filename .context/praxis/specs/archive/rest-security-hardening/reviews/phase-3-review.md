# Code Review: rest-security-hardening - Phase 3: Input bounding & resource limits

## Summary

Phase 3 bounds every unit of work a `sek/v1` request can drive, so a distributed marketplace install cannot be steered into an unbounded loop or result set. Two implementation tasks landed:

- **rsh-3-1** (commit `0ed1c002`, sonnet) — four independent server-side bounds: a max-length cap (100) on the `resolve` `ids[]` array; a `type` union + serialized-size `validate_callback` (65536 bytes) on the previously-unvalidated `value_override` apply param; a `LIMIT 100` on the clipboard list query; a `LIMIT 500` on the global-sections list query. Six new PHPUnit tests.
- **rsh-3-2** (commit `9680cf21`, opus) — bounds the two unbatched content-type migration sweeps (`migrations/preview` + `apply-all`). This task carried the load-bearing A5-tension three-outcome decision: whether to paginate with a client-facing cursor (Outcome A, forces a React change → violates A5), bound work internally with an unchanged wire contract (Outcome B), or escalate (Outcome C). The generator grepped the React callers live, found them single-shot, and correctly selected **Outcome B**: the unbounded `posts_per_page => -1` content-type fetch was removed and replaced by an internal chunked sweep (100 posts/chunk, filterable) plus optional inert-when-absent `offset`/`batch_size` params for a future client. Eight new PHPUnit tests. Zero `.ts`/`.tsx` files touched.

The phase is clean. Both PHPUnit suites are green (independently re-run: free 644/1-skip, premium 312), all fourteen new bound/pagination tests were confirmed present and passing by name, A5 held (zero TypeScript in the diff), reject-not-truncate is honoured, both LIMITs are prepared-statement bound, the pagination is deterministic and covers every post exactly once, and the `mysql-temporary-table-reopen` single-table-reference discipline was preserved. No Critical or High findings. Three Low findings, all forward-looking.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit-pro/includes/RestController.php` | +379/-? | PASS — four constants, `value_override` type+validate, `ids[]` length cap, `$sweepPaginationArgs`, three sweep helpers, both handlers refactored around a `$processPost` closure |
| `section-editor-kit-pro/includes/GlobalSectionsRepository.php` | +32/-? | PASS — `LIST_LIMIT=500`, `LIMIT %d` appended, if/else branch collapsed into one prepared call |
| `section-editor-kit/includes/ClipboardRepository.php` | +22/-? | PASS — `LIST_LIMIT=100`, `LIMIT %d` appended as final prepare arg |
| `section-editor-kit-pro/tests/RestControllerTest.php` | +159 | PASS — 5 new tests (ids over/at cap, value_override oversized/within, global-sections LIMIT) |
| `section-editor-kit-pro/tests/Migrations/RestEndpointsBoundTest.php` | +455 (new) | PASS — 8 new tests (inert sweep, internal chunking, client-driven paging coverage, batch/offset rejection, preview symmetry) |
| `section-editor-kit/tests/ClipboardRepositoryTest.php` | +38 | PASS — 1 new test (clipboard LIMIT + newest-first) |
| `spec.md` | +1/-1 | PASS — AVL row A5 re-confirmation for Phase 3 |
| progress/index.yaml, session-006/007.md, tasks/index.yaml, handoffs | doc | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Zero TypeScript touched (A5); `validations: [php-test]` for both tasks |
| Lint | N/A | Same rationale |
| Tests | PASS | **Independently re-run** `make test`: free 644/3269 (1 pre-existing unrelated skip), premium 312/1643. All 14 new tests confirmed by name via `--testdox`: 5 rsh-3-1 (`RestControllerTest`) + 1 rsh-3-1 (`ClipboardRepositoryTest`) + 8 rsh-3-2 (`RestEndpointsBoundTest`). No baseline-red pass-through. |
| Build | N/A | PHP-FPM reads source at request time; no bundle rebuild needed |

## What's Good

- **Reject-not-truncate is unambiguous.** The `resolve` `ids[]` cap returns `\WP_Error(..., ['status' => 400])` after the pre-existing `is_array` check; the test seeds 101 ids and asserts `get_status() === 400`, and the boundary test seeds exactly 100 and asserts 200 with `assertCount(100, $body)`. The cap never silently drops entries.
- **The A5-tension decision was resolved empirically, not assumed.** The generator grepped `MassMigrationPage.tsx` live (verified in this review: single `wp.apiFetch` at `:273`/`:306`/`:348`, `PreviewResponse` = `{pending_changes, failures}`, `ApplyAllResponse` = `{scope, processed, failed, results}` — no cursor fields anywhere) before categorising. The dual-recording convention was honoured exactly (`## Outcome decision: B` heading + `deviations[0]` `pre_approved: true, budget_counted: false`), and both rejected outcomes carry one-sentence rationales.
- **The `default`-omission insight is genuinely load-bearing and correctly reasoned.** Deviation #2 (budget-counted) documents that omitting the `default` key from `offset`/`batch_size` is what keeps them inert-when-absent — a `default` would make `get_param()` return non-null even when absent, silently flipping every current single-shot request into single-page mode and breaking the wire contract. This is pinned by `test_*_is_inert_when_pagination_absent` (asserts `assertArrayNotHasKey('next_offset', ...)`).
- **The per-post write body was hoisted verbatim** into a `$processPost` closure shared by the section loop and the content-type sweep (the only source delta is `continue` → `return`), so rsh-2-2's `writePostData`/sanitize path is exercised identically through the new loop shape — confirmed by the Layer-2 `_sek_data` readback in `test_apply_all_full_sweep_is_inert_when_pagination_absent`.
- **Deterministic, non-overlapping coverage.** `fetchContentTypePostIdsPage` orders `ID ASC` on every page; `test_apply_all_paginated_bounds_each_page_and_covers_all_once` seeds 5, dispatches 3 pages (2/2/1) with correct `next_offset` (2/4/5) and `complete` only on the last, and asserts the sorted union equals the seeded set with `array_unique` count 5 — no skip, no double-apply. The apply-all write path cannot change the published-of-type membership or ID ordering, so offset paging is safe here.
- **`mysql-temporary-table-reopen` preserved everywhere.** All modified/new SELECTs reference their table exactly once. `complete` is derived from `count(page) < limit` rather than a companion `COUNT(*)`, deliberately avoiding a second `wp_posts` reference — the safe single-reference shape, corroborated by both suites passing under the TEMPORARY-wrapped harness.
- **Prepared-statement discipline intact.** Both LIMITs go through `$wpdb->prepare(...)` with the cap as the final positional arg after the WHERE placeholders; no caller input is interpolated into SQL anywhere in the diff.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `value_override` `type`-union addition silently enables WP-core multi-type schema sanitization on a previously-raw param; no test pins that a compound override survives unmutated end-to-end.**
`RestController.php` (`value_override` arg, ~line 471). Adding `'type' => ['string','boolean','integer','number','array','object','null']` where there was previously no `type` at all means WP core now auto-defaults `sanitize_callback` to `rest_parse_request_arg`, so `value_override` now passes through `rest_sanitize_value_from_schema`'s multi-type resolution before reaching `setValueAtPath`. The generator flagged this in the handoff (correctly noting `rule`/`section_path` already rely on the same auto-default) and the pre-existing happy-path `test_apply_section_scope_value_override_writes_to_section_entry` still passes, which covers the common (string) case. But the new "accepted" test only asserts `assertNotEquals(400, ...)` — it does not verify that an **array/object-shaped** override (the exact case the permissive union exists to allow) survives WP-core's multi-type sanitize byte-intact through the full apply write. **Failure scenario**: a future edit narrows or reorders the type union, or WP core's multi-type coercion changes, silently mutating a compound override value written into `_sek_data`, and no test catches it because the only compound-shape assertion is a size-bound rejection. **Fix**: add one full-plumbing test that applies an array/object `value_override` and asserts the stored value round-trips unchanged (or a docblock line noting core sanitize now runs and the common path is the string case in `RestEndpointsTest.php`). Defense-in-depth latitude, mirrors sibling args, tested at the common path — hence Low.

**L2 — Client-driven offset pagination (currently inert) is OFFSET-over-a-mutable-set; the code comments the exact-multiple extra-empty-page cost but not the concurrent-mutation skew.**
`RestController.php` `sweepContentTypePosts` (~line 1660). For the internal inert sweep (the only path any current caller hits) this is irrelevant — it runs inside one request over a set the sweep itself does not resize. But the optional `offset`/`batch_size` contract is shipped for a *future* client to loop over. OFFSET paging over `wp_posts` filtered by `post_status => publish` can skip or double-process rows if posts of that type are published/unpublished/trashed between a future client's page fetches. **Failure scenario**: a future client adopts the `offset`/`batch_size` contract for a large content type; an admin publishes a new post of that type mid-loop; a subsequent page's offset now straddles the shifted set and one post is skipped or seen twice. Both routes are `manage_options`-gated (not a public concurrency surface) and no client uses the contract today, so this is genuinely latent. **Fix (when the contract is activated)**: prefer a keyset cursor (`WHERE ID > last_seen_id ORDER BY ID ASC`) over OFFSET, or document the offset contract's mutable-set caveat alongside the existing extra-empty-page note.

**L3 — The new `sek_migrations_sweep_chunk_size` filter is a public extension seam with no operator-facing documentation surface yet.**
`RestController.php` `migrationsSweepChunkSize` (~line 1637). `apply_filters('sek_migrations_sweep_chunk_size', ...)` is a genuine public hook (also the PHPUnit observability seam), but it is documented only in the constant's docblock. This is not a Phase 3 gap to fix here — Phase 5 (`rsh-5-1`) explicitly owns "readme host/edge DoS-responsibility docs", which is the natural home for the chunk-size tuning knob. **Forward-pointer, not a defect**: when rsh-5-1 authors the DoS-responsibility docs, include `sek_migrations_sweep_chunk_size` (and its `[1, 200]` clamp) as the operator's memory-vs-throughput tuning seam for the content-type sweeps.

### Process Observations

#### Common Friction Points

None systemic. Both tasks landed at iteration 1 with `verdict: pass`. The recurring theme across both process reflections is that `RestController.php`'s advisory line numbers had drifted (Phase 1/2 edits), handled correctly by re-locating every edit site by structural marker per `handoff-runtime-read` — friction absorbed by design, not a defect.

#### Effective Patterns

- **Verification-first ordering in rsh-3-2** (grep the caller shape *before* reading `usage/rebuild`'s contract) inverted the natural instinct to copy the offset/batch contract and silently assume the client loops. This is the single decision that kept A5 intact; the task-creation prompt's Step-0 design (embedding `spec-assumption-verification`) did its job.
- **The `$processPost` closure hoist** kept the section-scope and content-type-scope code paths byte-identical in behaviour, so the chunking change carried zero risk of diverging the write logic — a clean way to bound the loop without touching the write.

#### Prompt Improvement Recommendations

- The rsh-3-2 task-creation post-review revision **1.1** (acceptance-criteria wording reconciliation for Outcome B: the true criterion is "per-request work bounded", satisfied by internal chunking, not the literal "paginate" word) proved load-bearing — the documentation session recorded it and this review confirms Outcome B is not a criterion miss. Worth preserving as a reusable clause in the three-outcome static-context template (see Section 3, Recommendation 2).

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus recommendations for lesson evolution.

### Prescribed vs Applied Analysis

- **rsh-3-1** prescribed `[handoff-runtime-read, mysql-temporary-table-reopen, premium-suite-default-test]`.
  - `handoff-runtime-read` (w5): **applied and effective** — the generator re-located all four edit sites by structural marker rather than the prompt's drifted line numbers; the diff confirms edits landed at the correct callsites with no collateral change.
  - `mysql-temporary-table-reopen` (w2): **applied and effective** — both modified SELECTs remain single-table-reference; the generator explicitly re-checked this after collapsing the `GlobalSectionsRepository::list()` if/else branch. Code confirms.
  - `premium-suite-default-test` (w2): **applied** — unqualified `make test` ran both suites; independently re-confirmed green.
- **rsh-3-2** prescribed `[three-outcome-diagnostic-framework, spec-assumption-verification, handoff-runtime-read, mysql-temporary-table-reopen, premium-suite-default-test]`.
  - `three-outcome-diagnostic-framework` (w5): **applied exactly** — named `## Outcome decision: B` heading + `deviations[0]` with correct flags + one-sentence rejection rationales for A and C. Dual-recording verified in both the handoff and `tasks/index.yaml`.
  - `spec-assumption-verification` (w3): **applied and effective** — caller shape grepped live (re-verified in this review against `MassMigrationPage.tsx`), not inferred from the plan. This is the lesson's exact intended shape.
  - `handoff-runtime-read` (w5): **applied** — rsh-3-1's handoff re-read at runtime for the current file shape and cap values; edit sites re-located by marker.
  - `mysql-temporary-table-reopen` (w2) + `premium-suite-default-test` (w2): **applied** — single-reference id fetch, `count(page) < limit` completeness (no companion COUNT), both suites green.
  - **Minor discrepancy (not a finding)**: session-007 and `progress/index.yaml` record `test-failures-never-out-of-scope` (w5) as `lessons_applied`, but it is **not** in rsh-3-2's prescribed `lessons` array in `tasks/index.yaml`. A generator applying an unprescribed-but-relevant discipline (both suites green, no baseline-red pass-through) is desirable, not a defect. No code contradiction; the self-report is consistent with the evidence.

No lesson was claimed-but-contradicted, and no prescribed lesson was skipped.

### Suggested Actions

- **New lesson candidate (priority: low)** — *"inert-when-absent optional REST params preserve a wire contract while opening a future opt-in seam."* session-007's "New patterns emerged" narrative captured this precisely: omitting the JSON-schema `default` key is the seam that makes an optional param truly inert (distinguishable from a supplied value via `get_param() === null`), so bounded-work pagination can be added to a single-shot endpoint with a byte-identical response and zero client change. This is a reusable WP-REST hardening pattern that recurs whenever a resource-limit must be retrofitted onto an endpoint whose caller cannot be changed (exactly the A5 constraint). It composes with, but is distinct from, `three-outcome-diagnostic-framework` (which frames the decision) — this captures the *implementation mechanic* the decision resolves to. Recommend authoring as a weight-2 `architecture` lesson.
- **No weight adjustments recommended.** `three-outcome-diagnostic-framework` (w5) and `spec-assumption-verification` (w3) both applied cleanly but are at appropriate weights; `handoff-runtime-read` (w5) is at ceiling. No deprecations or merges — all five prescribed lessons earned their place this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **rsh-3-1** (`general.md` Mode-B + evaluator adapted to `[php-test]` only + `standard.md` documentation).
  - **Prompt effectiveness**: high. The generator produced exactly the four bounds the task-creation reasoning intended, with the requested "at cap" and "within size bound" companion tests. The one shaping-latitude area (the `value_override` constraint shape) was handled well — the generator read `handleMigrationsApply`/`setValueAtPath` to confirm `mixed` and chose a permissive type union + size bound rather than an over-tight scalar constraint that would false-reject compound-field overrides. (L1 is a residual test-coverage note on that same latitude, not a prompt failure.)
  - **Prompt issues**: none traceable to the prompt. The advisory-line drift was anticipated and mitigated by the Mode-B structural-marker design.
  - **Template usage**: `general.md` Mode-B fit the four-mechanical-bounds shape cleanly.
  - **Validations accuracy**: `[php-test]` was correct and complete; the evaluator confirmed named-test discovery (not just dot-count) via `--testdox`.
- **rsh-3-2** (`general.md` backbone + `generator/architectural-question.md` static context authored from `three-outcome-categorisation-context.md` + evaluator with an added architectural-decision-verification phase 2a + `deviation.md` documentation).
  - **Prompt effectiveness**: high. The combined-template design (normal PHP implementation *and* a gating empirical architectural decision) matched the task shape exactly. The evaluator's phase-2a (grep the `## Outcome decision` heading by name, confirm rejected-outcome rationales + `deviations[0]` flags, spot-check fix-shape-vs-outcome, confirm zero `.ts`/`.tsx`) is a strong, replayable verification and landed cleanly.
  - **Prompt issues**: none. The post-review revision **9.2** (removing the "Outcome B is the most likely" ranking) correctly avoided anchoring against the verify-first discipline — and indeed Outcome B *was* selected, on evidence, not on the removed hint.
  - **Template usage**: the general.md + three-outcome static-context combination is the notable pattern (see below).
  - **Validations accuracy**: `[php-test]` correct; the coverage/no-double-process contract was pinned by an explicit union-covers-all-once test, which is the subtle failure mode the task-creation "Concerns" section flagged.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-3-1 | `templates/base/standard-pipeline.yaml` | 8 (Mode-B context, predecessor-output bake-in, mysql/premium-suite embeds, evaluator stripped to php-test, standard.md docs, model split, post-review 5.1/9.1/9.3) | None structural — general.md/standard.md followed; handoffs matched expected format |
| rsh-3-2 | `templates/base/standard-pipeline.yaml` | 10 (COMBINING general.md + three-outcome static context, three-outcome/A5 framing, spec-assumption + three-outcome embeds, mysql embed, evaluator + arch-decision phase 2a, deviation.md docs, model=opus, post-review 5.1/9.2/1.1) | None structural — the outcome decision landed as `deviations[0]` per the deviation.md contract; the `## Outcome decision` heading resolved for the evaluator's by-name grep |

### Pattern Observations

- **Customisation candidates**: The **general.md + `three-outcome-categorisation-context.md` combination** appeared in one task this phase but is a clean, reusable composite for any task that is simultaneously a normal implementation *and* a gating empirical A/B/C decision. It is a candidate for a named catalogue note rather than a one-off combination re-derived per spec (see Recommendation 1). (Single occurrence this phase, so a note, not yet a new base variant.)
- **Context removal candidates**: none — both tasks ran empty/annotated `context[]` (Mode-B) and used their static context.
- **Optional step candidates**: none skipped.
- **Handoff format candidates**: none — every downstream step parsed its predecessor cleanly; the `## Outcome decision` heading + `deviations[0]` dual-record was consumed by both the evaluator (grep) and the documentation step (budget reconciliation) without friction.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/three-outcome-categorisation-context.md` § a new `## Composing with general.md` note (or a sibling catalogue index entry)
- **Change**: Add a short note that when the three-outcome decision *gates a normal implementation* (as opposed to a pure analysis deliverable), the canonical shape is to author the three-outcome file as **static context** alongside a `general.md` generator backbone, with the evaluator gaining an architectural-decision-verification phase that greps the `## Outcome decision` heading by name and spot-checks fix-shape-vs-outcome. Cite rsh-3-2 as the worked example.
- **Evidence**: rsh-3-2 combined the two successfully; the manifest records it as a bespoke "COMBINING" customisation, meaning the next author must re-derive the composition rather than following a documented pattern.
- **Rationale**: removes re-derivation overhead for the recurring "implementation gated by an empirical A/B/C decision" task shape.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/three-outcome-categorisation-context.md` § the outcome-B branch guidance
- **Change**: Fold in the acceptance-criteria wording-reconciliation clause that rsh-3-2's post-review revision 1.1 added ad hoc — i.e., when the selected outcome satisfies the acceptance intent through a mechanism other than the literal spec verb (here, "paginate" satisfied by internal bounded chunking because the true criterion is "per-request work bounded"), the documentation step must record the reconciliation so a future auditor does not read the literal verb as a miss.
- **Evidence**: rsh-3-2 needed this clause injected via post-review; it was load-bearing (Outcome B would otherwise read as a "paginate" miss). The matching reviewer-side clause already lives in this phase's review prompt.
- **Rationale**: promotes a proven ad-hoc fix into the reusable template so the next three-outcome task carries it by default.

---

## Phase 3-Specific Analyses

### Input-Bounding Coverage Matrix

| Bound | Owner task | Mechanism | Cap value | Pinning test | Verdict |
|---|---|---|---|---|---|
| `resolve` `ids[]` cap | rsh-3-1 | `validate_callback` → `\WP_Error(['status'=>400])` after `is_array` (reject, not truncate) | 100 entries | `test_resolve_rejects_ids_array_above_max_length` (101→400) + `test_resolve_accepts_ids_array_at_max_length` (100→200, count 100) | PASS |
| `value_override` validate | rsh-3-1 | `type` union + `validate_callback` on `wp_json_encode()` byte length; `null` short-circuits valid; `required:false` unchanged | 65536 bytes | `test_migrations_apply_rejects_oversized_value_override` (70000-byte→400) + `test_migrations_apply_accepts_value_override_within_size_bound` (≠400) | PASS (see L1 re compound-value coverage) |
| clipboard list `LIMIT` | rsh-3-1 | prepared `LIMIT %d`, cap as final positional arg, `ORDER BY created_at DESC, id DESC` preserved | 100 rows | `test_list_for_user_is_bounded_by_list_limit` (101 seeded→100, newest-first via `assertSame($newestId, $rows[0]['id'])`) | PASS |
| global-sections list `LIMIT` | rsh-3-1 | prepared `LIMIT %d`, cap pushed onto `$where_values` last, `ORDER BY updated_at DESC, unique_id DESC` preserved, if/else collapsed to one prepared call | 500 rows | `test_list_global_sections_is_bounded_by_list_limit` (501 seeded→500) | PASS |
| `migrations/preview` (content-type) pagination | rsh-3-2 | internal chunked sweep (`sweepContentTypePosts`) via `fetchContentTypePostIdsPage` (LIMIT/OFFSET, `ID ASC`), inert-when-absent optional `offset`/`batch_size` | chunk 100 (filterable, clamped `[1,200]`); client `batch_size` max 200 | `test_preview_full_sweep_is_inert_when_pagination_absent` + `test_preview_paginated_bounds_each_page_and_covers_all_once` + `test_preview_rejects_batch_size_above_max` | PASS |
| `apply-all` pagination | rsh-3-2 | same sweep; per-post write via shared `$processPost` closure (verbatim from section loop) | chunk 100 (filterable); `batch_size` max 200; `offset` min 0 | `test_apply_all_full_sweep_is_inert_when_pagination_absent` (+ Layer-2 `_sek_data` readback) + `test_apply_all_full_sweep_chunks_internally` (3 fetches for 5 posts @ chunk 2) + `test_apply_all_paginated_bounds_each_page_and_covers_all_once` (union covers all once) + `test_apply_all_rejects_batch_size_above_max` + `test_apply_all_rejects_negative_offset` | PASS |

Every bound is present, parameterised (no LIMIT interpolation), enforced by rejection (not truncation) where a reject contract applies, and pinned by a seed-more-than-cap / over-batch test — all fourteen tests independently re-confirmed passing by name this review.

### A5-Tension Outcome Note

**Selected outcome: B** (internal bounded chunking, single-request wire contract preserved, inert-when-absent optional params).

**Grep evidence for the caller shape** — independently re-verified in this review against live source `src/admin/mass-migration/MassMigrationPage.tsx`:
- Preview: single `wp.apiFetch<PreviewResponse>({ path: '/sek/v1/migrations/preview?...' })` at `:273` and background-refresh at `:306` — one fetch, whole `resp` dispatched to state, no cursor loop.
- Apply-all: single `await wp.apiFetch<ApplyAllResponse>({ path: '/sek/v1/migrations/apply-all', method: 'POST', data: { scope } })` at `:348` — one await, whole `resp` stored.
- Response contracts carry no cursor: `PreviewResponse` (`:103`) = `{ pending_changes, failures }`; `ApplyAllResponse` (`:127`) = `{ scope, processed, failed, results }`. Neither declares `next_offset`/`complete`, so the client could not consume a cursor even if the server emitted one. Grep for `next_offset|complete|offset|batch_size` in the caller returns zero hits. Outcome A (client-facing cursor) would therefore force a React change — a direct A5 violation. Outcome B is correct.

**(a) Fix shape matches the chosen outcome** — YES. The single-request wire contract is byte-identical when params are absent (`next_offset`/`complete` appended only inside the `if ($pagination['next_offset'] !== null)` guard); an internal `do…while` chunk loop over `fetchContentTypePostIdsPage()` at `MIGRATIONS_SWEEP_CHUNK_SIZE = 100` is present; the optional `offset`/`batch_size` args are declared without `default` so they resolve to `null` when absent (pinned inert by `assertArrayNotHasKey('next_offset', ...)`). This is Outcome B's exact prescribed shape.

**(b) A5 held** — YES. `git diff --name-only a9b0c886..HEAD` shows **zero** `.ts`/`.tsx` files across the entire phase (only PHP source/test files and praxis docs). Outcome C was not selected, so no human-approved React change was needed.

**(c) Dual-recording convention honoured** — YES. The `## Outcome decision: B` heading is present verbatim at the top of `rsh-3-2/handoffs/generator-result-1.md`, and `deviations[0]` (in both the handoff and `tasks/index.yaml`) carries `pre_approved: true, budget_counted: false` with a matching rationale. The budget-counted deviation #2 (schema `default`-omission divergence from `usage/rebuild`) is separately recorded and correctly incremented `meta.deviation_tracking.current_count` 0→1.

**Acceptance-criteria wording reconciliation.** The spec Acceptance Criteria say `migrations/preview` and `apply-all` "paginate". Outcome B does not expose client pagination on the wire — it bounds per-request work via internal chunking. The true criterion (per-request work is bounded) **is met**: the unbounded `posts_per_page => -1` fetch is gone, replaced by bounded chunks of ≤100 with per-chunk state freed between iterations. rsh-3-2's documentation (session-007 "Disposition Shifts" + the task-creation post-review 1.1) explicitly recorded this reconciliation. Per the review prompt's instruction, an Outcome-B internal-chunk implementation is **not** treated as a criterion miss on the strength of the literal "paginate" word. No genuinely-unbounded per-request sweep remains for content-type scope. (The section-scope `post__in`-bounded `posts_per_page => -1` in `findAffectedPagesByHandle` is usage-index-bounded, was explicitly out of rsh-3-2's scope per the architectural-question boundary, and is correctly recorded as a possible future hardening candidate — not a Phase 3 gap.)

### Coordination-Note Sweep

`rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` returned no open notes. The single match is a `rsh-1-review` handoff line *documenting* that its own earlier sweep found none (a quoted command, not an open marker). Disposition: **no open coordination notes to carry, route, or close.** Both Phase 3 sessions explicitly recorded "no coordination notes" (rsh-3-1: clean boundary; rsh-3-2: the deferred section-scope path is an in-scope-boundary confirmation, not a deferred cross-file drift).

### Scope-Bleed Check

Independently confirmed via the phase diff: no `permission_callback` was touched (Phase 1 surface untouched), the rsh-2-2 sanitize wiring (`sanitizeDataToWrite`/`sanitizeGlobalSectionData`/`writePostData`) is unchanged (the `$processPost` hoist moved the write body verbatim), and rsh-3-1's caps/LIMITs are disjoint from rsh-3-2's pagination edits within `RestController.php`. `handleMigrationsApply` (single-post) uses the `post_id` param directly and does not iterate `postIds`, so emptying `postIds` for content-type scope in `resolveScopeResources` is safe for that caller — verified in source.

---

## Recommendation: APPROVE

Phase 3 delivers exactly what it set out to: every caller-influenced surface on the `sek/v1` REST API is now bounded, each bound is pinned by a passing over-cap/over-batch test, and the load-bearing A5-tension decision was resolved empirically (Outcome B) with the wire contract preserved and zero React changes. Both PHPUnit suites are green (independently re-run), all fourteen new tests were confirmed by name, the reject-not-truncate contract holds, LIMITs are prepared and ordered, pagination coverage is deterministic and exactly-once, and the `mysql-temporary-table-reopen` single-reference discipline was preserved. There are no Critical, High, or Medium findings.

The three Low findings are all forward-looking and none block merge:
- **L1** (add a compound-value `value_override` round-trip test / docblock note) is a small test-coverage hardening on a param that is already tested at its common path.
- **L2** (keyset vs OFFSET for the future client-driven paging contract) concerns an inert, admin-gated code path no client uses today.
- **L3** is an explicit forward-pointer to Phase 5's DoS-responsibility docs for the `sek_migrations_sweep_chunk_size` filter, not a Phase 3 defect.

L1 and L2 are worth capturing (either as a tiny follow-on review-fix or as carry-forward notes into Phase 5/6); L3 should be handed to rsh-5-1. None warrant REQUEST_CHANGES. Phase 3 is approved; the phase advances at rsh-3-review.
