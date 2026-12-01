agent_step: evaluator
predecessor_reads:
  - task_id: "srf-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read in full first — its per-method sweep table, ledger appendix summary, and .pot outcome were used to cross-check the independently-run verification commands rather than trusting the prose."
tool_friction:
  - pattern: "Combined unrelated Bash commands in one call, one failed"
    detail: "Batched a `git diff --stat` check for ConfigFileManagerTest.php with an `rg` probe for a file named ArrayRegistry.php (guessed name, doesn't exist — the trait is used via `use ArrayRegistry;` from a different actual filename). The rg call exited 2 and its error output obscured whether the first command had produced any diff output. Had to re-run the git diff --stat alone to confirm it was genuinely empty."
    count: 1
clean_runs:
  - "Docker preflight (make ps / make up SITE=free / make up SITE=premium / make isAccessible) succeeded first try, stack was already warm from a prior session."
  - "make test, make make-pot, and all rg sweep commands (per-method sweep, old-form call sweep, duplicate-key sweep, memoization sweep) ran clean on first attempt with the exact commands given in the prompt."
  - "Direct git diff reads of Strings.php and the 5 consumer files matched the generator's handoff description exactly — no surprises requiring re-verification."
suggestions:
  - "For friction pattern 1: when a Bash call bundles two independent checks, prefer running them in fully separate tool calls (or separate `;`-joined commands with explicit echo markers before each) so a non-zero exit from one doesn't obscure the output of the other."
