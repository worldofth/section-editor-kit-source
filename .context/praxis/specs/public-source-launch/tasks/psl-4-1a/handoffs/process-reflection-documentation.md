agent_step: documentation
predecessor_reads:
  - task_id: "psl-4-1a"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read in full; its Deviations section reads None, so standard.md applied"
  - task_id: "psl-4-1a"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read in full; carried its Low finding on the two template hits"
  - task_id: "psl-4-1a"
    handoff: "handoffs/task-creation-result.md"
    notes: "Read in full for the origin and the rejected options"
tool_friction:
  - pattern: "Oversized Bash output from the coordination-note sweeps"
    detail: "The first three sweeps (progress tail, open-note grep, then the combined one) each exceeded the output cap because sessions 006 to 024 carry about 140 open tokens; the real register is only session-024.md:91-117. Needed a fourth call that extracted just the owner tags to see the shape. The prompt's own sweep command is the unfiltered form."
    count: 3
  - pattern: "Mixed cut and truncated persisted output"
    detail: "A multi-command Bash call whose first command was large hid the later commands (task entry, git status) behind the persisted-output notice, so they were re-run."
    count: 2
clean_runs:
  - "Write session first, then Edit both indexes; every Edit landed on the first try after a Read of the exact lines"
  - "Mandatory tasks/index.yaml read-back and the anchored self-grep (19 == 19) matched on the first run"
suggestions:
  - "The documentation prompt's Step 3d sweep could suggest reading only the newest session's open tokens (the newest register) first, since older copies are superseded duplicates; the full-tree sweep is 140+ lines."
