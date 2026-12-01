agent_step: evaluator
predecessor_reads:
  - task_id: "wpi-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing artefact — read to understand deviations (docker exec vs make wp, composer update vs install) and to capture expected plugin-list output for Q4 comparison"
tool_friction:
  - pattern: "docker exec blocked by permissions"
    detail: "The evaluator prompt's S6 instruction and the generator's deviation both call for docker exec wce_<site>_php_cli wp plugin list ... to verify active plugins. The docker exec call was denied by the sandbox. Fell back to make wp SITE=<site> plugin list (without --status/--fields flags), which produced the same data in a slightly different column order. No information was lost."
    count: 1
  - pattern: "grep aliased — rg required"
    detail: "Attempted git status | grep pattern in Bash to check Q5 gitignore. The zsh alias intercepted grep and passed the pattern as an rg flag, producing a parse error. Rewrote as git status 2>&1 | rg 'pattern' which succeeded immediately."
    count: 1
clean_runs:
  - "All rg searches against site/composer.json and site/composer.lock succeeded first attempt with correct syntax"
  - "node -e JSON.parse(...) well-formedness check passed cleanly"
  - "git diff site/composer.json produced the expected single-hunk output for Phase P"
  - "make wp SITE=<site> plugin list (without flags) worked correctly for both sites"
  - "make ps SITE=<site> correctly confirmed both Docker sites were up before plugin verification"
suggestions:
  - "For the docker exec friction: the evaluator prompt's S6 should document the make wp fallback (without --status/--fields) as a first-class verification path, not just note the docker exec form. The flag-parsing conflict with make is already documented in Deviations but the evaluator prompt still prescribes the failing make wp form as its primary S6 command."
  - "For the grep alias friction: the evaluator prompt already warns about grep vs rg in its Search-Tool Discipline section. The Q5 check should explicitly call for rg rather than leaving it implicit — evaluators may reach for a pipe naturally in that context."
