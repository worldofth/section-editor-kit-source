agent_step: generator
predecessor_reads:
  - task_id: "pds-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "artifact layout, strip list, test-icons.svg decision, installed.json shape; evaluator-result-1.md skimmed"
  - task_id: "pds-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Pro-only identifier list (64 names) and placeholder-host inventory, read in full"
tool_friction:
  - pattern: "Opaque build failure from the freshness subprocess"
    detail: "First check:package run exited 2 with only 'Command failed: npm run build:free'. The cause was a tsc error in my own new test file (unused @ts-expect-error and unused constant), because build runs `tsc -b` over scripts/*.test.ts. Found by re-running build:free by hand; then added stdout/stderr tail to the error message."
    count: 1
  - pattern: "Shell alias coloured ls output"
    detail: "`ls <glob> | head -1` returned an ANSI-coloured path, so the later cp failed and the first mutation run silently passed. Switched to find."
    count: 1
clean_runs:
  - "Heredoc-generating the .mjs with escaped template literals worked after a node --check, and the escaped regexes were verified by reading them back"
  - "Dry-run via a scratch script with emptied allowlists gave the full hit inventory before the allowlist was finalised"
suggestions:
  - "Prompt: warn that tsc -b in build:free also type-checks new scripts/*.test.ts, so run type-check before the first CLI run"
  - "Prompt: tell the generator to use `find` rather than `ls` for picking a sample file (ls is aliased with colour)"
