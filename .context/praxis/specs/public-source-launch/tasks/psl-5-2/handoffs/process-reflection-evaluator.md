agent_step: evaluator
predecessor_reads:
  - task_id: "psl-5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the change set, mutant list and psl-5-3 needle"
tool_friction:
  - pattern: "Mutant that produced a build error instead of an assertion trip"
    detail: "M4 inserted a stray </footer> before the anchor; the Astro build failed and vitest reported a collection failure with all tests skipped. Had to redo it as a proper move (delete line, re-add after </footer>)."
    count: 1
clean_runs:
  - "Gates run from one scratch script in run_in_background writing exit codes to files; no lost output"
  - "perl \\Q..\\E mutant harness with backup/restore across 14 runs left the real trees untouched"
suggestions:
  - "Prompt could say a mutant must leave the build valid; a build failure is not a tripped assertion"
