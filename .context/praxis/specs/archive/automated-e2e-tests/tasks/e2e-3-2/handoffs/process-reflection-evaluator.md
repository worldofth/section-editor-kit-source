```yaml
agent_step: evaluator
tool_friction:
  - pattern: "rg flag collision with YAML list syntax"
    detail: "Running `rg -nF '- kitchen-sink-free'` failed with exit code 2 (unrecognized flag '-') because the leading dash in the pattern was interpreted as a flag. Required adding `--` separator: `rg -nF -- '- kitchen-sink-free'` to succeed."
    count: 1
clean_runs:
  - "type-check and lint both exited 0 on first invocation — no unexpected output."
  - "lint-config both schema invocations passed immediately on first run, matching the generator's pre-submission validation output."
  - "All S1–S6 structural rg checks returned expected hits on first attempt (except the flag-collision above)."
  - "Read tool access to all fixture files was direct and friction-free."
  - "git status cleanly showed only fixture untracked files and handoff files — no unexpected modifications."
suggestions:
  - "The Phase 3 prompt includes `rg -nF '- kitchen-sink-free'` as a literal instruction. The leading dash in YAML list items collides with rg's flag parser. The prompt should either use `rg -nF -- '- kitchen-sink-free'` (with explicit `--` separator) or note this edge case so the evaluator does not have to discover it at runtime."
```
