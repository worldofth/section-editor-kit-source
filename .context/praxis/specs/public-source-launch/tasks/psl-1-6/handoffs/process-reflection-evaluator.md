```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-1-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: absence table, scratch-proof commands, checker design, A1 evidence."
tool_friction:
  - pattern: "rm -rf with a command-substitution target blocked"
    detail: "A cleanup of the mutant scratch dir written as rm -rf $(cat file) was denied by the safety check; re-ran with the literal path printed beforehand."
    count: 1
  - pattern: "Browser seeding needed REST/meta shapes not in the prompt"
    detail: "Had to read RestController.php and list existing globals via wp.apiFetch to learn the create payload, then seed _sek_data via docker cp plus wp eval-file."
    count: 1
clean_runs:
  - "Sequential gates with exit codes read off each command into scratchpad logs."
  - "Scratch proof from the generator's recorded commands; the dist sweep token file built from the checker's own exports."
  - "Checker mutants driven by one node script that writes, runs, quotes and removes each plant."
  - "agent-browser flow with snapshot -i refs and absolute screenshot paths worked first time."
suggestions:
  - "In the evaluator prompt, say to print the literal scratch path and rm it by literal path, never via command substitution."
  - "Give the browser step a seed recipe (create payload for /sek/v1/global-sections, the __global_wrapper__ _sek_data shape) so the evaluator need not rediscover it."
```
