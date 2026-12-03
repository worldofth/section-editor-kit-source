## Iteration 1

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-6-1"
    handoff: "handoffs/runbook-result-1.md"
    notes: "the record under verification"
tool_friction:
  - pattern: "stdin redirect collision in a while-read loop"
    detail: "First Phase 3 script wrote `done < file </dev/null`; the later redirect won, so the sitemap loop read nothing and reported 0 URLs. Caught because the count was 0 against the expected 7 and 35; removed the extra redirect and re-ran."
    count: 1
  - pattern: "script flags expected non-200 as FAIL"
    detail: "The shared fetch helper marked the 404 and /article/ rows FAIL (it expects 200 and zero meta noindex); judged by hand in the table."
    count: 2
clean_runs:
  - "Read shell-hazards.md with Read first; no zsh special-variable or head-pipe problems"
  - "Fence extraction by heading and fence markers, byte-identical to the maker's files by cmp"
  - "check:prefix ran first time after the auto-mode allow rules"
suggestions:
  - "Prompt Phase 3: say the `/does-not-exist/` and `/article/` rows have their own expected status and meta count, so a helper built for sitemap pages is not reused unchanged."
  - "Prompt Phase 3: warn that `while read ... < file` must not also carry `</dev/null` (the prompt's own `</dev/null` advice applies only when the loop reads from a pipe or heredoc and a command inside would consume stdin)."
```
