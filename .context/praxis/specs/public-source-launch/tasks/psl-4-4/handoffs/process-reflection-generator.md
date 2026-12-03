agent_step: generator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "D1 (jobs ignore lines kept) read for the derived .gitignore"
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-3.md"
    notes: "D1/D2 read; latest iteration carries the real-run values"
  - task_id: "psl-4-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Deviations None; session-031 notes carried the HTTP 618 flake and the rehearsal-values warning"
tool_friction:
  - pattern: "Record lookup printed values the task said to cite by reference"
    detail: "The rg that confirmed the header keys in the gl-6-1 and gl-7-2 records printed the noreply email, key path and user name to the tool output; the result file does not copy them, but the verification should have used `rg -c` to confirm key presence only."
    count: 1
  - pattern: "Truncated lessons index read"
    detail: "The lessons index read was cut at line 270 of 677 (cap); I did not page further because the task's lessons are named in the prompt and none needed the index."
    count: 1
clean_runs:
  - "Dry run and rehearsal each passed first time, with identical values; the HTTP 618 flake did not recur."
  - "Writing the script and both result files with the Write tool, with counted outputs sent to files first, hit no shell hazard."
suggestions:
  - "In the prompt's Step 2, say to confirm the header keys with `rg -c '^<key>:'` so no value reaches the tool output."
