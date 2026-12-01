# Human Decision: Phase 4 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing.

**REQUEST_CHANGES** — Issues need fixing. "Fix all" means every severity level including Low.

**BLOCK** — Critical issues must be resolved immediately.

---

## Decision 2: Lessons

**Present lesson recommendations from the review report here, or "None".**

For each recommendation: Approve, Modify, or Skip.

---

## Decision 3: Template Catalogue

**Present template catalogue recommendations from the review report here, or "None".**

For each recommendation: Approve, Modify, or Skip.

---

## After All Three Decisions

Once all three decisions are made, the orchestrator routes to review-fix if needed.
