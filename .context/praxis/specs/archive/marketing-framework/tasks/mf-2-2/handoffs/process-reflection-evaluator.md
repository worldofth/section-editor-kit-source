agent_step: evaluator
predecessor_reads:
  - task_id: "mf-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Iteration 1; read in full before any verification to get the per-framework lens/count table and self-check commands to replay."
tool_friction:
  - pattern: "Context-window overreach on `rg -A N` lens-extraction greps"
    detail: "Building an independent lens-reconciliation script, an initial `-A 12` window after `^## Coverage map` was wide enough to spill into the following `## Facilitator notes` prose for three frameworks (objective-setting, tactical-mandate, kpi-definition), picking up unrelated inline-code terms (`none`, `assumption`, `first-quarterly`, `check`) as false-positive extra lens ids. Re-ran with a tighter `-A 10` window scoped to just the Coverage-map bullets and confirmed all three frameworks actually reconcile cleanly at 5 lenses each — the false positives were a grep-window artefact, not a real drift."
    count: 1
  - pattern: "rg -n context-line prefix mismatch"
    detail: "First lens-diff attempt piped `rg -n` output (which uses `N:` for match lines but `N-` for context lines) into a second `rg -o` expecting a `N:` prefix on every line; context lines silently dropped, producing empty diffs across all nine frameworks. Switched to `rg -A N` without `-n` and extracted backtick spans directly, which fixed it."
    count: 1
clean_runs:
  - "All three Phase Po anti-pattern greps (project-identifier, sek, tooling/docker) returned clean zero-hit sweeps on the first try, `SWEEP_DONE exit=1` as expected."
  - "Structural greps (underscored-variant anti-grep, H2-spine count, frontmatter sweep) all matched expectations on the first run with no retries."
  - "Reading the nine definition files' `## Coverage map` sections directly (rather than trusting the handoff's restated lens lists) caught nothing wrong but was cheap insurance and matched the task prompt's explicit instruction to treat definitions as authoritative."
suggestions:
  - "For future lens-reconciliation sub-checks, prescribe the tighter `-A 10`-or-less window (or an explicit stop-at-next-H2 pattern) in the evaluator prompt itself, since coverage-map blocks in this project's framework definitions run 4-5 bullets and the following `## Facilitator notes` section reliably contains other backtick-wrapped inline-code terms that collide with a wider window."
