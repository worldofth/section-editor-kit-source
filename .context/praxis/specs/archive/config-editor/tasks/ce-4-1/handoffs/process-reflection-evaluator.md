```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Content Types admin page URL discovery"
    detail: "Initial attempt to navigate to admin.php?page=wce-content-types returned a WordPress 'not allowed' error. Had to navigate to admin home, use agent-browser eval with a URL-matching selector to discover the actual slug (wce-config-content-types), then navigate directly."
    count: 2

  - pattern: "agent-browser select failing on React-controlled combobox"
    detail: "After snapshot showed a combobox 'Type' at ref e68, the agent-browser select command returned 'element not found' twice (even after re-snapshot). The select element was rendered by React in a way that lost ref stability between snapshot and select calls. Worked around via agent-browser eval injecting a DOM change event directly."
    count: 2

  - pattern: "agent-browser click not navigating from the sidebar menu"
    detail: "Clicking the 'Content Types' sidebar link (ref e48) from the dashboard returned Done but URL stayed on dashboard. The link was in a submenu that required direct navigation. Discovered via agent-browser eval on the href attribute."
    count: 1

clean_runs:
  - "PHP test run (make test) completed cleanly on first attempt: 210 tests, 557 assertions, all passing."
  - "Docker container start (make up) worked first attempt — containers were stopped at session start."
  - "WordPress login flow was clean: open login URL, snapshot -i, fill/click refs, URL confirmed admin home."
  - "agent-browser screenshot with absolute paths saved all four checkpoints without error."
  - "git diff correctly showed all three changed files plus the new YAML for qualitative review."

suggestions:
  - "For the 'Content Types URL discovery' friction: add the actual admin page slugs for both Sections and Content Types to commands.json under a 'wordpress.admin-pages' key. Evaluators and generators could read these directly instead of discovering by trial and error."
  - "For the 'select on React combobox' friction: add a note in the evaluator prompt (or the agent-browser patterns section) that React-controlled select elements may lose ref stability after re-snapshot. The workaround is agent-browser eval to set .value and dispatch a change event."
```

---

## Iteration 2

```yaml
agent_step: evaluator
iteration: 2
tool_friction:
  - pattern: "grep -E alias conflict in pipeline"
    detail: "Used grep -E after piping agent-browser snapshot output, which failed because grep is aliased to rg in the shell and rg does not accept -E. Switched to rg on the next attempt."
    count: 1

clean_runs:
  - "PHP test suite ran first attempt with no failures (210 tests, 557 assertions)"
  - "WordPress site was up; no docker start needed"
  - "Browser login, all four scenario navigations, and all screenshots completed without retries"
  - "agent-browser snapshot -i identified all interactive refs correctly on first call at every page"
  - "Both iteration-1 fixes (inlined path, added break) confirmed immediately in the file read"

suggestions:
  - "Add an explicit reminder in the evaluator prompt that shell pipelines must use rg not grep — the CLAUDE.md note is easy to miss when composing multi-step pipeline commands."
```
