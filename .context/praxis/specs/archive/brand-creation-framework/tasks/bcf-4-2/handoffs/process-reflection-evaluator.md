agent_step: evaluator
predecessor_reads:
  - task_id: "bcf-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing read — Acceptance Reasoning section enumerated byte-parity evidence per framework; Deviations section documented no weight-3 placements with rationale; both consumed to preload expected findings before running structural checks"
tool_friction:
  - pattern: "S13 colour-system role-by-role anti-pattern grep produced an unexpected exit-0 hit requiring context read"
    detail: "rg -F 'each role' returned a hit in expression-axis-settings-per-role.md. The phrase appeared in Purpose section prose ('for each role where the brand intends a productive-vs-expressive split') as a quantifier over the expression-axis subset, not a prompt to author all 26 derived roles. Required reading the full file to confirm not a finding. One additional Read call consumed."
    count: 1
clean_runs:
  - "Parallel framework + corpus batching (Phase 2 review prompt-evolution recommendation 3) worked exactly as designed — six paired reads (framework Coverage map + corpus coverage_lenses) batched three per message reduced round-trips by half compared to sequential sweep pattern. No retries needed."
  - "All six S3 schema-key greps ran cleanly in a single batched command; 6 hits returned for each key across all six corpora with no surprises."
  - "S6 spacing-shape-motion three-lens sub-audit ran cleanly — verbatim grep for all three slugs in both files returned expected multi-hit results (3 in coverage_lenses + 4 in lens: fields in corpus; multiple hits in framework definition prose + Coverage map bullets); no false-positive confusion from multi-hit returns."
  - "S15 scope containment check confirmed clean on first attempt — git diff against all 19 prior corpora + framework definitions produced zero output; git status showed only expected untracked and one expected modified file."
  - "S10 generic-attribution anti-pattern grep ran cleanly in a single command; exit 1 (no hits) confirmed."
  - "History field counts (created/source/weight history) returned exactly 33 each on first attempt, matching total_questions sum of 33."
suggestions:
  - "The S13 colour-system anti-pattern grep pattern 'each role' is too broad — it matches legitimate explanatory prose in Purpose sections (quantifier over a subset) as well as the anti-pattern (prompt to author all 26 roles individually). A more precise pattern would be 'all \\d+ roles' or 'each of the \\d+ roles' to target the numeric-all-roles pattern specifically. Adding this refinement to the evaluator prompt's S13 colour-system grep would reduce false-positive context reads."
