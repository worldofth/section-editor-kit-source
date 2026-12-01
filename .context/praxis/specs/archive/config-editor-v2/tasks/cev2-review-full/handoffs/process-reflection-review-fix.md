```yaml
agent_step: review-fix
tool_friction:
  - pattern: "Investigating a Low finding that turned out to be already-fixed"
    detail: "L1 (metaConfig variable rename) was in scope per human decision, but ripgrep across the plugin includes/ directory returned zero matches. The Phase 8 cleanup commit had already removed the residual names; the review report's citation was stale. Took two Grep calls to confirm."
    count: 1
  - pattern: "Large test file could not be Read in full"
    detail: "tests/AdminPagesTest.php exceeded the 10k-token limit for a single Read. Used targeted offset/limit reads and a Grep call to locate the relevant loadFieldTypes / handleCreateConfig sections rather than reading the whole file."
    count: 1
clean_runs:
  - "All five validations (type-check, lint, test, build, php-test) passed on first run after the code changes — no iteration needed."
  - "Lesson two-step pattern (write detail .md, then edit index.yaml with new entry + increment total_lessons) worked cleanly."
  - "Template backport edits (Predecessor Output / What Stays into refactor.md; assumption-log bullet into phase-review.md) landed in single Edit calls each."
suggestions:
  - "Review reports should either cite exact line numbers with current git SHA or be regenerated against HEAD before review-fix runs — the L1 'metaConfig residual' citation was stale and cost a round-trip to confirm. A future review template could require review agents to run `rg` on each Low finding's target symbol and fail the report if no matches exist."
  - "For review-fix tasks where some findings may already be resolved, add an explicit 'verify each finding is still present' pre-step to the review-fix template. This would catch stale L-tier citations before the fixer spends tool calls confirming them."
```
