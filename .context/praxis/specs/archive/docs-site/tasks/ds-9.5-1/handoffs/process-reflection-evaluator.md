agent_step: evaluator
predecessor_reads:
  - task_id: "ds-9.5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Required reading to know which unanticipated deviation (npm-cwd-pinning vs. upward .sek.yml search) needed independent live verification, not just a source-code cross-check."
tool_friction:
  - pattern: "Invalid kebab-case probe handle"
    detail: "First live-verification probe used `__evaluator_probe__` (underscores), which failed handle validation before reaching resolveConfig() — had to retry with a valid kebab-case handle (`evaluator-probe-xyz`) to actually exercise the .sek.yml upward-search path being verified."
    count: 1
clean_runs:
  - "Both mechanical smoke tests (`npm run sek -- --help`, `node cli/bin.js --help`) matched cliStrings.usage byte-for-byte on first run, no retries."
  - "docs-site build (`cd docs-site && npm run build`) succeeded first try, 33 pages, exit 0."
  - "Both residue rg sweeps (build:cli|test:cli, and the bundled sek.js path) returned zero matches on first run."
  - "Live cwd-pinning verification (repo-root npm run sek vs. in-theme node invocation) reproduced the generator's reported behaviour exactly on first attempt for both cases, with clean git status afterward confirming no probe residue."
suggestions:
  - "For prompts that ask evaluators to live-verify a CLI's argument-validation-gated behaviour, note that a throwaway probe argument should satisfy the CLI's own validation rules (e.g. kebab-case) up front — otherwise the first probe only proves validation works, not the deeper behaviour under test, and a second probe is needed."
