agent_step: evaluator
predecessor_reads:
  - task_id: "psl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "header shas re-derived, never trusted; consumer table and pattern table cross-checked"
  - task_id: "psl-2-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "independent F0 and P0 sha record, cited by the prompt; confirmed via empty git log ranges"
tool_friction:
  - pattern: "Blocked foreground sleep"
    detail: "A `sleep 240; cat` call to wait for the five background CLI runs was rejected by the harness; had to load Monitor via ToolSearch and use an until-loop instead"
    count: 1
  - pattern: "Colour-aliased ls in listings"
    detail: "`ls` output carried ANSI codes in two human-readable listings; harmless because none fed a comparison"
    count: 2
clean_runs:
  - "Read shell-hazards.md with the Read tool before the first Bash call; no =====/word-split/path-variable failures"
  - "Pure-API runner script (run.mjs) plus a single mut-pure.sh covered 19 mutation runs in one call; one batched CLI copy covered the wporg source-parity rows"
  - "Sequential background script for the five CLI runs avoided two package gates running at once"
suggestions:
  - "In the prompt's 2d, say that a batched background shell script plus Monitor is the intended way to wait for the several-minute CLI runs, to avoid the blocked-sleep discovery."
