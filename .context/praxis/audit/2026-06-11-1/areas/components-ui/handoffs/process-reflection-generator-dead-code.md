agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ts-prune silent failure with root tsconfig.json"
    detail: "Running `npx ts-prune --project tsconfig.json` (the catalogue's prescribed command) exits 0 with zero output because the root tsconfig uses project references with `files: []`. Discovered this by checking the output was empty, reading tsconfig.json, then re-running with tsconfig.app.json which produced 90+ candidates. Required two Bash calls to diagnose."
    count: 2
  - pattern: "rg --type tsx flag not recognized for .tsx files"
    detail: "Initial import-count scan used `rg -l ... --type tsx --type ts` which returned 0 for all files. The `--type tsx` flag is not a registered ripgrep type. Switched to `-g '*.tsx' -g '*.ts'` glob form which worked correctly."
    count: 1
clean_runs:
  - "Reading the category catalogue entry and template on first attempt without retry"
  - "rg glob-form import scans (-g '*.ts' -g '*.tsx') worked reliably for all symbol checks"
  - "tsc --noUnusedLocals --project tsconfig.app.json ran cleanly first attempt and confirmed zero unused locals"
  - "Reading source files around candidate lines to confirm internal vs external usage"
suggestions:
  - "The catalogue's dead-code `## Deterministic pre-filter` prescribes `npx ts-prune --project tsconfig.json`. On projects using Vite + composite tsconfig with project references, this command silently produces no output. The catalogue should add a fallback note: if ts-prune produces zero output with the root tsconfig, retry with `tsconfig.app.json` (or whatever the non-composite includes the src files)."
  - "Add a note to the catalogue or audit setup docs that `--type tsx` is not a valid ripgrep type flag; use `-g '*.tsx'` instead."
