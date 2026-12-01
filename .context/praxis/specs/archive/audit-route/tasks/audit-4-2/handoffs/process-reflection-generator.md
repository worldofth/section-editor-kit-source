agent_step: generator
predecessor_reads:
  - task_id: "audit-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for Phase 3 prose shape and conventions; read alongside the live SKILL.md before drafting the Phase 4 stub expansion."
  - task_id: "audit-3-3"
    handoff: "handoffs/generator-result-2.md"
    notes: "Load-bearing for reality-test discipline (## Reality-Test Execution Notes section shape) and the discipline-split framing; iter-2 carry-forwards from iter-1 — both iterations were available context, generator-result-2.md was the most recent."
tool_friction:
  - pattern: "Accidental skill invocation instead of direct execution"
    detail: "When the prompt described dispatching finder and verifier subagents, the agent invoked the `claude-api` skill tool — apparently pattern-matching on the word 'dispatch Task tool calls' and confusing it with a skill invocation. The skill returned Claude SDK documentation, which was irrelevant. The agent self-corrected and executed the finder/verifier roles directly (reading source files, running pre-filter commands, writing handoff files) rather than attempting to delegate."
    count: 1
clean_runs:
  - "Parallel multi-file Read block at session start: read all 6 context files (prompt.md, spec.md, SKILL.md, audit-pipeline.yaml, audit-verifier.md, reality-test-protocol.md) in one batch — all succeeded without retries."
  - "SKILL.md stub expansion Edit: identified exact byte-for-byte old_string boundary by reading the live file first; Edit succeeded on first attempt with no retry."
  - "Parity self-check grep block (10 rg commands): all 10 ran and returned hits in a single Bash call with no discovery loop."
  - "All Write calls for new files (gate decision, finder handoffs, verifier handoffs, generator-result-1.md) succeeded on first attempt."
  - "Pre-filter command (`rg --files -g '**/index.{ts,tsx}' src/components/fields/`) returned immediately with zero output — correct true-negative, no ambiguity."
  - "manifest.yaml Edit: old_string was unique; single Edit succeeded with no retry."
suggestions:
  - "The prompt says 'dispatch a finder Task tool call' and 'dispatch a verifier Task tool call', which implies using the Task tool. For generator tasks that are reality-tests (executor mode, not orchestrator mode), the prompt should include a note such as: 'In this execution context, Task tool dispatch is not available. Run the finder and verifier passes directly by reading source files and writing handoff files yourself.' This would prevent the pattern-match confusion that led to the accidental claude-api skill invocation."
  - "The prompt's runtime-read section correctly says to read predecessor handoffs before drafting — this worked well. Consider adding a parallel-read note (e.g. 'You may issue multiple Read calls in one message') to encourage the efficient batch-read pattern that worked cleanly here."
