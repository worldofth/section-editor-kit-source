```yaml
agent_step: generator
tool_friction:
  - pattern: "PCRE regex in Bash rg command failed without --pcre2"
    detail: "First attempt at the residual-.claude/ reference audit used the pattern from the prompt verbatim: `rg '\.claude/(lessons|templates|...|specs(?!/archive)|...)' ...`. Failed with 'look-around not supported' because the negative look-ahead `(?!/archive)` requires --pcre2. Retried with `--pcre2` flag and succeeded."
    count: 1
clean_runs:
  - "All Read tool calls for source and target files succeeded on first attempt — reading source+target pairs in parallel batches was efficient."
  - "Edit tool calls for L1 (single-field weight bump) and T1 (section insertion) and T4 (two separate insertions) all succeeded on first attempt after reading files."
  - "Write tool calls for T2 and T3 (new files) succeeded on first attempt."
  - "The `diff` command for each C1/C2/C3 row confirmed path-rewrite-only classification immediately — no ambiguity in those diffs."
suggestions:
  - "For tasks that include the canonical `.claude/` reference audit pattern, the prompt already documents the --pcre2 requirement. Adding an explicit example showing the `--pcre2` flag in the Bash snippet (not just in the rg description block) would prevent the first-attempt failure."
```
