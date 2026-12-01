agent_step: review
predecessor_reads:
  - task_id: "qfb-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 passing handoff — the actual delivered escape mechanism (filesystem swap) and the deviation set; iter-1 read via evaluator-result-1 context only."
  - task_id: "qfb-4-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Load-bearing for the idempotence-claim reconciliation in M1 — the 'ran twice, zero diff' record was cross-checked against qfb-4-2's contradicting live control."
  - task_id: "qfb-4-2"
    handoff: "generator/validation-evidence.md"
    notes: "Layer-1 behavioural evidence reconciled in Appendix A and the source of the M1 failure reproduction."
tool_friction:
  - pattern: "Spec-local lessons directory absent; lessons live at a shared root"
    detail: "The review template's Context Loading step 7 points at `{spec}/lessons/`, but this spec has no local lessons dir — the corpus is at `.context/praxis/lessons/index.yaml`. A find sweep resolved it in one extra call. Not a blocker, but the template's path assumption does not hold for this project's shared-lessons layout."
    count: 1
clean_runs:
  - "Background type-check + lint + test dispatch (three commands, run_in_background) completed cleanly while source-reading proceeded — results matched both evaluator records exactly, no re-run needed."
  - "The independent subprocess-forbidden-pattern sweep and the Impeccable heuristic-threshold cross-check (rg against node_modules/impeccable source) both landed first-try and confirmed zero divergence."
suggestions:
  - "The phase-review template's Context Loading step 7 (`Read lessons/index.yaml`) should note that lessons may live at a shared praxis root rather than a spec-local directory, so the reviewer resolves the path by search rather than assuming the spec-local path exists."
