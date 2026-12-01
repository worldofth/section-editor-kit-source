agent_step: generator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Blocker section named in the prompt; the prompt carried the reproduction, so the full file was not needed"
tool_friction:
  - pattern: "Large template read truncated"
    detail: "generator/general.md and lessons/index.yaml exceeded the Read cap and were shown partially; the remaining pages were not needed for this config-edit task, but the truncation gave no signal of which later sections were relevant"
    count: 2
  - pattern: "Scratch path persistence"
    detail: "Scratch dir names were persisted to files in the session scratchpad between Bash calls, as the template advises; no failure"
    count: 0
clean_runs:
  - "npm ci / npm install --package-lock-only / build / tests ran first time with output redirected to logs and exits read off the command"
  - "Edit of package.json worked first time after one Read of the tail"
suggestions:
  - "Prompt could say which sections of generator/general.md apply to a package.json plus lockfile task, so the generator can skip the 480-line template."
