```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "mwpr-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: confirmed file changed (Makefile), line range (117-127), and deviation claims (none) before running checks."
tool_friction:
  - pattern: "Scope-containment ambiguity on git diff --name-only output"
    detail: "Check 5 expected exactly 'Makefile' but the generator also modified handoffs/index.yaml (process bookkeeping). Required reasoning about whether pipeline-internal artefact registration counts as a scope violation. The prompt's examples (scripts/worktrees/, docker/, .frameworks/, MEMORY.md) are all production files; the handoffs index is process infrastructure. Resolved as pass with note, but required an interpretive judgment step that added friction."
    count: 1
clean_runs:
  - "type-check and lint both exited 0 on first invocation — no retries."
  - "All six rg -F sweep checks (Phase 3b) returned matches on first invocation without needing flag correction."
  - "tail -n 5 Makefile confirmed %: @: preservation immediately."
  - "rg -nF '%:' Makefile | tail -n 1 confirmed line number within 5 of end-of-file on first call."
  - "git diff Makefile showed clean 12-line addition on first invocation."
suggestions:
  - "For scope-containment (Step 3d / Check 5): the prompt could explicitly exempt the task's own handoffs/ folder from the 'only Makefile' expectation, or distinguish between 'implementation diff' and 'pipeline artefact diff'. As written, the prompt causes an ambiguous judgment call when the generator updates its own handoffs index alongside the implementation file."
```
