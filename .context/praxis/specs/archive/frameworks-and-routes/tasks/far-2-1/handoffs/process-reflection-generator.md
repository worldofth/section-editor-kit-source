```yaml
agent_step: generator
tool_friction:
  - pattern: "Edit-before-Read after cp"
    detail: "After copying source files via `cp -r`, the first Edit call on a destination file
      failed with 'File has not been read yet. Read it first before writing to it.' The copy
      command creates the file on disk but the tool's read-tracking state is not populated.
      Had to Read the destination file before any Edit calls could proceed. Encountered on
      create-next-task/SKILL.md (the first file with edits attempted without a prior Read)."
    count: 1
  - pattern: "Systematic pre-edit Read batching"
    detail: "After the first Edit-before-Read failure, all 13 destination SKILL.md files had
      to be Read before any Edit calls could be issued. This meant batching 13 Read calls in
      one message to prime the tool-tracking state. Not a failure per se, but added a full
      round of tool calls that wouldn't be needed if the prompt explicitly stated the pattern
      up front."
    count: 1
clean_runs:
  - "Bash cp -r commands for all 13 route directories completed without errors on first attempt"
  - "rg --pcre2 stale-path sweep returned zero hits on first run after edits — no missed refs found"
  - "rg verification of preserved .claude/parallel-worktrees/ refs returned exactly 4 hits as expected"
  - "All Edit calls after the initial Read-batching step succeeded on first attempt"
  - "mermaid-diagram reference/ subdirectory files copied byte-identically; zero refs confirmed by rg"
  - "Handoff write (generator-result-1.md) completed on first attempt with all 18 sweep table rows"
suggestions:
  - "Add an explicit callout to the prompt's Step 2 (copy phase) noting: 'After cp, you must Read
    each destination file before issuing any Edit calls — the copy populates the filesystem but
    not the tool's read-tracking state.' This mirrors the Phase 1 process reflection finding and
    would prevent the Edit-before-Read error on the first file."
  - "Consider adding a dedicated 'Read all destinations' step between Step 2 (copy) and Step 3
    (rewrite) in the prompt's workflow, so the batched Read pattern is explicit rather than
    discovered through a failed Edit."
```
