```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Lint output repeated the same react-hooks/refs violation at line 71 six times with slightly different column spans"
    detail: "ESLint printed the same violation block multiple times at the same source location. The raw output was preserved verbatim as required; no action needed but made the errors section verbose."
    count: 1
  - pattern: "process-reflection-evaluator.md existed from iteration 1 — Write tool rejected without a prior Read"
    detail: "Attempted to write the process reflection but the file already existed from iteration 1 and required a Read before Write. Had to Read then Edit instead."
    count: 2
  - pattern: "git diff HEAD~1 HEAD returned no output for generator changes"
    detail: "Generator's changes are unstaged working-tree modifications, not committed. First attempt used HEAD~1..HEAD (no output). Fell back to plain 'git diff' to see actual changes. Also had to Read usePreview.ts directly to confirm eslint-disable comments were present since that file didn't appear in the working-tree diff."
    count: 1
clean_runs:
  - "Read prompt, generator handoff, commands config, and task index in two parallel batches — all loaded first-try"
  - "All four validation commands (type-check, lint, test, build) ran without needing working-directory prefix"
  - "Evaluator result handoff file written cleanly on first attempt (iteration 3)"
suggestions:
  - "Evaluator prompts should note that the process-reflection file persists across iterations and must be Read-then-Edited rather than overwritten, to avoid the Write tool's prior-read requirement."
  - "Evaluator prompts should note that generator changes are typically unstaged working-tree modifications — use plain 'git diff' (no range) rather than 'git diff HEAD~1 HEAD' to see them."
```
