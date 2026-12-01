```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Catalogue pre-filter commands reference TypeScript src/ path"
    detail: |
      The catalogue's deterministic pre-filter Bash commands are written for the
      TypeScript project root (rg -n 'try \{' src/). This area is PHP-only with
      a different path. Adaptation was trivial (substitute the area path) but
      required a mental translation step that is not explicit in the catalogue entry.
      No retry was needed; the issue was noticed before issuing the commands.
    count: 1
  - pattern: "rg flag confusion: -> in flag name interpreted as redirection"
    detail: |
      First attempt to search for .then() chaining used 'rg -n "->then("' which
      caused rg to fail with 'unrecognized flag ->' because the shell parsed ->
      as part of the flag string. The pattern was discarded (PHP does not use
      .then() chaining — it is a JS pattern) and the command was not retried, so
      no functional impact. Noted because the confusion could affect future agents
      running PHP-area pre-filters that copy the TS-centric pre-filter commands
      without recognising the language mismatch.
    count: 1
clean_runs:
  - "rg for permission_callback returned all 15 sites in one pass; the three idioms were immediately visible from line numbers alone without needing additional context reads."
  - "rg for current_time|gmdate returned all date/time sites in a single pass; GlobalSectionsRepository and UsageIndexer were the only non-test files with results."
  - "rg for 'public function' with PHP glob returned the full method inventory in one pass; snake_case vs camelCase divergence was visible immediately in the output."
  - "Direct file reads for RestController.php (targeted line ranges), GlobalSectionsRepository.php, and UsageIndexer.php all resolved on first attempt with correct offset+limit estimates."
suggestions:
  - |
    The catalogue's 'Deterministic pre-filter' section could add a language-adaptation
    note: 'For PHP-only areas, substitute the area path for src/ and omit the async/await
    and .then() patterns (those are JS-only); the error-handling and naming-convention
    patterns remain applicable.' This would prevent the mental-translation overhead for
    future PHP-area finders.
  - |
    The catalogue's pre-filter Bash commands could use a path placeholder (e.g.,
    <AREA_PATH>) instead of hardcoding src/ so it is explicit that substitution is
    required. This would make the adaptation requirement visible without requiring
    the agent to recognise the TS-centric assumption.
```
