agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: dev database rename section, counts, plugin state, mu-plugin note"
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "per-slice baseline counts (468/773/1166/1325/6 = 3738) for the check:prefix arithmetic"
tool_friction:
  - pattern: "zsh string variable used as a command prefix"
    detail: "Wrote D='docker exec ... wp'; $D post meta get ... which failed with 'no such file or directory' (shell-hazards hazard 2). Re-ran with a pw()/fw() function."
    count: 1
  - pattern: "Node child-process shell quoting for regex with quotes"
    detail: "First hook-count script built a bash -c string with nested single quotes and failed with 'unexpected EOF'; rewrote with spawnSync arg arrays (no shell)."
    count: 1
  - pattern: "agent-browser daemon hang on a long compound command"
    detail: "A command combining wp post update, eval and agent-browser open/snapshot hit the 120 s tool timeout and moved to background; snapshot then returned nothing until agent-browser close and a fresh login. Splitting the wp-cli step from the browser step avoided a repeat."
    count: 1
  - pattern: "Pro global-section pages 403 under theme starterkit"
    detail: "sek-global-sections* pages are registered only when the active theme has global.yaml; the first open under starterkit returned 'not allowed to access this page'. Found by reading AdminPages.php:80-83, then switched to sage as the generator did."
    count: 1
  - pattern: "rg skips gitignored mu-plugin"
    detail: "rg over site/web/app/mu-plugins found nothing for the dev mu-plugin until rg -uu."
    count: 1
clean_runs:
  - "Row-driven sweep scripts importing loadContract/DOMAIN_ROOTS/EXCLUDED_PATHS from scripts/check-prefix-sweep.mjs (token file, pair-wise old-to-new diff check) worked first time and gave a precise Sw5 result (1079 pairs, 0 mismatches)."
  - "Read-only wp eval-file DB script via docker cp worked for both sites with no TLS issue."
  - "Playwright both projects green first run; post-run mu-plugin and theme-diff checks clean."
suggestions:
  - "Add to the evaluator prompt a line that the Pro global-sections pages need a theme with global.yaml (sage) on the premium site, so the form round trip does not start with a 403."
  - "State in the evaluator prompt that an orphan wp_sekeditorp_section_usage row after hard-deleting a published page is pre-existing behaviour (no delete hook), so the evaluator removes its own row and does not treat it as a finding."
  - "Put the Sw5 pair-wise substitution script and the hook fire/listen counter into scripts/ so evaluators of slices 2-5 and 2-6 do not rewrite them."
