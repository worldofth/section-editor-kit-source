agent_step: evaluator
predecessor_reads:
  - task_id: "ffr-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — read in full before verification; its Acceptance Reasoning section's cited line numbers matched the live file, so no discrepancy chase was needed."
tool_friction:
  - pattern: "Portability grep false-positive on 'sage' substring"
    detail: "The canonical stratum-3 token 'sage' (production-stack name) matched the English word 'message' ('refusal message'). Required an isolated -io re-run to extract the exact matched substring and confirm it was a false positive rather than a genuine Sage reference, same class as the documented \\bmake\\b-vs-'gates make' collision already codified in the evaluator template."
    count: 1
clean_runs:
  - "Read of evaluator prompt.md + generator-result-1.md + the markdown-only evaluator template + evaluator-result.md/process-reflection.md handoff templates, all in parallel up front — no re-reads needed."
  - "Structural (git status/diff --stat/ls/frontmatter grep) and Pattern-Parity (heading-structure grep across all three route SKILLs) checks each resolved on the first command with no retries."
  - "Full git diff of routes.md read cleanly in one call and directly settled both the Status-count and wireframe-entry-unchanged sub-checks without needing a second targeted diff."
  - "Portability grep against routes.md's added-lines-only scope (git diff | rg '^\\+' | rg -i ...) worked correctly first try and returned the expected zero hits."
suggestions:
  - "The task prompt's Phase Q sub-check 'Confirm the generator's handoff carries the two COORDINATION-NOTE (open) obligations' slightly overstates the generator's contract: per documentation/standard.md, the literal COORDINATION-NOTE (open) line is emitted by the documentation pipeline step, not the generator handoff itself — the generator handoff only needs to surface the obligations narratively. A future task-authoring pass could soften this phrasing (e.g. 'confirm the handoff surfaces both forward obligations, even if not yet formatted as literal COORDINATION-NOTE lines') so the evaluator doesn't need to reconcile the mismatch against documentation/standard.md at verification time."
