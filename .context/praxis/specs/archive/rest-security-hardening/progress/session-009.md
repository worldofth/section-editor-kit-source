# Session 9 — Phase 3 Review Documentation — 2026-09-25

## Task: rsh-3-review - Phase 3 review — input bounding & resource limits

**Status**: passed
**Review Type**: review-fix

## Summary

The Phase 3 review verdict was APPROVE with no Critical, High, or Medium findings. Three Low findings were identified (all forward-looking, none blocking merge). The human-decision step approved fixing all three findings, approving one new lesson candidate, and approving both template recommendations. The review-fix step executed all approved remediation successfully: L1/L2/L3 code/documentation fixes applied, the weight-2 architecture lesson authored and registered, both template recommendations applied to the three-outcome template, and both PHPUnit suites re-run green. Phase 3 is now clean and the phase boundary is satisfied.

## Review Findings

The Phase 3 review examined the implementation commits from rsh-3-1 and rsh-3-2 across RestController.php, GlobalSectionsRepository.php, ClipboardRepository.php (pro and free), and three test files, independently re-verifying test discovery, query patterns, pagination logic, and the A5 Outcome B decision. Findings organized by severity:

**Critical**: None.

**High**: None.

**Medium**: None.

**Low**:

- **L1 — Compound value_override round-trip test missing**: The `value_override` arg now carries a permissive `type` union which silently enables WP-core multi-type schema sanitization (`rest_sanitize_value_from_schema`) on what was previously a raw param. Pre-existing tests covered only the scalar string case. **Fixed**: Added `test_apply_section_scope_compound_value_override_survives_unmutated` to `RestEndpointsTest.php`, dispatching a nested associative array (mixed scalar leaves, nested list + object) through the real apply endpoint and asserting byte-identical round-trip into `_sek_data` via `assertSame`.

- **L2 — Client-driven OFFSET pagination over a mutable set skew (inert today)**: The shipped-but-inert client `offset`/`batch_size` contract uses OFFSET pagination over a `publish`-filtered `wp_posts` set that a future client looping across separate requests could encounter concurrent publish/unpublish/trash mutations, risking skipped or double-processed rows. The inert full-sweep path (one request) is unaffected; the latent paginated path violates the mutable-set contract. **Fixed (documentation)**: Added a docblock caveat to `sweepContentTypePosts` in RestController.php prescribing a keyset cursor (`WHERE ID > last_seen_id ORDER BY ID ASC`) when a future client activates the contract. Keyset rewrite itself deferred by the review to activation time (path is admin-gated, unused today).

- **L3 — Forward coordination: `sek_migrations_sweep_chunk_size` filter lacks operator-facing documentation home**: The new filter mediates the memory-vs-throughput tuning seam on the chunked sweep; Phase 5's rsh-5-1 (DoS-responsibility docs) is the natural home. **Fixed (forward pointer)**: Recorded `COORDINATION-NOTE (open, from rsh-3-review L3)` in `.context/praxis/specs/rest-security-hardening/project-plan.md`'s rsh-5-1 readme bullet, instructing the Phase 5 author to name the filter and its `[1, 200]` clamp with an explicit close condition.

## Human Decisions

The human-decision step approved all three routes:

**Code Findings (Decision 1)**: REQUEST_CHANGES — fix all (every severity, all three Low findings in scope). Route: review-fix (code).

**Lessons (Decision 2)**: APPROVE new lesson `inert-when-absent-optional-rest-params` (weight 2, category `architecture`), capturing the mechanic of omitting the JSON-schema `default` key to make an optional REST param truly inert (`get_param() === null` distinguishes absent from supplied), enabling resource-limit retrofit without breaking the wire contract (the A5 constraint, enabling Outcome B in rsh-3-2). No weight changes or merges approved.

**Template Catalogue (Decision 3)**: APPROVE both recommendations to `.context/praxis/templates/generator/three-outcome-categorisation-context.md`:
  - Rec 1: Add a `## Composing with general.md` section documenting the "three-outcome decision gates a normal implementation" composite (static three-outcome context + `general.md` backbone + evaluator grep on `## Outcome decision` heading), citing rsh-3-2 as worked example.
  - Rec 2: Fold in the acceptance-criteria wording-reconciliation clause (record reconciliation in documentation when chosen outcome satisfies acceptance intent via mechanism other than literal spec verb), citing rsh-3-2's "paginate" → internal-chunking case.

## Remediation Applied

The review-fix step executed all approved remediation across code, metadata, and templates:

**Code and Tests** (L1):
- `site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsTest.php`: Added `test_apply_section_scope_compound_value_override_survives_unmutated`, full-plumbing round-trip test with order- and type-strict `assertSame` validation. Confirmed by name via `--testdox`.

**Documentation** (L2):
- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`: Added docblock caveat to `sweepContentTypePosts` method documenting the concurrent-mutation risk on the paginated branch and prescribing keyset-cursor rewrite at activation time.

**Forward Coordination** (L3):
- `.context/praxis/specs/rest-security-hardening/project-plan.md`: Inserted `COORDINATION-NOTE (open, from rsh-3-review L3)` in rsh-5-1 readme bullet directing Phase 5 author to document the `sek_migrations_sweep_chunk_size` filter and `[1, 200]` clamp as the tuning seam, with close condition (readme section names the filter).

**Lesson Changes**:
- New file: `lessons/inert-when-absent-optional-rest-params.md` (weight 2, category `architecture`). Distinct from `three-outcome-diagnostic-framework`; captures the implementation mechanic enabling the Outcome B decision.
- Updated: `lessons/index.yaml` — appended entry for new lesson, incremented `total_lessons` 82 → 83.

**Template Changes**:
- Updated: `.context/praxis/templates/generator/three-outcome-categorisation-context.md` — added `## Composing with general.md` section + folded acceptance-criteria reconciliation clause into Section 4 (Action paths).
- Updated: `.context/praxis/templates/composition-diagram.md` — added "Suited for" bullet + rsh-3-2 example + Selection-guidance note reflecting the broadened three-outcome template applicability (documented general.md-composite mode). Catalogue verification checklist re-run; all subsections point to existing files.

## Deferrals

No findings were deferred. All L1/L2/L3 remediation was executed per human-decision approval. The L2 keyset-cursor rewrite was explicitly deferred by the review to activation time (path is inert/admin-gated today); the docblock caveat is the in-scope action.

## Follow-On Tasks Suggested

The review-fix step suggested no new follow-on tasks beyond the forward coordination note (L3) recorded in project-plan.md for rsh-5-1 to read during Phase 5 task creation.

## Lessons Applied

Review-fix cited two lessons as influencing the approach:
- `inert-when-absent-optional-rest-params` — The new lesson captured during this review-fix, articulating the mechanic that enables Outcome B in rsh-3-2's pagination decision.
- `test-failures-never-out-of-scope` — Applied to L1 test hardening: compound value round-trip coverage was identified as a gap and addressed via a full-plumbing test.

## A5 Outcome Confirmation

**Assumption A5** (No React/TypeScript changes required — hardening is entirely server-side) was originally confirmed in Phase 1 and re-confirmed with empirical evidence in Phase 3 (rsh-3-2):
- Phase 3 implementation: empirical verification of React caller shape (`src/admin/mass-migration/MassMigrationPage.tsx:273 preview, :348 apply-all`; `PreviewResponse`/`ApplyAllResponse` types carry no next_offset/complete fields).
- Outcome B decision: single-shot wire contract preserved, inert-when-absent offset/batch_size params enable future opt-in without breaking change, zero React edits.
- Review verification: `git diff --name-only` across Phase 3 phase-start through HEAD shows zero `.ts`/`.tsx` entries, confirming A5 holds under scrutiny.

The spec.md Assumption Validation Log row A5 was updated during Phase 3 with re-confirmation language ("re-confirmed Phase 3 (rsh-3-2)", validation method updated to cite empirical caller-shape evidence). A5 remains Confirmed.

## Validation

Both PHPUnit suites were re-run by review-fix after all remediation was applied:

- **Free suite**: 644 tests / 3269 assertions, 1 skipped (pre-existing, unrelated) — exit 0.
- **Premium suite**: 313 tests / 1647 assertions — exit 0. (312 → 313 = the one new L1 test; +4 assertions.)

No baseline-red pass-through. No pre-existing failures encountered. L2 (docblock comment-only) and L3 (planning-doc coordination note) are non-executable and do not affect test counts. Phase 3 carries only `validations: [php-test]` gates (zero TypeScript per A5); no build/Playwright/live-render gate exists in this phase.

The new test was confirmed by name via `--testdox` (not merely an aggregate OK), verifying discovery and execution.

## Re-Review Recommendation

Recommend light re-confirmation rather than a full re-review: the sole executable change is one additive, green, named test (L1); L2 and L3 are documentation/coordination. Nothing touches the pagination write-path logic or the outcome-decision record. The orchestrator may mark rsh-3-review passed and advance to Phase 4 without further review.
