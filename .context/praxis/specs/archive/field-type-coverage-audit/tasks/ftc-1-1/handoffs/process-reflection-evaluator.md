```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for Phase A Pass 1 — verified substantiveness of Acceptance Reasoning section and cross-referenced all claims against the deliverable file"
tool_friction:
  - pattern: "Phase A Pass 2 row-count regex mismatch"
    detail: "Evaluator prompt specifies `rg -c '^\\ '` (pipe+space) should equal the union count (43). Running the command returned 56, not 43. The discrepancy is because the file contains multiple GFM tables (Column Glossary, Coverage Table, Known Gaps) that all use pipe+space syntax — glossary rows and the known-gaps table header also match the pattern. Required manual line-range inspection (lines 39–81) to confirm 43 data rows directly, since the grep method was unreliable for multi-table files."
    count: 1
  - pattern: "global-section row grep returned no output"
    detail: "Evaluator prompt's pattern `| global-section ` does not match the table row because the handle is backtick-quoted: `| \\`global-section\\` |`. Had to use `rg -n 'global-section'` (unquoted) to locate the row, then read line 52 directly to confirm `missing ❌`. The prompt's suggested literal pattern is only valid if the table uses unquoted handles in the first column."
    count: 1
clean_runs:
  - "S3 frontmatter grepping (`^spec:` and `^type: reference$`) returned exactly one hit each on first attempt"
  - "S6 misplacement annotation count (`rg -c -F 'should be pro'`) returned 12 on first attempt; threshold check was immediate"
  - "Q5 YAML-location spot-checks via `ls site/web/app/plugins/wp-component-editor*/configs/field-types/<handle>.yaml` worked cleanly for all 5 rows"
  - "Feature-flag-ambient spot-checks (`rg -F '__FEATURE_FIELD_<HANDLE>__' vite-plugins/feature-flags.d.ts`) worked on first attempt for all handles tested"
  - "FieldType union member count command (`awk 'NR>=40 && NR<=65' src/types/index.ts | rg -o \"'[a-z][a-z-]*'\" | sort -u | wc -l`) returned 43 on first attempt"
suggestions:
  - "Phase A Pass 2 row-count instruction: update the prompt to note that `rg -c '^\\ '` counts ALL pipe+space rows in the file, not just data rows. For multi-table deliverables, specify that the evaluator should verify data rows by direct line-range inspection (e.g., `awk 'NR>=<data-start> && NR<=<data-end>'`) rather than relying on the regex count equalling N."
  - "Phase A global-section pattern: update the prompt's suggested grep pattern from `| global-section ` to `global-section` (or note that the first-column format uses backtick-quoted handles, so the pattern should be `| \\`global-section\\``). The current pattern silently returns no output without indicating an error."
```
