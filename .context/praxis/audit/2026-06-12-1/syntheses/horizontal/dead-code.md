# Horizontal Synthesis — dead-code

**Category:** dead-code
**Audit run:** 2026-06-12-1
**Areas in scope (cross_cutting: true):** components-fields
**Area count with at least one verified finding:** 1 of 1
**Area count with zero verified findings:** 0 of 1

> No cross-area comparison possible — category appeared in only one cross-cutting area (`components-fields`). Per template guidance, this section produces an area-scoped summary as the synthesis content.

---

## 2. Cross-area patterns

No cross-area patterns can be identified. The `dead-code` category was flagged `cross_cutting: true` in exactly one area (`components-fields`); all other areas where `dead-code` was applied carried `cross_cutting: false` (areas: `src-lib`, `components-ui`, `admin`, `src-hooks`). The single-area outcome is structurally expected given the cross-cutting derivation rule and is not a defect in the recon plan.

The area-scoped structural pattern identified in the `components-fields` vertical synthesis is:

### Systematic over-exposure of Props/Value interfaces — components-fields

All four verified dead-code findings (`components-fields-dead-code-1` through `components-fields-dead-code-4`, source: `syntheses/vertical/components-fields.md`) share a single structural shape: TypeScript `interface` or `type` declarations that carry an `export` keyword despite having zero consumers outside their declaring file. The pattern spans four structurally distinct files (`SectionsField.tsx`, `SectionPickerField.tsx`, `ShortcodeField.tsx`, `TransferList.tsx`), which the vertical synthesis characterises as a convention gap rather than isolated oversights. All four findings are low severity; the TypeScript compiler does not surface the issue because `export` on an interface is not a compile error — only LSP `findReferences` reveals the absence of consumers. The verifier noted no coverage gaps and confirmed all four with high confidence.

One finding (`components-fields-dead-code-3`, `ShortcodeFieldValue`) adds a cross-language nuance: the type represents a PHP-side wire-format contract, but the TypeScript export is unused in the TypeScript import graph. The vertical synthesis flags this as a confirmed dead TypeScript export; it is not a boundary-contract issue.

---

## 3. Distribution summary

The `dead-code` category in this audit run produces findings in only one `cross_cutting: true` area (`components-fields`), yielding four low-severity verified findings. All four findings are uniform in severity (low) and structural shape (unused-export on interface/type declarations). There are no high- or medium-severity dead-code findings in the single in-scope area. The zero-finding scenario does not apply here, as the one in-scope area does carry findings. Because only one area is available for comparison, no diffuse-vs-concentrated judgment across areas is possible; within the area, the findings are evenly distributed across four files rather than clustered in one file. The absence of higher-severity dead-code findings is consistent with the area's overall low-severity health signal as characterised in the vertical synthesis.

---

## 4. Signal for the overview

The dead-code category presents a **single-area, low-severity, structurally uniform signal**. The `components-fields` area carries four confirmed unused TypeScript exports (all low severity), all following the same over-exposure pattern: interfaces or types exported alongside their owning component "just in case" but never imported externally. There are no medium or high findings and no systemic escalation across areas. The overview agent should note this as a mechanical cleanup opportunity (export keyword removal in four files) with no architectural risk; it does not warrant a top-level recommendation. The one cross-language nuance (`ShortcodeFieldValue` as a PHP wire-format type) is resolved — it is a dead TypeScript export, not a boundary-contract risk — and requires no special handling beyond the standard export removal.
