# Human Decision — Phase 2 Review

Captured from the live human-decision exchange in the orchestrator conversation. Decisions taken verbatim from the human's response to the review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-2-review.md`.

## Decision 1: Code Findings

**Verdict: `REQUEST_CHANGES` — fix all six findings (M1, M2, M3, L1, L2, L3).**

The human's response was:

> code:
> M1 fix
> M2 fix
> M3 fix
> L1 fix
> L2 fix
> L3 fix

Scope for `review-fix`: every code finding in Section 1, regardless of severity. The reviewer raised 0 Critical and 0 High; the six findings span Medium (M1–M3) and Low (L1–L3). Read the full descriptions from `reviews/phase-2-review.md` Section 1 — the human did not modify or scope down any individual finding.

Appendix outcomes (from the review report) are all "Y", so no appendix-specific items need extra attention beyond the M/L list.

## Decision 2: Lessons

**Verdict: Approve all four Section 2 recommendations as written.**

The human's response was: `lessons: approve changes`.

Recommendations to apply (per `reviews/phase-2-review.md` Section 2):

- Sharpen `data-layer-context-flow` with a recovery-surface-vs-in-flow decision tree — **Approve**
- New lesson `userEvent-clipboard-polyfill-collision` (weight 2) — **Approve**
- New lesson `dnd-kit-accessible-name-scope-hazard` (weight 3) — **Approve**
- Sharpen `playwright-spec-multi-layer-assertion-shape` with a wrapper-vs-flat discrimination rule — **Approve**

For each, follow the rule in the reviewer's recommendation block; do not invent additional scope.

## Decision 3: Template Catalogue

**Verdict: Approve all three Section 3 recommendations as written.**

The human's response was: `templates: approve changes`.

Recommendations to apply (per `reviews/phase-2-review.md` Section 3):

- `generator/react-component.md`: add a primitive-availability check (AlertDialog caveat), a spot-check-serial-mode prohibition, and a Radix-AccordionContent-expand-before-assert checklist — **Approve**
- `documentation/deviation.md`: add an inline YAML example for the deviations array shape — **Approve**
- `architectural-decision-context.md`: add "plan named the wrong file" as a first-class "Suited for" use case — **Approve**

## Routing

- Decision 1 is `REQUEST_CHANGES` → run `review-fix` for code remediation.
- Decision 2 has Approve entries → `review-fix` also applies lesson index edits.
- Decision 3 has Approve entries → `review-fix` also applies template catalogue updates.

All three streams are consumed by the single `review-fix` step. Documentation runs after.
