agent_step: generator
predecessor_reads:
  - task_id: "ar-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing — ar-4-1 (Phase 4) already removed three of the 50 findings (Popover trio, themeStylesheetUrl, WCE_QUERY_NAMESPACE). Read to distinguish already-remediated from still-actionable; confirmed with runtime rg. Without this read, three removed symbols would have been mis-marked actionable."
tool_friction:
  - pattern: "Finding-source read fan-out"
    detail: "The 50-finding candidate list is spread across 5 per-area verifier-dead-code.md files (some areas — lib-migrations, php-free-plugin, php-pro-plugin, project-aware, tests-e2e — have no such file). Had to probe which areas actually carry a verifier-dead-code handoff before reading, via a per-area existence check, then batch-read the 5 that exist."
    count: 1
  - pattern: "Predecessor-overlap discovery"
    detail: "The finding source predates Phase 4's removals; the horizontal synthesis (dead-code.md) only rolls up the 4 components-fields findings and does not mention the other 46 or the ar-4-1 overlap. Discovering that 3 findings were already remediated required reading the ar-4-1 handoff and re-grepping src/ — not derivable from the finding source alone."
    count: 1
clean_runs:
  - "git status --porcelain clean-check at Step 0 — single call, empty output, no friction."
  - "Batch reads of build-profiles/{free,premium}.yaml, feature-flags.ts, spec.md in one parallel tool block — all resolved first try."
  - "Runtime rg verification of the four Props-candidate component imports and the ar-4-1 removals — single batched Bash call, all hits/zero-hits as expected on first run."
  - "No LSP calls were needed at generator time — the per-area verifier handoffs already carry verbatim findReferences results (counts + files + lines), so classification re-applied that evidence rather than re-running the LSP; the dual-build reasoning is about WHY the count is low, which the handoff evidence + build-profile + registry read fully support."
suggestions:
  - "For the finding-source read fan-out: the task prompt could name the exact 5 areas that carry a verifier-dead-code.md (components-fields, components-ui, admin, src-hooks, src-lib) rather than the glob areas/*/handoffs/verifier-dead-code.md, since 5 of the 10 areas have none — this would save the per-area existence probe."
  - "For predecessor-overlap discovery: the prompt could pre-name the ar-4-1 overlap (3 findings already removed in Phase 4) so the generator knows to expect an already-remediated bucket rather than discovering it via rg. This is the shape handoff-runtime-read guards against, but naming it in-prompt would remove the discovery step."
