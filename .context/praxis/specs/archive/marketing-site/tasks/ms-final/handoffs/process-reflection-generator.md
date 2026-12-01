agent_step: generator
predecessor_reads:
  - task_id: "ms-review-full"
    handoff: "handoffs/human-decision-result-1.md, handoffs/review-fix-result-1.md, handoffs/documentation-result-1.md"
    notes: "load-bearing for the verdict sequence (REQUEST_CHANGES then fix all), A5 terminal state, follow-up.md existence, and the reconciled deviation reading"
tool_friction:
  - pattern: "Oversized Read result for lessons/index.yaml and tasks/index.yaml"
    detail: "The lessons index read was truncated at 318 of 527 lines, and a combined bash output of tasks/index.yaml hit the persisted-output cap. Neither lesson tail nor the per-task rows were needed for a YAML-only closure, so I did not page further; I used targeted sed/rg on the meta block instead."
    count: 2
clean_runs:
  - "Edit of active.yaml removed the exact entry text on the first try after a Read in the same session."
  - "Appending the completed.yaml entry with a heredoc and then yaml.safe_load-parsing both files confirmed structure and key order immediately."
  - "git diff --numstat on active.yaml (0 insertions, 15 deletions) proved the surviving entry untouched without a field comparison."
suggestions:
  - "Prompt could name tasks/index.yaml lines 1-37 as the place for meta.deviation_tracking, and Appendix G of full-spec-review.md as the source for gate figures, to avoid broad reads."
