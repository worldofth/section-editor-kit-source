```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "finder-inconsistent-patterns (components-fields, 2026-06-12-1)"
    handoff: "handoffs/finder-inconsistent-patterns.md"
    notes: "Primary input — read in full before examining any source files, per verifier template Step 1."
tool_friction:
  - pattern: "LSP tool schema not pre-loaded"
    detail: "LSP tool was not in the initial tool list; had to call ToolSearch with query 'select:LSP' before any LSP operations could be invoked. This is a one-time load step per session but adds a round-trip before verification work begins."
    count: 1
clean_runs:
  - "All three rg pre-filter re-runs succeeded on first attempt with no flag or path errors."
  - "All five LSP findReferences calls succeeded on first attempt and returned results matching the finder's evidence."
  - "LSP workspaceSymbol calls for wpApiFetch and usePostSearch both succeeded on first attempt."
  - "Read of all three cited source files (GlobalSectionField.tsx, ChildrenField.tsx, TabsField.tsx) completed in a single batched call with no retries."
  - "Output directory confirmed via ls before writing deliverables; both Write calls succeeded on first attempt."
suggestions:
  - "For the verifier template, note that the LSP tool is deferred and must be loaded via ToolSearch before use. Adding a reminder inline in the '## LSP Code Intelligence' section (e.g., 'Load the LSP schema via ToolSearch select:LSP before your first LSP call') would save one discovery round-trip per verifier session."
```
