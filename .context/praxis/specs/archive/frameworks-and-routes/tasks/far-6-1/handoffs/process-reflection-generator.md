```yaml
agent_step: generator
tool_friction:
  - pattern: "Parallel Read calls needed before any writes — 15+ files read before first Write"
    detail: "The task requires reading all source files before writing any destination files, to apply path rewrites correctly. This is correct behavior (prompted) but means a large upfront Read phase. No individual Read failed; the volume was expected given 9 families of content."
    count: 1
  - pattern: "rg glob syntax — had to use -g flag not --include"
    detail: "The CLAUDE.md note about rg using -g for glob filtering was accurate; no issue encountered because I avoided --include. But the template call `rg -l '...' --include='*.md'` would have failed — used -l with explicit file paths instead for some checks, and -g where needed."
    count: 0
clean_runs:
  - "All Write and cp (Bash) operations succeeded on first attempt — no file-not-found or permission errors"
  - "Path-rewrite identification via `rg -l '.claude/'` sweep worked cleanly and found exactly the files with references"
  - "Runtime lesson count check (wc -l) confirmed 31 on first run, matching index — no discrepancy to resolve"
  - "All stub verification checks (rg for placeholder markers) returned clean on first attempt"
  - "All 9 family copy operations completed without tool call failures"
suggestions:
  - "No friction patterns to suggest improvements for — the prompt was clear and the scope was well-bounded. The 'read before writing' requirement added volume but was necessary and explicit."
```
