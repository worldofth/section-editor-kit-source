```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ts-prune produced zero output when run against root tsconfig.json"
    detail: >
      The catalogue entry specifies `npx ts-prune --project tsconfig.json`. The root
      tsconfig.json uses project references with `"files": []`, so ts-prune found no files
      to analyse and exited 0 with empty output. Required a second invocation against
      `tsconfig.app.json` (the real app tsconfig with `"include": ["src"]`) to get usable
      results. One retry needed.
    count: 1
  - pattern: "Bash working-directory resets between calls causing path confusion"
    detail: >
      The environment note warns that cwd resets between Bash calls. When running
      `npx ts-prune --project tsconfig.json` the tool resolved the path relative to
      /data/projects/wp-component-editor (the project root) correctly because that is the
      working directory at call start. No actual failure, but required confirming the
      working directory before each Bash call.
    count: 1
clean_runs:
  - "rg scans across src/admin/ for specific symbol names all resolved correctly on first attempt."
  - "node_modules/.bin/tsc --noEmit --noUnusedLocals ran cleanly on first attempt with tsconfig.app.json."
  - "Read tool calls for all src/admin/ source files succeeded first time."
  - "Baseline files (type-check.txt, lint.txt) read cleanly on first attempt."
suggestions:
  - "The dead-code catalogue entry should note that this project uses `tsconfig.app.json` (not the root `tsconfig.json`) as the real app config — or generalise to: 'if ts-prune returns zero output with the root tsconfig, retry with tsconfig.app.json'. The root tsconfig with `files: []` and project references is a common Vite+tsc pattern that silences ts-prune silently."
```
