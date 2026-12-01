```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-4-2a"
    handoff: "handoffs/generator-result-1.md"
    notes: "read for the recorded base version and file dispositions; both re-derived independently"
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "decision item 3 only"
tool_friction:
  - pattern: "rm -rf of a $(cat file) path blocked by the safety check"
    detail: "My combined verification command ended with rm -rf on a command-substitution path, so the whole call was denied and none of its checks ran. I re-ran the checks without the removal and removed the scratch dir by literal path afterwards."
    count: 1
clean_runs:
  - "Read shell-hazards.md with the Read tool before the first Bash call; no zsh or alias problems."
  - "npm pack of three versions, then a per-file diff loop, in a single call."
suggestions:
  - "In the evaluator prompt, say to print the scratch dir path first and remove it by literal path, not through a command substitution, so the removal is not blocked."
```
