```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "read in full for the D1 and D2 lines and the iteration-1 notes; the Deviations union needed both iterations"
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "load-bearing: it withdraws D2, carries the final numbers, and holds the For psl-4-2/4-3/4-review notes"
  - task_id: "psl-4-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "verdict and independent reproduction"
  - task_id: "psl-4-1a"
    handoff: "progress/session-025.md"
    notes: "the newest coordination register, not session-024 as the prompt said; its lines were the re-carry source"
tool_friction:
  - pattern: "Prompt names an outdated register file"
    detail: "The prompt said the newest register was session-024.md and pointed the flip at session-024.md:91, but psl-4-1a's session-025 had since been written and re-carried the whole register, with the psl-1-6 note at session-025.md:80 and a new [psl-4-1a -> psl-4-1] inbound note at :66. I found it only because the inbound sweep (rg -F '-> psl-4-1]' over progress/) listed session-025. I ran the register sweep over both sessions and flipped the psl-1-6 note in both files."
    count: 1
  - pattern: "deviation.md exceeds one Read"
    detail: "The first Read of deviation.md was truncated at line 370 of 483 by the token cap, so I needed a second ranged Read (offset 371). The standard.md pointer suggests offset 302 for the second half, but that split no longer fits the cap."
    count: 1
  - pattern: "Ambiguous D2 disposition"
    detail: "The template has no shape for a deviation that iteration 1 recorded and iteration 2 withdrew. I recorded D2 as an uncounted entry with a notes line so the audit trail keeps it, and flagged the choice in the handoff."
    count: 1
clean_runs:
  - "Writing session-026 before registering it in progress/index.yaml, then reading back both indexes and parsing them with python yaml, worked first time."
  - "tasks_with_deviations was derived with the template's python command rather than hand-appended, and matched the edit."
  - "Self-grep of the open tokens returned 24 on the first run, equal to the 24 carried."
suggestions:
  - "Task-creation prompts that cite a register by session number and line should say 'or the newest session if a later one exists' (or give the sweep command only), because a sibling task inserted mid-pipeline (psl-4-1a) moves the newest register."
  - "Add one sentence to documentation/deviation.md Step 4 on a deviation withdrawn by a later generator iteration: record it with budget_counted false and a notes line, or omit it, so the step does not have to decide."
  - "Update the two-range Read advice in standard.md's runtime switch: the 301/302 split now truncates at about line 370."
```
