# Review — rsh-6-review: Phase 6 (full-surface hardening)

You are conducting a single-phase code review of Phase 6 of the `rest-security-hardening` spec. Phase 6 is the pre-ship verification phase: it contains one implementation task — `rsh-6-1`, a verification sweep that produces a pre-ship grep for programmatic callers of the raised routes, a five-part scanner-checklist walk with cited evidence per CVE category, and an agent-browser end-to-end role matrix — plus this review.

Phase 6 reviews **evidence**, not a code change. rsh-6-1 adds no hardening; its `git diff` is (almost) all handoff. So most Section 1 findings here will concern **evidence completeness and fidelity** (was the grep inventory-independent, do the checklist rows cite real artefacts, is the role matrix cell-complete) rather than production defects. The exception that matters: if rsh-6-1's sweep surfaced a genuine hardening gap (an un-gated route, a missed sanitizer callsite, an unbounded query, a reachable traversal), that is a real Section 1 correctness finding and may be BLOCK-severity — the ship gate is the last place to catch it.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template and follow its methodology, its Context Loading Procedure, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is non-negotiable and is the structural contract here:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape — the base template owns it. This prompt adds Phase 6's focus areas and one phase-specific appendix.

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`. Phase number: `6`. Phase title: Full-surface hardening review.

## Phase 6 focus areas (layer these onto the standard dimensions)

### The rsh-6-1 / rsh-6-review distinction (do not conflate)

rsh-6-1 PRODUCES the pre-ship evidence; the **full-spec review** (`rsh-review-full`, Phase 999) is the separate holistic gate that walks the whole `sek/v1` surface against the five-part checklist using that evidence. Your job in this phase review is to certify that rsh-6-1's evidence is **sound, inventory-independent, and complete** — not to re-run the full-spec audit. If you find yourself re-auditing every route from scratch, stop: verify rsh-6-1's method and results, and flag gaps for the full-spec review to inherit.

### Pre-ship grep for programmatic callers

- **Inventory-independent, zero programmatic `edit_posts` callers.** rsh-6-1's grep must be an independent enumeration of the caller surface (route-path literals like `global-sections`; internal-dispatch seams `rest_do_request` / `wp_remote_*` / `->dispatch(`), reconciled row-by-row — not a re-list of suspected files. Re-run the enumeration yourself over both plugins + `src/` + any scripts/mu-plugins/tests and confirm every match is reconciled in the handoff table (pinned header `| Match (file:line) | What it is | Caller capability context | Disposition |`). The `programmatic-edit_posts-caller` count must be zero (acceptance criterion; A4 defense-in-depth). Any genuine programmatic caller recorded as benign is a High/Critical finding — a real caller would break now the three writes require `manage_options`.

### Five-part scanner-checklist walk

- **One cited evidence row per category, grounded in the shipped diff.** Confirm each of the five rows (authorization incl. object-level / input sanitization / output escaping / SQL preparation / resource limits) cites a CONCRETE landed artefact (`file:function`/`file:line`) and a guarding test — not a paraphrase of the plan. Spot-check at least two citations against live source: e.g. `manageOptionsPermission` gates exactly the three global-section writes (create/update/PATCH/DELETE) while the reads stay on `editPostsPermission`; the paginated sweep query is prepared and single-table-ref safe (`mysql-temporary-table-reopen`). A category asserted "clean" without a cited artefact+test is a finding.
- **The hero `<style>` block-padding residual is carried, not dropped.** rsh-5-2 flagged a `<style>`-element block-padding CSS-injection-adjacent surface in the hero blocks that neither the escaping sweep (grep surface was `style=` attributes) nor `SectionDataSanitizer` (`block-padding` is a pass-through type) covers. Confirm rsh-6-1's output-escaping row records it with an explicit disposition AND emitted a greppable `COORDINATION-NOTE (open)` token. A verification sweep that silently omits a known open surface is a completeness finding (`enumerate-then-reconcile-for-completeness-contracts`). Assess whether the recorded disposition (out-of-this-spec-scope follow-up vs. must-fix-before-ship) is defensible; if you judge it ship-blocking, say so with rationale.
- **SQL "no regression" is genuinely checked.** The SQL surface was already clean; confirm rsh-6-1 verified the new/modified queries (clipboard + global-sections `LIMIT`, the paginated `LIMIT %d OFFSET %d` sweep) are prepared and hazard-free rather than asserting cleanliness from the plan.

### agent-browser end-to-end role matrix

- **Cell-complete across four roles, agent-browser not Playwright.** Confirm the matrix covers Contributor / Author / Editor / Administrator with observed evidence (statuses / rendered markup / screenshots), that it used agent-browser (`live-user-reproductions-belong-to-agent-browser-not-playwright`; a Playwright spec authored in-task is a finding — carve downstream), and that any Playwright surface was dispatched sequentially (`playwright-concurrent-dispatch-shared-docker-race`).
- **Environment discipline.** The global-section routes are reachable only under the `sage` theme (they are gated behind `global.yaml`, absent from the default `starterkit`). Confirm rsh-6-1 activated `sage` to exercise the raised routes and RESTORED the original theme afterward (`fixture-isolation-for-round-trip-tests`). Confirm sanitization was tested as author/contributor, NOT editor (editors hold `unfiltered_html`, so an editor "test" is invalid). The matrix must show: admin CRUD works from the `manage_options` screens; a lower role gets a real `rest_forbidden` 403 on the raised writes; in-editor reads still work at Author level; a non-`unfiltered_html` user's stored `<script>` is neutralized at top level and nested depth; a CF7 shortcode still renders a working `<form>` (the render pass-through / wpi-6-4 guard, end-to-end).

### Cross-cutting

- **`premium-suite-default-test` + `test-failures-never-out-of-scope`.** Confirm `make test` ran BOTH suites green at this phase boundary — no baseline-red pass-through. If rsh-6-1 applied a test-file fix to hold the gate, confirm it was test-only (no silent production change) and recorded as an in-scope deviation.
- **Scope discipline / A5.** rsh-6-1 is a verification task: confirm its diff contains no production `.php` hardening edit and no `.ts`/`.tsx` change. A production hardening edit smuggled into the verification task is a finding (an unreviewed security change at the ship gate); a React/TS edit is a Critical A5 violation.

## Assumption Validation Log

Phase 6 is the natural confirmation point for **A3** ("Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content`") if Phase 5 left it `Pending` — rsh-6-1's end-to-end role matrix demonstrates the save-time boundary neutralizes stored `<script>` while render stays pass-through, with no migration of pre-existing content required. Confirm rsh-6-1's documentation either refined A3 toward `Confirmed` (with `Validated When` = `Phase 6 (rsh-6-1)`, a concrete method, and an outcome) or left it for the full-spec review with a recorded rationale — a stale-vs-premature A3 handling is at most a Medium finding. Phase 6 is also a re-confirmation surface for **A4** ("no programmatic caller of the raised routes"): the zero-caller grep corroborates the row already `Confirmed` at Phase 1 — note the corroboration; do not require a second flip. A1/A2/A5/A6 are already `Confirmed`; do not expect changes unless rsh-6-1 surfaced a direct contradiction (which would itself be a high-severity finding).

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 6-Specific Analyses` header, include the following (layered onto the spine — do NOT promote to top-level sections competing with Sections 1–3):

### Five-Part Scanner Checklist Audit (rsh-6-1)

Confirm rsh-6-1's checklist is complete and cited, one row per CVE category:

| Category | Hardening (landed artefact) | Guarding test | Evidence cited? | Verdict |
|---|---|---|---|---|

Rows: authorization (incl. object-level), input sanitization, output escaping, SQL preparation (no-regression), resource limits. In the output-escaping row, state whether the hero `<style>` block-padding residual is carried with a disposition + coordination-note token. Any category asserted clean without a cited artefact+test, or a dropped residual, is a finding recorded here and in Section 1.

### Programmatic-Caller Grep Audit (rsh-6-1)

Confirm the pre-ship grep certifies the acceptance criterion:

| Check | Result |
|---|---|
| Enumeration inventory-independent? | |
| Seams searched (route-path literals + dispatch seams) | |
| Total matches reconciled | |
| `programmatic-edit_posts-caller` count | |

A non-zero programmatic-caller count, or a sampled (not inventory-independent) enumeration, is a finding recorded here and in Section 1.

### Role-Matrix Regression Audit (rsh-6-1)

Confirm no legitimate caller regressed, one row per role:

| Role | Global-section writes | In-editor reads | Sanitization / render | Verdict |
|---|---|---|---|---|

One row per Contributor / Author / Editor / Administrator. Note whether `sage` was activated + restored and whether sanitization was tested as author (not editor). Any regressed cell, an editor-only sanitization test, or an unrestored theme is a finding recorded here and in Section 1.

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/phase-6-review.md` (or `phase-6-re-review.md` if a prior report exists — this is then a re-review; scope the diff to remediation commits per the template). Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation` decision.
