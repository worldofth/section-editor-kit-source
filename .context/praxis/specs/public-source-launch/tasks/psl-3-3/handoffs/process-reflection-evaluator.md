agent_step: evaluator
predecessor_reads:
  - task_id: "psl-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1; scenario list and expected results were re-run independently"
tool_friction:
  - pattern: "php not on the host"
    detail: "Planned to run the Plugin Check patterns with host php; command not found. Briefly copied a file into the plugin dir (removed straight away), then switched to rg -P with positive controls."
    count: 1
clean_runs:
  - "Phase 1 gates, sandbox up/install-free/scenarios/down all ran first time"
  - "Composing scenario snippets from a shared body plus per-scenario head/tail files"
suggestions:
  - "State in the prompt that the host has no php and that Phase 2 patterns should be run with rg -P (with a positive control), so no file needs staging."
