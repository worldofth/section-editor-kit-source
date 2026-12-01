agent_step: review
predecessor_reads:
  - task_id: "mf-4-1"
    handoff: "handoffs/task-creation-result.md, handoffs/generator-result-1.md (via diff), progress/session-013.md"
    notes: "Load-bearing for A1/A5 deviation evidence (Appendix C awkwardness quotes) and Task Design Assessment (skill-implementation vs session-skill routing rationale)."
  - task_id: "mf-4-2"
    handoff: "handoffs/task-creation-result.md, handoffs/generator-result-1.md (via sweep), progress/session-014.md"
    notes: "Load-bearing for runner-surface A1 evidence, gateway-pattern Element 7 replacement, and the standing L1 gate-posture embedding."
tool_friction:
  - pattern: "rg -i on a token that highlights collapsed the matched substring in terminal output"
    detail: "Running `rg -rn -i 'coordination-note'` rendered every matched 'COORDINATION-NOTE' as a bare 'n' in the captured output (colour/highlight artefact), which briefly looked like corrupted matches. The explicit-literal sweep `rg -n 'COORDINATION-NOTE \\(open\\)'` immediately prior returned correct, readable lines, so the disposition relied on that run instead. No re-run of the -i sweep was needed."
    count: 1
  - pattern: "Live definition files not at the runtime path during framework development"
    detail: "First attempt to verify the gate-posture worked examples greped `.context/marketing/frameworks/{conversion-hub,channel-plan}.md` (the runtime path the runner prose cites), which does not exist pre-`init`. Re-ran against `.frameworks/marketing/templates/frameworks/` where Phases 2-3 authored the definitions. This is itself the substance of finding L4."
    count: 1
clean_runs:
  - "All six zero-branching greps and the full Appendix A schema-parity grep suite ran first-time with correct non-zero/zero counts despite the brace/hyphen-heavy grammar tokens (used rg -F / -Fn for metacharacter-carrying patterns per the search-tool discipline)."
  - "Batched context loads (base template + both SKILLs; then spec.md + init SKILL; then both task-creation handoffs + manifests; then all six process reflections in one bash cat chain) gave enough context to write the full report with no re-reads."
  - "git log/status/ls-files established the phase diff and confirmed both SKILLs committed and working tree clean in one call."
suggestions:
  - "For phase reviews of framework deliverables that read from `.context/<framework>/` at runtime but are authored into `.frameworks/<framework>/templates/` during development, the review prompt could note up front that live-definition verification greps must target the template tree pre-`init`, not the runtime path — saves one failed grep and pre-frames the runtime-path-vs-template distinction (which recurred here as L4)."
