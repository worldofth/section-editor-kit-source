```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg regex parse error on unclosed group"
    detail: "rg -Fn 'execSync(' failed with regex parse error because the bare parenthesis in the pattern is treated as a regex group. Had to use rg -Fn (literal-string flag) to escape it."
    count: 1
  - pattern: "rg with grep-style flags"
    detail: "Attempted `rg -F 'execSync(' --include='*.ts'` which is a grep-style flag. Corrected to rg -g '*.ts' glob syntax per project instructions."
    count: 1
  - pattern: "find with -name returning index files"
    detail: "Used find for barrel-file pre-filter because the catalogue's rg command form (src/**/index.ts) uses glob expansion that doesn't work directly in rg without -g. Switched to find then inspected each file."
    count: 1
clean_runs:
  - "Reading all 11 lesson detail files in parallel pairs — all Read calls succeeded on first attempt."
  - "rg -Fn 'plugins_loaded' scoped to both PHP plugin directories — clean output, no retries."
  - "rg -Fn 'parse: false' across src/ — clean output, all candidates found in first run."
  - "rg -Fn 'useRef(true)' — immediately found all three candidates in one pass."
  - "rg -Fn 'mockReturnValue({' — found all candidates in one pass across src/ and tests/."
  - "mkdir -p for creating the project-aware/handoffs/ directory — succeeded on first attempt."
suggestions:
  - "The catalogue pre-filter for barrel-files uses `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '` which doesn't work as a single rg command (glob expansion in src/**/ is shell-dependent). A cleaner pre-filter would be `find src -name 'index.ts' -o -name 'index.tsx' | xargs rg -Fl 'from '` or split into find + rg steps."
  - "The catalogue pre-filter for subprocess-injection uses `rg -F 'exec(' && rg -F 'shell: true' && rg -F 'shell:true'` — the `&&` chaining stops on first non-zero exit, which is the expected signal (exit 1 = matches found). The pattern for this category's pre-filter is DIRTY = matches found (non-zero exit). Ensure finder prompt clarifies that for subprocess-injection, exit 1 is not a blocker but a positive signal."
```
