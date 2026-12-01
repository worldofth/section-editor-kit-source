agent_step: evaluator
predecessor_reads:
  - task_id: "scd-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing read — confounder resolution at orchestrator-control-flow.md:174 required independent verification against surrounding prose"
tool_friction:
  - pattern: "Template format mismatch — evaluator-result template uses YAML code block, not prose"
    detail: "The evaluator-result.md template shows a YAML structure with status/errors/verdict fields. The markdown-only prompt (Phase Sw, P, Q structure) does not map directly onto that YAML schema since there are no mechanical checks. Adapted by using the YAML status block for the not-applicable checks and prose for the phase results."
    count: 1
clean_runs:
  - "Both Phase Sw greps ran first-try with correct output — bare-form zero-hit confirmation and per-file namespaced counts both matched expectations."
  - "git status and git diff --stat confirmed scope containment on first call, no retries needed."
  - "Confounder at orchestrator-control-flow.md:174 located and read with a single offset Read call — context was unambiguous."
  - "All five file diffs reviewed cleanly; the symmetric 65 insertions/65 deletions pattern was immediately confirmatory."
suggestions:
  - "The markdown-only evaluator prompt could note explicitly that the YAML status block in the evaluator-result template should have all mechanical checks set to not-applicable, and that the phase results replace the errors/feedback sections. The current prompt says 'adapts prompt-markdown-only.md' but does not spell out the mapping from phase structure to template fields."
