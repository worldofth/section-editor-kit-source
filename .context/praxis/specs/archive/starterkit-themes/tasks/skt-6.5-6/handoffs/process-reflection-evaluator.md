agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6.5-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "read in full before starting; contains the file-by-file cut/keep breakdown and the callout.yaml YAML-data discrepancy the parent task flagged for explicit assessment."
  - task_id: "skt-6.5-6"
    handoff: "generator/comment-surface-map.md"
    notes: "the pre-computed HEAVY/MILD/CLEAN classification the sweep was scoped against; used to confirm the generator's map-verification claims and to establish that the additional archaeology found in bin/build-icons.mjs and resources/css|js was genuinely outside this task's defined surface set (never appeared in the map)."
  - task_id: "skt-6.5-5"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the format/rigor template (phase structure, docker up/isAccessible/down SITE=free sequence, wp eval $wpdb fallback for the TLS db-query issue, screenshot checkpoint naming, sage-restore + cleanup pattern)."
  - task_id: "commented-template-convention.md"
    handoff: ".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"
    notes: "read in full to get the exact forbidden-forms list and the keep-vs-cut razor used to triage grep hits and to adjudicate the callout.yaml comment-vs-data-field boundary question."
tool_friction:
  - pattern: "Broad rg backstop grep over public/*.css produced enormous minified-CSS output"
    detail: "First backstop grep run without excluding public/ matched multi-KB minified CSS lines by coincidence (e.g. 'vocabulary' substring inside an unrelated long token), truncating the tool output at 68.8KB. Re-ran with -g '!public/**' -g '!node_modules/**' -g '!vendor/**' and a trimmed pattern set, which produced a readable, actionable hit list."
    count: 1
  - pattern: "curl 301 redirect on the bare page_id query"
    detail: "First curl to https://free.sek.dev.tom-hopkins.com/?page_id=5 returned HTTP 301 (canonical-URL redirect) with an empty body, which could have been misread as a failure. Re-ran with -L to follow the redirect and got the real 200 response."
    count: 1
clean_runs:
  - "make up SITE=free / isAccessible / down SITE=free worked cleanly with zero pre-existing containers, matching the pattern established by the skt-6.5-3/4/5 evaluator lineage."
  - "docker exec sek_free_php_cli php -l <path> worked first try for all six edited classic PHP files, once the in-container path prefix (/var/www/html/web/app/themes/...) was derived from the repo-relative path."
  - "wp eval 'global $wpdb; ...' correctly bypassed the known wp db query TLS/self-signed-cert failure (documented in commands.json) to confirm zero posts on the free site carry _sek_data."
  - "agent-browser open/navigate/screenshot/close all worked first attempt with absolute screenshot paths into <task-folder>/handoffs/screenshots/."
  - "wp theme activate / wp theme list --status=active gave a fast, deterministic way to flip themes and confirm restoration, avoiding a slower browser-driven admin-UI theme switch for a check that doesn't need the admin UI."
suggestions:
  - "The evaluator prompt's Phase 1 grep gate gives one exact, file-scoped rg command but also describes a broader 'backstop, the whole non-blocks theme tree' check in prose without a concrete command. Worth either dropping the prose backstop (if the intent is truly limited to the named files) or giving it its own exact command with the public/ output-directory exclusion baked in — the first unscoped attempt at that backstop nearly drowned the useful signal in minified CSS noise."
  - "Since this task's surface map (comment-surface-map.md) and the sibling skt-6.5-2..5 cluster's maps both stop at PHP/Blade/YAML surfaces, a one-line note in the phase's closing documentation (or a new small follow-up task) for the bin/*.mjs + resources/css|js archaeology found here would prevent it from being silently forgotten before Phase 6.5 closes out."
