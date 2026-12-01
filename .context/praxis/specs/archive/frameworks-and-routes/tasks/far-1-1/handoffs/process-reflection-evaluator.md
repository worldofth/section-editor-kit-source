```yaml
agent_step: evaluator
tool_friction:
  - pattern: "rg lookahead syntax error without --pcre2 flag"
    detail: "The primary sweep command in the evaluator prompt uses negative lookaheads (?!archive) and (?!agent-browser). Running `rg -n \"pattern\"` without --pcre2 produced exit code 2 with 'look-around not supported' error. Required one retry adding --pcre2 flag before the sweep ran."
    count: 1
  - pattern: "Piped rg output via Bash producing encoding error"
    detail: "Attempted `ls frameworks/praxis/templates/generator/ | rg -E '(pattern)'` to filter ls output. Got 'grep config error: unknown encoding' because -E is a flag name collision in the piped context. Abandoned the pipe and used direct ls inspection instead."
    count: 1
clean_runs:
  - "Read tool on source and copy files for side-by-side comparison worked on first attempt for all files."
  - "git status, git diff HEAD --, and find commands all worked cleanly on first attempt."
  - "rg -n 'dirname' on scripts directory worked first time with no quoting issues."
  - "Phase 2b preserved-references checks (parallel-worktrees, archive paths) all returned expected results on first attempt."
  - "diff command between source and copy files (using absolute paths) gave clean output for all spot-checks."
suggestions:
  - "The evaluator prompt Phase 2a command should include the --pcre2 flag explicitly: `rg -n --pcre2 \"...\"`. The current command will always fail on first attempt because ripgrep's default engine does not support lookaheads. Adding the flag to the command in the prompt would eliminate the retry loop."
  - "The per-destination listing section (Phase 1c) could note that ls output piped to rg fails with -E flag collision; instruct evaluators to inspect ls output directly rather than filtering through rg."
```
