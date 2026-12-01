# Vertical Synthesis — lib-migrations

**Area path:** `src/lib/migrations/`
**Audit:** 2026-06-11-1
**Recon plan reference:** `.context/praxis/audit/2026-06-11-1/recon-plan.yaml` (area: lib-migrations)
**Total verified findings:** 1
**Severity distribution:** 0 critical, 0 high, 1 medium, 0 low

---

## Per-Category Sections

### comments

**Verified findings:** 0 | Severity distribution: none

Category comments: no verified findings.

The finder returned an empty finding set, which the verifier confirmed by re-reading all five source files in the area (`failures.ts`, `migrateSections.ts`, `path.ts`, `pathOptions.ts`, `runner.ts`) and spot-checking every cross-reference claim against the live source. All claims verified accurate. The recon plan flagged `migrateSections.ts` for unusually dense inline commenting; the verifier specifically re-examined this density and concluded it is proportionate to the cross-language parity obligations and the non-obvious design decisions the module encodes. No comment has outlived its phase-specific context.

Coverage gaps: none — all five source files were read by both finder and verifier; no pre-filter exists for this category.

### boundary-contract-drift

**Verified findings:** 1 (medium, confidence: medium) | Severity distribution: 0 critical, 0 high, 1 medium, 0 low

Finding `lib-migrations-boundary-contract-drift-1` (`areas/lib-migrations/handoffs/verifier-boundary-contract-drift.md`) is the sole finding in this category: the TypeScript `migrateAfterReconcile` function signature carries a fifth `sectionPath` parameter that the PHP `Runner::migrateAfterReconcile` method does not accept. As a consequence, the two sides produce `sectionPath` values with different semantics for section-scoped migration failures — the TS side emits `[handle, id]` for section-scoped calls (built in `migrateSections.ts:183` and consumed by `useMigrationFailureDrain.ts:15-17` for operator-visible error messages), while the PHP Runner always hardcodes `sectionPath: []` and leaves enrichment to the `RestController` as a post-hoc overlay. The cross-source parity contract requires failure records to be byte-identical between the two runners; the current asymmetry means they are not.

Coverage gaps: none identified. The finder's Do-NOT-flag review correctly excluded the `FailureReason` union, `PathOption`, `MigrationRule`, the return-shape difference, and the `REASON_SOURCE_MISSING` reserved constant. An out-of-scope observation about `PreviewFailure` in `src/admin/mass-migration/MassMigrationPage.tsx` was correctly deferred to other area finders.

---

## Structural Patterns

**Pattern 1 — Single asymmetric contract surface isolated to one file pair.**
The one verified finding (`lib-migrations-boundary-contract-drift-1`, `areas/lib-migrations/handoffs/verifier-boundary-contract-drift.md`) is localised to the `migrateAfterReconcile` function signature across two files (`src/lib/migrations/runner.ts` and `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`). No other contract surface in the area diverged. This isolation is structurally significant: the asymmetry is additive (the TS side gained a parameter the PHP side never received), not a conflicting redefinition, which bounds the fix scope to either extending the PHP signature or formalising the two-tier enrichment pattern.

**Pattern 2 — Comment density is a feature, not a liability.**
The `comments` category returned zero verified findings despite the recon plan's specific flag on `migrateSections.ts` for "unusually dense" commenting. The verifier's re-examination confirmed that the density is load-bearing: the inline documentation encodes cross-language parity obligations, depth-guard invariants, and non-obvious algorithm rationale tied to the `ifm` spec cycle. This pattern indicates the area's authoring discipline intentionally trades comment volume for reduced parity-failure risk. The absence of stale or contradicted comments, confirmed across all five files, is a positive health signal.

**Pattern 3 — Baseline type-check cleanliness is consistent with comment and contract accuracy.**
The project type-check baseline is clean (zero errors). The area's single medium-severity finding is a semantic contract gap — the `sectionPath` asymmetry is not a TypeScript type error but a cross-language contract violation that type-check cannot surface. This pattern means the baseline gives no advance warning for the class of drift captured by `lib-migrations-boundary-contract-drift-1`; the boundary-contract-drift category is doing non-redundant work that static analysis cannot replicate.

---

## Area-Level Narrative

`src/lib/migrations/` is a structurally healthy area with a narrow, well-contained contract gap. Of two categories audited, one (`comments`) returned zero verified findings and a positive health confirmation after full re-read of all five source files; the other (`boundary-contract-drift`) surfaced a single medium-severity finding: the `sectionPath` parameter added to the TS `migrateAfterReconcile` during the `ifm` spec cycle was never mirrored in the PHP Runner, producing failure records with non-equivalent `sectionPath` semantics on the two sides of the TS/PHP boundary. The area's dense inline commenting reflects deliberate documentation of cross-language parity obligations rather than accumulated noise. The clean type-check baseline is consistent with these findings: the area is algorithmically well-maintained, and the one identified gap is a cross-language semantic drift that static analysis cannot detect, confirming the targeted value of the boundary-contract-drift category for this area.

---

## Out-of-Scope Observations

The verifier for `boundary-contract-drift` noted a real gap in `src/admin/mass-migration/MassMigrationPage.tsx`: the `PreviewFailure` type is missing `postId`, `postTitle`, and `editUrl` fields that the PHP `RestController` injects post-hoc at lines 1743-1748. This candidate was correctly excluded from the `lib-migrations` area boundary (it falls in `src/admin/`) and deferred to other finders. It is surfaced here for completeness; it is not a verified finding for this area and cannot enter the synthesis as one.
