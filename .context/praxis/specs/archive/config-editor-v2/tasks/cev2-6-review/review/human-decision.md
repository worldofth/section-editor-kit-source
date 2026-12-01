# Human Decision Prompt — Phase 6 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Medium-severity findings are numerous enough to warrant a fix pass
- Content-type save round-trip or modal sync issues were found

**BLOCK** — Critical issues prevent merging. The most relevant task is marked as failed.

Use when:
- Security vulnerabilities were found
- Data loss or corruption risks exist
- The content-type save flow produces incorrect YAML output

---

## Decision 2: Lesson Recommendations

The review report contains lesson recommendations. Review them below.

**Present lesson recommendations from the review report:**

- New lessons proposed
- Weight adjustments suggested
- Summary rewrites needed
- Deprecation or merge candidates

### Options

**ACCEPT_ALL** — Apply all lesson recommendations as-is.

**ACCEPT_PARTIAL** — Specify which recommendations to apply and which to skip or modify.

**SKIP** — No lesson changes needed at this time.

---

## Decision 3: Template Catalogue Recommendations

The review report contains template catalogue recommendations. Review them below.

**Present template catalogue recommendations from the review report:**

- Template modifications proposed
- New template patterns suggested
- Context file changes recommended

### Options

**ACCEPT_ALL** — Apply all template recommendations.

**ACCEPT_PARTIAL** — Specify which recommendations to apply.

**SKIP** — No template changes needed at this time.

---

## Recording the Decision

After all three decisions, the orchestrator writes a handoff artifact recording:

1. The code findings decision (APPROVE/REQUEST_CHANGES/BLOCK) with rationale
2. The lesson recommendations decision with specifics
3. The template catalogue decision with specifics
4. Any additional instructions for the review-fix step (if REQUEST_CHANGES was chosen)

This handoff is passed to the review-fix step (if it runs) and the documentation step.
