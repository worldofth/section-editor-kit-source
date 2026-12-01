```yaml
agent_step: evaluator

# Iteration 1 reflection (archived)
iteration_1:
  tool_friction:
    - pattern: "Sequential file reads for context loading"
      detail: >
        The prompt specifies six context files to read in order. All six were read in
        two parallel batches (prompt + generator handoff first, then deliverable + manifest
        + spec + plan in parallel, then create-spec + evaluator-result template in parallel).
        No retries or failures — batching parallel reads where dependencies allowed worked
        smoothly.
      count: 0

  clean_runs:
    - "Both rg grep commands (Phase A stale-path sweep and Phase C.2 project-agnostic sweep) returned results first attempt with no flag confusion."
    - "File numbering discrepancy ('12 of 12' vs '13 of 13') found by rg pattern match and confirmed by targeted Read of lines 320-334 — single pass."
    - "Evaluator-result template read and format applied without needing to re-read for field definitions."
    - "Manifest vs. SKILL.md content comparison done entirely via Read tool with precise offset/limit — no re-reads needed."

  suggestions:
    - >
      The prompt says "Run this check" and "Expected: zero hits" for Phase A, but then
      requires the evaluator to classify each hit. On a file with many hits this would
      require a second contextual Read pass to locate each hit in context. Consider
      adding "Use rg -n for line numbers; then Read the surrounding lines for each hit"
      to Phase A so classification is one-pass rather than requiring a separate Read call.

# Iteration 2 reflection
iteration_2:
  tool_friction: []

  clean_runs:
    - "All four handoff context files (generator-result-1.md, evaluator-result-1.md, generator-result-2.md, SKILL.md) read in two parallel batches without retries."
    - "Targeted rg pattern 'File 1[23] of 1[23]|File 12 of 12|File 13 of 13' confirmed the heading fix on first invocation."
    - "Phase A and C.2 sweeps returned same expected hits as iteration 1 — no new issues surfaced."
    - "Template files (evaluator-result.md, process-reflection.md) were already cached from iteration 1 context — reads succeeded first attempt."
    - "Iteration 2 evaluation was substantially lighter than iteration 1: only two targeted fixes to verify, no new structural checks needed."

  suggestions:
    - >
      For targeted-fix iterations (where the generator made only 1-2 specified changes),
      the evaluator prompt could include a fast-path section: "If iteration N addresses
      only the findings from iteration N-1, verify only those specific changes plus run
      the Phase A and C.2 sweeps. Re-verify all other phases only if structural changes
      were made." This would reduce redundant re-reads on simple fix iterations.
```
