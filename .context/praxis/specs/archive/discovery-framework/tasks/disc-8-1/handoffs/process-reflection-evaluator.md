```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Bash commands without working directory prefix"
    detail: "Initial ls and rg calls omitted the 'cd /data/projects/wp-component-editor/ &&' prefix. The shell environment in this context has a reset cwd between calls, but the commands still resolved correctly because the shell defaulted to the repo root. No retries needed, but the commands were not written with the documented prefix discipline."
    count: 3
  - pattern: "Phase P step 5 grep ambiguity — keyword-phrase vs exact-phrase semantics"
    detail: "The rg pattern 'present options|wait for user choice' did not match the file, but the semantic was clearly present at line 122. Required an additional re-read pass and a secondary grep for semantically-equivalent variations ('surface', 'wait', 'presents') before confirming the absence was a real finding rather than a grep miss. The evaluator prompt does not clarify whether the listed discipline words are exact-string requirements or indicative keywords, which created a judgment call."
    count: 1
clean_runs:
  - "Phase S structural checks (H2 count, H3 names, git status, predecessor artefact existence) all returned clean results on first attempt with no retries."
  - "Phase Po portability grep returned zero hits cleanly on first attempt."
  - "Phase A Pass 1 handoff substantiveness review — generator handoff was substantive and well-structured, making the inaccuracy easy to spot by cross-referencing the claimed grep results against the rg output."
  - "Evaluator and process-reflection template reads completed first-try with correct paths."
  - "Iteration 2 fast-path: fix verification grep and Phase Po re-run both succeeded on first attempt with no friction."
suggestions:
  - "For Phase P step 5 in future orchestrator-style evaluators: clarify in the prompt whether the listed discipline-naming words are required as verbatim grep-matchable strings in Element 3, or as semantic indicators to guide qualitative reading. The current phrasing ('should contain at least one each of the discipline-naming words') is ambiguous between these two interpretations. Adding a note such as 'these phrases must appear verbatim in Element 3 so that an auditor can confirm the discipline by rg alone' would remove the judgment call."
```
