agent_step: evaluator
tool_friction:
  - pattern: "git status scope-containment interpretation"
    detail: "Check 1e found three modified files instead of the expected two. The third file (handoffs/index.yaml) required reading the generator handoff and the evaluator prompt carefully to confirm it was expected pipeline bookkeeping, not a scope violation. This required cross-referencing two sources before reaching a verdict, adding a small reasoning step."
    count: 1
clean_runs:
  - "Parallel initial reads of all five context sources (prompt, generator handoff, active.yaml, completed.yaml, full-spec-review, spec.md) completed cleanly in two batched rounds with no retries."
  - "All five mechanical checks (1a–1e) ran and returned clear output on first attempt."
  - "YAML parse checks passed with empty output, confirmed with appended echo for positive signal."
  - "git diff completed.yaml | rg pipeline produced clean single-entry diff on first attempt."
suggestions:
  - "For Check 1e, the evaluator prompt could explicitly note that a modified handoffs/index.yaml is expected pipeline bookkeeping (not a scope violation) if the generator registered its artifact there. Currently the prompt says untracked handoff files are expected but does not address the case where index.yaml was pre-existing and gets modified — a single clarifying parenthetical would remove ambiguity."
