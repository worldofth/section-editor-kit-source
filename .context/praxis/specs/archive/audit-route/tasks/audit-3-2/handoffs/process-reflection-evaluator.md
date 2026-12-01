```yaml
agent_step: evaluator
tool_friction:
  - pattern: "rg -Fc count discrepancy in chained bash command"
    detail: "Phase A Pass 2 combined multiple grep/git commands into one Bash call using &&. rg -Fc with zero hits exits 1, which caused the chained command to abort early (before git diff --stat and git status ran). Had to split the zero-hit check into a separate Bash call with explicit exit code capture."
    count: 1
  - pattern: "rg literal-brace pattern fails in regex mode"
    detail: "First attempt to grep for 'audit/{date}' using standard rg (not -F) failed with regex parse error: repetition quantifier expects a valid decimal. Switched to grep-with-pipe on 'date' key or used rg -F as the evaluator prompt correctly specifies. Used rg -Fn 'audit/' then piped through grep 'date' as a workaround."
    count: 1
clean_runs:
  - "Lint (npm run lint) passed cleanly on first run — no retry needed."
  - "All Phase S structural checks (ls, git diff --stat, rg for phase headings, rg for pin sentence) returned correct results on first attempt."
  - "Phase Q grep suite (7 manifest fields, 4 exclusion paths, 3 validation commands) all ran cleanly in single Bash calls."
  - "Read tool on SKILL.md lines 29–120 returned the full Phase 0 section cleanly for qualitative review."
  - "Process reflection generator file read cleanly on first attempt."
suggestions:
  - "Phase A Pass 2's combined grep suite (the big chained command in the evaluator prompt) should not use && to chain rg -Fc calls — if any individual rg call exits 1 (zero hits), the chain aborts. The prompt should use semicolons or separate Bash calls for zero-hit-expected checks."
  - "The evaluator prompt's Phase Q check 4 (`rg -F 'audit/{date}-{n}/baseline/'`) should note that the pattern contains braces which are regex metacharacters — always use rg -F, never bare rg, for this pattern."
```
