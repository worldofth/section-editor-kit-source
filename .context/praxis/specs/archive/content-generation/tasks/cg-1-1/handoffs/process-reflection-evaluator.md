agent_step: evaluator
predecessor_reads:
  - task_id: "cg-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing — Acceptance Reasoning section supplied the exact field/value name (`type` / `co-authoring`) needed to drive the Phase X grep check; read in full before touching any deliverable file."
tool_friction: []
clean_runs:
  - "`git status` / `git status --porcelain` cleanly scoped the change surface on first call — no retries needed to confirm only the two deliverables plus bookkeeping files changed."
  - "`git diff -U0` on task-folder-schema.md gave a single unambiguous hunk (`@@ -40,0 +41,15 @@`), making scope-containment verification (Phase Q) a one-shot check rather than a manual byte-comparison."
  - "`python3 -c 'import yaml; ...'` YAML-parse check succeeded first try against the new co-authoring-pipeline.yaml file, confirming valid YAML and letting me dump the parsed structure to distinguish it cleanly from review-pipeline.yaml's shape."
  - "`rg -F 'co-authoring'` across both deliverable files in one call gave every hit needed for the cross-source parity check without follow-up greps."
suggestions:
  - "Phase P.1's parenthetical description of the 'richer dialect' ('a pipeline: object with named/typed steps') does not match audit-pipeline.yaml, which the same phase names as a joint exemplar alongside review-pipeline.yaml — audit-pipeline.yaml's pipeline: key is a flat array (same shape as standard-pipeline.yaml), not an object. This required extra investigation (reading all three base templates in full and reasoning about which shape is actually load-bearing for work-next) to determine the check wasn't a literal structural requirement. A future revision of this evaluator prompt could clarify that the operative test is presence of type:/decisions: on steps, not pipeline:-as-mapping-vs-array, to save the next evaluator the same disambiguation work."
