agent_step: evaluator
tool_friction:
  - pattern: "git clean -fd permission denial during bootstrap restore"
    detail: "The restore command `git checkout HEAD -- context/praxis && git clean -fd context/praxis` was issued as a single chained command. The `git clean -fd` half was denied by the permission system because the agent had written untracked files to context/praxis/ during init. Only the checkout portion succeeded. Fortunately, because the init scaffold files share the same paths as the tracked project files (the seed set is a strict subset of the HEAD tree), checkout overwrote them in-place and no untracked leftovers remained — `git status -- context/praxis` confirmed clean without needing the clean step. The denial did not cause drift, but it required verifying the restore was complete via status rather than trusting the clean step ran."
    count: 1
  - pattern: "Scan output truncated — required reading from saved file"
    detail: "The slash-command decay audit (`rg -n '/\\b...'`) produced output exceeding the inline display limit (40.7KB). The tool returned a truncated preview and a path to the full saved output. Had to use a second Read call to retrieve the full content before classification could proceed."
    count: 1
clean_runs:
  - "All Read calls for anchor files (CLAUDE.md, frameworks/README.md, routes.md, create-spec/SKILL.md, init/SKILL.md) succeeded first attempt"
  - "Primary grep sweep (`rg --pcre2 ...`) with the PCRE2 flag ran correctly first attempt — no flag discovery loop needed"
  - "Parallel-worktrees preserve count verification returned exact 4 hits first attempt"
  - "git status for scope-containment check returned clean output first attempt after the bootstrap cycle"
  - "Internal link verification (`ls` check on context/praxis paths) confirmed all paths first attempt"
suggestions:
  - "For the bootstrap restore step: the prompt could note that `git clean -fd` may be blocked by agent permission policies when the agent itself created the files. Suggest a fallback: verify restore via `git status -- context/praxis` and confirm clean without relying on the clean step — if the init scaffold paths are a subset of tracked paths, checkout alone is sufficient."
  - "For the decay audit: the prompt could note that the rg output may be truncated if the progress session corpus is large, and instruct the evaluator to read the saved file path the tool returns rather than relying on the inline preview."
