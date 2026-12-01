agent_step: evaluator
predecessor_reads:
  - task_id: "mf-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — load-bearing for Phase A Pass 1/Pass 2 acceptance reasoning cross-check"
tool_friction:
  - pattern: "Leading-dash grep pattern misparsed as a flag"
    detail: "`rg -F '- key: text' <file>` failed with 'unrecognized flag -' because the literal pattern starts with a dash. Required `rg -F -e '- key: text'` (or `--`) to force the argument to be treated as a pattern, not a flag."
    count: 1
clean_runs:
  - "All Phase S/P/Po verbatim and anti-pattern rg -F greps against the deliverable ran clean on first attempt once the leading-dash issue above was worked around."
  - "Reading the three donor/cross-reference sources (init SKILL File 7/10/11 via offset+limit, the marketing orchestrator SKILL in full, the marketing-framework runner's Pre-init Refusal section, and the brand check route in full) in a single batched parallel Read call surfaced everything needed for Phase P pattern-parity and Phase Q producer-consumer/suggestion-path checks without any re-reads."
suggestions:
  - "For future evaluator prompts prescribing a verbatim grep on a pattern beginning with '- ' (list-item syntax, e.g. '- key: text'), name the '-e' or '--' workaround explicitly in the prompt so the evaluator doesn't have to rediscover it (mirrors the existing 'Literal-brace search' callout in the template's Search-Tool Discipline section)."
