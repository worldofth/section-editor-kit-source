agent_step: evaluator
predecessor_reads:
  - task_id: "pds-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "generator handoff for iteration 1; claims spot-checked against fresh runs"
tool_friction:
  - pattern: "Colourised ls / alias pollution in output"
    detail: "ls printed ANSI codes and an ls-in-subshell path glitch broke one php -l loop; reran with `command ls`"
    count: 2
  - pattern: "Ambiguous container name"
    detail: "`docker ps | rg php_cli` matched both premium and free containers, so docker exec failed once"
    count: 1
  - pattern: "sort -c false positive"
    detail: "Byte-sorted check on raw zip names flagged the dir-slash ordering; had to inspect the script's sort key"
    count: 1
clean_runs:
  - "Both package runs, hash comparison, type-check, lint, comm set comparison and classmap cross-check worked first time"
suggestions:
  - "Prompt should say to use `command ls` and name the free container sek_free_php_cli explicitly, and that the zip order is byte-sorted on slash-less paths."
