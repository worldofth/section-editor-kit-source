agent_step: verifier
predecessor_reads:
  - task_id: "audit-2026-06-11-1-tests-e2e-inconsistent-patterns-finder"
    handoff: "handoffs/finder-inconsistent-patterns.md"
    notes: "Primary input — read in full before examining any source file, per template Step 1"
tool_friction:
  - pattern: "Pre-filter count discrepancy (try { sites)"
    detail: "Finder reported 96 try { hits across 14 files; verifier re-run returned 111 hits across 20 files. Investigated whether the delta introduced a coverage gap; confirmed it did not affect the findings (all additional hits are structurally non-equivalent contexts). No retry needed but required an extra .catch() scan to close the question."
    count: 1
clean_runs:
  - "Container-name pre-filter re-run (rg for DOCKER_CLI_CONTAINER_*/DOCKER_PREMIUM_CLI/wce_premium_php_cli) matched finder output exactly — four hardcoding files confirmed on first attempt."
  - "execSync scope scan for finding-2 confirmed all cited file/line claims on first read of each source file."
  - "All source file reads located cited code within ±5 lines of the claimed line numbers — no hunting required."
  - "Existing process-reflection file detection via ls handoffs/ resolved the naming conflict (verifier vs generator prefix) immediately."
suggestions:
  - "The finder's try { pre-filter summary should include the file count alongside the hit count so verifiers can detect scope drift without re-running the full scan."
