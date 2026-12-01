```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Docker containers not running on first test attempt"
    detail: "make test returned 'service php-cli is not running' on the first run. Had to run make up first, then re-run make test."
    count: 1
  - pattern: "git diff showed unrelated task-folder commits rather than implementation diff"
    detail: "git diff HEAD~1 HEAD showed only .claude/specs/config-editor/tasks/ metadata changes (ce-final, ce-review-full folder creation). Had to read implementation files directly to do the code review."
    count: 1
clean_runs:
  - "Read tool on ConfigFileManager.php and ConfigFileManagerTest.php worked first try — file paths known from generator handoff"
  - "Read tool on ConfigLoader.php for glob pattern comparison worked first try"
  - "All template and config files read cleanly on first attempt"
suggestions:
  - "The evaluator prompt could note that Docker may need to be started before running php-test, and to run 'make up' if the service is not running. This would prevent the tool friction from the container-not-running failure."
  - "The evaluator prompt could instruct the agent to use 'git log --oneline' first to identify the implementation commit hash, then run 'git diff {hash}~1 {hash}' to see the actual implementation diff rather than HEAD~1 HEAD which may show unrelated commits."
```
