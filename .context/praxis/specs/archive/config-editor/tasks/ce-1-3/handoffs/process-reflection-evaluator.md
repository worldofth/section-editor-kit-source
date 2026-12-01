```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Generator handoff file missing — generator result not yet written"
    detail: "The evaluator prompt instructs reading .claude/specs/config-editor/tasks/ce-1-3/handoffs/generator-result-1.md for context, but the file did not exist in the main worktree path. It was present in the task worktree path once the correct base was used."
    count: 1
  - pattern: "git diff HEAD~1 HEAD showed only ce-1-1 changes, not ce-1-3 work"
    detail: "The ce-1-3 generator's work was uncommitted (untracked files + unstaged modifications). Had to read implementation files directly via the Read tool and use 'git diff' on the unstaged working tree changes to review the code."
    count: 1
clean_runs:
  - "make test ran cleanly on first attempt — Docker containers were already running."
  - "Read tool on ConfigFormHandler.php and ConfigFormHandlerTest.php worked first try — file paths confirmed from git status output."
  - "Read tool on PostMeta.php for security pattern comparison worked first try."
  - "All template and config files read cleanly on first attempt."
  - "git diff on wp-component-editor.php showed the integration changes cleanly."
suggestions:
  - "The evaluator prompt could note that the generator's work may be uncommitted at evaluation time; instruct the agent to run 'git status' first to identify untracked/modified files, then read those files directly for the code review phase rather than relying solely on git diff."
  - "The evaluator prompt could clarify that the generator-result handoff will be in the task worktree path, not the main worktree path, to avoid the file-not-found confusion on initial read."
```
