```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Deviations only; confirms build/<channel>/ paths"
  - task_id: "psl-3-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration 2 read; allowlist pointer and bootstrap.test.tsx deviations"
  - task_id: "psl-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "None"
  - task_id: "psl-3-4"
    handoff: "handoffs/generator-result-4.md"
    notes: "latest iteration; carried D1; the open notes in progress/session-019 to 022 carried the Block F and N Lows"
  - task_id: "psl-3-4a"
    handoff: "handoffs/generator-result-1.md"
    notes: "None"
  - task_id: "psl-3-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "None; session-022 notes gave the committed-tree sha guidance"
tool_friction:
  - pattern: "Read of the lessons index truncated at 25000 tokens"
    detail: "The lessons index and the chapter each came back as a partial view. I read the rest of the chapter (Blocks N to P) with offset; the lessons index was not paged further because the prompt's lesson list was explicit and the task applies them mechanically."
    count: 2
  - pattern: "Prompt count differs from live count"
    detail: "The prompt gave 11 commits for Block D's pathspec at task creation; the live count at HEAD was 14 (psl-3-4a and psl-3-5 touched src/). I recorded the live numbers and said why."
    count: 1
clean_runs:
  - "The rehearsal script passed on the first run and was byte-identical on the second (scratch path masked)."
  - "Classifying 333 candidates by rule script made 'every candidate in exactly one group' checkable (333 of 333)."
  - "Writing the script as a file and sending each growing output to a file avoided the pipefail early-exit-reader hazard entirely."
suggestions:
  - "State Block D's counts as 'at task creation (HEAD <hash>)' in the prompt, so a moved HEAD reads as expected drift rather than a discrepancy."
```
