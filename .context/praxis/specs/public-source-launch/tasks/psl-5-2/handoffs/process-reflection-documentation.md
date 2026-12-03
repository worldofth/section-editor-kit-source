agent_step: documentation
predecessor_reads:
  - task_id: "psl-5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: Deviations (None), edits, mutants, gates, For psl-5-3 table"
  - task_id: "psl-5-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "load-bearing: verdict pass, 14 of 14 mutants, For psl-5-3 and For psl-5-review lines"
  - task_id: "psl-5-1"
    handoff: "progress/session-034.md"
    notes: "the register (last_session was 34): open notes to close and re-carry"
tool_friction:
  - pattern: "Unbounded note sweep over progress/ and spec.md"
    detail: "The first Step 3d command followed the prompt (rg over progress/ and spec.md for every open or closed note). It returned about 140 KB, was persisted to a file, and showed only a 2 KB preview. I re-ran the bounded form against session-034 (rg -o for state and tag only) and then read full lines by number. One wasted call."
    count: 1
clean_runs:
  - "Read of shell-hazards.md, standard.md and both handoff templates in one parallel batch before the first Bash call."
  - "Edit on four note copies across three session files after a ranged Read of each, with no read-before-edit failures."
  - "Mandatory read-backs of tasks/index.yaml (status passed, next_task psl-5-3) and the progress index landed on the first try."
suggestions:
  - "The psl-5-2 prompt's Step 3d sweep (rg over progress and spec.md for open or closed notes) overflows the tool output (about 140 KB). Word it as the bounded form against the newest session, rg -o '^COORDINATION-NOTE \\([^)]*\\): \\[[^]]*\\]' progress/session-<last>.md, as standard.md already says."
