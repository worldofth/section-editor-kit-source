```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Section-marker rg pattern returned inline prose not just headings"
    detail: "The rg pattern `^# |^\*\*What we learned\*\*|...` matched the heading markers as expected but the output included inline prose continuation lines because the rg matches whole lines. The output was still usable — six matches per file confirmed — but visually noisy. A count-only flag (`-c`) would have been cleaner for the structural check, though it wouldn't confirm ordering."
    count: 1

clean_runs:
  - "Cross-source parity check (rg for `^  - id:` + `^    file:`) against all six lessons ran first-attempt with correct results for all six — byte-identical matches confirmed in a single batch of six parallel commands."
  - "Git diff commands for premature-abstraction.md and handoffs/index.yaml ran cleanly and returned targeted diffs without noise."
  - "Reading spec.md A2/A8/A10 rows via rg with the row identifiers returned exact line matches, making the status-field verification straightforward."
  - "All working-directory prefixes (`cd /data/projects/wp-component-editor/ && ...`) applied consistently throughout; no command failed due to wrong working directory."

suggestions:
  - "For the section-presence structural check, the evaluator prompt could specify `rg -c` instead of `rg -n` when only a count (not ordering) is needed, to avoid verbose output. Ordering verification requires a separate `rg -n` to confirm the six matches appear in ascending line-number order — the prompt could make this two-step explicit."
```
