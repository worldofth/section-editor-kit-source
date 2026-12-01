# Task Creation Result — pds-998-review

## Task overview

pds-998-review ("Phase 998 review — Tailwind source restriction (pds-998-1), closure re-proof re-run and browser spot-check") closes Phase 998. It has three jobs:

- it reviews pds-998-1's fix for pds-review-full H1;
- it re-runs the full closure re-proof gate set, because the closure's "green at HEAD" lapsed when pds-998-1 changed the shipped CSS, and re-baselines the free ZIP sha256 as the spec's closing release baseline;
- it runs the agent-browser spot-check that pds-review-full moved here (sign-off 6, `human-decision-result-1.md:58`).

`pds-final` depends on it, so this review is the last quality gate before the spec closes.

## Template catalogue patterns referenced

It uses the review pipeline (`base/review-pipeline.yaml`) with four steps: review, human-decision (main thread), review-fix (conditional) and documentation.

`review/prompt.md` layers on `review/phase-review.md` with the spine kept, the same shape as `pds-5-review`. The base template's spine, pre-spine headers, Context Loading Procedure, Build reproducibility dimension and Recommendation rules are referenced rather than restated. Phase-998 focus areas go in Section 1. Three appendices sit after Section 3 under one `## Phase 998-Specific Analyses` heading: A, the closure re-proof; B, the browser spot-check; C, register and closure hand-off.

`review/human-decision.md` keeps the three-gate structure and asks inline (the user's standing preference). It adds a pre-Decision-1 main-thread browser-runbook step for the fallback case.

`review/review-fix.md` adapts the template with the "Post-closure-audit source changes" rule fixed to option (a). `pds-final` is admin, so no later review would catch a lapsed gate set.

The documentation step uses `documentation/review.md` on sonnet (register work).

## Validations rationale

The validations array is empty, the review convention. The review step runs the closure gate set itself in Appendix A: steps 1-12 from `tasks/pds-review-full/review/prompt.md` § "Closure re-proof at HEAD", which cover `make up` and `isAccessible`, `package:free` + sha, `check:package` with and without the bypass, `make plugin-check` with teardown, `make test`, `make check-pot`, the TS gates and both builds, `check:wporg-assets`, both Playwright projects in sequence, the four docs gates, and tree hygiene.

## Prompt design choices

- **Expected values come from the register, not from the plan.** The Appendix A table carries the values pds-review-full's review-fix re-run recorded, adjusted for pds-998-1. The Appendix C open-note set is the live sweep at authoring time: 7 open-pattern lines, with 6 expected after pds-998-1 flips `session-033.md:125`.
- **The sha re-baseline is a determinism check, not just a record.** If the product diff since pds-998-1's commit is empty, the re-proof sha must equal pds-998-1's S0. That is the H1 fix observed at HEAD.
- **The browser spot-check has a fallback.** Project memory notes that agent-browser permissions can auto-deny in dispatched subagents, so the reviewer writes `browser-runbook-1.md` and the human-decision step runs it in the main thread. The check cannot be skipped silently.
- **Two closure-housekeeping items found at task creation are routed to the documentation step, so the reviewer does not raise them as review-fix items:**
  - `spec.md`'s Implementation Phases table has no Phase 998 row. The documentation step adds it on pass. Since round 1, whether pds-final's prompts carry the every-row rule is checked by Appendix C as a numbered finding.
  - The closing baseline belongs in `follow-up.md`, the hand-off file go-live reads.

## Concerns and risks

- Appendix A is long: two `make up`s, two full builds, `package:free`, two `check:package` runs, `make plugin-check`, both PHPUnit suites, Vitest, two Playwright projects and four docs gates, all sequential. The review step will be the longest in the phase.
- If go-live work lands before this review runs (the preamble's `[gl-` drift check), the expected values must be re-derived. The prompt says so.
- Agent-browser on the free site needs the free stack up, which Appendix A step 1 guarantees. The starter install screen may render either a confirmation or a "theme already configured" state; both are acceptable if the screen is styled and error-free.

## Review rounds

Round 1 (`handoffs/task-creation-review-1.md`, shared with pds-998-1) led to REQUEST_CHANGES ("fix all until recommended approve"). For this task:

- **H1.** Appendix B gives each screen its own criterion. The starter install screen loads only `assets/admin-chrome.css` and is checked for that and its Bitter title. The config editor loads `main-*.css` inside `.sek-editor` and is checked for Tailwind utilities applying. The free build has no `.sek-admin`.
- **H2.** pds-final's generator prompt only reads the phases table; it was authored before the every-row rule. Appendix C now checks pds-final's generator and evaluator prompts and raises a numbered Medium routed to review-fix, which adds the rule. The documentation step only adds the Phase 998 row.
- **H3.** The focus-area-2 "before" build must run before Appendix A step 1, with a `main-*.css` name check after step 8, so the Playwright runs and the browser check never see stale CSS.
- **L4.** The removed-selector sweep paths are wider.
- **L5.** The four prescribed lessons are named.
- **L6.** This prompt overrides the pds-review-full-specific values and rules in the re-run section.
- **L7.** The commit grep is anchored, and S0/E0 come from the final iteration.
- **L9.** The `follow-up.md` bullet goes under Process Notes, after the H1 bullet.
- **L10.** Resolved by keeping the three session-033 closure tokens where they are rather than re-carrying them. go-live's `project-plan.md` flips the go-live and future wp.org-submission tokens at session-033 by name (about line 970; about line 749 cites the go-live token as an origin), so a re-carry would leave go-live flipping dead copies. The product-backlog token's owner is `follow-up.md` § Product backlog. (Round 2's N1 corrected an overstated citation here.) `follow-up.md`'s pointer stays true.
- **Open-marker caveat.** Also added to the documentation prompt.

Round 2 (`handoffs/task-creation-review-2.md`) raised N1-N11. For this task:

- **N1.** The go-live citation is corrected in four places.
- **N2.** The review covers both mandatory env guards and the sanctioned `check-package.mjs` edit.
- **N3.** The pds-final phases-table Medium is signalled as a planned, `.context`-only remediation with no re-review owed, in all four prompts.
- **N5.** The `spec.md` line shift is noted.
- **N8.** Review-fix re-proves all three env routes, and scopes a checker-only change.
- **N10.** The wording now names option (c).
- **N11.** The human-decision list uses the per-screen criteria.

Round 3 (`handoffs/task-creation-review-3.md`) recommended APPROVE: all N1-N11 resolved, 28 of 28 facts true, 0 High, 0 Medium, 4 Low (P1-P4). The maker approved on 2026-10-13. Under the stop rule, the Lows were delivered as `## Reviewer notes (Low)` sections at the end of the affected prompts (pds-998-1 generator: P2; evaluator: P1, P2; pds-998-review review-fix: P3, P4).
