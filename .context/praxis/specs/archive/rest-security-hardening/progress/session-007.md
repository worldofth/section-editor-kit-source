## Session 7 - 2026-09-25T00:00:00Z DEVIATION SESSION

### Task: rsh-3-2 - Paginate migrations/preview (content-type) + apply-all reusing usage/rebuild pattern (A5-tension three-outcome)
**Status**: passed
**Complexity**: 4hr

### What was done

The generator resolved a three-outcome architectural question arising from spec assumption A5 (no React/TypeScript changes required) and the plan's directive to paginate both `migrations/preview` (content-type scope) and `apply-all`. The React callers (`src/admin/mass-migration/MassMigrationPage.tsx:273` preview, `:306` background refresh, `:348` apply-all) each issue a single fetch and render/apply the whole response — no cursor loop, no `next_offset`/`complete` handling — so a client-facing offset/batch contract would force a React change and violate A5. Per-request work is therefore bounded **inside the handler** via internal bounded chunking (100 posts per chunk by default), the single-request wire contract is preserved unchanged, and optional inert-when-absent `offset`/`batch_size` parameters are added for a future client to opt into looping.

The implementation spans two files:

- **RestController.php**: Added `MIGRATIONS_SWEEP_CHUNK_SIZE` (100) and `MIGRATIONS_SWEEP_MAX_BATCH` (200) class constants. Added shared `$sweepPaginationArgs` route-arg snippet carrying optional `offset` (integer, min 0) and `batch_size` (integer, min 1, max 200) to both route registrations, deliberately omitting the `default` key (load-bearing for inert-when-absent semantics). Removed the unbounded `posts_per_page => -1` fetch from `resolveScopeResources()`'s content-type branch; it now returns `postIds => []` plus `wpPostTypes` for content-type scope. Added three private helpers: `fetchContentTypePostIdsPage()` (single bounded page via `get_posts` with `LIMIT`/`OFFSET`, ordered `ID ASC`), `migrationsSweepChunkSize()` (chunk-size resolver with filter override + clamping), and `sweepContentTypePosts()` (two-mode sweeper: inert full-chunk sweep when params absent, single-page mode when supplied). Refactored both handlers (`handleMigrationsPreview` and `handleMigrationsApplyAll`) to hoist per-post loop body into a `$processPost` closure driven by section-scope list iteration or content-type chunked sweep; pagination fields (`next_offset`, `complete`) are appended to the response **only** inside the paginated code path, preserving byte-identical wire contract for the absent-param case.

- **RestEndpointsBoundTest.php**: New test file (8 tests, 54 assertions, premium suite `extends \WP_UnitTestCase`) pinning both sweep bounds and correctness. Tests cover: inert-when-absent full sweep (5 posts, no params → processed=5, response lacks cursor keys), internal chunking seam (chunk size forced to 2 via filter → 3 chunk fetches for 5 posts, all processed), client-driven pagination (3 dispatches with batch_size=2 → bounded pages 2/2/1 with correct `next_offset`, `complete` on last page only, union covers all 5 once), rejection of batch_size above max (→ 400), rejection of negative offset (→ 400), and preview-side symmetric tests. Layer-2 reality check asserts `_sek_data` was actually written via the sanitizer for every post.

Validation: Both suites passed green unconditionally (`make test WP_TESTS_LOAD_SEK_PRO=1`): free 644/3269 (1 pre-existing skip), premium 312/1643 (304 pre-existing + 8 new). Confirmed named tests via `--testdox`. The pre-existing 100-post scale baseline (`RestEndpointsScaleTest`, content-type default params) still passes — full internal sweep processes realistic volume correctly.

### Deviations from Plan

**Expected approach (per task charter):**
Paginate both sweeps with a client-facing offset/batch contract allowing the caller to loop, mirroring the `usage/rebuild` pattern exactly.

**Reality required:**
The React apply-all/preview callers are single-shot (each issues one fetch and renders/applies the whole response). A client-facing cursor contract would require the caller to loop, forcing a React change — a direct A5 violation. Three outcomes were identified: **A** (client pagination, requires React change, violates A5), **B** (internal chunking + inert optional params, single-request wire contract unchanged, A5 holds), **C** (escalation to human decision). The generator chose **Outcome B** based on empirical evidence from live source.

**Why this deviation:**
The plan assumed pagination could be mirrored directly from `usage/rebuild`'s client-driven pattern. The three-outcome framework, applied during architectural question resolution, revealed that the assumption did not account for the caller's single-shot shape — a distinction only visible through live grep of the React code. Outcome B bounds the per-request work (the load-bearing requirement) while preserving the wire contract, so no caller change is forced and A5 holds.

**What assumption was wrong:**
The plan's guidance ("paginate reusing usage/rebuild pattern") was correct as a technical directive but incomplete as a constraint specification — it did not foreground that the caller's ability to loop was a pre-condition. The specification assumption A5 was correct, but the plan did not highlight the tension between "paginate" and "no React changes" when the caller is single-shot.

**What this teaches us:**
- The three-outcome framework succeeds at surfacing architectural tensions that sequential planning misses. Alternatives A and C are documented and rejected (not abandoned), creating a durable audit trail even though B was chosen.
- Caller shape verification must precede work-bounding strategy selection. The plan's advisory ("reuse usage/rebuild") would have misled without empirical caller-side evidence.
- Outcome B satisfies the load-bearing criterion (per-request work bounded) even though the wire contract does not expose client pagination. Documenting this explicitly prevents future auditors from reading the literal "paginate" text and mis-categorizing Outcome B as a miss.

**Impact on remaining tasks:**
None. Phase 3 completion is orthogonal to Phase 4–6 work. The deferred section-scope path (resolveScopeResources' `posts_per_page => -1` inside the `post__in` loop) remains a possible follow-up hardening candidate if the usage table grows extreme, but is correctly out-of-scope per the architectural question's explicit boundary.

### Deviations

- **id: 1** (Outcome selection — pre-approved, not budget-counted)
  - description: "Outcome B selected: the React apply-all/preview callers are single-shot (src/admin/mass-migration/MassMigrationPage.tsx:273 preview, :348 apply-all — single fetch, whole response rendered/stored; response types PreviewResponse/ApplyAllResponse carry no next_offset/complete). Per-request work is bounded via an internal chunked sweep; the single-request wire contract is unchanged and optional inert-when-absent offset/batch_size params are added for future client looping. A5 holds — zero React/TS edits."
  - pre_approved: true
  - budget_counted: false
  - rationale: "The three-outcome framework identified this outcome as the only path that satisfies the load-bearing requirement (bounded per-request work) while preserving A5 (no React changes). Outcome A forces a React change (A5 violation); Outcome C escalation is unnecessary because the work can be bounded entirely server-side. Outcome B's inert-when-absent semantics preserve the byte-identical wire contract for current single-shot callers while opening the door to future client-driven looping without a breaking change."

- **id: 2** (Schema divergence from usage/rebuild — budget-counted)
  - description: "The offset/batch_size args deliberately OMIT the default key that usage/rebuild's schema declares. Outcome B's inert-when-absent semantics require distinguishing 'param absent' (→ full internal sweep, unchanged wire contract) from 'param supplied' (→ single page + cursor); a default would make get_param() return a non-null value even when absent, silently switching every current single-shot request into single-page mode and breaking the wire contract (an A5 violation). All other schema facets (type integer, min/max, absint, rest_validate_request_arg) mirror usage/rebuild."
  - pre_approved: false
  - budget_counted: true

### Disposition Shifts

**Reinforced patterns:**
- The three-outcome diagnostic framework is load-bearing for architectural questions where a naive plan-time choice would misfire. The pre-approved outcome decision (Outcome B) is durable enough to ship; the rejected alternatives are documented and reasoned rather than lost.
- Caller shape verification at runtime (via grep of actual source, not plan inference) is the correct discipline when work-bounding strategy depends on caller semantics. The generator's choice to grep before deciding was the right instinct.
- The per-request-work-bounded requirement is the true load-bearing criterion, not the literal "paginate" word. Outcome B satisfies the criterion; documenting this explicitly prevents audit-trail drift.

**Challenged patterns:**
- A plan directive like "paginate reusing usage/rebuild pattern" is sound as a technical approach but needs explicit constraint articulation at plan-write time: "paginate assuming the caller can loop" is not universally true across the codebase and must be verified case-by-case.

**New patterns emerged:**
- Inert-when-absent optional parameters are a cost-free wire-contract preservation mechanism when a future client wants to opt into looping. The `default` key is the seam: its absence makes the param truly optional (distinguishable from a supplied value), while its presence would silently break the contract for current callers.

### Validations

- Type-check: not-applicable (A5 holds — zero TypeScript files touched)
- Lint: not-applicable
- Tests: PASS (free 644/3269, 1 pre-existing skip; premium 312/1643)
- Build: not-applicable

Both suites passed unconditionally; no baseline-red pass-through. Named test discovery via `--testdox` confirmed all 8 new tests: `Apply all full sweep is inert when pagination absent`, `Apply all full sweep chunks internally`, `Apply all paginated bounds each page and covers all once`, `Apply all rejects batch size above max`, `Apply all rejects negative offset`, `Preview full sweep is inert when pagination absent`, `Preview paginated bounds each page and covers all once`, `Preview rejects batch size above max`.

### MySQL Temporary-Table Reopen (Lesson: mysql-temporary-table-reopen)

The new id-fetch helper (`fetchContentTypePostIdsPage`) is a single `get_posts()` SELECT against `wp_posts` with bounded `LIMIT`/`OFFSET`, no JOIN/UNION/correlated subquery, and **no companion `COUNT(*)` query**. Completeness (`complete`) is derived from `count(page) < limit` rather than a total-count comparison, so no statement references `wp_posts` twice. This is the safe, single-reference shape the lesson prescribes; the WP TEMPORARY-table reopen trap cannot fire.

### Assumption Validation Log Audit

**AVL row A5 ("No React/TypeScript changes are required") directly exercised by this task's outcome decision.**

The generator empirically verified the React caller shape before selecting Outcome B. The grep evidence documents:
- Preview fetch: `MassMigrationPage.tsx:273` — single `wp.apiFetch` inside a `useEffect`, whole `resp` dispatched to state, no loop
- Preview background refresh: `MassMigrationPage.tsx:306` — identical single-fetch shape
- Apply-all fetch: `MassMigrationPage.tsx:348` — single `await`, whole `resp` stored, no loop
- Response types: `PreviewResponse` (line 103) and `ApplyAllResponse` (line 127) carry no `next_offset`/`complete` fields

Zero `.ts`/`.tsx` files in the diff (`git diff --name-only` returns only RestController.php; new test file is untracked). A5 holds — the hardening is entirely server-side. The outcome decision re-confirms A5 via live grep evidence rather than plan-inference, grounding the assumption solidly.

**Row status:** A5 remains **Confirmed** (status set in Phase 1, rsh-1-1). This phase's evidence reinforces the confirmation: the empirical caller-shape verification (Outcome B decision path) demonstrates A5 held under scrutiny, not merely as an unchallenged assumption.

### Lessons Applied

- **`three-outcome-diagnostic-framework` (weight 5)**: The outcome decision is recorded via mandatory dual-recording — `## Outcome decision: B` heading at the top of the generator handoff PLUS `deviations[0]` entry with `pre_approved: true, budget_counted: false`. Both rejected outcomes carry one-sentence rationales (Outcome A violates A5; Outcome C unnecessary because server-side bounding is feasible). Only Outcome B's action path was implemented. The framework disciplines the investigation and the audit trail.

- **`spec-assumption-verification` (weight 3)**: The caller shape was not inferred from the plan — it was grepped live from `src/admin/mass-migration/MassMigrationPage.tsx` (lines 273, 306, 348) and the response type declarations (lines 103, 127) were read to confirm the absence of cursor fields. The empirical evidence decided the outcome, not plan advisory.

- **`handoff-runtime-read` (weight 5)**: The generator re-read rsh-3-1's `generator-result-1.md` at runtime for the current file shape (RestController.php, the id-fetch helper bounds, cap values 100/65536/100/500) and relocated every edit site by structural marker (grep for method names, `posts_per_page => -1`), not by the prompt's advisory line numbers which had drifted between task files.

- **`mysql-temporary-table-reopen` (weight 2)**: The new id-fetch is single-table-reference (`get_posts` with `LIMIT`/`OFFSET`, no companion COUNT); the complete-flag derivation uses `count(page) < limit` so no second `wp_posts` reference exists. PHPUnit green under TEMPORARY-wrapped harness confirms this.

- **`premium-suite-default-test` (weight 2)**: Both suites executed unconditionally via `make test` with `WP_TESTS_LOAD_SEK_PRO=1`. Free suite passed; premium suite passed with 8 new tests green + 304 pre-existing intact.

- **`test-failures-never-out-of-scope` (weight 5)**: Both suites green with no baseline-red pass-through. The 1 free-suite skip is pre-existing (present in rsh-3-1's run).

### Next action

Phase 3 complete. With rsh-3-1 and rsh-3-2 both passed, the next task is rsh-3-review (Phase 3 review). No plan/spec updates required.
