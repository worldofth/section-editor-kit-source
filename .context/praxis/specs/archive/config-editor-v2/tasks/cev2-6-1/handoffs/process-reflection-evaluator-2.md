agent_step: evaluator
tool_friction:
  - pattern: "Bash grep usage blocked by zsh alias"
    detail: "Attempted `agent-browser snapshot | grep -i 'Remove|switch'` — failed with ripgrep flag parse error because grep is aliased to rp. Had to rewrite as `| rg 'Remove|switch'` on retry."
    count: 1
  - pattern: "git diff output too large for single read"
    detail: "git diff produced 62KB of output. Bash tool returned a truncated preview and a persisted file path. Had to read the persisted file in multiple offset chunks to cover the full diff."
    count: 4
clean_runs:
  - "All five mechanical checks (type-check, lint, test, build, php-test) ran in parallel and returned results cleanly on first attempt."
  - "Browser session lifecycle (open → login → navigate → snapshot → interact → screenshot → close) executed without stale session issues."
  - "Docker status and site-check commands succeeded first attempt."
  - "Screenshot saves all landed in the correct task handoffs directory without path issues."
suggestions:
  - "For the git diff truncation pattern: the evaluator prompt could note that large diffs are saved to a temp file and must be read in chunks using offset/limit parameters. Mention the 10,000-token Read limit explicitly so agents know to paginate."
  - "For the grep alias pattern: the prompt already references CLAUDE.md's instruction to use rg, but agents running piped bash commands may forget. A reminder in the evaluator prompt's 'How to Work' section would help: 'When piping snapshot output, use rg not grep.'"
