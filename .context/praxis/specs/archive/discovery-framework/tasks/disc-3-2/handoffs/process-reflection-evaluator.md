```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Template lookup required separate Read call"
    detail: "The evaluator prompt references both the evaluator-result template and the process-reflection template; both required explicit Read calls at session start. The generator template (audit.md) needed a third Read for Phase P comparison. All three were batched in a second parallel read round, which worked cleanly, but the prompt could pre-cite these template paths to reduce the setup cost."
    count: 1
clean_runs:
  - "git status ran on first attempt with correct output — no working-directory errors, no flag confusion"
  - "Portability grep (rg -i with long alternation pattern) returned zero matches on first run with no flag issues"
  - "ls | wc -l spot-checks for template directory counts (questions/ and frameworks/) both succeeded first attempt"
  - "findings.md read cleanly in one pass; all sections locatable by heading scan without line-number navigation"
  - "Internal coherence check (summary counts vs findings count) was straightforward — 3 total, 3 listed, no ambiguity"
suggestions:
  - "The evaluator prompt says to read the generator template at Phase P for pattern-parity but does not list it as a pre-read context file at the top. Adding `.context/praxis/templates/generator/audit.md` to the context list at the start of the evaluator prompt would eliminate one round-trip and reduce the chance of a context-gap at Phase P."
  - "Phase S.3 asks the evaluator to compare the deliverable's git status assertion against the independently-run status. The prompt would benefit from a note explaining the expected temporal gap (generator runs git status at post-cleanup time, before writing the three output files), so evaluators do not flag this as a discrepancy. The gap is structurally expected and is informational, not a finding."
```
