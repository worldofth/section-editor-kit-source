```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing; baseline (psl-2-1) figures taken from it and matched by live sweep arithmetic"
tool_friction:
  - pattern: "Guessed front-end marker attribute"
    detail: "Counted `[data-sek-section-id]` in curl and in-browser eval, got 0; re-counted via `<section` and listed data-sek-* attributes to confirm render (14 sections)"
    count: 2
  - pattern: "pgrep -fa playwright self-match"
    detail: "The post-run check matched the shell's own command line; read as no stray process"
    count: 1
clean_runs:
  - "Sequential gates with exit captured per command; Sw5 reverse-substitution diff ran verbatim and produced a single expected residue line"
  - "agent-browser login, save and screenshot with absolute paths worked first time"
suggestions:
  - "Name the front-end render marker (`<section` count or the real data attribute) in the evaluator prompt's browser step."
  - "Use `pgrep -f 'playwright test'` is also self-matching; prefer a port or `ps -C node` check in the cleanup verification."
```
