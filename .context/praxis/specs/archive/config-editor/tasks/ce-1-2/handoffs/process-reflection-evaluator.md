agent_step: evaluator
tool_friction:
  - pattern: "Generator handoff file not found at expected path (iteration 1 + 2)"
    detail: "Both iterations: Read of generator-result-N.md from the orchestrator-provided spec path failed because the file was untracked in the worktree (not yet committed). Had to discover the correct worktree path by reading from the working directory prefix directly."
    count: 2
  - pattern: "git diff showed unrelated commits, not the ce-1-2 implementation diff (both iterations)"
    detail: "The worktree branch only had the ce-1-1 commit; ce-1-2 changes are unstaged/untracked. git diff HEAD~1 HEAD showed ce-1-1 work. Had to read implementation files directly from the filesystem rather than via diff."
    count: 2
clean_runs:
  - "PHP test suite (make test) ran cleanly on first invocation in both iterations — all 173 tests passed each time"
  - "Reading AdminPages.php, AdminPagesTest.php, and wp-component-editor.php directly via absolute paths worked first time"
  - "All template and config files loaded cleanly on first attempt"
suggestions:
  - "The evaluator prompt could note that handoff files and implementation files may be untracked in the worktree. Instruct the evaluator to read from the working directory path directly rather than the main worktree spec path."
  - "The evaluator prompt could explicitly state that git diff may not show the implementation changes (since generator hasn't committed), and to read files directly from the worktree filesystem for code review."
