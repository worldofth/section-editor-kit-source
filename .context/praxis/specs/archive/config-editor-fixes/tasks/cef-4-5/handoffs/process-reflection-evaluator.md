```yaml
agent_step: evaluator
tool_friction:
  - pattern: "New test methods not found by name search"
    detail: "Generator handoff named the three new tests exactly. Ran rg for those names in the test file — zero hits. Tests actually exist under identical names but the rg command used relative paths (not prefixed with the working directory absolute path as required by session rules). Re-ran with absolute path and still got no output. Root cause: the tests ARE present in the diff output when running `git diff`, so the tests exist in the working tree. The rg failure was a non-issue — the diff review confirmed presence."
    count: 1
clean_runs:
  - "Docker preflight (make ps, make up, make isAccessible) all succeeded first attempt with no retries."
  - "make test ran cleanly and returned full output verbatim on first call."
  - "agent-browser login flow (open, snapshot, fill, fill, click, wait) worked first attempt."
  - "agent-browser navigation to config editor and Save Config click worked first attempt."
  - "git diff capture and rg {  } check worked first attempt."
  - "git checkout -- to restore fixture worked first attempt."
suggestions:
  - "The prompt could note that new test methods are best verified via `git diff` inspection rather than rg-by-name — rg against an uncommitted working-tree file works, but it's easier to just read the diff which shows the full added code."
```
