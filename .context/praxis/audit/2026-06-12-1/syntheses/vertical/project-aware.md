# Vertical Synthesis — project-aware

- **Area path:** project-aware (lessons-compliance, full-project scope)
- **Audit:** 2026-06-12-1
- **Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area: project-aware, category_set: [lessons-compliance])
- **Total verified findings:** 2
- **Severity distribution:** 0 critical, 0 high, 2 medium, 0 low
- **Confidence:** 2 high-confidence; 0 uncertain

---

## Per-Category Sections

### lessons-compliance

- **Verified findings:** 2
- **Severity distribution:** 2 medium, 0 at other severities
- **Confidence:** both high

The two verified findings concern a single lesson: `subprocess-injection-via-args-array`. Finding `project-aware-lessons-compliance-1` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) confirms that `tests/e2e/premium/migrations-recursive-descent.spec.ts` uses `execSync` with runtime-value template interpolation at 6 executable call sites, despite the file containing an inline comment that explicitly acknowledges the lesson — the author applied `execFileSync` only to one JSON-argument call. Finding `project-aware-lessons-compliance-2` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) confirms that `tests/e2e/premium/mass-migration-admin.spec.ts` carries 33 `execSync` call sites across 6 test functions via repeated dynamic imports, with multiple sites interpolating runtime integer post-IDs into docker-exec template strings.

No coverage gaps were noted by the verifier. The pre-filter sweep (`rg -F 'execSync(' tests/ src/ -g '*.ts' -g '*.tsx'`) produced no candidates beyond the two finding files and `tests/e2e/shared/global-setup.ts`, the latter correctly excluded because its call sites hard-code all arguments at authoring time with no runtime input.

---

## Structural Patterns

### Pattern 1 — Lesson acknowledged but selectively applied in the same file

`project-aware-lessons-compliance-1` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) is the clearest structural signal in this area: the author of `migrations-recursive-descent.spec.ts` placed an inline comment citing the `subprocess-injection-via-args-array` lesson and applied `execFileSync` with an args array for the one call that handles JSON. The remaining 6 `execSync` call sites in the same function were left unchanged. This is an awareness-without-full-resolution pattern — the lesson's scope was narrowed to the case that felt most risky rather than applied uniformly as the lesson requires.

### Pattern 2 — Systematic non-application in the higher-volume file

`project-aware-lessons-compliance-2` (`areas/project-aware/handoffs/verifier-lessons-compliance.md`) shows the complementary pattern in `mass-migration-admin.spec.ts`: 33 call sites across 6 test functions with no evidence of lesson awareness in the file. The file also hardcodes the container name (`wce_premium_php_cli`) rather than importing from `tests/e2e/shared/docker-config.ts`, compounding drift from sibling specs. The scale (33 call sites, 6 functions) makes this a structural deficit rather than an incidental lapse.

### Pattern 3 — Both violations are confined to `tests/e2e/premium/`

The two findings share a path prefix: both files live in `tests/e2e/premium/`. The sibling spec `tests/e2e/premium/migrations-content-type-tabs.spec.ts` is cited in both verifier entries as a correct reference implementation that uses `execFileSync` throughout with container names from `docker-config.ts`. The lesson-compliant pattern exists in the same directory; the violations represent files that were written or grew before full compliance norms were embedded in the premium suite, or were extended after the lesson was formalised without a full-file retrofit.

---

## Area-Level Narrative

The project-aware area ran a single category — lessons-compliance — and returned 2 verified medium-severity findings, both confined to `tests/e2e/premium/`. Both findings trace to the same lesson (`subprocess-injection-via-args-array`, weight 2) and both involve `execSync` with runtime-value template interpolation in docker-exec calls. The dominant pattern is not ignorance of the lesson: one file contains an explicit inline citation and a partial fix, while the other file's sibling spec in the same directory already implements the compliant pattern. The structural issue is selective or incomplete adoption — the lesson's discipline was applied to the most obviously risky call (JSON templating) and left unapplied to the larger surface of simpler docker-exec calls. The area's lesson corpus is otherwise clean: the pre-filter sweep found no violations beyond these two files, and the highest-weight lessons (weight 5: data-layer-context-flow, test-failures-never-out-of-scope, cross-source-schema-parity, and others) did not produce findings in this pass. The area's health signal is moderate-low risk: two bounded, co-located, fixable violations against a single weight-2 lesson, with a reference implementation already present in the same directory.

---

## Out-of-Scope Observations

None. No candidates were surfaced during synthesis that fall outside the verified findings.
