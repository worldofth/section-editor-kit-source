# Human Decision — pds-1-review (Phase 1: Compliance cleanup)

Recorded by the orchestrator from the main-thread transcript (2026-10-02).

Human response (verbatim):

> code: fix all
> lessons and templates approve

## Decision 1: Code Findings

decision: REQUEST_CHANGES
scope: fix all — M1, L1, L2, L3, L4, L5 (every severity, including Low)

### Sign-off points

The human did not answer the sign-off points individually; "fix all" with no objection is recorded as acceptance of the reviewer's recommendation on each (surfaced back to the human for override):

- **AVL**: accept. No row flipped early; A6 dev-tree evidence noted for pds-5-2 (possible "Refined" outcome: B039/B040 fixed in code via `%i` rather than annotated).
- **Prefixing**: accept for now AND plan a small rename task for the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta`, siblings) before submission — review-fix Task Creation Path item (update `commands.json` `wp-eval-bootstrap-globals` recipe as part of it). Theme-facing `sek()` / `sek_text()` / `sek_docs_url()` are NOT renamed; left to the wp.org review with a prepared rationale (public theme API).
- **Map residue**: informational; enforcement stays at packaging (pds-3-1 strip, pds-3-2 guard). Evidence unchanged.
- **Escalated findings**: none.
- **D1 (pds-1-4, 8 msgids → numbered placeholders)**: confirmed as-is (reviewer recommendation).

## Decision 2: Lessons

decision: Approve all (Section 2 Suggested Actions 1–4; item 5 is a no-lesson note)

1. New lesson `phpcs-ignore-on-the-reported-line` — Approve
2. New lesson `prefer-escaping-fix-over-annotation` — Approve
3. Sharpen `bundle-rebuild-precondition-for-typescript-regressions` (map clause) — Approve
4. Sharpen `negative-enqueue-assertion-discipline` (deregister step; weight 3 → 4) — Approve

## Decision 3: Template Catalogue

decision: Approve all (Section 3 Recommendations 1–6)

## Routing

next_step: review-fix
