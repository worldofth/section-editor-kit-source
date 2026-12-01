```yaml
agent_step: generator
tool_friction:
  - pattern: "Bash rg invocation fails with 'unrecognized flag --output'"
    detail: "Called rg from Bash with '--output' as the first positional argument (intending to search for the literal string '--output'); rg interpreted it as an rg CLI flag. Had to switch to the Grep tool instead, which routes to ripgrep correctly and interprets the pattern as the search pattern, not as an rg flag."
    count: 2
clean_runs:
  - "Read tool retrieved all context files in parallel on the first call with no retries."
  - "All three Edit calls to the audit-procedure template (Preconditions section, Step 2.5 insertion, A3 --output fix) succeeded first-try with unique old_string anchors."
  - "All 4 Edit calls to evaluator/prompt.md succeeded first-try — the old_string anchors were unique within the file."
  - "All 3 Edit calls to composition-diagram.md succeeded first-try — prose context around each occurrence was distinct enough for unique matching."
  - "Post-edit Grep sweeps (per-file --output checks + final two-directory sweep) returned the expected results without retries."
suggestions:
  - "The prompt's sweep verification command uses rg directly via Bash (`rg -n \"--output[ =]test-results-\" ...`). Since grep is aliased to rp in the project's zsh config and the Bash tool environment may not have this alias, add a note to always use the Grep tool (or rg via Bash with the pattern as the first argument, not confused with rg flags) for sweep verification. The failure mode is subtle: rg interprets '--output' at the start of the command as an rg flag, not as the search pattern."
```
