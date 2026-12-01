# Horizontal Synthesis — boundary-contract-drift

**Category:** boundary-contract-drift
**Audit run:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** lib-migrations, php-pro-plugin
**Areas with at least one verified finding:** 2 of 2
**Areas with zero verified findings:** 0

---

## 1. Cross-Area Patterns

### The `migrateAfterReconcile` signature asymmetry is confirmed from both sides of the TS/PHP boundary

Both vertical syntheses independently document the same contract gap at the same function boundary, approached from opposite sides of the language divide.

- `lib-migrations` (finding `lib-migrations-boundary-contract-drift-1`): the TypeScript `runner.ts` `migrateAfterReconcile` carries a fifth `sectionPath` parameter added during the `ifm` spec cycle; the caller in `migrateSections.ts:183` threads a `[handle, id]` tuple into it; `useMigrationFailureDrain.ts:15-17` consumes the resulting enriched failure record for operator-visible error messages.
- `php-pro-plugin` (finding `php-pro-plugin-boundary-contract-drift-1`): PHP `Runner::migrateAfterReconcile` has a four-parameter signature with no `$sectionPath` argument, causing all PHP-emitted failure records to hardcode `'sectionPath' => []`.

The two verticals agree on the mechanism and the consequence: for identical logical inputs, the TS runner produces failure records with a populated `sectionPath` while the PHP runner always produces records with an empty one. The cross-source-schema-parity lesson (weight 5) — the contract anchor for both sides — is violated. The violation is correlated with a shared characteristic: the `ifm` spec cycle that added the parameter to the TS side never produced a corresponding PHP change, and no type-check or linter tooling spans the language boundary to catch the omission.

### The PHP/TS contract gap has already produced a cascading downstream drift visible from the PHP side

The `php-pro-plugin` vertical identifies a second finding (`php-pro-plugin-boundary-contract-drift-2`) that the `lib-migrations` vertical could not see from within its area boundary: because the PHP Runner cannot thread `sectionPath` context, `RestController.php` compensates via post-hoc `array_merge` enrichment at the API layer (lines 1743–1748), adding `postId`, `postTitle`, and `editUrl` to failure records before returning them to the client. The TS `PreviewFailure` interface (`MassMigrationPage.tsx:83–91`) declares only three fields (`sectionPath`, `rule`, `reason`), silently ignoring the three enriched fields.

This downstream drift is causally downstream of the first gap: the missing `$sectionPath` PHP parameter created pressure for a workaround (array_merge enrichment) that itself produced an underdeclared wire shape on the TS consumer side. The lib-migrations vertical's out-of-scope observation about `PreviewFailure` missing `postId`/`postTitle`/`editUrl` (correctly deferred as outside that area's boundary) is confirmed as a real gap by the php-pro-plugin vertical's finding `-2`. The two verticals together tell a single causal story that neither could tell in isolation.

---

## 2. Distribution Summary

The boundary-contract-drift category is present at medium severity in both in-scope areas; there are no zero-finding areas. The distribution is even in severity tier (all findings medium, zero high or critical) but asymmetric in finding count: lib-migrations contributed one finding (the TS-side view of the `sectionPath` parameter gap), while php-pro-plugin contributed two findings (the PHP-side view of the same gap, plus the downstream wire-shape underdeclaration). The asymmetry is explained by area boundary, not by differing health levels: the lib-migrations area boundary excludes `MassMigrationPage.tsx`, which is the consumer of the drifted wire shape. The underlying contract failure is a single event — a spec-cycle omission that crossed two area boundaries and produced findings on both sides. No area in scope is clean of this category.

---

## 3. Signal for the Overview

The cross-area signal for boundary-contract-drift is a confirmed single-origin, cross-language, cascading contract gap spanning both in-scope areas. The root is one missed change: the `ifm` spec cycle added a `sectionPath` parameter to the TS `migrateAfterReconcile` but never mirrored it in the PHP Runner. Both verticals independently verified the same root gap (medium severity, confirmed in lib-migrations and php-pro-plugin). The php-pro-plugin vertical additionally surfaced a causally downstream consequence: the PHP runner's workaround (RestController `array_merge` enrichment) introduced a second medium-severity drift — three wire-shape fields (`postId`, `postTitle`, `editUrl`) present in PHP API responses but absent from the TS `PreviewFailure` type. The overview should surface this as a two-area, two-finding pattern (all medium severity) where the two findings are not independent defects but a causal chain: fixing the PHP Runner's missing `$sectionPath` parameter is the upstream correction; the wire-shape underdeclaration in `PreviewFailure` is the downstream consequence that also requires resolution. The cross-source-schema-parity lesson (weight 5) is the relevant contract anchor for both findings.
