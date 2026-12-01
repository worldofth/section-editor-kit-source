```yaml
agent_step: evaluator

tool_friction:
  - pattern: "git diff showed no generator changes"
    detail: "Generator changes were unstaged (not committed), so 'git diff HEAD~1 HEAD' returned nothing for the test files. Had to use 'git diff' (unstaged) and 'git status' to locate changes, then read the relevant files directly. The diff for ConfigTransformerTest.php (new untracked file) required a direct Read rather than appearing in git diff output."
    count: 1

clean_runs:
  - "make test ran cleanly on first attempt, producing full PHPUnit output with pass/fail counts. Exit 0 confirmed."
  - "Template reads (evaluator-result.md, process-reflection.md, commands.json) all succeeded first attempt."
  - "ConfigTransformer.php read in three sequential chunks without ambiguity — offset/limit approach worked well for a 1000-line file."
  - "Locating the exact fix lines (ConfigFormHandlerTest line 165, ConfigTransformerTest line 1135) required only one targeted Read each."

suggestions:
  - "The prompt should note that generator changes may be unstaged. Evaluator should be instructed to use 'git diff' (no revision range) and 'git status' to locate changes, rather than assuming 'git diff HEAD~1 HEAD' will show generator work."
  - "The working directory should be stated explicitly as an absolute path in the orchestrator handoff, so the evaluator does not need to infer it from context."
```
