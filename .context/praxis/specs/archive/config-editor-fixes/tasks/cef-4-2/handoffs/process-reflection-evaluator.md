```yaml
agent_step: evaluator
tool_friction:
  - pattern: "grep alias collision"
    detail: "Attempted 'grep -A 5' in Bash to inspect diff output; CLAUDE.md notes grep is aliased to rp in zsh. Switched to rg immediately. Only one occurrence — caught before running."
    count: 1
clean_runs:
  - "Docker preflight (make ps, make up, make isAccessible) completed without issue on first attempt."
  - "make test ran cleanly on first attempt — 318 tests passed."
  - "agent-browser login flow and navigation to config editor completed without friction."
  - "Save Config click redirected correctly to ?page=wce-config&notice=saved on first attempt."
  - "rg -F 'childrenMultiple' grep returned zero hits cleanly confirming complete removal."
  - "git checkout -- to restore fixture ran cleanly."
suggestions:
  - "The grep-alias collision is a common evaluator friction point. Evaluator prompt already uses rg in its cross-cutting grep instruction, but the advice could be bolded or made into a boxed warning to prevent the habit of reaching for grep in ad-hoc inspection commands."
```
