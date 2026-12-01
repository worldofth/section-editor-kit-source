# Vertical Synthesis — tests-e2e

**Area path:** `tests/e2e/`
**Audit run:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area: `tests-e2e`, categories: `test-quality`, `inconsistent-patterns`, `cross_cutting: true`, effort: medium)
**Total verified findings (all categories):** 3
**Severity distribution:** 0 critical, 0 high, 3 medium — wait, corrected: 1 low (`tests-e2e-test-quality-1`), 2 medium (`tests-e2e-inconsistent-patterns-1`, `tests-e2e-inconsistent-patterns-2`)
**Severity summary:** 0 critical, 0 high, 2 medium, 1 low

---

## Per-Category Sections

### test-quality

**Verified findings:** 1 (severity: low; confidence: high)

The single verified finding, `tests-e2e-test-quality-1` (`areas/tests-e2e/handoffs/verifier-test-quality.md`), targets `tests/e2e/shared/triage-summariser.test.ts` lines 153–158: a test block whose comment claims a static-type guarantee but whose only runtime assertion is `expect(report).toBeDefined()`. LSP re-verification confirmed that the `report` variable has exactly two reference sites in the block (assignment and the `toBeDefined` call), with no property-level assertions. The verifier notes this finding is byte-identical to the corresponding finding from audit run 2026-06-11-1, confirming no fix has landed.

No coverage gaps were noted by the verifier. The pre-filter re-run produced the same 19-file candidate set (2 `.test.ts` + 17 `.spec.ts`) as the finder, and all 19 files were addressed.

### inconsistent-patterns

**Verified findings:** 2 (both severity: medium; both confidence: high)

Finding `tests-e2e-inconsistent-patterns-1` (`areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) identifies four premium migration specs bypassing the canonical `DOCKER_CLI_CONTAINER_PREMIUM` constant from `shared/docker-config.ts`: three specs define a redundant local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'`, and `mass-migration-admin.spec.ts` hardcodes the container name inline across approximately 30 `execSync` call sites. Five other specs (four free + `premium/kitchen-sink.spec.ts`) adopt the canonical pattern, so the bypass is concentrated in premium migration files only.

Finding `tests-e2e-inconsistent-patterns-2` (`areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) identifies `tests/e2e/premium/migrations-recursive-descent.spec.ts` as the sole spec in the suite that imports both `execSync` and `execFileSync`, mixing shell-string invocations (`execSync`) with args-array invocations (`execFileSync`) for equivalent docker exec operations in the same `beforeAll`/`afterAll` block. Notably, the file contains an inline comment at lines 210–211 that explicitly cites the subprocess-injection lesson justifying `execFileSync` — the awareness-without-resolution pattern — while the surrounding `execSync` calls on structurally identical docker exec operations remain.

No coverage gaps were noted. The finder's targeted sweep covered the full pre-filter candidate space, and the verifier's out-of-scope exclusions (global-setup mixed pattern, mass-migration-admin dynamic import) were confirmed as correctly classified.

---

## Structural Patterns

### 1. Single-file hot spot: `migrations-recursive-descent.spec.ts`

`tests/e2e/premium/migrations-recursive-descent.spec.ts` is the only file in the suite that carries findings from both categories in this area. It is the sole bypasser of the `shared/docker-config.ts` constant (`tests-e2e-inconsistent-patterns-1`, `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) and simultaneously the only spec mixing `execSync` and `execFileSync` (`tests-e2e-inconsistent-patterns-2`, same verifier file). Both findings in this file are medium severity and were first identified in the prior audit run (2026-06-11-1); neither has been remediated. This concentration of two independent inconsistency types in one file is consistent with a file that has grown incrementally without being brought fully into line with established suite conventions.

### 2. Awareness-without-resolution in the same file

The `execSync`/`execFileSync` mixing in `migrations-recursive-descent.spec.ts` (`tests-e2e-inconsistent-patterns-2`, `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) is distinctive because the author embedded a comment at lines 210–211 citing the subprocess-injection lesson that motivates `execFileSync` — then left the adjacent `execSync` calls unremediated. This pattern (documented awareness of a convention, partial application in the same block) is a signal that the file was partially corrected at some point but the remediation was not carried through to all call sites.

### 3. Premium-migration-suite isolation of bypassers

The docker-config bypass (`tests-e2e-inconsistent-patterns-1`, `areas/tests-e2e/handoffs/verifier-inconsistent-patterns.md`) is confined entirely to the premium migration specs (`migrations-recursive-descent.spec.ts`, `mass-migration-content-type-scope.spec.ts`, `migrations-content-type-tabs.spec.ts`, `mass-migration-admin.spec.ts`). All free-side specs and `premium/kitchen-sink.spec.ts` import from `shared/docker-config.ts`. The bypassers appear to predate or diverge from the point at which the `docker-config.ts` module was established as the canonical pattern, and the divergence has not been corrected across the premium migration sub-group.

### 4. Persistence across audit cycles: no fix-dispatch has landed

The recon plan and baseline (`git-stat-recent.txt`, commit `788be87f`) confirm that no source files under `tests/e2e/` have changed between audit run 2026-06-11-1 and this run. All three verified findings in this area were identified yesterday and remain present byte-for-byte. The verifier notes for `tests-e2e-test-quality-1` explicitly confirm the finding is "byte-identical to the verified finding from 2026-06-11-1." This persistence pattern means the area is carrying a known-but-unfixed finding backlog rather than an actively degrading surface.

---

## Area-Level Narrative

The `tests/e2e/` area carries 3 verified findings across 2 categories — 2 medium-severity and 1 low-severity — all of which were already present and verified in the prior audit run (2026-06-11-1) with no fixes landed since. The dominant pattern is a premium-migration-suite deviation from suite-wide conventions: four premium migration specs bypass the centralised `shared/docker-config.ts` constant for the Docker CLI container name, and `migrations-recursive-descent.spec.ts` mixes `execSync` and `execFileSync` in the same execution block despite carrying an inline comment that acknowledges the lesson motivating `execFileSync`. This file is a structural hot spot, carrying findings in both the `inconsistent-patterns` and (implicitly through the awareness-without-resolution pattern) the conventions-compliance dimension of the suite. The single `test-quality` finding is isolated to `shared/triage-summariser.test.ts` and is low severity: a test that provides only a `toBeDefined()` assertion where property-level contract assertions are warranted. The area's health signal is stable-but-unresolved: the finding density is low, severity is sub-critical, and no new issues have emerged since the prior run, but the known backlog in the premium migration sub-group (particularly `migrations-recursive-descent.spec.ts`) warrants a fix-dispatch to bring those files into alignment with the rest of the suite.

---

## Out-of-Scope Observations

None. All candidates surfaced during reading are addressed by verified findings or by the verifier's confirmed out-of-scope exclusions. No new unverified candidates were noted during synthesis.
