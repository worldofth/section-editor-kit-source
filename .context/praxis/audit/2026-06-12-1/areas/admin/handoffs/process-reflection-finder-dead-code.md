```yaml
agent_step: generator
predecessor_reads:
  - task_id: "2026-06-11-1/areas/admin"
    handoff: ".context/praxis/audit/2026-06-11-1/areas/admin/handoffs/verifier-dead-code.md"
    notes: "Read to understand prior verified findings and exclusions before running the fresh LSP pass; load-bearing for knowing which prior candidates were excluded as 'structural-usage' and whether to re-examine them"
tool_friction:
  - pattern: "grep alias masking rg output"
    detail: "A rg invocation piped through grep -v produced garbled output because CLAUDE.md documents that grep is aliased to rp in the user's zsh config. The Bash tool silently accepted the grep invocation but returned mangled/replaced text in the output. Switched to rg-only filtering (rg ... | rg pattern) for subsequent calls."
    count: 1
  - pattern: "LSP character position requires file read to locate identifier column"
    detail: "LSP findReferences requires a character position (1-based) pointing at the symbol identifier, not the start of the line. For each candidate, the file had to be Read first to determine the column where the symbol name begins. This added one Read call per candidate group — predictable overhead for this category."
    count: 11
clean_runs:
  - "ToolSearch select:LSP loaded the LSP tool schema on first attempt with no retry"
  - "rg pre-filter across the admin area ran cleanly first time and returned all exports"
  - "tsc --noUnusedLocals ran cleanly (exit 0, no output) in a single call"
  - "All LSP findReferences calls returned definitive results on first attempt; no ambiguity in reference counts"
  - "Reading prior audit verifier output (2026-06-11-1) directly from its absolute path worked cleanly"
suggestions:
  - "For the 'LSP character position requires file read' friction: the audit-finder template could note that for interface/type declarations, the identifier starts at column 18 for 'export interface NAME' (after the 17-char prefix) and column 13 for 'export type NAME' (after the 12-char prefix) — this would avoid the Read-to-locate-column loop for the common export-declaration case."
  - "For the 'grep alias masking' friction: the CLAUDE.md instruction 'never use grep' should be reinforced in the audit-finder template with a note that piping rg output through grep also fails — use 'rg ... | rg pattern' for secondary filtering."
```
