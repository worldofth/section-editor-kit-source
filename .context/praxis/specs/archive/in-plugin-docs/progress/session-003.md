# Session 003: ipd-1-review Phase 1 Review Documentation

Completed 2026-09-21. Type: review. Status: passed.

## Summary

Phase 1 review of the doc-link substrate (ipd-1-1) closed with an **APPROVE** verdict carrying one Medium and one Low finding. The human-decision gate routed both findings to review-fix with a REQUEST_CHANGES "fix all" scope, and review-fix successfully applied all code corrections plus two template-catalogue recommendations. Phase 1 is now complete and clean: all acceptance criteria are MET, no open findings remain, and remediation has been validated.

## Review Verdict and Scope

The phase review examined the doc-link substrate implementation at commit d58a8f9f, identifying zero Critical and zero High findings. Every load-bearing acceptance criterion was independently re-verified against the live source (astro.config.mjs for slug verification, emitted catalogue HTML for anchor validation, test reports for method counts, version constants in both suites, and PHP-only implementation confirmation). The substrate's versioning, registry pattern, and absence of hardcoded URLs all passed the review's strict greppable gates.

## Review Findings (by Severity)

**Critical:** None.

**High:** None. Four High-risk areas were independently re-verified by the reviewer:
- Version-bump lockstep across both constants and both premium header lines: all at 1.1.0, pinned by PHPUnit assertions in both suites. MET.
- Duplicate priority-10/20 `version_compare` duplicate preserved with its existing "duplicate-by-design" comment block, not consolidated. MET.
- Helper shape parity with existing cross-plugin patterns (`function_exists` guard, `apply_filters` override mechanism, `ltrim` matching, no double-slash edge cases): confirmed in both code and tests. MET.
- Registry purity constraint (path strings only, PSR-4 namespace alignment with includes/, no composer.json changes): verified by static inspection and diff. MET.

**Medium:** One finding, M1 (spec.md Assumption Validation Log rows A1 and A4).
- **Original state:** Rows A1 (spec.md:50) and A4 (:53) read `Pending | - | - | -` despite the progress session-001.md carrying full partial-evidence narrative for both.
- **Finding type:** Evidence-columns mismatch — the narrative existed but the contract table did not capture it.
- **Human decision:** REQUEST_CHANGES (fix via review-fix).
- **Remediation applied:** FIXED. The three evidence columns (Validated When / Validation Method / Outcome) were populated for both rows from the session-001 narrative. Status remained `Pending` for both — this is an evidence-only edit reflecting the honest disposition: A1's provisional-until-rewrite premise is moot (rewrite already landed); A4's live self-deactivation proof is deferred to the agent-browser gate per the spec's testing strategy. Review-fix committed this correction to spec.md.

**Low:** One finding, L1 (generator-result-1.md test-count discrepancy).
- **Original state:** The generator handoff at tasks/ipd-1-1/handoffs/generator-result-1.md:15 self-reported `DocsLinksTest` as having 18 methods; the evaluator's independent `--testdox` run reported 19.
- **Finding type:** Self-report nit; the evaluator's count and the code itself were correct. No test or feature defect — a documentation count mismatch only.
- **Human decision:** REQUEST_CHANGES (fix via review-fix; "fix all" scope included Low findings).
- **Remediation applied:** FIXED. The count in generator-result-1.md was corrected from 18 to 19, and the breakdown was re-split to sum correctly: 3 sek_docs_url() methods + 14 registry methods + 1 fieldTypeAnchor('map') method + 1 SEK_VERSION method = 19 total, matching the evaluator's --testdox report.

## Human Decisions

**Decision 1 — Code findings:** REQUEST_CHANGES "fix all" (every severity, including Low). Both M1 and L1 were to be remediated by review-fix before documentation. Decision received and honoured.

**Decision 2 — Lesson recommendations:** No new lessons recommended by the review (Section 2 made no recommendations). Approve scope (no edits needed to lessons/index.yaml).

**Decision 3 — Template catalogue:** Approve both recommendations. Rec 1 (Docker preflight for php-test tasks) and Rec 2 (resolve stale coding/general.md alias at its source) were to be applied by review-fix. Both approved and honoured.

## Remediation Applied by Review-Fix

Review-fix addressed the settled scope without re-scoping: all code findings, template recommendations, and framework route updates. No lessons were added or modified.

**Code findings:** M1 and L1 both fixed as documented above.

**Template Rec 1 (Docker preflight):** Added a new "Docker preflight before `make test`" bullet to `.context/praxis/templates/generator/general.md` in the How-to-Work section, placed immediately before the existing "PHP test invocation in multi-suite projects" guidance. The bullet directs any php-test-validated task to: (1) confirm `make ps` shows both sek_premium_* and sek_free_* containers running before make test; (2) run `make up SITE=free && make up SITE=premium` if not; (3) run `make test`; (4) `make down` afterward to restore the environment. Includes the make up permission-denied fallback (make ps SITE=free / make isAccessible), mirroring the preflight already mandatory in the evaluator templates (evaluator/php-evaluator.md "Docker Preflight (Mandatory)"). Evidence for this recommendation: ipd-1-1's generator step hit `service "php-cli" is not running`, whereas the evaluator (which already has this preflight) did not. The friction is documented in the framework template to prevent recurrence across the remaining four php-test tasks in phases 2–5.

**Template Rec 2 (stale coding/general.md alias resolved at source):** Traced the alias to its origin in the **create-plan route** (`.frameworks/praxis/routes/create-plan/SKILL.md`), which prescribed the non-existent `coding/` prefix for all four generator templates. Review-fix corrected this at the source in two matched files:
- `.frameworks/praxis/routes/create-plan/SKILL.md` lines 62–65: changed all four "Generator Template Selection" criteria from `coding/{general,react-component,refactor,skill-implementation}.md` to `generator/{...}.md`.
- `.frameworks/praxis/diagrams/template-composition-flow.md`: updated the companion Mermaid diagram's four node labels with the same `coding/` → `generator/` correction.

Downstream already-written project-plan.md files (in-plugin-docs, docs-site, frontend-quality-floor-and-budgets) were deliberately left untouched (they are derivative artefacts, not the source; rewriting committed history across three specs is out of scope and unnecessary — the Selection Guidance in `generator/general.md` already documents the alias-resolution, and every tasks/index.yaml `advisory_template` field is already correct). Fixing the route + diagram stops future plan creation from minting the stale prefix, which is exactly what Rec 2 requested.

**Composition diagram sync:** Updated `.context/praxis/templates/composition-diagram.md` with changelog notes appended to both `general.md` entries (the descriptive block at ~line 794 and the catalogue-list entry at ~line 1349), documenting the new Docker-preflight bullet and the alias-source resolution per the base template's sync protocol.

## Deferrals

None. Decision 1 was REQUEST_CHANGES "fix all"; every finding was remediated.

## Follow-On Tasks

None. Remediation scope was settled and complete. No additional work emerged.

## Lessons Applied

No new lessons recommended by the review (Section 2 of the phase review found zero discrepancies in existing lesson applications from ipd-1-1). The six lessons applied during ipd-1-1 (wp-cross-plugin-hook-contract, verify-framework-specifics-against-installed-source, spec-assumption-verification, premium-suite-default-test, test-failures-never-out-of-scope, agent-git-discipline) remain on the task record; no new lessons were added.

## Validation

Review-fix ran no make test (no PHP source under plugins changed — every edit was documentation, spec, template, or framework-route markdown). The Phase 1 PHP gate was already green (free plugin: 569/1805 tests OK; premium plugin: 262/1349 tests OK) and remains untouched. Git diff --stat on '**/dist' is empty (no compiled assets, TypeScript, build config, or composer.json touched). Alias sweep over the two source files (`rg --no-ignore "coding/(general|react-component|refactor|skill-implementation)"` on create-plan SKILL.md and template-composition-flow.md) returns clean — no residual coding/ prefixes in the source. Type-check / lint / build N/A (no TS surface).

## Appendix A — Acceptance Closure Verification

The review independently re-verified every Appendix A acceptance-closure criterion (the spec's named review trigger for Phase 1):

**Slug re-verification:** All 14 DocsLinks slug methods match the live astro.config.mjs sidebar exactly. Table from the review report confirms every slug (reference/getting-started, reference/field-types-catalogue, etc.). MET.

**fieldTypeAnchor disposition:** The `#{type}` anchor scheme is honest and complete. Verified against 43 built field-type partials; the docs-site build process emits `<h3>` headings with exact `id="{type}"` (example: _generated/map.mdx:5 emits `### \`map\`` → `id="map"`). Post-rewrite re-verification trigger correctly noted as still applying (if the docs-voice rewrite changes the heading pipeline, anchors will need re-verification). MET.

**Zero hardcoded docs URLs:** Sweep `rg -n -F 'localhost:4321' site/web/app/plugins -g '!**/tests/**'` yields exactly one hit: the SEK_DOCS_BASE_URL define. Test-file occurrences (expected assertions in php-unit suites) are not hardcoded URLs. MET.

**Version constants both at 1.1.0:** Both defines + both premium header lines + pinning assertions in both suites confirmed. SEK_PRO_VERSION correctly untouched at 1.0.0. MET.

**dist/ unchanged:** `git diff --stat d58a8f9f~1..d58a8f9f -- '**/dist'` empty. Diff covers PHP + in-spec artefacts only; no .ts/.tsx/build config/composer.json. MET.

All acceptance criteria pass. Phase 1 is closed.
