# Horizontal Synthesis — boundary-contract-drift

**Category:** boundary-contract-drift
**Audit run:** 2026-06-12-1
**Areas in scope (cross_cutting: true):** lib-migrations
**Total areas with at least one verified finding:** 1 of 1
**Areas with zero verified findings:** 0

No cross-area comparison possible — category appeared in only one cross-cutting area (`lib-migrations`).

---

## 1. Header

This horizontal synthesis is a single-area-scoped pass. The recon plan flagged `boundary-contract-drift` as `cross_cutting: true` for `lib-migrations`; the PHP-side counterpart was rejected on applicability grounds, leaving `lib-migrations` as the sole input area. Per the template protocol, this is an expected structural outcome — the union-of-cross-cutting-areas derivation rule can legitimately produce a single-area category. The synthesis below frames the area's findings and their TS/PHP cross-language context as surfaced by the vertical synthesis; no cross-area comparison is possible.

---

## 2. Cross-area patterns

No cross-area patterns can be identified from a single-area input. The single finding in scope (`lib-migrations-bcd-1`) is recorded in the Distribution Summary below; it does not qualify as a cross-area pattern.

---

## 3. Distribution summary

The `boundary-contract-drift` category produced one verified finding across its sole in-scope area (`lib-migrations`): `lib-migrations-bcd-1`, rated medium severity and high confidence. The finding targets `migrateSections.ts` and documents a structurally incompatible dual-population of `MigrationFailure.sectionPath` — the TS side sets `[sectionHandle, sectionId]` while the PHP `RestController` overwrites the field with a `SectionDescent` breadcrumb beginning with a containing-field handle — causing `useMigrationFailureDrain` to display misleading section names in failure toasts for PHP-originated migration runs. The parity fixture at `tests/fixtures/migrations/parity-cases.json` pins only the empty-path case, leaving the mismatch structurally undetected. The vertical synthesis's structural pattern analysis identifies the `Path = (string | number)[]` type as a cross-finding root cause: its structural permissiveness means TypeScript does not surface the divergence, which is only visible by reading across the TS/PHP boundary. The single-area scope means concentration vs diffuse comparisons are not applicable; the one finding that exists sits at the highest-risk surface the recon plan identified for this area — the TS/PHP parity boundary — and pairs with a fixture gap that compounds the risk.

---

## 4. Signal for the overview

The top signal for the overview: a confirmed medium-severity, high-confidence TS/PHP contract mismatch on `MigrationFailure.sectionPath` in `lib-migrations` is invisible to the TypeScript compiler and undetected by the existing parity fixture, producing a user-visible defect (misleading failure toasts) exclusively in PHP-originated migration runs. The finding is structurally enabled by the `Path = (string | number)[]` type's permissiveness, which the vertical synthesis identifies as the root cause shared with the area's `comments` category findings — meaning the boundary-contract-drift signal and the secondary comment-precision signal are traceable to the same permissive type definition. The pattern is concentrated in one high-churn file (`migrateSections.ts`) rather than diffuse across the area, which bounds remediation scope; however, the absence of a cross-language parity fixture that exercises the populated-path cases leaves the gap structurally unaddressed at the test layer. No second area's data is available to determine whether this permissive-type-as-root-cause pattern is codebase-wide or local to `lib-migrations`.
