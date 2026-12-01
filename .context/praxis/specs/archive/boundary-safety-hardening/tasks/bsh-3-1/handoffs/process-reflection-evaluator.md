```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "bsh-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for A2 road-test verification, fix shape, and catch-site enumeration"
tool_friction:
  - pattern: "rg alias mismatch in quoted rg pattern"
    detail: "First attempt at rg with literal brace in the pattern used double quotes; switched to single quotes per project rules. No actual failure — caught via prompt re-read before execution."
    count: 1
  - pattern: "Working directory not prefixed on initial parallel calls"
    detail: "First batch of type-check and lint Bash calls omitted the required 'cd /data/projects/wp-component-editor &&' prefix. Commands still succeeded because the shell cwd happened to be correct, but this was a procedural slip caught in review."
    count: 1
clean_runs:
  - "Read template (evaluator-result.md, process-reflection.md) and a prior bsh evaluator result on first attempt — no retries needed"
  - "npm run type-check and npm run lint ran cleanly in parallel on first invocation"
  - "npm run test -- ... --reporter verbose confirmed named-test discovery in a single run"
  - "npm run build:free and npm run build:premium both passed on first attempt"
  - "git diff on both source files returned the full diff on first call — no untracked-only region fallback needed"
  - "rg -n '.catch' MassMigrationPage.tsx located all three catch sites immediately"
  - "rg -F '[WCE] background preview refresh failed' on the bundle artifact confirmed the change compiled"
suggestions:
  - "The prompt says 'Prefix ALL Bash commands with cd /data/projects/wp-component-editor/ &&' but the evaluator prompt example commands already include the prefix in code blocks — having the rule stated both in prose and demonstrated in the examples is enough. No prompt change needed; the friction was a brief slip, not a systemic gap."
```
