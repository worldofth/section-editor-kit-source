---

## Iteration 2

**`rg -F` with `|` as OR operator**: The evaluator prompt specifies `rg -v -F '"target-missing"|"target-is-array"|"source-missing"'` as the gate for invalid reason values. In practice, `-F` (fixed-string mode) treats `|` as a literal pipe character, not regex alternation — the command returned unexpected output. Workaround: piped through successive `rg -v` calls per sentinel. The gate passed correctly but required one extra step. The prompt should use plain regex mode for multi-pattern negative filters.

**No other friction in iteration 2**: `jq`, `rg`, and all three `npm run` commands executed cleanly on first attempt.

---

## Iteration 1

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Iteration 1 generator result; confirmed node:fs/__dirname pattern and stash-test need"
tool_friction:
  - pattern: "Template path resolution failure"
    detail: "Prompt referenced 'templates/handoff/evaluator-result.md' without a base path. Two Read attempts failed (path guessed as repo root then as praxis root). Required a find command to locate the file at .context/praxis/templates/handoff/evaluator-result.md."
    count: 2
clean_runs:
  - "type-check / lint / test ran in correct order; all outputs captured on first attempt"
  - "git stash + stash pop for baseline-failure triage worked cleanly with no state leakage"
  - "jq case-count gate confirmed 15 cases on first call"
  - "tsconfig inspection (tsconfig.app.json, tsconfig.node.json) located the root cause of type errors on first read"
suggestions:
  - "The evaluator prompt references 'templates/handoff/evaluator-result.md' and 'templates/handoff/process-reflection.md' without specifying the base path. Prepend the full path '.context/praxis/templates/handoff/' so agents can Read them directly without a discovery step."
```
