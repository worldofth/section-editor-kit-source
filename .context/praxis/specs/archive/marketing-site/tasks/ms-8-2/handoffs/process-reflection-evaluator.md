```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ms-8-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: counts (127/128, 73/74), expected status list, ZIP hash and deviation notes were all re-verified against it"
tool_friction:
  - pattern: "zsh pipestatus/EXIT confusion"
    detail: "For the first rehearsal run I piped through `rg -v` and printed `${pipestatus[1]:-$?}`; the EXIT value was not meaningful. Relied on the script's own final `REHEARSAL OK` line instead (the script is set -e, so reaching it proves success). Gate runs used direct `; echo EXIT=$?` and were reliable."
    count: 1
  - pattern: "cat chain with ===== separator"
    detail: "`cat a; echo ====== ; cat b` errors in zsh because the bare token `======` is parsed as a command; output still returned but the call exit code was 1."
    count: 1
clean_runs:
  - "Seven gate tokens each run as their own call with direct exit codes, all green first time."
  - "Both rehearsal runs completed with REHEARSAL OK and left no scratch dirs, HEAD unchanged."
  - "Read-only git verification (status, diff, ls-files, check-ignore, rev-parse) was sufficient for the whole edits audit."
suggestions:
  - "Prompt could tell the evaluator to avoid piping the rehearsal script through a filter when it wants the exit code, or to rely on the final REHEARSAL OK line (ties to the pipestatus entry)."
  - "Prompt could state the nested-set membership is not printed by the rehearsal script (only the diff), so the evaluator should derive the og fonts/png/token/schema checks from `git ls-files` plus an empty monorepo-only diff, or the script could print the nested list."
  - "Clarify whether an optional runbook block (E) whose lines contain the `<URL>` placeholder counts as 'a remote added unconditionally'."
```
