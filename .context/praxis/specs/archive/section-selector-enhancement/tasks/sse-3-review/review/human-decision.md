# Human Review Decision

This step is a human-in-the-loop gate. The orchestrator pauses for human input — no agent executes this step.

## Instructions

Read the review report produced by the previous step. The report is available as a handoff artifact from the `review` step.

Choose one of the following actions:

### APPROVE

The reviewed phase or spec passes review. No further action needed. The orchestrator marks the review task as passed and continues to the next work item.

### REQUEST_CHANGES

Issues identified in the review need fixing. The orchestrator proceeds to the `review-fix` step, which will present the findings for scoping and execute remediation (either inline or by creating follow-up tasks).

### BLOCK

Critical issues that require human intervention beyond automated remediation. The orchestrator marks the most relevant task as `failed` in the tasks index. The human must manually resolve the blocking issue before the review can proceed.

## Decision Criteria

- **APPROVE** when the review report contains no findings, or only informational observations with no actionable issues.
- **REQUEST_CHANGES** when the review report contains findings at any severity level (Critical, High, Medium, or Low) that warrant remediation.
- **BLOCK** when a finding reveals a fundamental design flaw, security vulnerability, or architectural issue that cannot be addressed through the standard review-fix workflow.
