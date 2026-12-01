```yaml
agent_step: documentation
tool_friction:
  - pattern: "Task-status-intent override required interpretation"
    detail: >
      The orchestrator passed an override note explaining that the evaluator's
      `iterate` verdict was due to handoffs/index.yaml appearing in the diff—a file
      written by the orchestrator per work-next protocol, not by the generator.
      The generator correctly remained in scope (active.yaml, completed.yaml only).
      The documentation step required reading both the evaluator's and orchestrator's
      framing to understand that the verdict override was justified by orchestrator-
      vs-generator role boundaries, not by task failure. This required careful
      reading of the override note to avoid misinterpreting the iterate verdict as
      an actual task failure.
    count: 1
clean_runs:
  - "File reads (session template, documentation-result template, progress index, task index) all succeeded without friction"
  - "YAML edits to progress/index.yaml and tasks/index.yaml were well-formed and targeted the correct entries"
  - "Session file write followed prose-style conventions without requiring revisions"
suggestions:
  - >
    For spec-closure tasks, the prompt could clarify upfront that the evaluator may
    flag orchestrator-written bookkeeping files (handoffs/index.yaml) as out-of-scope
    findings in the generator's diff—this is a template refinement note (as captured
    in the session file), not a sign of task failure. Knowing this in advance would
    accelerate interpretation of the evaluator's verdict and override context.
```
