# Horizontal Synthesis — dead-code

**Category:** dead-code
**Audit run:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** components-fields
**Total areas with at least one verified finding:** 0 of 1
**Total areas with zero findings:** 1 of 1

No cross-area comparison possible — category appeared in only one cross-cutting area (`components-fields`). The synthesis below is area-scoped, derived mechanically from that single vertical. The dead-code category was also audited in non-cross-cutting areas (`src-lib`, `components-ui`, `admin`); those results live in their respective vertical syntheses and are outside the scope of this horizontal file.

---

## 2. Cross-area patterns

No cross-area patterns — only one area contributed to this horizontal synthesis. There are no recurrences, correlations, or severity comparisons to surface.

---

## 3. Distribution summary

Dead-code was in scope for one cross-cutting area (`components-fields`). That area returned zero verified findings. Both the finder and verifier applied two independent deterministic pre-filters (`npx ts-prune` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`), both of which exited clean with zero output; the verifier confirmed this by re-running the commands live. The clean result is structurally notable: the ftc spec cycle's tier reclassification activity (reclassifying block-padding, link, and icon fields to free-tier; migrating 11 premium YAML field types) is a known pattern for producing orphaned exports, yet the TypeScript module graph absorbed those reclassifications without accumulating dead symbols. No coverage gaps were flagged. The distribution is therefore: one area audited, zero findings — not because coverage was thin, but because the toolchain confirmed a genuinely clean state.

---

## 4. Signal for the overview

The dead-code category returns a clean signal from its single cross-cutting area (`components-fields`, medium effort): zero verified findings across two independent static-analysis tools, even following the ftc tier-reclassification activity that would typically generate orphaned exports. This is a corroborating positive signal — not an absence of evidence — and the overview can note it as evidence that the TypeScript module graph in the largest component subdirectory remains tightly coupled through spec cycles. No recommendation or remediation is warranted for this category from the cross-cutting surface; the dead-code posture of the non-cross-cutting areas (`src-lib`, `components-ui`, `admin`) is the remaining data point the overview should consider.
