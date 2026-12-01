```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Deviations section read first for the standard/deviation switch; it reads None."
  - task_id: "psl-3-5"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "load-bearing: it corrects the generator's update.json determinism claim"
tool_friction:
  - pattern: "First coordination-note sweep returned 100 KB"
    detail: "I piped `rg ... | rg -v closed` expecting to drop closed lines, but the open pattern matched the whole register across eight sessions; the output was persisted to a file and I re-ran with `-o` to print only the token heads. One wasted Bash call."
    count: 1
  - pattern: "Multi-line record edit through sed"
    detail: "The four in-place note flips and the 23 verbatim re-carries were done with sed and rg (line-addressed, mechanical) rather than the Edit tool, because the lines are 1 to 3 KB each and Edit would need the whole line as old_string. The self-grep counts (4 closed, 26 open) confirmed both."
    count: 1
clean_runs:
  - "Reading session-021 whole made the re-carry mechanical; the open-token self-grep matched 3 new plus 23 carried on the first run"
  - "tasks/index.yaml and progress/index.yaml edits landed first time"
suggestions:
  - "The prompt could say which session file is the newest register to re-carry from (session-021); I found it from the tail of progress/index.yaml."
```
