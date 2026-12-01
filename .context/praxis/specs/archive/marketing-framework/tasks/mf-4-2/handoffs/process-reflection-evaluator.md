agent_step: evaluator
predecessor_reads:
  - task_id: "mf-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — every Acceptance Reasoning row (1)-(12) was independently re-verified against the file rather than trusted"
tool_friction:
  - pattern: "One prescribed cross-source parity grep targets an incidental comment, not the true canonical anchor"
    detail: "The prompt's grep list includes `{framework-id}--{instance-id}-v{n}.md` (bare, unbracketed) as one of the six-key-appendix parity checks, expected >=1 hit and 'byte-matched against the init SKILL's session template block.' The deliverable returns 0 for this literal because it (correctly) uses the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form throughout. Reading the actual session-template block (### File 3 of 14, line 357-364 of init/SKILL.md) confirmed its H1 title line uses the bracketed form byte-for-byte identical to the deliverable and to mf-4-1's landed orchestrator; the bare form only exists as an incidental YAML comment inside a *different* template (File 1 of 14, the registry template, line 113), which is not the session-template block the prompt names as the anchor. Judged not a finding after reading in context, per the prompt's own 'read each hit in context before flagging' discipline for other greps."
    count: 1
clean_runs:
  - "All six zero-branching greps, the gate-sentence grep (3 hits), eleven of twelve cross-source parity greps, all anti-pattern greps, and the portability grep ran clean first-time with no ambiguity to resolve."
  - "Sibling grammar parity against mf-4-1's landed orchestrator (dispatch shape, filename grammar, double-hyphen rationale, status:active resolution, registry-flag-driven repeatable detection) matched byte-for-byte on first read — no reconciliation needed."
suggestions:
  - "The evaluator prompt's cross-source parity grep list could swap the bare `{framework-id}--{instance-id}-v{n}.md` pattern for the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form (or use `-F` on a shorter, form-agnostic substring like `-instance-id}-v`), since the true canonical anchor (init SKILL's session-template H1 line) uses brackets and the bare form only exists as an incidental comment in an unrelated template block."
  - "Worth deciding once, for future iterations of this prompt template: is an illustrative worked-example naming one concrete framework id (used to ground an abstract per-entry mechanism like Consumes-driven gate posture) inside the audit clause's 'generic examples' carve-out, or does it warrant its own explicit allowance separate from 'the repeatable pair's naming in the argument contract'? Treated it as covered by 'generic examples' here, but the clause's wording names only two carve-outs explicitly."
