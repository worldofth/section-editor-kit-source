# C3 + C4 Findings (Phase 7.5 Review) — Context for e2e-7.6-1

This file is the static-context briefing for the e2e-7.6-1 generator. It captures the verbatim findings + sweep results from Phase 7.5's review-fix step so the generator can edit the audit-procedure template + sweep the orphan `--output` patterns without re-reading the full Phase 7.5 handoff chain.

## Background

Phase 7.5 closed all five Phase 7 findings (C1, C2, H1, H2, M2) cleanly. The Phase 7.5 audit re-run (`e2e-7.5-6`) deliberately re-introduced the pa-8.5-2 regression to verify the kitchen-sink would catch it. The verdict was MISSED — but for two newly-surfaced reasons (not a regression in Phase 7.5 work):

- **C3** (chain-coverage gap): Chain 4.3 only exercises the `if` branch of `reconcileFields` because its fixture provides resolvable section handles. The regressed `else` branch is structurally unreachable. Chain 4.4 (authored by `e2e-7.6-2`) closes this.
- **C4** (audit-procedure gap): The JS bundle is a pre-built untracked artifact; no test-lifecycle step rebuilds it. A surgical Edit to TypeScript source code never reaches the browser. The audit procedure must rebuild between Edit and dispatch. **This task closes C4.**

## C4 — Verbatim finding (corrected wording, post-Phase-7.5 review-fix)

From `tests/e2e/shared/regression-test-evidence-rerun.md` (after H1 correction):

> The JS bundle in `site/web/app/plugins/wp-component-editor/dist/assets/` (free) and `site/web/app/plugins/wp-component-editor-pro/dist/assets/` (premium) is a pre-existing untracked artifact in `dist/assets/`. **No test-lifecycle step rebuilds the bundle** — Playwright's `globalSetup` does Docker accessibility checks, mu-plugin copy-mount, env-var assignment, FPM force-recreate, and readiness wait, but never invokes `npm run build:free` / `npm run build:premium`. A surgical Edit to a TypeScript source file (e.g., `src/lib/sectionsDataLayer.ts`) is therefore semantically inert in the browser unless the bundle is rebuilt before dispatch.

## C4 closure plan

Edit `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` to:

1. **Add a `## Preconditions` section** near the top of the template (after the preamble, before the Four-Step Procedure). The section must explicitly name the bundle-build precondition for any TypeScript-layer regression. Example wording: "**Bundle freshness for TypeScript-layer regressions** — the kitchen-sink browser executes the compiled JS bundle in `site/web/app/plugins/<plugin>/dist/assets/`, NOT the TypeScript source. No Playwright lifecycle step rebuilds the bundle. If the surgical Edit targets a TypeScript file (e.g., `src/lib/...`, `src/admin/...`), the audit MUST run `npm run build:free && npm run build:premium` between the Edit and the kitchen-sink dispatch. PHP-layer regressions skip this step (PHP files are read at request time)."

2. **Insert a bundle-rebuild step** between Step 2 (surgical Edit) and Step 3 (kitchen-sink dispatch) of the Four-Step Procedure. The new step should be Step 2.5 (or equivalent — restructuring the numbering is acceptable if it reads more cleanly), and should:
   - Be conditional on the regression target being a TypeScript file (PHP files skip)
   - Include the literal command: `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`
   - Note that the build is necessary because the JS bundle in `dist/assets/` is untracked and not rebuilt by Playwright lifecycle

## Orphan `--output test-results-{name}` sweep — 5 sites

The Phase 7.5 review-fix sweep located these sites with the orphan-dir anti-pattern (sibling `test-results-{name}` instead of subdirectory `test-results/{name}`). Already fixed at the review/prompt site (`tasks/e2e-7.5-review/review/prompt.md` lines 87–88) — the other five remain. **Verify line numbers via `rg` before editing** (line numbers reported here were captured during review-fix earlier today and may have drifted; the sites and patterns are stable).

### Sites to fix in this task

1. `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`
   - **Line ~48** — `--output=test-results-{name}` per-environment artefact preservation.
   - This site rides along with the bundle-rebuild edit above.

2. `.context/praxis/templates/evaluator/prompt.md`
   - **Lines ~304, 313, 317–318** — 4 matches. **High-priority** because this template is executable (every evaluator agent reads it).

3. `.context/praxis/templates/composition-diagram.md`
   - **Lines ~163, 431, 641** — 3 matches. Documentation references; lower-risk than evaluator/prompt.md but still important for consistency.

### Fix shape

For each match, change `--output test-results-{name}` (or `--output=test-results-{name}`) to `--output test-results/{name}` (or `--output=test-results/{name}`). Preserve the equals-vs-space form of the original. Do NOT rename the `{name}` portion — the names are meaningful (e.g., `kitchen-sink-free`, `phase-7.5-review`).

### Sweep verification

After all edits, run from the project root:

```bash
rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
```

Expected result: zero matches. Any remaining match is a hard scope-containment failure for this task.

Also confirm `.frameworks/praxis/` itself has no orphan `--output test-results-` sites — review-fix found zero there, but a verification grep is cheap and prevents drift from creeping back in.

## Why this fix matters

The orphan dirs accumulate at the repo root because each `--output test-results-X` invocation creates a new sibling directory rather than a subdirectory. This pollutes the working tree (even though gitignored), makes ad-hoc inspection harder, and drove a 16-dir cleanup at the start of the Phase 7.6 scoping conversation. The user has saved a `feedback_playwright_output_dirs.md` memory; this task lands the rule into the template corpus so future agents reading these templates produce compliant invocations by default.

## Out of scope

- Editing `.frameworks/praxis/` files (review-fix found zero orphan sites there)
- Editing test specs, source code, or fixtures (this is template-only surgery)
- Modifying the Four-Step Procedure's discriminator-selection logic, Step 1, Step 2 (surgical Edit), or Step 4 (restore + verify) beyond the new bundle-rebuild step's insertion
- Any of the deferred Phase 7.5 review findings (C3 belongs to e2e-7.6-2; M1 + M2 + M4 + M5 + L1–L3 are deferred per the human-decision handoff)

## Acceptance criteria

1. `playwright-deliberate-regression-audit.md` has a `## Preconditions` section that names bundle-build as load-bearing for TypeScript-layer regressions.
2. The Four-Step Procedure includes a bundle-rebuild step between Step 2 and Step 3 (literal `npm run build:free && npm run build:premium`), conditional on the regression target being a TypeScript file.
3. All 8 occurrences of `--output test-results-{name}` (1 in audit-procedure + 4 in evaluator/prompt + 3 in composition-diagram) are converted to `--output test-results/{name}`.
4. `rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` returns zero matches.
5. No source code, spec, or fixture files modified — strictly templates.
