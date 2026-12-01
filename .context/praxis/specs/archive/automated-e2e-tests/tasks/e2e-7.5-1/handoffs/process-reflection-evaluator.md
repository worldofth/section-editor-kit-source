```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Login credential guessing for admin smoke test"
    detail: "The evaluator prompt does not specify admin credentials for the free site. Used 'admin'/'admin' on first attempt and it worked, but this is a guess — a stale or different password would have caused a failed login and required investigation."
    count: 1

clean_runs:
  - "All six docker-exec probes returned expected output on first attempt — no retries, no WP-CLI quoting issues"
  - "rg-based file probes (Probes 4, 5, 6) resolved immediately with correct counts"
  - "git diff and git status commands confirmed zero drift in docker/free-site/ and clean mu-plugins on first call"
  - "agent-browser session opened, navigated, and snapshotted cleanly without needing a second snapshot or session restart"
  - "Screenshot destination directory had to be created (mkdir -p) but this was a one-call fix"

suggestions:
  - "Add a note to the admin smoke test block in evaluator/prompt.md pointing to where admin credentials are stored (e.g., docker/.env or site/.env) so the evaluator does not have to guess or search during execution"
```
