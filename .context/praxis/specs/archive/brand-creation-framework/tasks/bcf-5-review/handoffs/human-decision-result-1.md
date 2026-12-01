# Human Decision — bcf-5-review (iteration 1)

**Verdict**: REQUEST_CHANGES

## Disposition per finding / recommendation

- **M1 (Medium — bcf-5-4 provenance-marker casing inconsistency)**: **DEFER**. Inherited verbatim from discovery canonical; not a brand-spec defect. No fix on this iteration.
- **L1 (Low — bcf-5-1 Context Loading step-order vs Pre-init Refusal precedence)**: **FIX**. Reorder Context Loading steps 2 and 3 so the foundation-existence check (Branch 1) precedes the brand-tree-existence check (Branch 2), matching the stated Branch 1 > Branch 2 precedence rule in Pre-init Refusal.
- **Lesson sharpening (`cross-source-schema-parity.md`)**: **APPROVE**. Sharpen to capture the brand-spec six-axis pattern + multi-source bi-directional pinning operational refinement (new variant introduced in bcf-5-3).
- **Template recommendations (5 specific)**: **APPROVE**. Apply as specified by the review.

## Scope passed to review-fix

1. Reorder Context Loading steps 2 ↔ 3 in `.frameworks/brand/routes/brand/SKILL.md` so foundation precedence is structurally consistent with Pre-init Refusal section.
2. Sharpen `.context/praxis/lessons/cross-source-schema-parity.md` per the review's Section 2 recommendation.
3. Apply the 5 template recommendations from review Section 3.

M1 explicitly out of scope this iteration.
