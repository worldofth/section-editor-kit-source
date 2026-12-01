agent_step: evaluator
predecessor_reads:
  - task_id: "psl-4-2b"
    handoff: "handoffs/generator-result-2.md"
    notes: "latest generator iteration; iteration 1 evidence carried forward inside it"
tool_friction:
  - pattern: "curl without -L on a redirecting URL"
    detail: "Refetch of picsum.photos/id/<id>/800/600.jpg wrote an empty file because picsum redirects; cmp reported EOF on the empty file. Rerun with -L succeeded."
    count: 1
clean_runs:
  - "Shell-hazards read with the Read tool before the first Bash call; no zsh pitfalls hit."
  - "Batched git diff, status, info, cmp and file checks in one Bash call; yaml parse via node js-yaml worked first time."
  - "Vitest, check:prefix and make test logged to files, then tail/rg, with exit codes captured."
suggestions:
  - "Check 2 of the evaluator prompt should say `curl -sSL` (follow redirects) for the source_url refetch."
