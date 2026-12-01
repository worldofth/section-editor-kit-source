agent_step: evaluator
predecessor_reads:
  - task_id: "mf-6-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — load-bearing for Phase A's two-pass acceptance audit"
tool_friction:
  - pattern: "Chained Bash command aborted mid-sequence on expected non-zero exit"
    detail: "The Phase S combined command (S1 ls && S2 git status && S3 .context/marketing probe && ...) used `&&` chaining; S3's `ls .context/marketing/` correctly returns exit code 2 (expected — the directory should not exist), which halted the chain before S4–S7 ran. Had to re-run S4–S7 as a separate call."
    count: 1
clean_runs:
  - "All `rg -F` verbatim/anti-pattern greps against the deliverable returned exit codes cleanly distinguishing hit-count vs zero-hit without needing `-c` disambiguation tricks."
  - "Reading init SKILL.md File 13/File 3/File 7 sections by line offset (located via a prior `rg -n 'File 13|File 3\\b|...'` heading search) was faster than reading the whole 934-line file."
  - "The donor (`synthesise-system`), `new-cycle`, and `review` SKILLs were each read in full in one call and provided direct byte-level comparison text for Phase P/Q without needing further greps."
suggestions:
  - "Task-authoring prompts that combine an expected-non-zero-exit structural probe (the `.context/marketing/` absence check) with subsequent checks in one `&&`-chained Bash command should either isolate the expected-failure probe into its own command or note explicitly that the chain will halt there — avoids a wasted turn re-running the remainder."
