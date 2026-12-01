# Handoff — rsh-2-review (Phase 2 review, mandatory reality-test gate)

## Outcome

**Recommendation: APPROVE.** No Critical, High, or Medium findings. Three Low findings (future-proofing / DRY / defense-in-depth completeness). The spec may proceed to Phase 3.

Full report: `.context/praxis/specs/rest-security-hardening/reviews/phase-2-review.md` (fresh review — no prior phase-2 report; not a re-review).

## What was reviewed

Phase 2 commits `e1992728` (rsh-2-1: `SEK\SectionDataSanitizer` pure transform + 31 unit tests) and `b2412ab4` (rsh-2-2: wiring into 4 write callsites + 12 integration tests + live browser reality-test), diffed against `4ea7f32f`.

## Independent verifications performed (not merely trusted from handoffs)

- **Re-ran `make test`** (exit 0): free **643 tests / 3267 assertions, 1 pre-existing skip**; premium **298 / 1577, 0 failures** (only pre-existing WP-core `strpos/str_replace` null-deprecation notices). Matches session-004.
- **Descent parity**: confirmed `SectionDataSanitizer::sanitize()`'s visited-set matches both `reconcileFields` (`src/lib/sectionsDataLayer.ts`) and — the load-bearing target for a save-time XSS gate — `SectionRenderService::descendFields()` (the walker that produces front-end HTML). Both operate on `ConfigLoader`-resolved array-form configs.
- **Field-type coverage**: `COMPOUND_OBJECT_TYPES` byte-identical to the TS source; `url`/`oembed`→`esc_url_raw` (handles `javascript:` vector, not blanket kses); `shortcode`→`sanitize_text_field` default (preserves CF7 brackets).
- **Gate**: `current_user_can('unfiltered_html')` is newly introduced only at the 3 gate sites (`PostMeta.php:73`, `RestController.php:2378`, `:2436`) covering all 4 callsites; direction correct (bypass for holders, sanitize otherwise) at each.
- **Render path**: `helpers.php` byte-unchanged (empty diff); no render-time kses anywhere — `wpi-6-4` not reintroduced.
- **Reality-test**: confirmed all 5 checkpoints ran LIVE via agent-browser through real authenticated `save_post`→`PostMeta::save` requests (author `unfiltered_html`=0 for CP1/2/3/5; real admin for CP4). No code-analysis fallback. A2 correctly rests on CP3 (non-admin legitimate content preserved), not CP4's bypass.
- **Coordination-note sweep**: none open. **AVL**: A1/A2 correctly Pending→Confirmed; A3 legitimately still Pending (product-scoping decision, not validated by this phase's evidence) — not a finding.

## Findings (all Low)

- **L1** — Sanitizer (and render walker) do not descend scalar-string `sections:` named-list refs (e.g. `sections: "fieldTypes"`, React-resolved via `sectionLists`). NOT an XSS gap today: the only such config is the admin-only (`manage_options`) field-types showcase in `AdminPages.php`, admins bypass the gate, and neither `ConfigLoader::resolveField` nor `SectionRenderService::descendFields` resolves the scalar form (so it never renders). Recommend an inline comment at `SectionDataSanitizer.php:134` pinning the array-only assumption as deliberate parity with the render walker.
- **L2** — `conservativeSanitize()` duplicated verbatim in free `PostMeta` and pro `RestController` (deliberate cross-plugin trade-off; consolidation candidate).
- **L3** — `sanitizeDataToWrite()` sanitizes the wrapper's `values` but leaves `lostValues` untouched. Defensible (no config to descend; `manage_options`-only path bypasses live) but recommend a conservative pass or a documenting comment.

## Suggested for review-fix (optional; none blocking)

L1/L2/L3 are all deferrable. If a review-fix runs, L1 (one comment) and L3 (comment or one-line conservative pass) are the cheapest; L2 is a small refactor. No task should be marked `failed`.

## Process/template recommendations (Section 2 & 3 highlights)

- No new lessons; no weight changes. Optional sharpening of `section-callsites-must-mirror-reconciliations-recursive-descent`: for a save-time sanitizer, the parity target is the server render walker (may be a subset of the editor's `reconcileFields`).
- Template Rec 1 (medium): add the wrapper-vs-flat `_sek_data` data-shape note to the callsite-map static-context pattern (both rsh-2-2 agents lost cycles on it).
- Template Rec 2 (low): point the evaluator prompt at `wp-eval-bootstrap-globals.prefer-eval-file` for all multi-statement docker readback.

## Environment note (from evaluator, for orchestrator awareness)

Reality-test left dev-site artefacts on the FREE docker site: CF7 activated + form id=31, test posts #29 (author) / #30 (admin), and author `sam-ellery-demo` password reset. Not repo changes; flagged only.
