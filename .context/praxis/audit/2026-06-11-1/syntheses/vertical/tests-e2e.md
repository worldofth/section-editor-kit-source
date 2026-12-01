# Vertical Synthesis — tests-e2e

**Area path:** `tests/e2e/`
**Audit:** 2026-06-11-1
**Recon plan reference:** `.context/praxis/audit/2026-06-11-1/recon-plan.yaml` (area `tests-e2e`, categories: `test-quality`, `inconsistent-patterns`)
**Total verified findings:** 3 (across 2 categories)
**Severity distribution:** 0 critical, 0 high, 2 medium, 1 low

---

## Per-Category Sections

### test-quality

**Verified findings:** 1 | **Severity distribution:** 0 critical, 0 high, 0 medium, 1 low

The sole finding in this category (`tests-e2e-test-quality-1`, `areas/tests-e2e/handoffs/verifier-test-quality.md`) is a low-severity weak-assertion in `tests/e2e/shared/triage-summariser.test.ts` at lines 153–158. A test block whose title claims to exercise the `TriageReport` static type contract contains only `expect(report).toBeDefined()` as its runtime assertion, which confirms non-nullness but not the shape. The ten sibling `it()` blocks in the same suite carry specific property-level assertions, making this block an outlier in assertion density rather than a systemic suite-wide pattern.

No coverage gaps were noted by the verifier for this category; the pre-filter candidate set (19 files) was examined exhaustively and matched the finder's set exactly.

### inconsistent-patterns

**Verified findings:** 2 | **Severity distribution:** 0 critical, 0 high, 2 medium, 0 low

The first finding (`tests-e2e-inconsistent-patterns-1`, `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) documents a split in how the Docker WP-CLI container name is referenced across the suite: five specs (all free-tier specs plus `premium/kitchen-sink.spec.ts`) import the canonical constant from `tests/e2e/shared/docker-config.ts`, while four premium migration specs define a local `const DOCKER_PREMIUM_CLI` or embed the literal string `'wce_premium_php_cli'` inline. The lesson `docker-exec-container-name-hardcoding-coupling` (weight 2) motivated the `docker-config.ts` extraction specifically to avoid this split; the four Pattern-B files bypass that abstraction.

The second finding (`tests-e2e-inconsistent-patterns-2`, `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) identifies a split in subprocess invocation style for Docker WP-CLI fixture calls. Seven specs use `execFileSync` with an args array (the project-canonical form per the `subprocess-injection-via-args-array` lesson, weight 2), while `migrations-recursive-descent.spec.ts` and `mass-migration-admin.spec.ts` use `execSync` with shell-interpolated strings for equivalent operations. Notably, `migrations-recursive-descent.spec.ts` imports both forms, uses `execSync` for post-create and wp-eval calls, and simultaneously uses `execFileSync` for meta-update calls in the same `beforeAll`/`afterAll` block — and its own inline comment (Decision-4 at line 141) incorrectly describes all `beforeAll`/`afterAll` work as using `execSync`, directly contradicting the mixed usage in the same block.

The verifier noted a coverage gap: the `try {` pre-filter returned 20 files at re-run (vs. 14 in the finder scan); the additional 6 files were not individually enumerated because all `.catch()` usages confirmed were Playwright-specific `.isVisible().catch(() => false)` fallbacks — structurally non-equivalent to WP-CLI teardown patterns. No inconsistency candidate surfaced from the broader count, but a dedicated error-handling inconsistency pass should scope to the full 20-file set.

---

## Structural Patterns

### Pattern 1 — The docker-config.ts extraction is only half-applied

The docker-config abstraction (`DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM`) was extracted as a lesson-driven centralisation. All free-suite specs and `premium/kitchen-sink.spec.ts` adopt the import pattern correctly; all four premium migration specs added in later ifm spec cycles (`migrations-recursive-descent`, `mass-migration-admin`, `mass-migration-content-type-scope`, `migrations-content-type-tabs`) bypass it. This correlates directly with spec-cycle authoring order: the extraction was established before the premium migration specs were written, but the migration specs were authored with an independent hardcoded constant. The finding `tests-e2e-inconsistent-patterns-1` (`areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) confirms this split across four files, and the inline comment in `mass-migration-admin.spec.ts` at lines 328–332 explicitly acknowledges the hardcoding while describing it as a consistency choice — an acknowledgment that the mixed convention is now self-aware but unresolved.

### Pattern 2 — Lesson compliance is acknowledged but not uniformly applied within the same files

Both inconsistent-patterns findings share a deeper structural signal: the lessons were known to the authors at the time of authoring but applied inconsistently within the same files. Finding `tests-e2e-inconsistent-patterns-2` (`areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) shows `migrations-recursive-descent.spec.ts` citing the `subprocess-injection-via-args-array` lesson in a comment while simultaneously using both `execSync` and `execFileSync` for equivalent operations in the same block. The comment at line 211 explicitly names the lesson — meaning the violation is committed with awareness, not ignorance. This is a different failure mode than missing the lesson entirely; it suggests authoring velocity outpaced lesson-compliance discipline during the ifm spec cycles.

### Pattern 3 — Hot-spot concentration in premium migration specs

`tests/e2e/premium/migrations-recursive-descent.spec.ts` and `tests/e2e/premium/mass-migration-admin.spec.ts` appear in both inconsistent-patterns findings. Together they account for all medium-severity findings in the area. The baseline git-log shows these files were authored in the intensive `ifm-7.5-e2e-1` and `ifm-7.6-x` commit series (commits `8ef6e1e5` and `473eb514`), which were high-velocity authoring rounds. The other files that share the `execFileSync`-only pattern (`mass-migration-content-type-scope.spec.ts`, `migrations-content-type-tabs.spec.ts`) were authored in the same period but appear to have been written with the canonical pattern intact — suggesting the inconsistency is author-session-specific rather than epoch-wide.

---

## Area-Level Narrative

The `tests/e2e/` area is structurally sound: 3 verified findings across 19 spec files, all low-to-medium severity, with no critical or high findings. The dominant pattern is a split in lesson compliance concentrated in the premium migration specs authored during the `ifm-7.5`–`ifm-7.6` spec cycles. Two lessons — `docker-exec-container-name-hardcoding-coupling` (weight 2) and `subprocess-injection-via-args-array` (weight 2) — were extracted specifically to govern this area's patterns, and the free-suite specs plus `premium/kitchen-sink.spec.ts` demonstrate clean adoption of both; the four premium migration specs bypass them, with the violations in `migrations-recursive-descent.spec.ts` explicitly self-documented via inline comments that name the lessons while not resolving the divergence. The lone test-quality finding in `triage-summariser.test.ts` is an isolated weak-assertion outlier in an otherwise well-structured suite, not indicative of a systemic assertion-quality problem. The overall health signal is good with a targeted remediation surface: the four premium migration specs need to align with the container-name import convention and the `execFileSync` args-array pattern already established by the rest of the suite.

---

## Out-of-Scope Observations

- During synthesis, a candidate was noted: the `mass-migration-admin.spec.ts` comment at lines 328–332 describes "consistency with existing style is acceptable; mixed convention is not" yet the existing style across the majority of the suite (5 of 9 specs needing docker access) uses the `docker-config.ts` import. The comment's claim of style-consistency is factually inverted relative to the majority pattern. This is not a new finding — it is contextual evidence already captured in `tests-e2e-inconsistent-patterns-1` — but the framing inversion is noted here for completeness.
- The verifier noted that the `try {` pre-filter scope expanded from 14 files (finder) to 20 files (re-run). The 6 additional files were not individually enumerated and no finding was raised. A future pass targeting error-handling inconsistency in `tests/e2e/` should scope to the full 20-file candidate set, not the finder's 14.
