agent_step: generator
predecessor_reads:
  - task_id: "psl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: channel rules, the 11 Plugin Check patterns, the excluded-prefix contract for includes/Updater/, its Coordination notes for psl-3-3"
  - task_id: "psl-3-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration 2 read (latest); vendor-tree and inclusion rules, D1 and D2 deviations; no effect on the updater work"
tool_friction:
  - pattern: "Large Read results truncated"
    detail: "general.md and the lessons index exceeded the Read cap and returned partial views; read only the Boundaries/Output Format section by offset (found via rg -n '^#'), and did not page the lessons index since the four prescribed lesson ids are named in the prompt"
    count: 2
  - pattern: "rg inside the container"
    detail: "one `rg` call piped inside `docker compose exec` failed (rg: not found); reran with grep as the shell-hazards file says"
    count: 1
clean_runs:
  - "Writing the class, test and fixture in one pass; the 66-test file passed on the first run, and php -l was clean for all three PHP files"
  - "A reusable mutant script (cp -p backup, perl \\Q..\\E replace, quote the mutated line, run the one test file, restore, cmp) made ten code-level mutants cheap"
  - "Sandbox scenarios from one PHP template with a scenario placeholder and `bash scripts/pro-sandbox.sh wp eval \"$(cat file)\"`; teardown verified by port probe, docker ps and ss"
  - "git add -N on the three new files was not blocked"
suggestions:
  - "Prompt could state the lesson-index read is satisfied by the task's own `lessons` array, since the index is far over the Read cap (first tool_friction entry)"
  - "The prompt's fixture instruction (case list) did not say whether to add a null-manifest case; a json_decode failure yields null, so a `null -> not-object` case belongs in the shared fixture list"
