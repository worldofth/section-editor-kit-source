# Vertical Synthesis — components-fields

**Area path:** `src/components/fields/`
**Audit run:** 2026-06-11-1
**Recon plan reference:** `audit/2026-06-11-1/recon-plan.yaml` (area: `components-fields`, effort: medium, cross_cutting: true)
**Total verified findings across all categories:** 2
**Severity distribution:** 0 critical, 0 high, 1 medium, 1 low

---

## Per-Category Sections

### dead-code

**Verified findings:** 0
**Severity distribution:** none

Category dead-code: no verified findings.

Both the finder and verifier ran two independent deterministic pre-filters (`npx ts-prune` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`) and both exited 0 with zero output. The empty result was confirmed by the verifier re-running the commands live. The clean baseline is notable given that the ftc spec cycle reclassified multiple fields between free and premium tiers — tier reclassification is a typical source of orphaned exports, but the toolchain found none surviving.

No coverage gaps were noted by the verifier.

### inconsistent-patterns

**Verified findings:** 2 (1 medium, 1 low)
**Severity distribution:** 1 medium, 1 low; 0 uncertain, 0 contradicted

The most notable finding is `components-fields-inconsistent-patterns-1` (`areas/components-fields/handoffs/verifier-inconsistent-patterns.md`): `GlobalSectionField.tsx` is the sole field component in the area that fetches REST data by inlining a raw `wp.apiFetch` call with `.then()/.catch()` Promise chaining, while all five peer dynamic-data fields (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`, `OEmbedField`) delegate to purpose-built hooks in `src/hooks/` using async/await. The `declare const wp` ambient declaration on line 30 and the `.then()` call on line 68 were both confirmed live by the verifier. This is a medium-severity finding because it creates a dual abstraction layer — direct-global versus hook-delegation — with no contributor-inferrable convention for which is canonical.

The second finding, `components-fields-inconsistent-patterns-2` (`areas/components-fields/handoffs/verifier-inconsistent-patterns.md`), is a low-severity naming divergence: `ChildrenField.tsx` (line 31) and `TabsField.tsx` (line 37) name their path-derived DOM-ID local variable `fieldId` while all 33 other field files in the area use `inputId` for an identical purpose. Both divergent files were confirmed live; the variables are used identically for `htmlFor` associations with no semantic difference.

No coverage gaps were noted by the verifier. All `.then()` hits outside `GlobalSectionField.tsx` were confirmed as lazy-import namespace-unwrapping calls in `FieldRenderer.tsx` and correctly excluded by the finder.

### barrel-files

**Verified findings:** 0
**Severity distribution:** none

Category barrel-files: no verified findings.

The verifier re-ran the deterministic pre-filter (`rg --files -g '**/index.{ts,tsx}' src/components/fields/`) and obtained zero output, confirming that no `index.ts` or `index.tsx` files exist anywhere under `src/components/fields/`. This is the expected clean state given the project's codified barrel-files lesson (weight 3) and the no-barrel-exports convention. No coverage gaps were noted.

---

## Structural Patterns

**Pattern 1 — Isolated authorship anomaly in GlobalSectionField.tsx.** Finding `components-fields-inconsistent-patterns-1` (`areas/components-fields/handoffs/verifier-inconsistent-patterns.md`) identifies `GlobalSectionField.tsx` as the only file in an area of ~50 implementation files that bypasses the hook-abstraction layer. The git log shows `GlobalSectionField` was introduced as part of the ftc-6-1 commit (`feat - Add global-section field-type YAML to pro plugin`) at a point when the wpi spec's TanStack Query hook migration (wpi-5-2 through wpi-5-3) had already established the hook-delegation pattern for the other relational fields. The finding reveals that `GlobalSectionField` was authored after the hook migration but independently of it — a spec-boundary authorship gap rather than a systemic adoption failure.

**Pattern 2 — Structural fields as a minor convention island.** Finding `components-fields-inconsistent-patterns-2` (`areas/components-fields/handoffs/verifier-inconsistent-patterns.md`) shows that both divergent files (`ChildrenField.tsx`, `TabsField.tsx`) are structural container fields (they contain other fields) rather than leaf input fields. This co-location of both naming outliers in the structural-field sub-type suggests that structural fields were authored with a slightly different naming instinct (`fieldId` implying a form field's outer container) versus the leaf-field convention (`inputId` implying the native input element). The divergence is cosmetic and low-severity, but the two-file cluster is more than coincidence — it maps to field type rather than authoring date.

**Pattern 3 — Resilience of the barrel-free and dead-code-clean baseline across tier reclassifications.** Two of the three categories returned zero verified findings. The absence of barrel files confirms that the barrel-files lesson (weight 3, architecture) is being observed in the largest component subdirectory in the project. The absence of dead code despite the ftc spec cycle's tier reclassifications (ftc-7.5-1 reclassified block-padding/link/icon as free-tier; ftc-5-1 migrated 11 premium field-type YAMLs) suggests that the TypeScript module graph remains tightly coupled — reclassified fields stayed active in the import graph rather than accumulating as orphans. These are corroborating signals that the area's structural hygiene is sound.

---

## Area-Level Narrative

`src/components/fields/` is a large (97 files in the baseline inventory, ~50 implementation `.tsx` files) and structurally clean area. Of three categories audited, two returned zero verified findings — the barrel-files and dead-code categories show no violations, which is particularly notable given the ftc spec cycle's tier-reclassification activity that would typically produce orphaned exports. The two verified findings from the inconsistent-patterns category are both low-to-medium severity and confined to a total of three files: `GlobalSectionField.tsx` (medium — sole outlier in hook-delegation pattern for REST fetching) and `ChildrenField.tsx` + `TabsField.tsx` (low — naming convention divergence in structural fields). The dominant pattern is spec-boundary authorship drift: `GlobalSectionField` was authored after the wpi hook-migration wave closed and therefore missed the established pattern, while the two structural container fields appear to have been written with a subtly different naming instinct from the leaf-field majority. There are no hot-spot files appearing across multiple categories, no critical or high-severity findings, and no coverage gaps flagged by either verifier. The area's health signal is good, with two isolated, actionable inconsistencies that do not indicate systemic issues.

---

## Out-of-Scope Observations

None identified during synthesis.
