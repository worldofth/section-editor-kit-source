agent_step: evaluator
predecessor_reads:
  - task_id: "psl-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: the in-process stratum script, the prefix-before list and the claimed gate outputs were re-run against it"
tool_friction:
  - pattern: "Mutant copy lost vitest dist"
    detail: "rsync with --exclude dist dropped node_modules/vitest/dist, so the first four test runs printed nothing (the rg filter hid the ERR_MODULE_NOT_FOUND). Re-copied node_modules with cp -a and the runs worked."
    count: 1
  - pattern: "Filtered test output hid a failed run"
    detail: "Piping vitest through rg for totals gave empty output for baseline and all mutants; only a bare tail exposed the crash. A baseline run that prints no totals line should be treated as a setup failure at once."
    count: 1
clean_runs:
  - "Reading shell-hazards.md with the Read tool before the first Bash call; no zsh alias or separator problems."
  - "Gate runs written as sequential commands with logs in one mktemp dir and exit codes echoed per command."
  - "Building HEAD from git archive plus cp -a node_modules gave a clean route comparison first time."
suggestions:
  - "In the mutant step of the prompt, say to copy node_modules with cp -a (not rsync with a dist exclude) and to require the baseline run in the copy to print its totals line before any mutant runs."
