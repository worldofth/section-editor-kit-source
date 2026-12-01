```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-1-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: registry API, temporary import shape, deviations D1/D2"
tool_friction:
  - pattern: "agent-browser click on the modal tab hung past the Bash timeout"
    detail: "Chained click/wait/click on a freshly opened editor page (first after a dirty-page navigation, second on page 731) hung for 60-120s and was moved to background. Recovered by agent-browser close and re-login, or by re-running with `timeout 30` per command and a sleep instead of `agent-browser wait`."
    count: 2
  - pattern: "Global section save appeared to succeed but did not persist"
    detail: "The first create of the orphan global section was submitted with the Name filled before the hero was added, and the Name was cleared when the section was added. The name had to be re-filled after adding the section, then saved."
    count: 1
  - pattern: "docker compose wp db query fails with TLS error"
    detail: "Used the wp post meta and wp post list route instead."
    count: 1
clean_runs:
  - "Mechanical gates, rg sweeps and registry/bootstrap targeted tests ran first time with exit codes read directly."
  - "Readbacks via docker compose php-cli wp post meta get with cmp for reload identity."
suggestions:
  - "Add to browser-testing config: wrap each agent-browser call in `timeout 30` and avoid chained `wait` calls after opening an editor page; a hang needs `agent-browser close` and re-login."
  - "Note in the prompt that no orphan toast exists (D2) so the evaluator does not look for one."
```
