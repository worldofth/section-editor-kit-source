```yaml
agent_step: review
tool_friction:
  - pattern: "rg command emitted empty output despite visible matches"
    detail: "Running `rg '^  handle:' site/.../text.yaml` via Bash returned no output (YAML uses 4-space indent for top-level list items, not 2). Had to rerun with `^ *handle:` loose match or rely on the Grep tool with `^  handle:` pattern. Added ~2 tool calls before finding the correct handle list."
    count: 1
  - pattern: "Initial parallel batch was large but all calls succeeded"
    detail: "First message fanned out 10 Read calls in parallel (prompt + 9 handoffs + progress index). All returned cleanly in one round, but the batch was near the practical limit of a single message — any single failure would have required a second round."
    count: 1
clean_runs:
  - "All Read calls on handoff artifacts and templates returned cleanly in one round"
  - "npm run type-check, npm run lint, npm run test, npm run build all ran and reported PASS on first attempt (test and build in parallel background)"
  - "Grep tool with `config.type === ['\"](tab|tabs|sections)['\"]` pattern returned 'No matches' cleanly on both integration files — confirming no special-case branches"
  - "Screenshot Read calls rendered PNG images inline and let me verify the three acceptance-criterion screenshots without needing file conversion"
  - "git diff --stat on the phase commits returned the full change set in a single call"
suggestions:
  - "For the rg indentation friction: project has a convention in CLAUDE.md about rg vs grep aliasing; consider adding a sibling note that YAML list items in this repo use 4-space indent under `fields:`, so `^  handle:` with 2 spaces matches nested repeater fields but not top-level ones. Alternatively, always prefer the Grep tool (which handles both forms better) over Bash `rg` invocations when searching YAML."
  - "Review template could suggest using `git diff --stat <phase-start>^..HEAD` as the first validation pass before running the full test suite — it confirms the scope of changes in seconds and catches any unexpected file touches (PHP/YAML drift) immediately. This is cheaper than re-running browser tests for a scope check."
```
