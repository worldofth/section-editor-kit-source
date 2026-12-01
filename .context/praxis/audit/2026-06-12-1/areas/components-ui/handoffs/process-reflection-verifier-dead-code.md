```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "audit-2026-06-12-1-finder-dead-code"
    handoff: "areas/components-ui/handoffs/finder-dead-code.md"
    notes: "Primary input — 14 findings read in full before any source file examination"
tool_friction:
  - pattern: "rg tsx file-type unrecognized"
    detail: "First rg run used '--type ts --type tsx' which failed with 'unrecognized file type: tsx'. rg does not register tsx as a named file type; corrected to '-g *.tsx' glob pattern. Required one retry per affected command."
    count: 3
clean_runs:
  - "LSP findReferences loaded via ToolSearch on first attempt and all 14 re-runs succeeded without retries."
  - "All source file Reads succeeded on first attempt; batching independent reads reduced round-trips."
  - "tsc --noUnusedLocals re-run produced no output on first invocation, confirming the finder's Command 2 result cleanly."
  - "rg workspace-wide symbol searches (after correcting --type tsx to -g '*.tsx') all returned expected empty output on first try."
suggestions:
  - "Add a note to the audit-verifier template (or the dead-code category entry) that rg does not support '--type tsx' and that the correct glob is '-g *.tsx'. This would prevent the tsx file-type friction pattern on first attempt."
```
