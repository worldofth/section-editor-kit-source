```yaml
agent_step: generator
tool_friction:
  - pattern: "File too large to read in one pass"
    detail: "review-result-1.md exceeded the 25000-token read limit — had to use rg to locate D2 verdict lines and Read the review with offset/limit instead of loading the full file. review-fix-result-1.md loaded cleanly on the first Read call."
    count: 1
  - pattern: "rg used instead of grep"
    detail: "Per project memory, grep is aliased to rp in zsh config, so all search calls used rg directly. No friction encountered once this convention was applied."
    count: 0
clean_runs:
  - "active.yaml and completed.yaml both read cleanly on first attempt — small files, no token limit issues."
  - "Edit calls to active.yaml and completed.yaml both applied on first attempt with no failures — strings were unique and the old_string match was unambiguous."
  - "Stale-path confirmatory rg calls all returned expected results first attempt (zero hits in active.yaml; 2 hits in completed.yaml; zero site-relative-path hits)."
  - "date -I returned the ISO date immediately with no discovery needed."
  - "tasks/index.yaml read cleanly; e2e-review-full status field located without search."
suggestions:
  - "For large review files (review-result-1.md was 32K+ tokens), the prompt could note that a targeted rg pass for 'D2|APPROVE|Recommendation' followed by offset-limited Read is the expected access pattern, rather than expecting the full file to load. This would prevent a first-Read failure and the rg-then-Read recovery loop."
```
