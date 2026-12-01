```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "scd-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing artefact — Deviations and Confounder Resolutions sections drove Phase Sw confounder and count-parity assessment"
tool_friction:
  - pattern: "rg -c counts lines not match instances"
    detail: "work-next/SKILL.md line 281 has two /praxis work-next references after the sweep, but rg -c returns 2 (lines 281 and 304). Had to cross-reference the generator's Deviations section to confirm that 2 lines with 3 total instances is correct and within ±1 tolerance."
    count: 1
clean_runs:
  - "All four Phase Sw greps ran first-try with correct working-directory prefix and returned expected output"
  - "Phase L rg commands (ls, id grep, total_lessons grep) all matched generator's pre-reported values exactly"
  - "git diff per-file commands produced clean, readable diffs for Phase P pattern-parity review"
  - "Spec Lesson Recommendations section located via rg -n 'Lesson' in one call"
suggestions:
  - "Phase Sw step 2 in the evaluator prompt could note explicitly that rg -c counts lines not occurrences, so that a file with two bare references on one line shows count N-1 rather than N. This would prevent an evaluator from flagging a false parity mismatch when the generator correctly rewrote both references on that line."
```
