```yaml
agent_step: evaluator
tool_friction:
  - pattern: "awk range pattern failing to capture section content"
    detail: "Used awk '/^## Deterministic pre-filter$/,/^## /' to extract section content; the pattern collapsed immediately when the next H2 heading differed. First attempt returned only the heading line with no body. Had to switch to using exact next-heading names (e.g., '/^## Lesson references/') or direct Read of the full file."
    count: 2
  - pattern: "awk range for Do NOT flag bullet count returning zero"
    detail: "First attempt with '/^## Do NOT flag$/,/^## /' returned exit code 1 with empty output because the generic '^## ' stop pattern was too greedy. Fixed by switching to '/^## Do NOT flag$/,/^## Lesson references/' to anchor to the exact next heading."
    count: 1
clean_runs:
  - "rg -F 'This schema mirrors' across categories/ — single command, 14 matches returned cleanly"
  - "rg -n '^## ' across all 14 files for H2 ordering parity — worked first attempt"
  - "rg -c '^- ' with fixed awk range for Do NOT flag bullets — clean after fixing range pattern"
  - "Lesson file existence checks via ls — worked first attempt"
  - "Pin sentence verbatim check with rg -F across seven specific files — worked first attempt"
suggestions:
  - "Phase Q's Deterministic pre-filter awk command should be replaced with 'awk /^## Deterministic pre-filter\$/,/^## Exemplar findings/' (exact next heading) rather than '/^## /' to avoid the generic-stop-pattern collapse."
  - "The Do NOT flag bullet-count command should specify the exact next heading ('/^## Lesson references/') rather than generic '/^## /' to avoid empty-output failures."
```
