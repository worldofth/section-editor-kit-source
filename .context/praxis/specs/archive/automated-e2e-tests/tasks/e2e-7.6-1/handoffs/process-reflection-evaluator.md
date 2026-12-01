```yaml
agent_step: evaluator
tool_friction:
  - pattern: "rg regex with square brackets failed when passed as positional argument"
    detail: "First attempt at `rg -n \"--output[ =]test-results-\" ...` produced `rg: unrecognized flag --output[` because the shell parsed `--output[` as a flag before rg saw the pattern. Required adding `-e` flag to force pattern interpretation. Second attempt with `rg -n -e ...` succeeded immediately."
    count: 1
clean_runs:
  - "Reading the prompt, generator-result, c3-c4-context, and evaluator-result template files all succeeded on first attempt."
  - "rg heading-structure checks (S1, S2 step numbering) returned clean, unambiguous output on first call."
  - "git status and git diff --stat returned clear scope-containment data on first call."
  - "All Read calls to spot-check specific line ranges in template files succeeded on first attempt."
suggestions:
  - "The evaluator prompt's Phase Po example command uses a bare regex `--output[ =]test-results-` that will fail when passed without `-e` in some shells. The prompt could note that rg requires `-e` when the pattern starts with `--` (to prevent flag misparse) — e.g., `rg -n -e \"--output[ =]test-results-\" ...` instead of the current form."
```
