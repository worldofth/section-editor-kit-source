agent_step: evaluator
iteration: 2
predecessor_reads:
  - task_id: "psl-3-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration 2 generator handoff (F1 fix); claims verified live"
  - task_id: "psl-3-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "my iteration-1 result, to scope what could be skipped"
tool_friction:
  - pattern: "Proving 'only one file changed since iteration 1' without a commit between iterations"
    detail: "The working tree is uncommitted, so git diff cannot separate iteration 1 from 2; used file mtimes versus evaluator-result-1.md plus unchanged ZIP sha256s instead"
    count: 1
clean_runs:
  - "3 full suites, 10 isolated runs and 4 CPU-loaded isolated runs, each with output logged to a file and rg'd for the error strings"
  - "release:free once; both ZIP shas compared to psl-3-1 in one pass"
suggestions:
  - "Evaluator prompt for retries: say that the mtime-versus-previous-result check is an accepted way to scope the re-run when nothing is committed between iterations."
  - "For an intermittent-failure fix, the prompt could allow a negative control (run the old test from `git show` in the scratch dir) so absence of the error is not the only evidence."
