# Vertical Synthesis — components-fields

**Area path:** `src/components/fields/`
**Audit run:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (areas[1])
**Total verified findings:** 6
**Severity distribution:** 0 critical, 0 high, 1 medium, 5 low

---

## Per-Category Sections

### dead-code

**Verified findings:** 4 | **Severity distribution:** 0 critical, 0 high, 0 medium, 4 low

The four findings are all locally-scoped: they are TypeScript `interface` or `type` declarations that carry an `export` keyword despite having no consumers outside the file in which they are declared. Findings `components-fields-dead-code-1` (`SectionsFieldProps`, `SectionsField.tsx:9`) and `components-fields-dead-code-2` (`SectionPickerFieldProps`, `SectionPickerField.tsx:16`) share identical structure — an interface exported alongside its owning React component function but used only as a same-file parameter type annotation (source: `areas/components-fields/handoffs/verifier-dead-code.md`). Finding `components-fields-dead-code-3` (`ShortcodeFieldValue`, `ShortcodeField.tsx:18`) adds a cross-language nuance: the shape is a wire-format contract consumed on the PHP side, but the PHP runtime reads it as plain JSON; the TypeScript export is unused in the TypeScript import graph (source: `areas/components-fields/handoffs/verifier-dead-code.md`). Finding `components-fields-dead-code-4` (`TransferListProps` and `TransferListOption`, `TransferList.tsx:589`) is a speculative re-export statement added at file end that was never consumed by any external module (source: `areas/components-fields/handoffs/verifier-dead-code.md`).

All four findings were confirmed by LSP `findReferences` with high confidence; the verifier noted no coverage gaps.

### inconsistent-patterns

**Verified findings:** 2 | **Severity distribution:** 0 critical, 0 high, 1 medium, 1 low

Finding `components-fields-inconsistent-patterns-1` (`GlobalSectionField.tsx:30–77`) is the single medium-severity item in this area. It names `GlobalSectionField.tsx` as the only field component that bypasses the hook-delegation layer for REST fetching: it inlines a local `wp.apiFetch` wrapper with Promise `.then()`/`.catch()` chaining, while all five peer fields that fetch dynamic WordPress data (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`, `OEmbedField`) delegate to purpose-built hooks using async/await. The verifier confirmed the pattern by re-running LSP `findReferences` on both the local `wpApiFetch` function (2 refs in 1 file) and on representative peer hooks (`usePostSearch`: 19 refs across 4 files; `useOEmbedPreview`: 15 refs across 3 files) (source: `areas/components-fields/handoffs/verifier-inconsistent-patterns.md`).

Finding `components-fields-inconsistent-patterns-2` (`ChildrenField.tsx:31`) is low-severity: two files (`ChildrenField.tsx` and `TabsField.tsx`) use the variable name `fieldId` for the path-derived DOM ID, while all 35 other field files in the area use `inputId` for the same purpose. LSP confirmed 3 references in each of the two divergent files, all within the same file (source: `areas/components-fields/handoffs/verifier-inconsistent-patterns.md`).

### barrel-files

Category barrel-files: no verified findings.

The verifier re-ran the deterministic pre-filter (`rg --files -g '**/index.{ts,tsx}' src/components/fields/`) and confirmed zero `index.ts` / `index.tsx` files in the area (95 entries total, no barrel file among them). A secondary `find` invocation corroborated the empty result. The area has deliberately avoided barrel files, consistent with the project's no-barrel-exports import convention (source: `areas/components-fields/handoffs/verifier-barrel-files.md`).

---

## Structural Patterns

**Pattern 1 — Systematic over-exposure of Props/Value interfaces.**
Findings `components-fields-dead-code-1`, `components-fields-dead-code-2`, `components-fields-dead-code-3`, and `components-fields-dead-code-4` (all sourced from `areas/components-fields/handoffs/verifier-dead-code.md`) share a single structural cause: the area exports TypeScript interfaces that accompany component or value types "just in case" a caller might want them, but no caller ever imports them. The pattern is consistent across structurally distinct files (`SectionsField.tsx`, `SectionPickerField.tsx`, `ShortcodeField.tsx`, `TransferList.tsx`), pointing to a convention gap rather than isolated oversights. The TypeScript compiler does not catch this because `export` on an interface is not a compile error; only LSP `findReferences` or a dedicated dead-export scanner reveals it.

**Pattern 2 — One component resists the hook-delegation convention.**
Finding `components-fields-inconsistent-patterns-1` (source: `areas/components-fields/handoffs/verifier-inconsistent-patterns.md`) identifies `GlobalSectionField.tsx` as the single outlier in an otherwise consistent delegation pattern. Five other fields with REST fetching needs all route through named hooks in `src/hooks/`; `GlobalSectionField.tsx` does not. The baseline git-stat output shows `GlobalSectionField.tsx` does not appear in the recent high-churn commits (the high-churn area for `src/components/fields/` in the baseline covers `ShortcodeField.tsx`, `LinkField.tsx`, `MenuField.tsx`, `UserField.tsx`, `PostObjectField.tsx`, and `TaxonomyField.tsx` — files that received the TanStack Query migration in the wpi spec cycle). `GlobalSectionField.tsx`'s absence from that migration wave is the structural explanation for its outlier status.

**Pattern 3 — Low-traffic files accumulate naming drift without detection.**
Finding `components-fields-inconsistent-patterns-2` (source: `areas/components-fields/handoffs/verifier-inconsistent-patterns.md`) shows that `ChildrenField.tsx` and `TabsField.tsx` — both structural layout fields rather than data-fetching fields — diverged from the 35-file majority on a cosmetic variable name (`fieldId` vs `inputId`). Neither file appeared in the recent high-churn commits. The pattern suggests that files outside active spec-cycle work accumulate small convention drifts that are invisible in isolation but become visible at the area sweep level.

---

## Area-level Narrative

The `src/components/fields/` area presents a low-severity, structurally clean health signal. Six verified findings across three categories break down as one medium (hook-delegation bypass in `GlobalSectionField.tsx`), five low (four dead exports and one naming divergence), and zero critical or high. The dominant pattern is quiet over-exposure: four field components export TypeScript interfaces that no external module imports, a convention gap that the TypeScript compiler does not surface and that LSP `findReferences` was required to confirm. The medium-severity outlier, `GlobalSectionField.tsx`, is architecturally notable — it is the only field in the area that skips the hook-delegation layer for REST fetching, most likely because it pre-dates or was excluded from the wpi-cycle TanStack Query migration that aligned all five peer data-fetching fields. The barrel-files category confirmed the project's no-barrel-exports convention is fully respected in this area, which is a positive structural signal. Overall the area requires focused, mechanical cleanup (export keyword removal and one naming rename) and a single refactor to align `GlobalSectionField.tsx` with its peers; it carries no systemic debt.

---

## Out-of-scope Observations

None. No candidates were noticed during synthesis that were not already covered by a verifier file.
