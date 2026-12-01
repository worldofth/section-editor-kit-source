```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Mutant applied with inline-quoted perl patterns edited nothing"
    detail: "First mutant loop passed the PHP line through a double-quoted perl -e string; perl hit syntax errors, the file was untouched and the test stayed green (a silent no-op mutant). Reran with the old and new text in environment variables and a BEGIN block, quoting the mutated line first."
    count: 1
  - pattern: "curl to the dev site without -k returned 000"
    detail: "Gate 6 requests failed (HTTP 000) until -k was added, as the Makefile's isAccessible does. /wp-login.php is 404 on Bedrock; the login path is /wp/wp-login.php."
    count: 2
  - pattern: "Edit tool noted file modified on disk"
    detail: "Editing the Pro main file after a Python rewrite produced a 'modified since last read' note; the edit still applied cleanly."
    count: 1
clean_runs:
  - "Read shell-hazards.md with the Read tool before the first Bash call; no zsh special-parameter or `=====` failures."
  - "Premium --testdox invocation shape from the evaluator template worked first time (container sek_premium_php_cli)."
  - "make test, vitest, release:free ran sequentially with exit codes captured per command."
suggestions:
  - "Add to the prompt's mutant instruction: pass the old/new strings via environment variables (OLD=... NEW=... perl -0pi -e 'BEGIN{...} s/\\Q$o\\E/$n/') and quote the mutated line before the run; inline PHP with quotes and $ breaks perl -e quoting."
  - "Gate 6 should say to use `curl -sk` and the Bedrock login path /wp/wp-login.php."
```
