# Review — Phase 8: live starter-kit deployment + showcase

You are conducting the Phase 8 review of the `starterkit-themes` spec. This prompt ADAPTS
`.context/praxis/templates/review/phase-review.md` — read that template in full; it carries the review
methodology, the Context Loading Procedure, the severity scheme, the running-validation discipline, and the
Output Format. This file adds only Phase 8's specific focus areas and the phase-specific appendices. Where
this prompt and the base template overlap, the base template governs the report SHAPE.

`{{spec_name}}` = `starterkit-themes`; `{{phase_number}}` = `8`; `{{phase_title}}` = "Live starter-kit
deployment + showcase"; `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`.

## The three-section spine is non-negotiable

Emit the report with the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`,
`## What's Good`) and then the three equally-prominent sections VERBATIM: `## Section 1: Code Findings`
(with the `### Prescribed vs Applied`-style sub-structure the base template prescribes), `## Section 2:
Lesson Recommendations` (with `### Prescribed vs Applied Analysis` + `### Suggested Actions`), and
`## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment` + `### Manifest
Summary` table + `### Pattern Observations` + `### Specific Recommendations`). Section 2 and Section 3 keep
their headings even when the outcome is "none recommended". Do NOT flatten the spine into a numbered list of
report items, and do NOT let the Phase-8-specific appendices below compete with the spine — they come AFTER
Section 3 and BEFORE the `## Recommendation`.

## What Phase 8 is (and what it is NOT)

Phase 8 is the live-deployment capstone: skt-8-1 renamed both themes (`fieldwork`→`starterkit`,
`fieldwork-classic`→`starterkit-classic`) across product code + importer + fixture + tests + config; skt-8-2
stood up the no-build classic kit on the free site; skt-8-3 built + stood up the flagship Sage kit on the
premium site. Both deployments are LEFT RUNNING — this phase deliberately INVERTS the fixture-isolation
discipline of Phases 5-7, and that inversion is correct here, not a finding.

Phase 8 is NOT one of the spec's named Review Triggers (which name "after Phase 3", "after Phase 6", "3+
tasks deviate", "full-spec review at close", "user request"). Treat it as a routine phase-boundary review;
note in your Summary that the "3+ tasks deviate" trigger may independently apply (live-ops is
deviation-prone), and that the next AND FINAL spec-designated trigger is the full-spec review
(`skt-review-full`, Phase 999). Since the spec is at closure after this, be explicit about any residue you
are carrying forward for the full-spec review to pick up.

## Phase 8 focus areas (fold into Section 1 as code findings where they are code-level)

- **Rename mutual consistency** (skt-8-1, `cross-source-schema-parity` weight 5): the theme dir, the classic
  theme's Text Domain, the Sage `composer.json` name, the `DemoImporter` `SHOWCASE_PAGE_SLUG`/`FIXTURE_PATH`,
  the fixture filename, and the `DemoImporter*Test` assertions must all agree; a stale token anywhere breaks
  activation or a test. The independent re-sweep lives in Appendix A.
- **Both PHPUnit suites green after the rename** (`premium-suite-default-test`): verify from skt-8-1's
  evaluator handoff that `make test` ran BOTH suites and passed — the rename touches the importer + its
  tests, so a green both-suites run is the proof the rename stayed consistent.
- **Both live deployments standing, seeded, and rendering**: verify from the skt-8-2/skt-8-3 evaluator
  handoffs (and a spot agent-browser check if the sites are reachable) — appendix C.
- **The Sage build landed** (skt-8-3): the premium site renders STYLED, which requires the theme build to
  have run against `themes/starterkit` (NOT the sage-pinned Makefile targets). An unstyled premium render is
  a High finding.
- **A4 static-map no-key parity preserved live**: the find-us section renders its network-free card on both
  engines with no Maps JS/key — corroborated live, not just on paper.
- **git-history preservation** across the two directory renames — appendix B.

## Phase 8-Specific Analyses (appendices — AFTER Section 3, BEFORE the Recommendation)

Render these under a single `## Phase 8-Specific Analyses` header. Run each INDEPENDENTLY — do not trust the
task evaluators' recorded passes; re-run the greps and re-read the handoffs yourself.

### Appendix A — Rename-Completeness Audit
Re-run the inventory-independent distinct-token sweep the skt-8-1 generator/evaluator ran:
`rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c` (use `git ls-files` so tracked
dot-paths are included). Every surviving `fieldwork*` occurrence MUST be a known confounder in one of two
classes: **Class 1 (demo-company copy)** — the fictional "Fieldwork Studio"/`fieldwork.studio` fixture copy,
`DemoImporter::SHOWCASE_PAGE_TITLE = 'Fieldwork'`, the `Strings.php` "Fieldwork page" operator copy; or
**Class 2 (spec-doc historical/decision records)** — `spec.md`'s Assumption Validation Log table cells and
past-tense "Phase N … fieldwork(-classic)" narrative (A1's Phase-6 activation, A8's references), and the
`project-plan.md` Phase 8 naming-decision paragraph. ANY theme-slug/theme-dir/constant/test/config residue —
or any FORWARD-LOOKING doc reference still reading `fieldwork` — is a finding. Confirm the naming-decision
narrative still names BOTH `fieldwork` and `starterkit`, that the AVL historical evidence was LEFT UNCHANGED
(renaming it would falsify the Phase 6/5 record), and that no `progress/`/`handoffs/` file was rewritten.
Record the sweep output verbatim + a PASS/FAIL verdict.

### Appendix B — Git-History Preservation Audit (post-commit)
At review time the renames are committed, so use `git log --follow <new-path>` to confirm the chain reaches
pre-rename history for `site/web/app/themes/starterkit`, `site/web/app/themes/starterkit-classic`, and the
renamed fixture `starterkit-showcase.json`. The commit-scoped equivalent is
`git diff <phase-end-commit>~1..<phase-end-commit> --name-status | rg '^R'`. If skt-8-1's evaluator handoff
surfaced an empty PRE-commit `git log --follow` as a concern, recognise that as expected pre-commit behaviour
(not a finding) and verify the post-commit chain here. A `mv`+`git add` (delete+add, history lost) is a
finding. Record a PASS/FAIL verdict per renamed path.

### Appendix C — Live-Deployment Verdict (per site)
For the FREE site (starterkit-classic, no build) and the PREMIUM site (starterkit Sage, built), independently
confirm from the skt-8-2 / skt-8-3 evaluator handoffs (and a spot agent-browser check if reachable — the gate
is agent-browser, NOT Playwright): DB repointed to the `*_showcase` database; the correct theme active
(+ pro plugin on premium); the importer seeded a `starterkit-showcase` page with non-empty `_sek_data` and
ZERO residual `@@` tokens at any nesting depth; all twelve sections render (STYLED on premium — the build
landed); the site was LEFT RUNNING; A4 static-map no-key parity holds live. Present as a per-site table
(Site | DB | theme active | importer seeded | 12 sections render | styled | left running | A4 | Verdict).

## Running validation

Per the base template, run the spec's validation commands and record results. For Phase 8 the load-bearing
gate is `make test` (BOTH suites) + `npm run lint:config` (rename residue) — the deployment tasks changed no
source, so type-check/lint/test/build are not the phase's gate; the live-render verdict is in Appendix C.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale, per the base template.
Save the report to `{{spec_path}}/reviews/phase-8-review.md`.
