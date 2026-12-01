```yaml
agent_step: generator
tool_friction:
  - pattern: "Glob found no results for handoffs directory"
    detail: "Task prompt said to write the handoff to handoffs/generator-result-1.md but the directory did not exist. Had to mkdir before writing."
    count: 1
clean_runs:
  - "Read prompt.md, lessons index, and progress index in a single parallel batch — all resolved first try"
  - "Read troubleshooting.md and create-spec/SKILL.md in a single parallel batch — both resolved first try"
  - "Edit to create-spec/SKILL.md applied cleanly on the first attempt using the exact surrounding context"
  - "Write to troubleshooting.md succeeded without needing a prior Read (new content, full rewrite)"
suggestions:
  - "The task prompt says to write the handoff to 'handoffs/generator-result-1.md (relative to your worktree)' but does not mention that the directory may not exist. A line noting 'create the handoffs/ directory if it does not exist' would prevent the mkdir discovery step."
```
