agent_step: evaluator
predecessor_reads:
  - task_id: "psl-3-4a"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 generator handoff; read for Yoast facts, mutant table and live-check claims, then each re-verified independently"
tool_friction:
  - pattern: "Oversized output from a config read"
    detail: "`rg -n 'browser-testing' -A12 commands.json` matched the long `notes` strings and dumped several KB of unrelated text; a targeted jq key lookup would have avoided it."
    count: 1
  - pattern: "Scratch mutant copy must live under src/"
    detail: "Vitest only includes files under the repo, so mutants ran from a temporary src/integrations/yoast-mut/ directory (removed afterwards) rather than the /tmp scratch dir."
    count: 1
clean_runs:
  - "Read shell-hazards.md with the Read tool first; no zsh alias or `=====` problems."
  - "All five mutant runs, build, mechanical gates and the agent-browser flow (login, eval, reload, fill, screenshot with absolute paths) worked first time."
  - "wp-cli through a shell function for the compose exec avoided the string-variable hazard."
suggestions:
  - "Name the scratch-mutant location in the evaluator prompt (a temporary directory next to the module, removed after), since Vitest cannot run files in /tmp."
  - "Point the evaluator at `jq '.\"browser-testing\"' commands.json` keys instead of an rg context read."
