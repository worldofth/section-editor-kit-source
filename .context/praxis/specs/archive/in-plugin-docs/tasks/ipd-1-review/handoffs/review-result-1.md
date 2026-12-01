# Phase 1 Review Result — ipd-1-review (doc-link substrate)

**Report:** `.context/praxis/specs/in-plugin-docs/reviews/phase-1-review.md`
**Phase:** 1 — Doc-link substrate · **Implementation task:** `ipd-1-1` (commit `d58a8f9f`)
**Reviewer verdict:** APPROVE (with one Medium routed to review-fix)
**Review type:** first review (no prior report; not a re-review)

This handoff carries a faithful summary so the human-decision step can present the three-section decision gate. The full report holds the complete Section 1/2/3 spine plus Appendix A. This summary mirrors it.

## Verdict

**APPROVE.** No Critical, no High findings. One Medium (M1), one Low (L1). Every load-bearing acceptance criterion was independently re-verified by the reviewer (not inherited from generator/evaluator passes) and is MET.

## Section 1 — Code Findings (decision gate)

- **Critical:** none.
- **High:** none. All four flagged High-risk areas MET: version-bump lockstep (both constants + both premium header lines at `1.1.0`, pinned by PHPUnit in both suites); duplicate priority-10/20 `version_compare` preserved (not consolidated, comment intact); helper shape parity (`function_exists` + in-body `apply_filters` + `ltrim`, with no-double-slash and filter-override tests); registry purity (path strings only, PSR-4 `SEK\ → includes/`, no composer change).
- **M1 (Medium):** spec.md's Assumption Validation Log table rows A1 (`spec.md:50`) and A4 (`:53`) still read `Pending | - | - | -`, even though the documentation step wrote full partial-evidence narrative for both into `session-001.md`. The evidence never reached the contract. Fix = a two-row, evidence-columns-only edit to spec.md (populate `Validated When`/`Validation Method`/`Outcome` from the session file; **Status stays `Pending` for both** — the honest disposition, since A1's premise is moot and A4's live self-deactivation proof is deferred to the agent-browser gate). Not a code change. Route to review-fix.
- **L1 (Low):** `generator-result-1.md:15` states `DocsLinksTest` has 18 methods; it has 19 (the `3+14+1` breakdown drops `test_field_type_anchor`). The evaluator's `--testdox` run reported the correct 19. Self-report nit only; code and gate are fine. No action needed.
- **Coordination-note sweep:** clean (no open notes).

## Section 2 — Lesson Recommendations (decision gate)

- **No new lessons recommended.** All three prescribed lessons (`spec-assumption-verification`, `verify-framework-specifics-against-installed-source`, `wp-cross-plugin-hook-contract`) plus three self-reported (`premium-suite-default-test`, `test-failures-never-out-of-scope`, `agent-git-discipline`) were applied and code-confirmed with zero discrepancies.
- **No weight/summary/deprecation/merge changes.** Positive datapoint recorded for a possible future `+1` on `verify-framework-specifics-against-installed-source` if effectiveness recurs in phases 2-5; one task is insufficient to act now.

## Section 3 — Template Catalogue Recommendations (decision gate)

- **Rec 1 (medium):** add a Docker-preflight bullet to `generator/general.md` (or the ipd content-phase prompts) for any `php-test` task — confirm `make ps` shows both stacks and `make up SITE=free && make up SITE=premium` if not. Evidence: generator hit `service "php-cli" is not running`; evaluator (which has the preflight) did not; friction recurs on all five remaining `php-test` tasks.
- **Rec 2 (low):** resolve the stale `coding/general.md` alias (should be `generator/general.md`) at its source; the `tasks/index.yaml` field is already correct.
- Manifest: `ipd-1-1` used `standard-pipeline.yaml` with 4 customisations (PHP-adapted general.md; static context declined; PHP-only evaluator + bespoke dist/URL gates; deviation.md docs step). No structural handoff deviations. Single-task phase, so no 2+-task pattern thresholds met.

## Appendix A — Doc-Link Substrate Acceptance Closure (all independently re-run)

- **Slug re-verification (spec's named review trigger):** MET. All 14 `DocsLinks` slugs match the live `astro.config.mjs` sidebar exactly (table in report). `fieldTypeAnchor('map')` → `reference/field-types-catalogue/#map`.
- **`fieldTypeAnchor` disposition:** honest and complete — per-type `#{type}` scheme verified against 43 built partials; `_generated/map.mdx:5` emits `### \`map\`` → `id="map"`. Post-rewrite trigger correctly noted as still applying.
- **Zero hardcoded docs URLs:** MET. Sweep `rg -n -F 'localhost:4321' site/web/app/plugins -g '!**/tests/**'` → exactly one hit, the `SEK_DOCS_BASE_URL` define. Test-file occurrences are expected assertions.
- **Version constants both at `1.1.0`:** MET. Two defines + two premium header lines + pinning assertions in both suites; `SEK_PRO_VERSION` correctly untouched at `1.0.0`.
- **`dist/` unchanged:** MET. `git diff --stat d58a8f9f~1..d58a8f9f -- '**/dist'` empty; diff is PHP + in-spec artefacts only, no `.ts`/`.tsx`/build config/composer.json.

## Validation

`make test` both suites green (free 569/1805, premium 262/1349), independently re-run by the evaluator with `--testdox` confirming the two new classes were actually discovered. This review did not re-provision Docker for a third run; it relied on that independent corroboration plus its own independent static re-verification of every greppable criterion. Type-check/lint/build N/A (PHP-only, no TS surface).

## Human-decision gate

Recommended action: **APPROVE**, with M1 (the spec.md AVL two-row update) routed to review-fix or folded into the next spec.md touch before the content phases build on the substrate. Per project convention, the reviewer did **not** pre-apply M1. Alternative available to the human: elect REQUEST_CHANGES to have M1 landed before phase closure.
