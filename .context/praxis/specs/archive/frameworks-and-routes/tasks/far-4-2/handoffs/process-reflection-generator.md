agent_step: generator
tool_friction:
  - pattern: "Sequential dependency reads before starting work"
    detail: "The prompt required reading routes.md, SKILL.md, the project-plan, and the predecessor handoff index before making any edits. These are all independent reads and were batched in parallel where possible (initial three-file read batch, then SKILL.md + generator-result-2.md + handoff template in a second batch). No friction — just noting the pattern of multi-file pre-read is well-suited to parallel batching."
    count: 0
clean_runs:
  - "Parallel file reads (prompt + lessons index + progress index) resolved all prerequisites in a single round-trip."
  - "Edit tool succeeded first attempt — routes.md was read before editing, so the old_string match was exact."
  - "Confirmatory rg stale-path check returned zero hits immediately — no iteration needed."
  - "Handoff index read for far-4-1 unambiguously confirmed iteration 2 as authoritative before consuming generator-result-2.md."
suggestions: []
