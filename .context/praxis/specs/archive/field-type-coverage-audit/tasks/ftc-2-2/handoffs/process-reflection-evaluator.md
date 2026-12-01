agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing read — the generator's Acceptance Reasoning section named structural claims that Phase E verifies (block boundaries, KEEP region survival, diff scope, pointer resolution, summary fidelity)"
tool_friction:
  - pattern: "Write tool truncated mid-file on first attempt"
    detail: "First Write call for evaluator-result-1.md was cut off mid-content at the E1 diff stat block; the file was created but incomplete. Had to use a second Write call to overwrite with a truncated version, then an Edit call to append the remainder. Required three tool calls where one should have sufficed."
    count: 1
clean_runs:
  - "All Bash verification commands (rg -F checks, git diff, git status --short, ls) ran first-time without flags or retries"
  - "Reading the evaluator prompt and generator handoff in parallel before beginning — no context gaps during phases"
  - "E3 diagram H2 check: rg -n '^## ' on the diagram returned clean output immediately; mapping to summary clauses was unambiguous"
suggestions:
  - "For large handoff files, break the Write into two steps: Write the structural skeleton first, then Edit to fill in evidence blocks. This avoids the truncation risk on the single large Write that includes verbatim diff output."
