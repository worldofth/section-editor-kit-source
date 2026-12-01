agent_step: evaluator
tool_friction:
  - pattern: "Docker WP-CLI unavailable for test-page cleanup spot-check"
    detail: "Attempted `docker compose exec php-cli wp --allow-root post get 208 --field=post_status` — permission denied. Had to fall back to screenshot evidence (05-page-trashed.png) per the evaluator prompt's skip clause. The evaluator prompt already anticipates this: 'If Docker is unavailable, skip the check and note it.'"
    count: 1
  - pattern: "Grep tool `file_path` parameter error — must use `path`"
    detail: "Two Grep calls failed with InputValidationError for unexpected parameter `file_path`. Corrected to `path` parameter on retry. Standard Grep tool schema uses `path`, not `file_path`."
    count: 2
  - pattern: "rg field-count command returned 0 on initial pattern"
    detail: "First attempt `rg '^  - type:' kitchen-sink-arc-b.yaml | wc -l` returned 0 because the YAML uses `- label:` at the field level, not `- type:`. Had to read the YAML directly to understand structure, then retry with `rg '^  - label:'` which returned 35. The verification-procedure's suggested rg command is wrong for this YAML format."
    count: 1
clean_runs:
  - "Reading all context files in one parallel batch (evaluator prompt, generator-result-1, arc-b-verification, process-reflection-generator, deliverable-structure, verification-procedure, cef-7-7 baseline) — all reads succeeded first try"
  - "Git diff scope containment check — single compound command returned empty output for all three source directories immediately"
  - "Grep for REGRESSED/NEW FINDING/N-1 patterns in arc-b-verification.md — all returned correct results on first attempt after fixing the `path` parameter"
  - "Writing evaluator-result-1.md — no retry needed; template structure clear from template read"
suggestions:
  - "The verification-procedure.md's suggested rg field-count command (`rg '^  - type:' kitchen-sink-arc-b.yaml`) does not match the actual YAML format (fields use `- label:` not `- type:`). Update to `rg '^  - label:' kitchen-sink-arc-b.yaml | wc -l` or more precisely count only top-level fields (lines with exactly 2-space indent). This affects Phase 2 completeness check."
  - "The evaluator prompt's Phase 1c (test-page cleanup check) should note that Docker WP-CLI is commonly unavailable to evaluator agents due to permission scope. The prompt already has the skip clause but the fallback (accept screenshot evidence) could be made explicit to avoid the failed tool call."
