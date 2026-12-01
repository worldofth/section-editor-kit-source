```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "bcf-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Generator handoff read as primary context before phase execution; acceptance reasoning section confirmed verbatim-grep results matching S6/S7 pre-conditions before running those checks."
tool_friction:
  - pattern: "S6 rg results returned multi-line output from Facilitator notes bleeding into lens grep results"
    detail: "rg -F on concepts-vocabulary, verbosity-rhythm, and context-tone-map each returned two result lines instead of one — the Coverage map bullet plus the Facilitator notes paragraph that mentions those lens names inline. Required re-reading the output carefully to confirm the lens bullet was present as distinct from the Facilitator notes prose mention. Not a failure; just a reading discipline requirement. The grep correctly confirmed presence."
    count: 3
clean_runs:
  - "All parallel Read calls (prompt.md + generator-result-1.md) completed cleanly on first attempt."
  - "S1 ls command confirming nine file presence returned clean output on first attempt."
  - "S5 rg -F section sweeps with wc -l pipe returned exact counts (9/9/9/9) on first attempt."
  - "S8 rg -F slug verification against verbal.md returned hits for all nine slugs on first attempt."
  - "S9 anti-pattern grep returned zero hits on first attempt (no command refinement needed)."
  - "All nine deliverable files read end-to-end on first attempt with no token-limit fallback required."
  - "Phase P heading-spine parity check (rg '^# |^## ' against discovery reference files) completed cleanly."
suggestions:
  - "For S6, the prompt could note that rg -F matches will return multiple lines when the lens id also appears in Facilitator notes prose — evaluators should expect 1–2 hits per lens id, not exactly 1, and the check is presence (>=1 hit), not uniqueness."
```
