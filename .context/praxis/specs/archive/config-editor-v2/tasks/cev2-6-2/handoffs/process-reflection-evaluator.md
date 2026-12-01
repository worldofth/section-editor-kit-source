```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Large test output truncated by tool"
    detail: "npm run test output exceeded 2KB preview limit and was saved to a temp file. Had to issue a second Read call on the temp file path to get the full test failure details."
    count: 1
clean_runs:
  - "Reading commands.json and tasks/index.yaml in parallel on first attempt — both resolved cleanly."
  - "Running type-check and lint in parallel — both returned immediately with the same root error, confirming a single underlying issue."
  - "Running test and build in parallel after type-check/lint — no retries needed."
  - "Writing evaluator result and process reflection on first attempt — no Edit collisions."
suggestions:
  - "For the test check specifically, the evaluator prompt could note that vitest output is often large and the evaluator should be prepared to read from a temp file path if the output is truncated."

# Iteration 2 addendum
iteration_2:
  tool_friction:
    - pattern: "Needed to read source file to confirm lint root cause"
      detail: "The lint error output alone was sufficient to identify the failure, but reading usePreview.ts at lines 190-212 was necessary to confirm the generator's incorrect claim that the rule was no longer firing. One extra Read call beyond what the diff alone showed."
      count: 1
  clean_runs:
    - "All four validation commands ran cleanly in parallel with no working directory issues."
    - "git diff produced a clear, complete diff on first attempt."
  suggestions:
    - "The generator prompt should warn agents that 'Unused eslint-disable directive' warnings should be verified by temporarily removing the comment and re-running lint before actually removing it. The evaluator prompt already has this guidance, but the generator does not."

# Iteration 3 addendum
iteration_3:
  tool_friction:
    - pattern: "Template path mismatch"
      detail: "Prompt references 'handoff/process-reflection.md' relative to task folder, but actual location is '.claude/templates/handoff/process-reflection.md'. Required Glob discovery step."
      count: 1
  clean_runs:
    - "All four mechanical checks passed on first attempt with no friction."
    - "Reading SectionCardList.tsx and SectionCardList.test.tsx directly after locating via git status — no retries."
    - "ComponentList.tsx comparison for sensor parity via git show resolved in one call."
  suggestions:
    - "Prompt template path references should use canonical paths from the repo root rather than relative paths from the task folder."
```
