agent_step: evaluator
predecessor_reads:
  - task_id: "rsh-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "sole predecessor read; the generator's self-reported completed.yaml entry was independently re-verified against the live files rather than trusted"
tool_friction:
  - pattern: "Large completed.yaml exceeds single-Read token cap"
    detail: "Initial Read of completed.yaml (1727 lines) returned a truncated partial view (lines 1-779, capped at 25000 tokens); a follow-up Read with offset=780 still exceeded the 25000-token cap on the remaining 947 lines and had to be re-split with an explicit limit=500."
    count: 2
clean_runs:
  - "git status / git diff --stat / git diff on active.yaml and completed.yaml all worked first try and gave a clean pure-append picture"
  - "python3 -c 'import yaml...' one-liner for dual-file YAML parse + structural spot-checks (specs list, last entry name/keys) worked first try"
  - "rg -n '^- name:' completed.yaml was an efficient way to locate the recent-sibling entries' line ranges for Phase P comparison without re-reading the whole file"
suggestions:
  - "For future evaluator tasks against completed.yaml (which will keep growing), the rg -n '^- name:' index-then-Read-by-offset pattern used here is the efficient default — could be noted directly in the evaluator prompt to save a discovery step next time."
