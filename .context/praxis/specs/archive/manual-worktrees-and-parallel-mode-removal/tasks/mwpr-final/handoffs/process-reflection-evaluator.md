```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: mwpr-final
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for deviation check, file-change claim verification, and summary fidelity review"
tool_friction:
  - pattern: "Template file not found at .frameworks/praxis/templates/"
    detail: "Attempted to read evaluator-result.md and process-reflection.md templates at .frameworks/praxis/templates/ — path does not exist. Required a Glob search to locate them under .context/praxis/templates/handoff/ instead."
    count: 1
clean_runs:
  - "All six rg checks returned expected results on first attempt with correct working-directory prefix"
  - "git diff and git status --short returned clean, unambiguous output on first call"
  - "xxd trailing-newline check on both files worked first attempt"
  - "Reading active.yaml and completed.yaml via Read tool returned full file content without pagination"
suggestions:
  - "The evaluator prompt references 'templates/handoff/evaluator-result.md' and 'templates/handoff/process-reflection.md' without specifying the root — clarify the absolute path as '.context/praxis/templates/handoff/' to prevent a mis-prefixed lookup at .frameworks/praxis/templates/"
```
