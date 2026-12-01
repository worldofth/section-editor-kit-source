```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-6"
    handoff: "handoffs/execute-result-1.md"
    notes: "load-bearing: header lines, the 7 chapter corrections and D1"
  - task_id: "psl-3-6"
    handoff: "handoffs/verify-result-1.md"
    notes: "a4_live_fetch and a7_migration lines fed the AVL rows"
  - task_id: "psl-3-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "Deviations None; the For psl-3-review lines were discharged by the run"
  - task_id: "psl-3-6"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "reference values"
tool_friction:
  - pattern: "zsh does not word-split a stored string in a for loop"
    detail: "A loop over 'file line' pairs with set -- $spec failed with 'No such file or directory' on the first try of the diagram-note flip; rewrote it as a small function called per pair (shell-hazards 2)."
    count: 1
  - pattern: "First flip wrote a malformed state token"
    detail: "The first diagram-note flip wrote '(closed: psl-3-6, from X) [' without the colon after the parenthesis, but the loop had skipped every line, so nothing landed; the corrected function wrote '): ['. No file needed repair."
    count: 1
  - pattern: "Large persisted outputs"
    detail: "The full coordination-note sweep (218 lines) and the diagram changelog (about 39 KB) exceeded the output cap; I re-ran with cut and sed ranges and read the diagram fence with the Read tool by offset."
    count: 2
  - pattern: "Edit to tasks/index.yaml accepted after only a partial read"
    detail: "I edited tasks/index.yaml without a full Read of the file; the edits landed and the python read-back confirmed them, but the standard template asks for a Read first."
    count: 1
clean_runs:
  - "Writing session-023.md first and appending the 20 re-carried tokens from a generated file kept every token verbatim; the anchored self-grep returned 28 on the first run (8 fresh + 20 re-carried)."
  - "The 15 inbound flips and 3 diagram-note flips each guarded with an rg check that the target line was an open note, so no wrong line could be rewritten."
suggestions:
  - "The documentation prompt could state the README's unrun_blocks rule next to the prompt's 'remove every letter the run followed' wording: the two disagree when a run's own correction changes a command (here D, F and N), and the step has to choose."
  - "When the diagram redraw is owed, say in the prompt that a prior [psl-3-1, psl-3-2, re-carried → psl-3-review] note closes with it, so the closure is expected rather than a judgement call."
```
