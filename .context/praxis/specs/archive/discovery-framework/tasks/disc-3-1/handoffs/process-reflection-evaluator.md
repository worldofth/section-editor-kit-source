agent_step: evaluator
tool_friction:
  - pattern: "git diff on untracked file returns empty output"
    detail: "Ran `git diff .frameworks/discovery/routes/init/SKILL.md` as prompted by Phase Q — received no output because the file is untracked (new), not modified. Had to follow up with `git status --short` to confirm the file's state. The Phase Q instruction says 'run git diff to see the full diff' without acknowledging that new/untracked files produce no diff output."
    count: 1
  - pattern: "YAML validation via backtick escaping in bash heredoc"
    detail: "The first attempt at the YAML validation python3 command used escaped backticks (\\`\\`\\`) in the Bash parameter to represent the fenced-block delimiter string, which would have caused shell interpretation issues. Rewrote using the string as a literal in the Python script. Zero retries needed once the approach was corrected before submission."
    count: 1
clean_runs:
  - "All Phase P rg commands (`rg -n \"^---\"`, `rg -n \"^## Step \"`, `rg -n \"^### File \"`, `rg -n \"^### 4\"`, `rg -n \"Does NOT Do\"`) ran first-time with correct output."
  - "Phase Po portability grep ran first-time with zero matches — confirmed clean."
  - "head -20 frontmatter check ran cleanly and returned the full frontmatter block."
  - "wc -l line count ran cleanly."
  - "routes.md read via Bash cat ran cleanly and returned the full file content including trigger phrases for comparison."
suggestions:
  - "Phase Q's instruction 'Run `git diff .frameworks/discovery/routes/init/SKILL.md`' should note that for new untracked files, git diff produces no output — the evaluator should fall back to `git status --short <path>` and then read the file directly. A parenthetical note like '(for new untracked files, git diff is empty — use git status and read the file)' would prevent the confusion."
