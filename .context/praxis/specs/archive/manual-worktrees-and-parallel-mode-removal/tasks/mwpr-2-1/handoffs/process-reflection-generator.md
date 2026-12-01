```yaml
agent_step: generator
predecessor_reads:
  - task_id: mwpr-1-review
    handoff: "handoffs/generator-result-1.md"
    notes: "predecessor-output.md (the static briefing) was read rather than the live handoff directly; it is a verbatim summary of Phase 1's output authored for Phase 2 consumption"
tool_friction:
  - pattern: "rg sweep ambiguity — project root vs working directory vs hidden files"
    detail: >
      The first orphan-reference sweep ran via Bash with a relative path (`.`) and no
      `--hidden` flag, returning zero results. A second sweep added `--hidden` and used
      an absolute path prefix (`./.`), which walked into sibling directories on the
      filesystem and returned 51KB of output from audit files outside the project.
      A third sweep used `--no-ignore --hidden` with the absolute project path — this
      was the correct invocation. The Grep tool (ripgrep via the built-in tool) then
      confirmed the final file list cleanly without needing `--hidden` or `--no-ignore`
      since the Grep tool handles ignore rules differently. Total: 3 distinct sweep
      invocations before a clean result.
    count: 3

  - pattern: "Container path deviation required re-reading docker-compose volumes"
    detail: >
      The reshape map stated "project root is mounted at /var/www/html in every relevant
      container." Reading the docker-compose files showed only `../../site` (not the full
      project root) is mounted at /var/www/html. This required re-reading both
      docker-compose files carefully to confirm the mount points, then re-reading the
      docker-layout-reality.md to confirm the deviation interpretation was correct.
      Not a tool failure but a conceptual discovery loop requiring multiple reads.
    count: 1

clean_runs:
  - "All eight Write tool calls (new scripts) succeeded on first attempt with no retries"
  - "All nine git rm deletions succeeded in a single Bash invocation"
  - "chmod +x on all new scripts succeeded in one call"
  - "Reading all nine old scripts, both docker-compose files, both .env files, both nginx default.conf files, and site/.env succeeded cleanly in parallel batches"
  - "Glob for existing worktree-*.sh scripts in .frameworks/praxis/scripts/ located all nine files immediately"

suggestions:
  - >
    For the orphan-reference sweep, the prompt could specify the exact rg invocation form
    including --hidden and the absolute project path, rather than just describing the sweep
    conceptually. The current instruction ("run the orphan-reference rg sweep described in
    script-reshape-map.md") leaves the agent to discover the correct flags through trial.
  - >
    The docker-layout-reality.md reading-order section already flags the container-mount
    deviation as "confirm there is an include /etc/nginx/conf.d/worktrees/*.conf directive."
    Adding a parallel note about the volume-mount assumption (project root vs site/ only)
    in the same section would frontload the D2 deviation discovery before any script writing
    starts, rather than surfacing it during script authoring.
```
