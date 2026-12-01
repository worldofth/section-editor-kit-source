```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Multi-file rg commands returning interleaved output"
    detail: "Running rg -n '^## ' across five files in a single for-loop call returns clean per-file blocks with === headers. No friction, but chaining five separate rg calls for the handoff path checks was more readable than a single combined command."
    count: 1
clean_runs:
  - "All five files existed on first ls check — no missing-file discovery loop."
  - "rg -cF and rg -nF commands for all parity checks returned expected counts on first attempt."
  - "wc -l line counts matched handoff claims exactly — no discrepancy investigation needed."
  - "npm run lint exited 0 on first run."
  - "Reading the base evaluator template (prompt-markdown-only.md) and handoff template (evaluator-result.md) before writing output produced a clean result without revision."
suggestions: []
```
