```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to understand what was implemented and which deviations to scrutinise during qualitative review."

# Iteration 2 additional reads
  - task_id: "ifm-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Iteration 2 targeted-fix read — confirmed changes limited to resolveFieldConfig return value and new test 7d."
  - task_id: "ifm-3-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to confirm iteration-1 finding scope before re-evaluating."
tool_friction:
  - pattern: "Large Bash output saved to persisted file required secondary Read"
    detail: "Full test suite output (35-37KB) exceeded Bash preview size; had to Read the saved file at the persisted path to see the final summary lines. The offset exceeded the file length on first attempt because the preview showed KB size not line count — had to correct offset to near end of file. Recurred on iteration 2 with same pattern."
    count: 2
clean_runs:
  - "type-check and lint ran in parallel and both returned immediately with zero output (exit 0) — no friction on either iteration."
  - "Targeted migration test run (npm run test -- src/lib/migrations/) completed cleanly on first invocation (27 tests on iteration 2)."
  - "All three source files (failures.ts, runner.ts, runner.test.ts) read cleanly in a single parallel call."
  - "git status and git diff invoked in parallel — both returned correct output first try."
suggestions:
  - "For the persisted-output Read friction: the evaluator prompt could note that when Bash output exceeds preview size, Read the persisted path near the end (e.g., offset=last-50-lines) rather than attempting to guess line counts from KB size."
```
