agent_step: generator
predecessor_reads:
  - task_id: "mf-1-3"
    handoff: "n/a — read the init route SKILL directly (.frameworks/marketing/routes/init/SKILL.md)"
    notes: "The prompt names the init SKILL as the canonical schema source; read it end-to-end at runtime for the File 1 registry, File 7 cycle.yaml, and Files 11-12 review templates rather than trusting the prompt's line refs."
  - task_id: "mf-1-4"
    handoff: "n/a — read the init-subject route SKILL directly (.frameworks/marketing/routes/init-subject/SKILL.md)"
    notes: "Read for the canonical per-subject foundation-refusal wording lineage (Gate 2) that Branch 1 of this orchestrator copies."
tool_friction:
  - pattern: "Aggregate rg -Fc over multiple -e patterns hid which specific anchor was missing"
    detail: "First parity sweep used a single rg -Fc with many -e flags, which returns a total match count and cannot show which individual identifier was absent (e.g. period: and rating: were missing but the aggregate still counted lines). Had to re-run per-identifier in a loop to find the two frontmatter keys and the braced entry-shape string that were absent."
    count: 1
clean_runs:
  - "Reading the six large context files (spec.md, brand donor, discovery donor, init SKILL, communication-style, both handoff templates) in two batched Read calls — no re-reads needed."
  - "Portability and phase-gate anti-greps passed first try; no project identifiers and only negation-prose gate matches."
  - "Underscored-variant anti-finding grep returned NONE on first run — hyphenated keys were used consistently from the initial draft."
suggestions:
  - "For parity self-greps, run per-identifier from the start (a shell for-loop printing MISSING per absent anchor) rather than an aggregate rg -Fc — the aggregate count cannot localise a gap and forced a second pass."
