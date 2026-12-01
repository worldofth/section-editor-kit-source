# Human Decision — full-spec review (live-preview-lifecycle)

This step pauses the pipeline for human review of the full-spec review report. It runs in the main
conversation thread, not as a subagent. The orchestrator reads the review report
(`reviews/full-spec-review.md`), presents the findings inline across three sequential decision gates, and
writes the human-decision handoff from the human's responses. Complete all three gates before the
orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact, and
the base template's Closure-Phase Live-Regression Sidebar applies in an expected-clean form (see below).

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the
set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 999-Specific Analyses appendix verdicts inline so the human sees them alongside the
severity findings, since at closure these are the load-bearing checks: the Deferred Follow-ups disposition
(both backlog items — the OPEN `__global_wrapper__` editor-unmount crash and the ACCEPTED A8
`{"fragments":[]}` degradation — durably recorded and honestly stated), the Closure Disposition
faithfulness verdict (the three trajectory-decision summaries checked against their source human-decision
handoffs), the Dual-Write Retroactive Sweep result (phases 1–5 canonical review docs; expected OK), the
gate-set closure at HEAD (TS gates, both builds, both PHPUnit suites, config lint, the four sequential
Playwright specs, both mermaid parses, the FR8 removal sweep, the 8-file marker-coverage count), the
deviation-tracking reconciliation (count 1, lpl-3-1 only; lpl-3-2's three entries pre-approved and
budget-exempt by design), the nine-row AVL closure disposition (A2 and A8 Refined, the rest Confirmed),
and the acceptance-criteria re-walk (each criterion MET / PARTIALLY MET / UNMET with tree-level evidence).
A failed appendix check — a dropped or misrepresented backlog item, a misstated decision arc, a MISSING
canonical review doc, a red gate or failed parse, a wet sweep, a non-terminal AVL row, an UNMET criterion —
should be reflected as a corresponding Section 1 finding the human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to
  record the clean pass. Use when there are no Critical/High findings, both Deferred Follow-ups and all
  three Closure Disposition arcs are honestly recorded, the AVL is terminal across nine rows, the sweeps
  are clean, and the gates are green at HEAD.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all"
  means every severity including Low — do not skip lows unless the human explicitly scopes which
  severities to address. The human may scope (e.g., "REQUEST_CHANGES: correct the AVL cell and the stale
  diagram line").
- **BLOCK** — a fundamental problem undermines the spec's goals and the spec must not close (e.g., a
  closure record that misrepresents a recorded human decision, or live pages emitting preview markup). The
  most relevant task is marked `status: failed`.

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which
findings), or `BLOCK` (with what must be resolved).

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations, or "None". This spec authored or materially
sharpened several lessons across its phases (`protected-seam-for-untestable-global-helper` at Phase 2;
`content-equality-dirty-tracking-neuters-force-refresh` at Phase 3; the `three-outcome-diagnostic-framework`
weight-5 promotion at Phase 3; the theme-bundle extension of
`bundle-rebuild-precondition-for-typescript-regressions` at Phase 4; the `config-enablement`
resolvable-coordinate refinement at Phase 1), so Section 2 may assess whether those weights and summaries
are justified across the full-spec view, as well as recommend any new cross-phase lesson the closure read
surfaced. For each recommendation: **Approve** (apply as written), **Modify** (apply with specified
changes), or **Skip**. Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none:
`No lesson recommendations — proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations, or "None". A full-spec review
aggregates task-design and template-usage patterns across all 14 tasks, and this spec already landed
several catalogue changes at its phase reviews (the frozen-inventory total-migration sub-variant of
`generator/refactor.md`; the evaluator browser-smoke resolvability pre-check and fixture-discovery
guidance; the generator-side mermaid parse self-check in `generator/general.md`; the markdown-only
evaluator's single-trivial-gate Phase 0 clause; the product-documentation-brief catalogue note pointing at
lpl-5-1 as its reference shape). Plausible closure candidates include promoting the product-docs catalogue
note toward a real `generator/product-docs.md` if the review judges a third instance imminent — present
whatever the report actually recommends. For each: **Approve**, **Modify**, or **Skip**. Response format:
`T1: Approve` / `T2: Modify — …` / `T3: Skip`. If none: `No template recommendations — proceeding.`

## Closure-Phase Sidebar: Live-Regression Closure Verification — expected clean

This spec's decisive browser-gate was agent-browser against the live docker sites (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`), so the base template's closure sidebar
applies — but in an expected-clean form. The last full live pass is lpl-4-1's road test across all four
mutation paths; the review report records whether any runtime source changed after that pass (its
"Live-regression closure — evidence status" section, verified via `git log --name-only`). Resolve before
issuing the Decision 1 verdict:

- **If the report confirms no runtime source changed since the road test** — record that as the closure
  evidence and proceed (e.g., "Decision 1 APPROVE — road test covers HEAD; only docs/diagrams/spec-record
  changed since"). This is the expected path.
- **If the report found a post-road-test runtime change** — choose: (a) run a targeted agent-browser
  spot-check of the affected surface now (main-thread, per the agent-browser patterns; rebuild the
  relevant bundle first per `bundle-rebuild-precondition-for-typescript-regressions`, checking the chunk
  that actually contains the changed file — including the Sage theme's own `app-*.js` for theme-JS
  changes) and record the outcome in the Decision 1 rationale; (b) waive with rationale citing existing
  evidence; or (c) BLOCK until the targeted check runs.

Do not silently approve with an unresolved deferral — an unresolved deferral becomes a permanent gap in
the audit trail.

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for
code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix;
APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item in
that category regardless of severity. Write the human-decision handoff recording each gate's verdict — and
the sidebar's resolution path with its rationale — so review-fix (if it runs) and documentation can consume
the recorded scope without re-asking.
