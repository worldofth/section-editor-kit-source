agent_step: evaluator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Header lines re-derived, not trusted; iteration 1's record was not needed because iteration 2 restates everything."
tool_friction:
  - pattern: "Hand-written scratch scripts for the independent reconciliation and the mutation set"
    detail: "Both needed a new node script (classifier from D12, scratch-repo driver around run()); written correctly first time, but the prompt gives no example of how to call the module's run() with injected repoRoot/manifestPath/tmpRoot, so I read the exports and the header first."
    count: 2
  - pattern: "zsh glob miss on cleanup"
    detail: "`ls -d /tmp/export-source-*` after deletion printed `no matches found` (zsh nomatch), which is the wanted result but reads like an error."
    count: 1
clean_runs:
  - "Shell-hazards file read with the Read tool before the first Bash call; no `=====` separators, no string-held commands."
  - "Every long output went to a scratch file first; no pipeline ended in head under pipefail for a gate."
  - "Overlay, throwaway repo, npm ci, check:prefix and the suite in the kept stage ran first time."
suggestions:
  - "Name `run(argv, { repoRoot, manifestPath, tmpRoot, reportPath, out, err })` in the evaluator prompt's 2h so the mutation driver does not need a read of the module first."
  - "Say in 2e3 that the clone's `status --ignored` has to be read before `npm ci`, since npm and the suite then add ignored build outputs."
