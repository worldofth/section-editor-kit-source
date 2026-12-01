```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "frozen inventory, confounders and residue counts were the baseline for the Sw checks"
tool_friction:
  - pattern: "Token-file builder used the wrong YAML module"
    detail: "`require('yaml')` failed with MODULE_NOT_FOUND; the checker imports `js-yaml`, so I switched to that."
    count: 1
  - pattern: "PCRE2 cannot compile fn-sek"
    detail: "`rg -P` rejects the variable-length lookbehind in `fn-sek`; I relied on the checker's own matcher for that row."
    count: 1
clean_runs:
  - "All gates, the sweep greps, the ZIP extraction and the residue counts ran first time."
suggestions:
  - "Tell the evaluator in the prompt that mapping.yaml loads with js-yaml, and that `fn-sek` cannot be run under rg -P."
```
