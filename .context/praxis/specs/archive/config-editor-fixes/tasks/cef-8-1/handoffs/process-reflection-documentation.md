```yaml
agent_step: documentation
tool_friction:
  - pattern: "Index field reconciliation across multiple files"
    detail: "The task index, progress index, and session file contain interconnected state (task status, phase tracking, next_task, total_sessions). Required coordinated reads of both index files and the audit deliverable to understand the full context before making edits. Each edit required understanding the downstream implications (e.g., updating next_task depends on knowing all task statuses and dependencies)."
    count: 1

clean_runs:
  - "Session file creation — straightforward write of markdown following the standard template with no retries or false starts"
  - "Progress index edit — two sequential Edit calls that appended a new session entry without friction"
  - "Task index status update — single Edit call to change cef-8-1 status from pending to passed and clear last_failure_reason"

suggestions:
  - "For audit tasks with multi-iteration workflows, add explicit guidance on when to use standard vs deviation session type. The prompt says 'downgrade to standard if no deviations AND Out-of-Scope Observations is minimal', but the distinction between iteration 1's initial deviations (multi-session process issue) and iteration 2's clean state (editorial fixes only) could be clarified with an example."
```
