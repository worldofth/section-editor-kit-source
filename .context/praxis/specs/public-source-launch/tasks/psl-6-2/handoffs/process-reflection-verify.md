## Iteration 1

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-6-2"
    handoff: "handoffs/runbook-result-1.md"
    notes: "load-bearing: spf_before, dmarc_before and the Phase 1 table; task-creation-* handoffs were listed for context and not needed beyond the prompt"
tool_friction:
  - pattern: "Fence extraction awk with an unset flag"
    detail: "First awk used an uninitialised variable in the pattern, so the fence file came out empty (0 lines); the second run used the first ```bash marker alone and gave 27 lines"
    count: 1
clean_runs:
  - "dig-based DNS reads, sitemap and page crawl, control and sweep patterns, check:prefix all ran first time"
suggestions:
  - "Give the prompt a ready awk/sed one-liner for extracting the first fenced bash block after a heading, so the extraction is not rewritten per verifier"
```
