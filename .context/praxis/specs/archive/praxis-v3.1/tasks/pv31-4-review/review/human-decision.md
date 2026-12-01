# Human Decision Prompt

This step pauses the pipeline for human review. The orchestrator presents the review report and waits for a decision.

## Instructions

Read the review report produced by the previous step. Choose one of the following actions:

### APPROVE

The review findings are acceptable. No remediation is needed. The pipeline continues to the next phase or completes.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

### REQUEST_CHANGES

Issues need to be fixed before proceeding. The pipeline continues to the review-fix step.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate
- The review identified issues that would compound in later phases

### BLOCK

Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found
- Architectural problems undermine the spec's goals
- Data loss risks or authentication bypass issues exist

## Response Format

Reply with one of:
- `APPROVE` -- optionally with a brief rationale
- `REQUEST_CHANGES` -- optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` -- with a brief explanation of what must be resolved
