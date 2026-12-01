agent_step: evaluator
predecessor_reads:
  - task_id: "mf-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — read in full for Phase A Pass 1 (Acceptance Reasoning) and Pass 2 cross-verification against the deliverable"
tool_friction: []
clean_runs:
  - "All rg -F parity greps against the deliverable returned expected non-zero counts on the first try — no quoting or escaping issues with the brace/hyphen-heavy grammar tokens."
  - "The single ls .frameworks/marketing/routes/marketing/SKILL.md combined with the intentionally-erroring ls .context/marketing/ inside one bash chain worked as designed; the non-zero exit from the second command only truncated that one compound command, and the remaining Phase S checks were simply re-run in a follow-up call."
  - "Reading the full donor (brand/SKILL.md), the deliverable, routes.md, communication-style.md, and init/SKILL.md up front in parallel gave enough context to do the heading-spine, frontmatter, and cross-source parity reconciliation without any repeat reads."
suggestions: []
