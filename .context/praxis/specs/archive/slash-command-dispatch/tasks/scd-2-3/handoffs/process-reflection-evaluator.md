agent_step: evaluator
predecessor_reads:
  - task_id: "scd-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for P0 substitution-table enumeration check and acceptance-reasoning review."
tool_friction:
  - pattern: "rg exit-code 1 interpreted as tool error by parallel call"
    detail: "First attempt ran two Bash calls in parallel; when rg returned exit code 1 (zero matches — expected result), the shell exited non-zero and the sibling parallel call was cancelled with 'Cancelled: parallel tool call errored'. Had to rerun each sentinel sequentially."
    count: 1
clean_runs:
  - "Reading both routes.md files via Read tool — both loaded in a single parallel pair, no retries needed."
  - "git diff commands — both executed cleanly, single call each, diff output unambiguous."
  - "Evaluator result handoff written in a single Write call with no retries."
suggestions:
  - "For the rg-exit-code-1 friction: consider noting in evaluator prompts that 'zero hits' greps should be run sequentially (not in parallel) or with `; true` appended to prevent non-zero exit from cancelling sibling calls."
