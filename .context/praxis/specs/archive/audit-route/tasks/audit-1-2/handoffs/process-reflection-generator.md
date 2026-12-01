agent_step: generator
tool_friction:
  - pattern: "Bash grep alias conflict"
    detail: "Initial attempt to use `cat package.json | head -30 | grep -E 'ts-prune|ts-morph'` failed with 'rg: error parsing flag -E: grep config error: unknown encoding: ts-prune|ts-morph' — the project aliases `grep` to `rg` (zsh config), so the `-E` flag was interpreted by rg as an encoding flag. Had to switch to `rg -F 'ts-prune' package.json` and `rg -F 'ts-morph' package.json` separately. The CLAUDE.md note about the alias was visible in the system-reminder but the initial command still used grep instinctively."
    count: 1
  - pattern: "Pre-filter syntax-check exit code ambiguity"
    detail: "Running `rg -F 'exec(' src/ tests/ vite-plugins/` returned exit code 1, which rg uses for 'no matches found' (not a syntax error). The predecessor-briefing explicitly notes 'A zero-candidate result is fine' but the exit code without output could look like an error. Added `|| echo 'exit code: $?'` to the Bash command to surface the code cleanly — confirmed this is a no-match result, not a syntax failure. Single occurrence but worth noting for future pre-filter documentation."
    count: 1
clean_runs:
  - "Parallel Read calls for all five context files (prompt.md, predecessor-briefing.md, canonical-sources.md, lessons/index.yaml, progress/index.yaml) in a single message — all five resolved without retry."
  - "Runtime-read protocol (ls handoffs/, ls categories/, Read both audit-1-1 detail files) completed cleanly in two parallel batches. File paths were exact on first attempt."
  - "Lesson file existence check via batched ls with brace expansion (.context/praxis/lessons/{subprocess-injection-via-args-array,barrel-files,premature-abstraction,refactors-replace}.md) — all four listed on first attempt."
  - "All five Write calls succeeded on first attempt with no edit-after-write needed."
  - "Cross-parity verification (batch rg for frontmatter, H2 sections, pin sentence) produced clean output in a single Bash call — no re-runs needed."
suggestions:
  - "For the grep-alias friction: the CLAUDE.md reminder is present but instinct still triggers grep. A stronger prompt cue would be: 'Never use grep; always use rg or the Grep tool' at the top of every task prompt rather than buried in CLAUDE.md. Consider adding it to the generator/prompt.md template header."
  - "For the pre-filter exit-code ambiguity: the predecessor-briefing's syntax-check section could add one line: 'rg exits 1 for no matches (not a syntax error); add || echo exit:$? to your Bash call to distinguish no-match from command-not-found.' This would prevent the ambiguity without requiring the generator to deduce it from rg documentation."
