# Phase 1 Review: Doc-link substrate (ipd-1-review)

You are reviewing Phase 1 of the `in-plugin-docs` spec. The phase has one implementation task, `ipd-1-1`, which built the doc-link substrate: the `SEK_DOCS_BASE_URL` constant, the `sek_docs_url()` helper + `sek_docs_url` filter, the `\SEK\DocsLinks` static registry, and the `SEK_VERSION` / `SEK_PRO_REQUIRES_SEK_VERSION` `1.0.0` → `1.1.0` bump. It is PHP-only; `dist/` must be unchanged.

Spec name: `in-plugin-docs`. Spec path: `.context/praxis/specs/in-plugin-docs`. Phase number: `1`. Phase title: `Doc-link substrate`.

## Governing methodology — adapt, do not re-author

This review **adapts `.context/praxis/templates/review/phase-review.md`**. Read that template in full and follow it exactly: its Context Loading Procedure, its analysis dimensions, the Lesson Alignment Verification, the Template Evolution Analysis, and — critically — its **Output Format**. The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) and the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) are non-negotiable and carry through verbatim, with the sub-headers the template prescribes inside Sections 2 and 3. Use the `C{n}` / `H{n}` / `M{n}` / `L{n}` severity-prefix numbering.

Do not restate the report shape here — the base template owns it, and re-stating it competes with it. This prompt adds only Phase 1's specific focus areas (below) and one phase-specific appendix.

Save the report to `.context/praxis/specs/in-plugin-docs/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists).

## Phase 1 focus areas (layer these into the spine, do not make them top-level sections)

These are what to prioritise when reviewing the diff and when populating Section 1 findings; they are not new report sections.

- **Version-bump lockstep (load-bearing).** The acceptance criterion "new premium against pre-helper free self-deactivates with the existing version-guard notice" holds only if `SEK_VERSION` AND `SEK_PRO_REQUIRES_SEK_VERSION` both moved to `1.1.0`. Confirm both moved, that the premium plugin-header `SEK requires at least:` / `SEK tested up to:` lines match, and that a PHPUnit assertion pins each. A half-bump is a High finding.
- **Duplicate `version_compare` preserved.** The `wp-cross-plugin-hook-contract` lesson: the priority-10 (autoload-safety) and priority-20 (deactivation) `version_compare` predicates in `section-editor-kit-pro.php` are duplicated by design. Confirm the task changed only the constant value and header lines and did NOT consolidate the gate. Consolidation is a High finding.
- **Helper shape parity.** `sek_docs_url()` must mirror `sek_text`'s `function_exists` guard + in-body `apply_filters` shape, and must `ltrim($path, '/')` so leading-slash paths don't double-slash. Confirm a test asserts the no-double-slash behaviour and the filter override.
- **Registry purity.** `\SEK\DocsLinks` methods return path strings only — no domain, no `sek_docs_url()` call inside the registry, no `__()`/`DOMAIN`. It autoloads via the existing PSR-4 `SEK\ → includes/` map with no composer.json dependency change.
- **Slug ground-truth.** Independently re-verify every slug the registry returns against the live `docs-site/astro.config.mjs` sidebar (do not trust the task's frozen list or the generator's claim — re-grep). Confirm `fieldTypeAnchor('map')` returns `reference/field-types-catalogue/#map`. This is the `spec-assumption-verification` / `verify-framework-specifics-against-installed-source` discipline the phase's lessons prescribe.
- **No hardcoded docs URLs.** The domain literal `localhost:4321` must appear only at the `SEK_DOCS_BASE_URL` definition in production source. When you re-grep (`rg -n -F 'localhost:4321' site/web/app/plugins -g '!**/tests/**'`), exclude the `tests/` trees — the PHPUnit class legitimately asserts the literal `http://localhost:4321/foo` as an expected return value, so test-file occurrences are correct, not stray. A stray occurrence in production PHP source (outside `tests/`) is a finding (this is a spec acceptance criterion and greppable).
- **PHP-only boundary.** Confirm the diff touches no `.ts`/`.tsx`, no `dist/`, no build config, and adds no user-facing strings.
- **Assumption Validation Log.** Check whether the documentation step correctly dispositioned spec.md's A1 (docs-slug provisionality absorbed by the registry) and A4 (premium version-gate sufficiency) rows. An un-updated row for evidence this phase produced is a Medium finding per the template's assumption-log dimension.

## Appendix A — Doc-Link Substrate Acceptance Closure

Add exactly one phase-specific appendix under the `## Phase 1-Specific Analyses` header, placed AFTER Section 3 and BEFORE the final `## Recommendation`. Do not let it balloon into a pseudo-spine section. It operationalises the spec's hard review trigger and the substrate's acceptance criteria as an explicit MET/UNMET closure:

- **Slug re-verification (review trigger).** The result of your independent re-grep of every `DocsLinks` slug against the live `astro.config.mjs`, as a short table (method → returned slug → present in sidebar? Y/N). This is the spec's named trigger ("re-verify every registry slug against `astro.config.mjs`"); record it landing here.
- **`fieldTypeAnchor` disposition.** Confirm the generator recorded the anchor-scheme disposition (per-type `#{type}` anchors vs. category-only headings, with evidence) and assess whether it is honest and complete. A missing or hand-waved disposition is a Medium finding.
- **Zero hardcoded docs URLs.** MET/UNMET with the sweep command and its output.
- **Version constants both at `1.1.0`.** MET/UNMET, citing the two defines, the two header lines, and the pinning assertions.
- **`dist/` unchanged.** MET/UNMET, citing `git diff --stat -- '**/dist'`.

## Recommendation

Close with the standard `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale.

## Output

Write the report to the path above. Return the report (or a faithful summary) as your handoff so the human-decision step can present the three-section decision gates.
