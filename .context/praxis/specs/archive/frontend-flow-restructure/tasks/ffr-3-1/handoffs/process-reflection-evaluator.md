agent_step: evaluator
predecessor_reads:
  - task_id: "ffr-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — supplied the new key names (child-references, render-link) needed to build the paired-grep key list, and the per-key/per-form reconcile tables re-derived independently in Phase P and Phase E."
tool_friction:
  - pattern: "Evaluator prompt's suggested Phase P anchor-check grep pattern returned a false zero"
    detail: "`rg -n 'anchored|any drift is a finding'` returned zero hits in all six sources even though every source correctly carries the anchor-split statement. The sources use 'anchor to' (not 'anchored') and 'any drift across the six sources is a finding' (not the bare substring 'any drift is a finding'). Recovered with a broader case-insensitive `rg -ni 'anchor|drift is a finding'`, which surfaced the statement in all six sources."
    count: 1
clean_runs:
  - "Six-source paired-grep re-run for all 13 keys matched the generator's Acceptance Reasoning table exactly, count-for-count, on first execution."
  - "Phase E inventory-independent distinct-key enumeration (rg -oI over the three YAML-key sources) matched the generator's 17-row reconcile table exactly, form-for-form, on first execution."
  - "YAML parse of pin-meta.yaml (python3 + yaml.safe_load) confirmed eight top-level keys in order with no friction."
  - "Phase Po portability grep on the two pin templates returned zero hits cleanly."
suggestions:
  - "Correct the Phase P anchor-check grep pattern in evaluator/prompt.md (and the template it was derived from) from `'anchored|any drift is a finding'` to something like `'anchor to|any drift across the six sources is a finding'` (or a looser `rg -ni 'anchor|drift'`) so future six-source parity audits don't chase a phantom zero-hit finding that the qualitative re-read then has to dismiss."
