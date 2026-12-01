agent_step: evaluator
tool_friction:
  - pattern: "Counting table rows required a non-obvious regex anchor"
    detail: "Needed to count data rows in the markdown table while excluding header/separator lines. Used `rg '^| [a-z]'` — worked first attempt, but the pattern choice (lowercase letter after pipe+space to exclude the header row) requires knowing the table structure in advance."
    count: 1
clean_runs:
  - "All Read calls to field-type YAMLs succeeded first attempt — files are small and paths are predictable."
  - "git status and git diff commands ran cleanly with no retries."
  - "ConfigTransformer.php Grep for the hidden-field structural markers (`if.*\\$type.*hidden` and `case 'hidden'`) located both blocks immediately."
  - "Fixture cross-reference checks (rg for type handles in showcase.yaml and content-22.yaml) all returned unambiguous results on first attempt."
suggestions:
  - "The evaluator prompt could include the exact rg incantation for counting table data rows (e.g., `rg -c '^\\| [a-z]'`) to avoid the evaluator needing to derive a table-row counting pattern from scratch."
