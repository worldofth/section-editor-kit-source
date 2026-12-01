agent_step: review
predecessor_reads:
  - task_id: "ar-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing — the four-change file list and the 'what stays' enumeration scoped the over-deletion guard and the parity reconciliation."
  - task_id: "ar-3-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Cross-Source Parity Audit matrix (checks A–F) cross-checked against independent re-runs rather than trusted."
  - task_id: "ar-3-1"
    handoff: "handoffs/task-creation-result.md"
    notes: "Task author intent (three silent-break modes) used for the Section 3 Task Design Assessment."
  - task_id: "ar-3-1"
    handoff: "generator/canonical-sources.md"
    notes: "Verbatim PHP failure-key anchor verified against live RestController.php."
tool_friction:
  - pattern: "PIPESTATUS lost through tail (same shape the evaluator hit)"
    detail: >
      Anticipated from the evaluator process reflection — captured every validation exit code by
      redirecting to a scratchpad logfile and reading `$?` directly off the npm/make command, rather
      than piping to tail and reading PIPESTATUS. No re-run needed because the pattern was avoided
      up front; noting it so the friction is attributed once.
    count: 0
  - pattern: "rg not present inside the php-cli container"
    detail: >
      First attempt to filter the in-container PHPUnit --testdox output used `rg`, which is not
      installed in the Docker php-cli image (only available on the host). Re-ran with `grep -iE`.
      One re-run; host-side sweeps used rg as normal per project convention.
    count: 1
clean_runs:
  - "Batched the four context-file reads and the three index/template reads across two parallel Read groups — no re-reads."
  - "All five validation gates (type-check, lint, scoped vitest, build, make test) ran first-try with clean exits; Docker premium stack was already up (make ps confirmed)."
  - "Host-side rg sweeps (residual `sectionPath: Path`, hardcoded `'sectionPath' => []`, pin-sentence -Fc count) matched first time."
  - "git diff over the phase range (a00abd9b..02f6be4a) surfaced all changes; name-status cleanly separated the 10 source files from the .context handoff/index churn."
suggestions:
  - >
    The review prompt could note that `rg` is host-only — when filtering output of a command run
    INSIDE the php-cli container (e.g. PHPUnit --testdox), use `grep` since the container image does
    not ship ripgrep. This mirrors the one re-run and parallels the project CLAUDE.md's host-side
    rg-aliasing note, which does not extend into containers.
