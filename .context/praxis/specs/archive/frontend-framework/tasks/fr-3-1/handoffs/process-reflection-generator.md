agent_step: generator
predecessor_reads:
  - task_id: "fr-1-1"
    handoff: "N/A — read routes.md directly, no generator-result handoff needed for this content"
    notes: "Read the live .frameworks/frontend/routes.md catalogue entry for init directly rather than fr-1-1's handoff, since the task prompt required honouring the catalogue description verbatim and the live file is authoritative over any handoff excerpt."
  - task_id: "fr-1-3"
    handoff: "N/A — read the live templates and references/context-consumption.md directly"
    notes: "Read the five committed template files and context-consumption.md directly to confirm the 'read in place, not copied' resolution for design-artefact templates."
  - task_id: "fr-2-1"
    handoff: "N/A — read the live playground/ files directly"
    notes: "Read playground/vite.config.ts, playground.css, determinism.css, index.html, and the sample website/home/variant-a.html directly rather than fr-2-1's handoff, per handoff-runtime-read discipline — needed the actual current byte content to embed as conditional scaffold files and to confirm zero portability-token presence before deciding to embed verbatim."
  - task_id: "fr-2-2"
    handoff: "N/A — read scripts/generate-playground-nav.mjs and package.json directly"
    notes: "Read the nav generator script and package.json's scripts block directly to confirm the nav generator is genuinely target-generic (not hardcoded to a sample target) and to source the exact design:nav/design:dev script shape."
tool_friction:
  - pattern: "Portability grep caught a self-introduced miss on first pass"
    detail: "The first draft of the Lifecycle Role paragraph named `website` as an illustrative example without an explicit 'e.g.' prefix ('a website, a starter-kit, or any other thing...'). Running the two required Phase Po-equivalent greps before handoff (rg -in 'website' ...) surfaced this as a borderline framing that would likely read as a portability finding under the evaluator's stated bar ('shown as an illustrative e.g. website... rather than baked into a scaffold instruction'). Fixed by rewording to '— e.g. `website`, `starterkit`, or any other thing...' and re-ran the grep to confirm both remaining hits are unambiguously framed as illustrative."
    count: 1
  - pattern: "Forbidden 'npm run' substring embedded inside a copied source file's own comments"
    detail: "The nav-generator script being embedded as a conditional scaffold file (File 5 of 5) is a near-verbatim copy of the already-committed scripts/generate-playground-nav.mjs, whose own header comments literally contain the substrings 'npm run design:nav' and 'npm run design:dev' (a legitimate, non-project-specific reference to how npm chains scripts). The evaluator's Phase Po grep bans the literal 'npm run' substring anywhere in the deliverable regardless of context. Caught before writing by re-reading the task prompt's explicit callout of this exact trap ('the npm run token is deliberately included... name the design:dev script by its bare name') rather than by a failed grep — reworded the embedded copy's comments to reference the scripts by bare name ('the design:nav script', 'the design:dev script') before the file was ever written, so no rework was needed."
    count: 1
clean_runs:
  - "Reading the full archetype (.frameworks/brand/routes/init/SKILL.md, 720 lines) plus its closer structural cousin (.frameworks/marketing/routes/init-subject/SKILL.md, a deterministic scaffold route that DOES take an argument-hint) in the same batch gave a complete, unambiguous picture of both the required four-step shape and the frontmatter convention for an argument-taking deterministic route before any content was drafted — no rework needed on structure or frontmatter shape."
  - "Batch-reading all five committed Phase 2 playground infra files (vite.config.ts, playground.css, determinism.css, index.html, the sample variant-a.html) plus the nav-generator script and package.json's scripts block in one parallel tool-call batch gave everything needed to both scan for forbidden tokens up front and decide the embedded-copy approach in a single pass, rather than discovering a missing file mid-draft."
  - "The final verification sequence (rg for both forbidden-token sets, git status --porcelain, section-landmark greps, File-N-of-M heading greps, fence-balance count) ran cleanly on the first attempt against the completed file — no fence-nesting issues, no stray git changes, all five File headings and all six required ## landmarks present in order."
suggestions:
  - "For future portable-tree tasks that embed a near-verbatim copy of an already-committed source file as conditional scaffold content (the shape this task introduced: 'lay down infra X only if absent'), the task prompt could pre-empt the npm-run-in-comments trap explicitly by name for the specific file being copied, the way this task's prompt already did generically for the design:dev script reference — it happened to be caught here by re-reading the general portability callout closely, but a file-specific heads-up would remove the need to re-derive it."
