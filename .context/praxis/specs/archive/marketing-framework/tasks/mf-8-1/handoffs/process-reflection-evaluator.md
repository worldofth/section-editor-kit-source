agent_step: evaluator
predecessor_reads:
  - task_id: "mf-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — named the exact source files and line-level anchors to re-verify (Element numbers, gate sentences, cost-table location)"
tool_friction: []
clean_runs:
  - "Read the four permanent SKILL files (marketing, review, marketing-framework, new-cycle) plus capacity-envelope.md in full and cross-checked every quoted excerpt in validation-evidence.md against them line-by-line on the first pass — no re-reads or corrections needed."
  - "Both expected-failure cleanup probes (ls .context/marketing/, ls .context/discovery/subjects/mf8-fixture/) run as standalone (non-&&-chained) commands per the template's explicit warning; both returned the expected 'No such file or directory' on first try."
  - "rg -n '^## |^### ' heading sweep against the deliverable in one call gave a complete structural map (Phase S/P) without needing per-scenario greps."
  - "Portability grep against .frameworks/marketing/ and git diff --stat -- .frameworks/ both ran cleanly and corroborated the vacuous-Po conclusion already implied by git status."
suggestions: []
