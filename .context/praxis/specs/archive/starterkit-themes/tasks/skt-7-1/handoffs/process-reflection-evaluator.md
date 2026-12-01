```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "skt-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to scope the verification plan (claimed counts, deviations, carry-forward surface for skt-7-2) before running any checks."
tool_friction:
  - pattern: "agent-browser screenshot flag name"
    detail: "First attempt used `--full-page` (guessed from prior sessions' phrasing); the actual flag is `--full` / `-f`. Ran `agent-browser screenshot --help` and retried successfully."
    count: 1
  - pattern: "wp-cli chained `&&` commands abort on an expected-error step"
    detail: "Chained `wp post meta get 168 _sek_data && wp eval ...` — the meta-get intentionally exits 1 once the key is deleted (that's the assertion being made), which aborted the rest of the `&&` chain before the isImported()/uploads-dir checks ran. Split into separate Bash calls."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free/premium, make isAccessible) and make test both ran clean on the first try, matching the canonical commands in commands.json exactly."
  - "wp eval one-liners for import()/remove() via the correct container name (sek_free_php_cli, confirmed via make ps SITE=free first) worked first time, including reconstructing a ConfigLoader for the active theme inline."
  - "grep-based residual-token and Maps-reference checks against the dumped _sek_data JSON were direct and conclusive (zero matches expected and found)."
suggestions:
  - "For the tool_friction `agent-browser screenshot` flag: worth adding the correct flag name (`--full`, not `--full-page`) to the agent-browser lesson/memory entry on screenshot usage, since this is the second session to guess wrong on a flag name for this CLI."
```
