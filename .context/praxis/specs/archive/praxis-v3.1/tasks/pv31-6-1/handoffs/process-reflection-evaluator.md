## Iteration 1

```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Working directory confusion — prompt template specifies cd prefix but no working directory was provided"
    detail: "The evaluator prompt template instructs prefixing all commands with `cd {working-directory} &&`. No working directory was supplied in this invocation context; commands ran directly from the repo root without a cd prefix. This worked because the repo root is the correct context, but the prompt creates ambiguity for cases where it wouldn't be."
    count: 1
clean_runs:
  - "All four mechanical check commands (type-check, lint, test, build) ran first-try without error"
  - "git diff and git status commands correctly surfaced the generator's unstaged changes"
  - "Read calls for evaluator-result.md template and standard-pipeline.yaml found immediately at expected paths"
suggestions:
  - "The evaluator prompt template says 'Prefix ALL commands with `cd {working-directory} &&`' but the invocation context doesn't always supply a working-directory value. Consider clarifying that if no working directory is provided, commands run from the repo root and the cd prefix is omitted."
```

## Iteration 2

```yaml
agent_step: evaluator
tool_friction: []
clean_runs:
  - "Read composition-diagram.md directly — confirmed the redundant `### Evaluator-First Pipeline (Placeholder)` section was removed cleanly with no surrounding damage"
  - "git diff confirmed exactly the lines targeted by evaluator-result-1 were deleted, nothing else affected"
  - "type-check and lint ran first-try, both passed cleanly"
suggestions: []
```
