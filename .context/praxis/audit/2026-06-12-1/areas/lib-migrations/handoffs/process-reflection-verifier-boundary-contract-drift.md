```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "audit-2026-06-12-1-lib-migrations-boundary-contract-drift-finder"
    handoff: "handoffs/finder-boundary-contract-drift.md"
    notes: "Primary input — read in full before examining any source file, per template Step 1"
tool_friction:
  - pattern: "LSP tool schema not pre-loaded"
    detail: "LSP was listed as a deferred tool; had to run ToolSearch select:LSP before the tool was callable. Expected — the prompt instructs this — but adds a mandatory two-step preamble."
    count: 1
clean_runs:
  - "All LSP findReferences calls succeeded on first attempt at the exact positions cited by the finder"
  - "All source file reads (failures.ts, migrateSections.ts, useMigrationFailureDrain.ts, RestController.php, SectionDescent.php, parity-cases.json) succeeded on first attempt"
  - "PHP file reads using offset+limit targeted the exact claimed line ranges without requiring re-reads"
  - "Both deliverable writes (verifier output + process reflection) succeeded on first attempt"
suggestions:
  - "The dispatch prompt could pre-load the LSP tool schema inline (or note that ToolSearch select:LSP is always required) to avoid the discovery step — it is predictable for every TS-area verifier."
```
