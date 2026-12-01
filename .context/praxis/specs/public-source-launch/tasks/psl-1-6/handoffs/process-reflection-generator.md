agent_step: generator
predecessor_reads:
  - task_id: "psl-1-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: the move table fed the checker's token list, the coordination notes named the pro/ references in free config, and the A1 share fed the evidence section"
  - task_id: "psl-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "read only for the Browser baseline section (A1 before-state) and the premium login/theme-switch recipe"
tool_friction:
  - pattern: "Prompt premise contradicted by live code"
    detail: "The A1 browser check names an orphan-reconciliation toast; the hook marks the field orphaned and raises no toast. Found only by reading the hook after the page showed no toast. Cost one screenshot round and a design change (forced fetch failure on Pro's tab for the toast half)."
    count: 1
  - pattern: "Tool-state notices after my own edits"
    detail: "Harness 'file changed on disk' notices followed my own python edits; no action needed, but each had to be read to confirm."
    count: 3
  - pattern: "Self-test caught checker prose"
    detail: "The checker's own-text scan found two prose mentions of tokens in comments of the first draft; reworded. Overlap between Tier A and added tokens produced double hits and needed a span-dedupe."
    count: 2
  - pattern: "Mutant harness setup"
    detail: "The first scratch run failed on a missing relative import (check-package.mjs imports package-free.mjs); copied it and reran."
    count: 1
  - pattern: "Transient isAccessible after make up"
    detail: "The first `make isAccessible SITE=premium` after bringing the stack back failed once and passed after a 5 s wait."
    count: 1
clean_runs:
  - "Reading Playwright's runner source settled the --project question in two rg calls."
  - "The early scratch probe (before the final edits) exposed the package-pro.test failure and a tsc error cheaply, before the real proof."
  - "Playwright free, premium and the free-only-stack run each passed or failed exactly as predicted from the setup design."
  - "agent-browser flow with quoted URLs, --ignore-https-errors and absolute screenshot paths worked first time."
suggestions:
  - "Task prompt: state the toast mechanism as 'verify a Pro-origin toast reaches free's Toaster' and name GlobalSectionsTab's toast.error as the available source; the orphan hook has no toast."
  - "Task prompt: say that the free-only-stack Playwright item is expected to fail in setup while Pro is present, so the generator does not look for a fix."
  - "Prompt: list the nested-repo cases of export-docs-links.test.ts (the fresh-copy and committed-copy cases) beside the Pro-tree case, since the nested-repo lesson needs them skipped too."
