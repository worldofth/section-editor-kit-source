agent_step: verifier
predecessor_reads:
  - task_id: "finder-comments (lib-migrations)"
    handoff: "handoffs/finder-comments.md"
    notes: "Primary input — read in full before examining any source file per template Step 1."
tool_friction:
  - pattern: "Read tool offset-parameter confusion"
    detail: "Attempted Read with a `line` parameter (not a valid parameter); correct parameter is `offset`. Single retry required to read a specific line range in src/main.tsx."
    count: 1
clean_runs:
  - "LSP hover and findReferences at migrateSections.ts:59:17 both succeeded first attempt with correct results."
  - "rg literal searches for 'Option A' and 'Option B' in the migrations area succeeded first attempt."
  - "Read of migrateSections.ts (full file) succeeded first attempt — the file is short enough to read in one pass."
  - "ToolSearch for LSP schema loaded first attempt."
suggestions:
  - "The Read tool's offset/limit parameter names vs. the intuitive line/count convention causes a one-retry friction. A note in the audit-verifier template or in the LSP section noting 'use offset= not line= for the Read tool' would prevent this."
