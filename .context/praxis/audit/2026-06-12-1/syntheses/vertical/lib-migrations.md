# Vertical Synthesis — lib-migrations

**Area path:** `src/lib/migrations/`
**Audit run:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area: lib-migrations)
**Total verified findings (all categories):** 3
**Severity distribution:** 0 critical, 0 high, 1 medium, 2 low
**Confidence distribution:** 1 high, 1 medium, 1 low

---

## Category Sections

### boundary-contract-drift

**Verified findings:** 1 | **Severity:** 1 medium | **Confidence:** 1 high

Finding `lib-migrations-bcd-1` (`areas/lib-migrations/handoffs/verifier-boundary-contract-drift.md`) is the sole and highest-severity item in this category: `MigrationFailure.sectionPath` has two structurally incompatible population shapes that the `Path = (string | number)[]` type cannot encode, with the TS side setting `[sectionHandle, sectionId]` and the PHP `RestController` overwriting the field with a `SectionDescent` breadcrumb whose first element is a containing-field handle — causing `useMigrationFailureDrain` to display a misleading section name in failure toasts for PHP-originated migration runs. The parity fixture at `tests/fixtures/migrations/parity-cases.json` pins only the empty-path case across all nine failure-producing scenarios, leaving the shape mismatch untested.

**Coverage gaps noted by verifier:** none — pre-filter is `none` (no executable command); verifier's full candidate review found no un-flagged types meeting the drift criteria.

---

### comments

**Verified findings:** 2 | **Severity:** 2 low | **Confidence:** 1 medium, 1 low

Finding `lib-migrations-comments-1` (`areas/lib-migrations/handoffs/verifier-comments.md`) is a medium-confidence, low-severity finding: the JSDoc for `migrateFieldsLevel` states "returns a new values/lostValues pair" but the function returns the original input references when no migration is applied — a factually imprecise contract claim, though the sole production call site at `src/main.tsx:237` does not perform a reference-equality check so there is no current runtime impact.

Finding `lib-migrations-comments-2` (`areas/lib-migrations/handoffs/verifier-comments.md`) is an uncertain low-confidence, low-severity finding: the bare "Phase 3" and "Option B" labels in `migrateSections.ts:12` are opaque without ifm spec knowledge, and neither term is defined or cross-referenced locally. The verifier noted a factual error in the finder's supporting rg evidence (the term "Option B" does appear twice in the area, not zero times), but confirmed the core claim survives because neither occurrence contextualises the other; confidence stays low.

**Coverage gaps noted by verifier:** none — pre-filter is `none`; verifier's full-file read pass did not surface additional comment candidates the finder clearly missed.

---

## Structural Patterns

**Pattern 1 — Single file concentrates all three verified findings.**
`src/lib/migrations/migrateSections.ts` is the only file in the area where verified findings appear: `lib-migrations-bcd-1` (`verifier-boundary-contract-drift.md`) cites `migrateSections.ts:17` and `183` as the TS-side half of the cross-language contract; `lib-migrations-comments-1` and `lib-migrations-comments-2` (both `verifier-comments.md`) target `migrateSections.ts:30` and `12` respectively. The other area files (`failures.ts`, `runner.ts`, `path.ts`, `pathOptions.ts`) appear only as reference points in the evidence chain, not as primary finding targets.

**Pattern 2 — The baseline shows `migrateSections.ts` as a high-churn file, consistent with the finding cluster.**
The git-stat baseline (`baseline/git-stat-recent.txt`) records two separate commits adding the file from scratch (202 lines) and later extending it (24 lines), with `failures.ts` and `runner.ts` receiving further modifications across multiple ifm spec phases. `migrateSections.ts` is the newest and most structurally significant file in the area; its high churn rate correlates with both the comment staleness (phase-tagged rationale blocks surviving past the spec cycle that created them) and the contract drift (the sectionPath convention was established across multiple ifm review rounds, with each pass adding incremental complexity to the shape).

**Pattern 3 — The type system's structural permissiveness is a cross-finding root cause.**
Both `lib-migrations-bcd-1` (`verifier-boundary-contract-drift.md`) and `lib-migrations-comments-1` (`verifier-comments.md`) have the same underlying driver: `Path = (string | number)[]` imposes no structural constraint on element count, order, or meaning, and the `migrateFieldsLevel` JSDoc implies stricter object-identity semantics than the implementation enforces. In neither case does TypeScript's type checker flag the divergence — the contract gap is invisible to the compiler and only surfaced by reading across the TS/PHP boundary or by examining JSDoc claims against implementation.

---

## Area-Level Narrative

The `src/lib/migrations/` area carries three verified findings across two categories (boundary-contract-drift: 1 medium, comments: 2 low), all concentrated in a single file, `migrateSections.ts`. The dominant pattern is latent contract imprecision rather than active defect: the area's type definitions are structurally permissive enough that a real TS/PHP shape mismatch on `MigrationFailure.sectionPath` — one that produces misleading operator-visible failure toasts for PHP-originated runs — is invisible to the TypeScript compiler and untested by the parity fixture. The comments findings are secondary and low-severity, arising from the same multi-phase spec history that produced the contract drift: phase-tagged rationale blocks and abbreviated design-choice labels that were accurate within their spec cycle but now require external ifm context to interpret. The area's overall health signal is moderate: no critical or high-severity findings, the codebase is clean and builds without error, but the boundary-contract-drift finding represents a specification gap at the precise layer the recon plan identified as the highest-risk surface in this area — the TS/PHP parity boundary — and it is paired with a parity-fixture gap that leaves the mismatch structurally undetected.

---

## Out-of-Scope Observations

No new candidates were surfaced during synthesis that are not represented in the verified findings above. No errors were detected in verifier file content that require flagging. The `lib-migrations-comments-2` evidence inaccuracy (the finder's rg citation was wrong) was already recorded and adjudicated by the verifier; no further action is needed at this layer.
