# Human Decision — Phase 1 review (audit-remediation)

This step pauses the pipeline for human review of the Phase 1 review report. It runs in the main conversation thread, not as a subagent. The orchestrator reads the review report (`reviews/phase-1-review.md`), presents the findings inline across three sequential decision gates, and writes the human-decision handoff from the human's responses. Complete all three gates before the orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. No closure-phase live-regression sidebar applies — this is a phase review, not a full-spec closure.

---

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 1-Specific Analyses appendix verdicts inline so the human sees them alongside the severity findings: the subprocess zero-residue sweep verdict, the uniform-application audit, the wp-eval scope-boundary check, the container-name decoupling check, and the lesson-fold verification. These appendix verdicts are context for the Decision 1 vote — a failed appendix check (e.g., surviving `execSync` residue, or a missed lesson-fold step) should be reflected as a corresponding Section 1 finding the human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to record the clean pass. Use when there are no Critical/High findings and any remaining items are acceptable as-is.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all" means every severity including Low — do not skip lows unless the human explicitly scopes which severities to address. The human may scope (e.g., "REQUEST_CHANGES: fix H1 and all mediums").
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked `status: failed`. Use for the rare critical case (e.g., the conversion silently broke a spec's WP-CLI setup in a way that data-corrupts the test site).

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which findings), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Note that this phase already performs a lesson fold as part of `ar-1-1`'s deliverable (the `subprocess-injection-via-args-array` weight bump + summary rewrite and the new test-docker-exec lesson) — Decision 2 concerns any *additional* lesson changes the reviewer recommends on top of that, or any correction to how the fold landed.

For each recommendation: **Approve** (apply as written), **Modify** (apply with specified changes), or **Skip**. Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (additions, modifications, selection-guidance updates), or "None". A plausible candidate this phase could surface is a generator-template note about the deliberate "sync-variant-is-correct-for-test-setup" exception to the subprocess discipline, or a sweep-table reinforcement — present whatever the report actually recommends.

For each: **Approve**, **Modify**, or **Skip**. Response format: `T1: Approve` / `T2: Modify — …` / `T3: Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix; APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item in that category regardless of severity. Write the human-decision handoff recording each gate's verdict so review-fix (if it runs) and documentation can consume the recorded scope without re-asking.
