# Vertical Synthesis — project-aware

- **Area path**: project-aware (whole-project scope)
- **Audit**: 2026-06-11-1
- **Recon plan reference**: `recon-plan.yaml` §areas[name=project-aware]
- **Category set**: lessons-compliance
- **Total verified findings**: 2
- **Severity distribution**: 0 critical, 0 high, 2 medium, 0 low
- **Confident-verified / uncertain**: 2 / 0

---

## Per-Category Sections

### lessons-compliance

**Verified findings**: 2 (both medium severity, both high confidence)

The two verified findings both concern the same lesson — `subprocess-injection-via-args-array` — violated in two separate premium e2e spec files. Finding `project-aware-lessons-compliance-1` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) documents six `execSync` call sites in `tests/e2e/premium/migrations-recursive-descent.spec.ts`, each using template-literal interpolation of runtime values. Finding `project-aware-lessons-compliance-2` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) documents forty `execSync` call sites across six test functions in `tests/e2e/premium/mass-migration-admin.spec.ts`, with repeated dynamic imports of `execSync` at function scope rather than a single module-level import.

Both violations are accompanied by sibling specs authored in the same or adjacent spec cycles that apply the lesson-compliant pattern (`execFileSync` with args-as-array). The contrast between compliant and non-compliant siblings is the key structural signal: lesson adoption was partial within the e2e premium suite, not systemic across the whole project.

**Coverage gaps noted by verifier**: The verifier explicitly confirmed that `tests/e2e/shared/global-setup.ts` (lines 65, 80) and build tooling scripts (`scripts/check-schema-freshness.js`, `scripts/generate-schema.js`, `scripts/lint-config.test.ts`) also match the `execSync` pre-filter but fit the lesson's own counter-example clause (hardcoded args, no runtime input, CI-trusted context). These are characterised as hygiene gaps rather than security findings, and no additional coverage gaps exist that would require a second finder pass.

---

## Structural Patterns

**Pattern 1 — Single-lesson, dual-file concentration**

Both verified findings (`project-aware-lessons-compliance-1` and `project-aware-lessons-compliance-2`, `areas/project-aware/handoffs/verifier-lessons-compliance.md`) violate the same lesson in two premium e2e spec files that both pre-date the lesson's full compliance sweep. The violation is not distributed across the codebase; it is concentrated entirely in the premium test subdirectory. The rest of the test suite (free/, shared/, and other premium specs) is either compliant or falls under the lesson's counter-example clause.

**Pattern 2 — Author-acknowledged but partially applied**

Finding `project-aware-lessons-compliance-1` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) documents an inline comment at line 210–211 of `migrations-recursive-descent.spec.ts` that explicitly names the `subprocess-injection-via-args-array` lesson. The author applied the lesson's guidance to one JSON-argument call but left six other `execSync` calls unchanged. This is not a comprehension failure; it is a scope-limited application that stopped at the most prominent call site and did not sweep the rest of the file. The finding shape is therefore not a training gap but a review-gate gap — the lesson was known at authoring time.

**Pattern 3 — Scale asymmetry between the two violations**

The two findings differ substantially in volume: six call sites (`project-aware-lessons-compliance-1`) versus forty call sites (`project-aware-lessons-compliance-2`). The forty-call-site file (`mass-migration-admin.spec.ts`) also uses a structurally distinct violation form — dynamic `import` inside each test function body rather than a top-level import — suggesting the spec was authored without consulting the established module-level pattern. This scale asymmetry means the remediation effort for finding-2 is roughly 6–7× that for finding-1, even though both carry the same medium severity rating.

---

## Area-Level Narrative

The project-aware area returned exactly two verified findings, both medium severity, both scoped to the premium e2e subdirectory, and both traceable to the same lesson: `subprocess-injection-via-args-array`. The lesson corpus and its high-weight items (barrel-files, section-callsites-must-mirror-reconciliations-recursive-descent, cross-source-schema-parity, test-failures-never-out-of-scope) show no verified violations; the baseline's clean type-check and lint outputs are consistent with the high-weight process lessons being actively observed. The sole compliance gap is a partial lesson application in two premium e2e specs authored during the `ifm` and `wpi` spec cycles, where compliant sibling specs in the same test directory confirm the pattern was available and used elsewhere. The area's health signal is broadly positive: 59 of 61 lessons show no detected violations, the two findings are medium severity with clear remediation paths, and the violation pattern is a scope-limited review-gate miss rather than a systemic lesson-adoption failure.

---

## Out-of-Scope Observations

No candidates were surfaced during synthesis that fall outside the verifier's scope and require flagging.
