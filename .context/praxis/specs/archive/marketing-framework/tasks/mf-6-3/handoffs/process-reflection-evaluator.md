agent_step: evaluator
predecessor_reads:
  - task_id: "mf-6-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Sole predecessor artefact for this task; load-bearing for Phase A Pass 1 and for confirming the self-correction (verdict-vocabulary negation-prose rewrite) described in the generator's Deviations section."
tool_friction:
  - pattern: "Case-sensitive no-gate grep under-counts against the deliverable's actual lowercase quoting"
    detail: "The task-specific evaluator prompt's literal pattern `rg -n -F 'Wait for user to explicitly approve moving forward'` (capital W) returned 0 hits against a SKILL that consistently quotes the phrase in lowercase (`\"wait for user to explicitly approve...\"`). Had to re-run case-insensitively (`rg -n -i -F`) to surface the true 3-hit / 3-negation-prose / 0-net result the two-pattern check needs."
    count: 1
  - pattern: "Chained bash command aborted mid-sequence on an expected-failure step"
    detail: "Phase S step 3 (`ls .context/marketing/` expected to fail with 'No such file or directory') was chained with `&&` ahead of steps 4 and 5, so the nonzero exit from the expected failure short-circuited the rest of the chain and steps 4/5 output was silently missing from the first call's output. Had to re-run S4/S5 as a separate command."
    count: 1
clean_runs:
  - "All verbatim and anti-pattern greps (note path, three outcome names, plan section names, capacity/status keys, brand-vocabulary zero-hit checks, underscored-variant checks) ran clean on the first pass with the prompt's prescribed patterns."
  - "Cross-source schema-parity reads (synthesise-plan Element 1, init File 7/13, init-subject skeleton, spec.md Data Models/Requirement 8) all resolved on the first targeted read — no predecessor-file discovery loop needed."
suggestions:
  - "The task-specific evaluator prompt's no-gate check pattern should specify `-i` (or match the deliverable's actual lowercase quoting convention) explicitly, the way the base template's Negation-Prose Disambiguation section already recommends case-insensitive matching for the positive-grep half of the two-pattern check — this prompt's literal pattern as written will under-count on any deliverable that quotes the gate phrase in lowercase, exactly as it did here."
  - "Compose Phase S's expected-failure probes (e.g. `ls .context/marketing/` expected to error) as standalone commands rather than mid-chain `&&` links, so a correctly-failing check doesn't silently swallow the remaining checks in the same call."
