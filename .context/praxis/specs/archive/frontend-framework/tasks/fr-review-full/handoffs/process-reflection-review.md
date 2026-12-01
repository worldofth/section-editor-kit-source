agent_step: review
predecessor_reads:
  - task_id: "fr-7-review"
    handoff: "reviews/phase-7-review.md"
    notes: "Phase 7 certified the four-way pin-schema parity and the library→design contract + diagram redirect; read to confirm the closure backstop matched, not to re-derive."
  - task_id: "fr-6-1"
    handoff: "tasks/fr-6-1/generator/validation-evidence.md"
    notes: "Browser-leg evidence surface grounding AVL rows A4/A6/A7; read to re-affirm Appendix E without re-running the scenario."
  - task_id: "fr-3-review"
    handoff: "reviews/phase-3-review.md"
    notes: "Inline-embedded-infra drift remediation (DRIFT-GUARD headers) — read to confirm B.3 non-drift at HEAD."
tool_friction:
  - pattern: "Phase-review verdict surface insufficient to re-affirm at closure scale — required additional source reading"
    detail: "The four-way pin-schema parity (Appendix B.1) could not be re-affirmed from any single phase review's summary; fr-7-review certified it once but the closure backstop required re-reading all four live sources (pin-meta.yaml + pin-rationale.md, design Element 4, library Element 3, spec Data Models) and running the underscored-variant anti-grep independently. Same for the AVL closure (Appendix E): the per-phase AVL rows in spec.md are the authoritative surface, not the review summaries, so the disposition was re-derived by reading spec.md's AVL table directly."
    count: 2
  - pattern: "Re-delegation loop without writing"
    detail: "Dispatched two Explore subagents for phase-review synthesis and manifest/reflection aggregation, then ended turns waiting on them instead of composing from the independent evidence already gathered (gates, all five SKILLs, templates, greps). The subagent outputs ultimately corroborated the independent findings and added two template-gap signals, but the report should have been drafted from the first-hand reads without blocking on them."
    count: 3
  - pattern: "Deferred-tool schema not loaded before call"
    detail: "SendMessage was called to resume a background subagent before its schema was fetched; the call rejected with InputValidationError until ToolSearch 'select:SendMessage' loaded the schema."
    count: 1
clean_runs:
  - "All four code gates captured cleanly via logfile + $? in one background Bash run (type-check/lint/build/test), each exit code read directly — no cmd|tail PIPESTATUS ambiguity."
  - "Appendix A/B/D greps (dual-write sweep, gate-polarity, underscored-variant anti-grep, portability residue) all ran first-try and returned the expected results."
  - "The full changed-file list via git diff <first-fr-commit>~1..HEAD --name-only resolved the spec's real range cleanly despite an unrelated older fr- commit prefix in history."
suggestions:
  - "Closure-review prompts should state up front that the pin-schema parity and AVL dispositions must be re-derived from the four live sources / the spec.md AVL table directly — a phase review's summary is a pointer, not a substitute — so the reviewer budgets the source reads instead of trusting the verdict surface."
  - "For a single-agent closure review, draft the three-section spine from first-hand reads immediately and use subagents only for breadth corroboration in parallel; never end a turn blocking on a subagent when the independent evidence is already sufficient to write."
  - "Pre-load SendMessage via ToolSearch before the first attempt to resume a background subagent, to avoid the schema-not-loaded rejection."
