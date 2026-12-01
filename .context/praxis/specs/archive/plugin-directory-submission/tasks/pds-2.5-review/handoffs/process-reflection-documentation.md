```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "pds-2.5-review"
    handoff: "handoffs/review-result-1.md"
    notes: "verdict, counts, sign-off points"
  - task_id: "pds-2.5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "verbatim human responses; orchestrator defaults for two sign-offs"
  - task_id: "pds-2.5-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "load-bearing: register disposition and changed-file list"
tool_friction:
  - pattern: "Register re-carry texts spread across many session files"
    detail: "Twelve open notes had to be gathered from sessions 001, 002, 004, 007, 009, 012, 014 via one rg sweep, then re-typed as line-start tokens; some originals are long, so several were condensed with an 'original token at' pointer."
    count: 1
clean_runs:
  - "Single rg sweep gave the full register; self-grep with ^ anchor confirmed 12."
  - "Write .md then python edit of both YAML indexes, parsed with yaml.safe_load, no retries."
suggestions:
  - "The prompt could pass the open-note list directly (from the review-fix handoff) with full text, so the documentation step need not condense originals."
```
