agent_step: documentation
predecessor_reads:
  - task_id: "mf-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the session narrative and the deviation record — the generator's per-scenario summary and the AVL-write-routing deviation description were carried forward near-verbatim."
  - task_id: "mf-8-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Load-bearing for the AVL Step 3a audit — the evaluator's Phase Behavioural-S4 groundedness verdict per row (including the one Low finding on A6's citation granularity) directly determined which of the four proposed transitions to land and how to phrase A6's Validation Method."
  - task_id: "mf-8-1"
    handoff: "generator/validation-evidence.md"
    notes: "The sole source for the spec.md AVL write — consumed the '## Assumption Validation Log — proposed transitions' section directly for the Validation Method / Outcome text on A1, A5, A6, A7."
tool_friction:
  - pattern: "Edit tool required a prior Read of spec.md before the first edit call, despite spec.md having been referenced (not fully read) via an earlier rg search."
    detail: "The initial batch of four spec.md Edit calls all failed with 'File has not been read yet' because only an `rg -A 40` search had touched the file, not a Read call. Fixed by issuing a small targeted Read (offset/limit) against spec.md, then retrying the same four Edit calls, which all succeeded on the second attempt."
    count: 1
clean_runs:
  - "All four spec.md AVL row Edits succeeded on the first retry once the file had been Read — old_string matches were unique and unambiguous on the first pass, no iteration needed."
  - "tasks/index.yaml status + next_task + deviations edits, and progress/index.yaml session registration, both landed cleanly in a single Edit call each with no retries."
  - "The mechanical `rg '^\\s*deviations: \\[\\]'` verification check ran cleanly and confirmed mf-8-1 was correctly absent from the empty-deviations-array list on the first check."
suggestions:
  - "For tasks with a Step 3a AVL write, the documentation prompt could note up front that spec.md must be Read (not just grepped) before the first Edit call — this is a one-line addition to the Step 3a instructions that would have avoided the single retry batch here."
