```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Working-directory prefix omitted on first grep batch"
    detail: "Initial Bash calls for structural checks omitted the `cd /data/projects/wp-component-editor/ &&` prefix. They succeeded because the shell's cwd was already the project root, but the prompt requires literal compliance for auditability. Subsequent cross-source parity greps used the full prefix."
    count: 2
clean_runs:
  - "All ten cross-source parity rg -F greps returned hits on first attempt — no retry needed."
  - "routes.md H2-placement check (rg -n \"^## |run-e2e\") returned exactly the expected output on first call."
  - "git diff .frameworks/praxis/routes.md confirmed the diff was clean (only the two expected lines) on first read."
  - "Reading SKILL.md in full with Read tool gave line-level access needed for Phase A Pass 2 without additional tool calls."
suggestions:
  - "For the structural-check batch at the top of Phase S, the prompt could note that the evaluator MUST prefix every Bash call with the full working-directory prefix even when the shell happens to already be in the right directory — the current wording ('Prefix every shell command') applies but is easy to miss when running short ls commands."
```
