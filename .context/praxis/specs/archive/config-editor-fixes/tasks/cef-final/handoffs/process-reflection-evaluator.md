```yaml
agent_step: evaluator

tool_friction:
  - pattern: "rg -A flag rejected in Bash — wrong flag format"
    detail: "Attempted `rg -A 5 '- name: config-editor-fixes' .claude/specs/completed.yaml` from Bash; command exited with 'unrecognized flag -'. The -A (after-context) flag requires `--context-before`/`--after-context` in some rg versions or the combined -C flag. Switched to the Grep tool with the -A parameter, which succeeded immediately."
    count: 1

clean_runs:
  - "Read tool on active.yaml and completed.yaml — both returned on first call with correct content"
  - "python3 YAML parse validation via Bash — both files confirmed valid on first attempt"
  - "rg -F 'config-editor-fixes' .claude/specs/active.yaml via Bash — returned exit 1 (no matches) as expected, confirming removal"
  - "Grep tool with -A 5 for config-editor-fixes entry in completed.yaml — returned the five-field block cleanly"
  - "git status and git log --oneline via single Bash call — clear output, no unexpected results"
  - "date -u +%Y-%m-%d — returned 2026-04-21, matching completed: field exactly"
  - "git status | rg patterns for lessons and templates — both returned exit 1 (no matches) confirming no forbidden changes"

suggestions:
  - "The evaluator prompt's example `rg -A 4 '- name: config-editor-fixes' .claude/specs/completed.yaml` will fail in Bash if invoked directly — the Grep tool handles -A correctly. The prompt should clarify: use the Grep tool (not Bash rg) when -A context lines are needed. Alternatively, rewrite the example as `rg -F 'config-editor-fixes' .claude/specs/completed.yaml` and note that context lines should be retrieved via the Grep tool's `-A` parameter."
```
