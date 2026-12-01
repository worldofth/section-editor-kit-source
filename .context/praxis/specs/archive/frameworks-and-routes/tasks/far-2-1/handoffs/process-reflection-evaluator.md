```yaml
agent_step: evaluator
tool_friction:
  - pattern: "zsh glob expansion on backtick+slash pattern in Bash"
    detail: "Phase 2c instructs running `rg -n \"`/[a-z-]+`\"` to find slash-syntax prose. When passed through zsh in a Bash tool call, the backtick-slash pattern triggered glob expansion and the command failed with 'no matches found'. Had to pivot to targeted patterns (`rg -n '/pause|/compact-lessons|/work-next'` etc.) for each route's relevant slash-commands."
    count: 1
  - pattern: "rg -c returning exit 1 for zero matches looks like command failure"
    detail: "Phase 5c uses `rg -c` to count .claude/ refs. When destination has zero hits, rg exits 1. When chained with `&&` the second command does not run. Had to structure the check as separate commands rather than a chained pipeline to see both source and destination counts clearly."
    count: 2
clean_runs:
  - "Primary stale-path sweep (Phase 2a) with `--pcre2` and negative lookaheads ran cleanly on first attempt — no flag errors."
  - "All `git diff` and `git status` commands ran cleanly without issues."
  - "Parallel-worktrees spot-check with `rg -l ... | rg -v` piped filter worked first attempt."
  - "Phase 6b frontmatter diff with `diff <(head -N ...) <(head -N ...)` process substitution worked cleanly on first attempt for all three routes."
  - "Phase 3c mermaid self-reference check — pivoted to `rg -n 'reference' ...` and found line 11 cleanly."
suggestions:
  - "For Phase 2c slash-syntax spot-check, the prompt should use a concrete pattern like `rg -n '/[a-z]'` (without backtick wrapping) rather than the backtick-wrapped version, which triggers zsh glob expansion when executed via Bash tool."
  - "For Phase 5c ref count checks, suggest using `rg -c '...' FILE || echo '0'` to normalize zero-match exits so chained `&&` pipelines work reliably."
```
