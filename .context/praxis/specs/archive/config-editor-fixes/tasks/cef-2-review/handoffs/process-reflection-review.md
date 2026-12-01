```yaml
agent_step: review
tool_friction:
  - pattern: "Two git-log passes to distinguish theme path from dev mirror"
    detail: "Needed separate `git log --oneline` invocations for the theme and dev-mirror paths to confirm the dev mirror was untouched since Phase 2 started. A single combined command would have been cleaner but git-log's path-filter mechanics require separate scoping."
    count: 1
clean_runs:
  - "Parallel reads of task index, progress index, and existing reviews directory in the first Bash block — all three returned in one turn"
  - "Parallel reads of four handoff files (task-creation, generator, evaluator, documentation) — clean one-shot context pull"
  - "`git diff 95dedc3..HEAD -- site/ src/` correctly scoped the fixture change to a single file and confirmed dev-mirror was byte-identical"
  - "Schema cross-reference against component.schema.json — two targeted offset reads (lines 700–820 for children, 3695–3755 for hidden) landed correctly despite the generator's own reflection noting one of these was slightly off-boundary"
  - "All six validation commands (type-check, lint, test, build, lint:config, make test) ran without retry and passed"
  - "rg for triggersPreviewRefresh returned the single expected match at line 629 first try"
suggestions:
  - "For re-reviewing fixture-only phases where the scope-containment gate is the dominant correctness check, the review prompt could cite the expected diff shape (file count + approximate line count) inline so the reviewer's first check is a single `git diff --stat` comparison rather than a series of scoped path queries."
  - "When a phase-review prompt references schema line ranges as cross-references (e.g., `lines 3700–3754`), include the same widening guidance the code review produced (cite the oneOf entry opening, not mid-block) — this helps both the task author and the reviewer avoid boundary-hunting."
```
