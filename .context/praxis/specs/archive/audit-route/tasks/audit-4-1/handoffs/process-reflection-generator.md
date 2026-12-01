```yaml
agent_step: generator
tool_friction:
  - pattern: "Briefing grep-content anchor not found in live file"
    detail: "canonical-sources.md cited 'Send all `Task` tool calls in **one assistant message**...' as the work-next anchor for wave-based parallel dispatch. rg returned no hits for that sentence. Had to search broadly via rg 'one assistant message' and rg 'parallel' to locate the equivalent at line 295: 'spawns one first-level subagent per task via the Task tool... all in the same message.' Live file wins; anchor updated to match the sentence that actually exists."
    count: 1
  - pattern: "audit-3-3 generator-result-2.md carried forward from iteration 1 — had to follow pointer to iteration 1"
    detail: "generator-result-2.md sections (Step IDs, Template paths, Handoff paths, etc.) all read 'Carry-forward unchanged — see generator-result-1.md lines N–N.' Had to read generator-result-1.md to get the actual stylistic conventions. Two-file read instead of one; line pointers in the iter-2 handoff are concise but require the reader to resolve them."
    count: 1
  - pattern: "Phase 3 stub line numbers in predecessor-briefing were advisory but accurate"
    detail: "predecessor-briefing.md noted 'Phase 3 (line ~267): STUB'. The live SKILL.md had Phase 3 starting at line 267 exactly. No drift occurred. The runtime-read was still required (the briefing says 'advisory only'); it confirmed the line numbers held but the edit boundary was confirmed byte-for-byte against the live file, not the briefing."
    count: 0

clean_runs:
  - "Edit tool applied cleanly on first attempt — old_string matched the live SKILL.md Phase 3 stub byte-for-byte. The boundary approach (replace between Phase 3 heading and Phase 4 heading) worked without ambiguity because both headings are unique strings in the file."
  - "All 9 parity self-check greps returned hits on first run — no parity violations found after authoring. No fixes required before publishing."
  - "Pre-publish artifact existence check (ls three files + git diff --stat) returned exactly the expected result: one file modified, no other files changed."
  - "Parallel file reads at the start (predecessor-briefing.md, canonical-sources.md, cross-source-parity-table.md, lessons/index.yaml, progress/index.yaml) all succeeded on first attempt."

suggestions:
  - "canonical-sources.md's work-next grep-content anchor ('Send all Task tool calls in one assistant message') should be updated to match the live work-next/SKILL.md sentence at line 295. The current anchor does not resolve via rg and forces the generator to search broadly. Suggested replacement: 'spawns one first-level subagent per task via the Task tool (no `isolation` parameter — worktrees are script-managed and persist across waves), all in the same message.' This is the verbatim live sentence and resolves reliably."
  - "When iter-2 handoffs use line-pointer carry-forwards, the generator context file (canonical-sources.md or predecessor-briefing.md) should note that the generator needs to read both the iter-2 handoff AND the iter-1 handoff to recover the actual stylistic conventions. The current briefing says 'read generator-result-2.md (the passing iteration)' but the passing iteration's content is all pointers — the generator needs both files."
```
