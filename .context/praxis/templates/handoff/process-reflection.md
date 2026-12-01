# Process Reflection Handoff Format

Lightweight reflection on tool-call patterns and execution friction. Each agent step writes a process reflection after completing its work. These reflections are consumed by phase review tasks to identify recurring tool-usage patterns and improve prompts over time.

The focus is on **how execution went** — tool calls that failed, retries, repeated patterns, CLI discovery loops — not on **what was implemented** (that belongs in the main handoff result).

## Format

```yaml
agent_step: generator | evaluator | documentation
predecessor_reads:
  - task_id: "<predecessor-task-id>"
    handoff: "handoffs/generator-result-N.md"  # iteration N read; load-bearing artefact
    notes: "optional — e.g., iter-2 carry-forward required reading iter-1 for actual conventions"
tool_friction:
  - pattern: "Description of a repeated or failed tool-call pattern"
    detail: "What happened — e.g., Edit failed because file wasn't read first, had to Read then retry"
    count: 2  # how many times this pattern occurred
  - pattern: "CLI discovery loop"
    detail: "First agent-browser command failed with unknown flag; ran agent-browser --help, then succeeded"
    count: 1
clean_runs:
  - "Description of tool usage that worked first time without friction"
suggestions:
  - "Specific prompt improvement that would prevent a friction pattern above"
```

## Iteration 2 and later: append, never overwrite

The reflection file has one path per step (`handoffs/process-reflection-<step>.md`), so a step that runs again on iteration 2 or later would replace the earlier iteration's friction record if it wrote the file afresh. On iteration 2 or later, Read the existing file, then append a `## Iteration <n>` section holding that iteration's YAML block (same format as above), and leave the earlier content unchanged. If the file does not exist yet (the earlier iteration wrote none), create it with the `## Iteration <n>` heading so the gap is visible. The phase review reads every iteration's friction, and an overwritten iteration 1 is lost to it. Origin: go-live gl-5-review Section 3 Rec 5 (gl-5-3's iteration-2 generator overwrote `process-reflection-generator.md` and lost iteration 1's reflection; gl-5-1 and gl-5-2a appended an "Iteration 2" section and lost nothing).

## Field Descriptions

- **agent_step** — Which pipeline step produced this reflection.
- **predecessor_reads** — When the `handoff-runtime-read` lesson is in this task's `lessons` array (or otherwise the agent is expected to read prior task handoffs at runtime), enumerate each predecessor handoff that was load-bearing for this step. Name the predecessor by `{task-id}` and the specific `handoffs/generator-result-N.md` (or equivalent) that was read. The audit-trail expectation is that the process-reflection alone must surface which predecessors were consumed — a future audit grepping reflections for predecessor-ID enumeration must succeed without cross-referencing the generator-result handoff. If the task has no relevant predecessors (single-task phase; or predecessors did not produce load-bearing handoffs), use an empty list `[]` and the audit interpretation is "no predecessor reads expected".
- **tool_friction** — Patterns where tool calls failed, were retried, or required discovery before succeeding. Each entry describes a repeated pattern (not individual calls). Include the count of occurrences. Examples: Edit calls failing because the file wasn't Read first; Bash commands failing due to wrong working directory; CLI tools requiring `--help` before correct usage; multiple Grep/Glob attempts to locate a file.
- **clean_runs** — Tool-usage patterns that worked smoothly on first attempt. Include at least one entry. Keep these brief — the point is to confirm what doesn't need fixing.
- **suggestions** — Concrete, actionable changes to prompts or context files that would prevent the friction patterns. Each suggestion should reference a specific `tool_friction` entry. If no friction occurred, use an empty list.

## What NOT to include

- Do not describe what was implemented or why — that belongs in the main handoff result.
- Do not summarize the task requirements or acceptance criteria.
- Do not evaluate code quality or architectural decisions.
- Do not repeat information from the evaluator's feedback.
