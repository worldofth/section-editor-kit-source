```yaml
agent_step: evaluator
tool_friction:
  - pattern: "git diff on untracked file returns no output"
    detail: "Ran `git diff .context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` expecting to see the full file content (prompt says 'on iteration 1 the file is all-new'). Got no output because untracked files do not appear in git diff — only staged or modified tracked files do. Switched to Read tool to read the deliverable directly."
    count: 1
clean_runs:
  - "All Read calls on context files succeeded first attempt with no path errors."
  - "Portability grep (rg) returned output on first attempt; single match location was immediately parseable."
  - "git status ran cleanly and output was unambiguous — four entries, all in the allowed categories."
  - "Question-corpus count check (`ls .frameworks/discovery/templates/questions/ | wc -l`) returned 13 immediately, confirming the populated-tree assertion without iteration."
  - "disc-3-2 findings.md and audit.md template reads completed in one batch call — no re-reads needed."
suggestions:
  - "Phase Q step 1 says 'Run git diff to see the full deliverable (if this is a retry; on iteration 1 the file is all-new)'. The parenthetical implies git diff will show the file on iteration 1 — it will not, because new untracked files are invisible to git diff. The prompt could add: 'For iteration 1 (file is new/untracked), use the Read tool instead of git diff to read the deliverable.'"
```
