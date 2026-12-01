```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-4-2a"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: base version, modified/unmodified file lists, notice text, gates, the For psl-4-2 and For psl-4-review lines"
  - task_id: "psl-4-2a"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "independent provenance re-derivation (0.9.2 excluded by publication date)"
  - task_id: "psl-4-1"
    handoff: "progress/session-026.md"
    notes: "newest coordination-note register; re-carried all 24 open notes from it"
tool_friction:
  - pattern: "Oversized rg output on the coordination-note sweep"
    detail: "The prompt's `rg -n 'COORDINATION-NOTE \\((open|closed)' progress spec.md` prints whole note lines (some very long) across sessions 006 to 026, so the first call overflowed to a persisted file; re-ran with `rg -o` to list only the token and owner tags, then read session-026.md in full for the note bodies"
    count: 1
clean_runs:
  - "Read-before-edit on tasks/index.yaml and progress/index.yaml registered each Edit first time"
  - "Mandatory read-back of the psl-4-2a entry, next_task and the progress counters showed the new values"
  - "Self-grep of session-027.md returned 26, equal to the carried set, on the first write"
suggestions:
  - "In documentation prompts that run the register sweep, give the `rg -o` form (`-o '^COORDINATION-NOTE \\(open[^)]*\\): \\[[^]]*\\]'`) so the output stays small once the register spans many sessions"
```
