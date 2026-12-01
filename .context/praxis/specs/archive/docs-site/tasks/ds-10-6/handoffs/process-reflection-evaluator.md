agent_step: evaluator
predecessor_reads:
  - task_id: "ds-10-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to get the generator's claimed file list, floor-hit enumeration, and exclusion set before independently verifying each claim."
tool_friction:
  - pattern: "Chained Bash command aborted mid-chain on an expected non-zero exit"
    detail: "Ran `ls cli/sek-cli.js cli/bin.js && echo ... && rg ... && git diff --stat ...` as one `&&`-chained command. `ls cli/bin.js` correctly failed (file doesn't exist post-rename — the desired state), which is exit 2, so every subsequent `&&`-chained check (vite config, package.json script, package-lock diff, cli/package.json diff) never ran. Had to re-issue those checks in a second Bash call without the failing `ls` in the chain."
    count: 1
clean_runs:
  - "Self-signalling zero-match sweep (`rg -n 'cli/bin\\.js|bin\\.js' ... ; echo SWEEP_DONE exit=$?`) gave an unambiguous exit=1 clean-sweep result on first try."
  - "cli-test and docs-build gates both ran clean on first invocation with straightforward `cd ... && npm ...` commands, output redirected to a logfile and read back via Read — no truncation issues."
  - "`node cli/sek-cli.js --help` new-path resolution check worked first time."
suggestions:
  - "For any evaluator check whose expected outcome is a command failing (e.g., confirming a moved-away file no longer exists via `ls oldpath`), run that check in isolation rather than chaining it with `&&` before other verification steps — an expected-failure exit code will short-circuit everything chained after it."
