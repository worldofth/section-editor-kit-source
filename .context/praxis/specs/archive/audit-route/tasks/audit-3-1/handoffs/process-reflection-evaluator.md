```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Pin-sentence grep false negative on first attempt"
    detail: "The evaluator prompt's Phase Q check used `rg -F 'mirrors \`.context/praxis/templates/base/audit-pipeline.yaml\`'` with backtick quoting inside the shell string. The Bash tool ran this and returned empty output. Re-running with the partial string `'templates/base/audit-pipeline.yaml\`; any drift is a finding'` succeeded and confirmed the pin sentence exists. The first command likely failed due to shell interpretation of the embedded backticks in the -F pattern string."
    count: 1
clean_runs:
  - "npm run lint ran and exited 0 on first attempt — no friction."
  - "All 12 predecessor-artefact ls checks ran in a single Bash command and resolved cleanly."
  - "Full Phase A Pass 2 grep suite ran in one Bash compound command and returned counts matching all handoff claims."
  - "git diff .frameworks/praxis/routes.md produced a clean diff confirming only the Audit section insertion — no surrounding content modified."
  - "rg -n '^## ' on both SKILL.md and routes.md returned H2 lists matching expected order on first attempt."
suggestions:
  - "For the pin-sentence check in Phase Q, the evaluator prompt should use a backtick-safe grep form such as `rg -F 'any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md` as the primary command, reserving the full backtick-containing form as a secondary. The current verbatim form with embedded backticks is shell-fragile when passed through the Bash tool."
```
