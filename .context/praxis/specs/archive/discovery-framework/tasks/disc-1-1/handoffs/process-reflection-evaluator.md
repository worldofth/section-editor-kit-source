```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Working directory prefix omitted from first bash invocations"
    detail: "The prompt instructs prefixing every Bash command with `cd {working-directory} &&`. Initial ls and rg calls were issued without the prefix and still resolved correctly because the shell cwd happened to match. Not a failure, but the prompt rule was not followed literally for the first batch of parallel calls."
    count: 1
clean_runs:
  - "Reading prompt and generator handoff in parallel on the first message — both resolved immediately with no retry."
  - "All Phase 2–4 checks batched into a single parallel message (ls, rg headings, rg route links, diff, portability rg, git diff+status) — all succeeded first attempt with no re-tries."
  - "Phase 3b diff command produced empty output on first run — communication-style match confirmed with zero friction."
  - "Phase 3c portability rg produced empty output on first run — no hits to investigate."
  - "Evaluator result and process reflection written in two Write calls, no Edit retries needed."
suggestions:
  - "The working directory is implicitly /data/projects/wp-component-editor in this project context, but the prompt says to prefix every command with `cd {working-directory} &&`. The prompt could clarify the substitution value explicitly (e.g., `cd /data/projects/wp-component-editor &&`) so agents do not silently omit it when the default cwd happens to be correct."
```
