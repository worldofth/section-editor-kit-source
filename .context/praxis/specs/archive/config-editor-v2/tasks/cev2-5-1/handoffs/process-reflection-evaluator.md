```yaml
# Iteration 1
agent_step: evaluator

tool_friction:
  - pattern: "Large git diff output truncated by tool — required reading from temp file"
    detail: |
      The git diff for ConfigTransformer.php was ~1058 lines. The Bash tool's persisted-output
      mechanism saved it to a temp file but the temp file itself exceeded 10000 tokens, requiring
      two offset-based Read calls to cover the full diff. This added two extra tool calls.
    count: 2

  - pattern: "Evaluator-brief ambiguity required careful re-reading before classifying failures"
    detail: |
      The two test errors were PHP 'Undefined array key' errors in ConfigTransformerTest. The
      brief distinguishes 'expected' failures (assertion mismatches on old handle names) from
      'genuine' failures (PHP errors, exceptions). Took one careful re-read of the classification
      rules to confirm these were in the genuine-failure category, not the expected-failure
      category — even though they both occurred in ConfigTransformerTest and were directly caused
      by the architectural change.
    count: 1

clean_runs:
  - "make test ran successfully first attempt without needing docker start — containers already up"
  - "git status and git diff correctly showed only ConfigTransformer.php as modified"
  - "Field-type YAML glob found all 34 YAML files in one call"
  - "Targeted Read calls to ConfigTransformer.php in 200-line segments covered the full file in four reads"
  - "Template reads (evaluator-result.md, process-reflection.md) worked first attempt"

suggestions:
  - |
    For the large-diff truncation issue: the evaluator prompt could note that git diffs for large
    PHP files may require reading from the persisted-output temp file in multiple chunks. A
    suggested pattern: "If git diff output is truncated, read the saved file using offset+limit
    to cover the full content." This would save one discovery step.
  - |
    For the failure classification ambiguity: the evaluator prompt already covers this well, but
    adding a worked example of the distinction (e.g., "assertion failure: expected 'selectMultiple'
    got 'multiple' — this IS expected; PHP error: Undefined array key 'options' — this is NOT
    expected") would make the classification unambiguous without re-reading.
```

---

```yaml
# Iteration 2
agent_step: evaluator

tool_friction:
  - pattern: "git diff output too large to read inline — required multiple chunked reads"
    detail: |
      The combined git diff (ConfigTransformer.php + ConfigTransformerTest.php) was 55.8KB,
      persisted to a temp file. The temp file exceeded 10000 tokens, requiring 4 offset-based
      Read calls (200-line chunks each) to cover the full diff content.
    count: 4

clean_runs:
  - "make test passed on first attempt — all 296 tests passed with 1106 assertions"
  - "git status and git diff confirmed expected files changed (ConfigTransformer.php, ConfigTransformerTest.php, handoffs/index.yaml)"
  - "YAML field-type file reads for cross-reference verification found matching handles on first check for all sampled types (number, select, link, address, color, icon, tabs, repeater)"
  - "Template and context file reads worked first attempt with no retries"

suggestions:
  - |
    For evaluators dealing with large diffs: suggest reading each changed file's diff separately
    using 'git diff -- <file-path>' rather than the combined git diff. This avoids the persisted-
    output overflow and eliminates the need for chunked temp-file reads. The evaluator prompt
    could include: "For large diffs, run 'git diff -- <path>' per file rather than a combined diff."
```
