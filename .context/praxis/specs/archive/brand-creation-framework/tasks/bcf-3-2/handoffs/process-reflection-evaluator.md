```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "bcf-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Generator's Acceptance Reasoning section named byte-parity verification per framework — this was the load-bearing read for calibrating S6 expectations and for interpreting the two WCAG audit contextual mentions in inclusive-inputs."
tool_friction:
  - pattern: "rg -c with zero-count filter returning shell exit 1"
    detail: "S4 anti-pattern grep (framework_category: verbal) and S12 weight-3-in-other-seven-corpora grep exited with code 1 (no matches) rather than printing 0-count lines. Had to inspect exit code rather than output to confirm zero hits. Anticipated from the evaluator prompt's warning about rg exit codes, but caused a minor output-parsing moment."
    count: 2
clean_runs:
  - "Parallel framework+corpus batching (S6 nine-framework sweep): All nine paired calls batched as four independent calls in the first message and five in the second. The pattern from Phase 2 review rec 3 worked exactly as described — round-trips halved relative to sequential sweep. No YAML parsing surprises in any coverage_lenses block."
  - "S5 for-loop command: Single Bash call with a for-loop across nine framework ids returned framework_id, total_questions, and id-count per corpus cleanly in one pass."
  - "S9/S10 H2-spine and History-field counts: rg -c piped to wc -l returned file counts matching expected totals (49) on first attempt for all three section names and three History field names."
  - "Key-order parity (P1): rg -n '^[a-zA-Z_]+:' on three index.yaml files showed identical top-level key order at a glance with no ambiguity."
  - "Detail-file H1 spot-check: rg -n '^# ' on semiotic-positioning/*.md returned all six H1s in one call; all were clearly questions."
suggestions:
  - "For the S4 / S13 anti-pattern greps where zero hits is the expected outcome: the prompt could note that rg exits 1 on zero matches and that 'exit: 1' in the output is the passing signal — not a command failure. A brief note in the anti-pattern grep steps ('exit 1 = zero matches = pass') would remove the minor output-parsing moment."
```
