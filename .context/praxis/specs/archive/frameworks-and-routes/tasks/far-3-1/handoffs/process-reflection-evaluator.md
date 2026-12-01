```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Route entry count discrepancy required manual reconciliation"
    detail: "rg -c returned 14, but the evaluator prompt said 'Expected: exactly 13'. Resolving this required re-reading the route-inventory.md and manually summing the per-group entries (3+2+4+2+2+1 = 14) to confirm the file was correct and the prompt had an authoring error. No tool retry needed, but required extra analytical overhead before ruling on the check."
    count: 1
clean_runs:
  - "Phase A stale-path grep ran first try with zero output — no tuning needed."
  - "All Phase B structural checks (rg for headings, rg -n for ordering, rg for init entry) produced clean, parseable output on first attempt."
  - "head -5 commands for SKILL.md frontmatter spot-checks returned complete frontmatter blocks on first attempt for all four routes checked."
  - "Parallel Read calls for context files (route-inventory.md, templates, generator handoff) all completed without requiring retries."
suggestions:
  - "The evaluator prompt's Phase B check 3 states 'Expected: exactly 13' while simultaneously saying 'The init entry under Bootstrap counts as a route entry'. The inventory contains 13 live routes + init = 14 total. The prompt should say 'Expected: exactly 14' or note that 13 refers to live routes only. This saves the evaluator from spending resolution time on a false alarm."
```
