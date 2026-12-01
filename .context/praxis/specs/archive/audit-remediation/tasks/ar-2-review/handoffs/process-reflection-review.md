```yaml
agent_step: review
predecessor_reads:
  - task_id: ar-2-1
    handoff: "handoffs/task-creation-result.md"
    notes: "Task author intent — load-bearing for Section 3 Task Design Assessment"
  - task_id: ar-2-1
    handoff: "handoffs/generator-result-1.md"
    notes: "Implementation summary, files changed, deviations, lessons self-report"
  - task_id: ar-2-1
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Mechanical verdict + qualitative confirmation of the five load-bearing facts"
  - task_id: ar-2-1
    handoff: "handoffs/documentation-result-1.md"
    notes: "AVL A3 advancement record + index updates — cross-checked against spec.md diff"
  - task_id: ar-2-1
    handoff: "handoffs/process-reflection-{generator,evaluator,documentation}.md"
    notes: "Process Observations aggregation — all three report empty tool_friction"
tool_friction:
  - pattern: "Wrong path for lessons index"
    detail: "Prompt context-loading list said 'lessons/index.yaml'; the spec-local path does not exist — lessons live at the framework root .context/praxis/lessons/. One find/ls call resolved it before reading the two prescribed lesson detail files."
    count: 1
  - pattern: "Hook filename extension guess"
    detail: "Read of src/hooks/useSvgSprite.ts failed (file is .tsx because it returns JSX from renderIcon). Re-read with .tsx succeeded. useRegisteredShortcodes is .ts and read first attempt."
    count: 1
clean_runs:
  - "git show/diff over the phase range (506c4202..a490f4da) returned the full phase diff and per-file stat cleanly on first attempt"
  - "All three validation commands (type-check, lint, scoped test) ran first attempt with green results matching the evaluator handoff"
  - "All source, test, handoff, and spec.md reads succeeded first attempt (except the .tsx extension guess above)"
  - "spec.md A3 row located by `rg -n 'A3'` and cross-checked against the spec.md diff in a single pass"
suggestions:
  - "The review prompt's context-loading line `lessons/index.yaml` should read `.context/praxis/lessons/index.yaml` (or note that lessons are framework-root, not spec-local) to avoid the one failed read."
  - "When the runtime-read list names a hook that returns JSX (e.g. useSvgSprite renders an <svg>), note the .tsx extension — the .ts guess fails once before the .tsx retry."
```
