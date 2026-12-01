agent_step: generator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "mapping and allowlist; the live mapping rows (assigned_task psl-2-4) were the scope"
  - task_id: "psl-2-2"
    handoff: "handoffs/generator-result-1.md"
  - task_id: "psl-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "State for psl-2-4 note and the row-driven substitution method were reused"
tool_friction:
  - pattern: "Backup targeted the wrong database"
    detail: "The prompt's dump form uses $MYSQL_DATABASE (wordpress_free / wordpress_premium), but the sites read DB_NAME=*_showcase from docker/<site>-site/.env. I ran the backup, then the rename, and only noticed when a mysql check on $MYSQL_DATABASE showed old keys the script had just renamed. The live DBs had no before-dump (deviation D1)."
    count: 1
  - pattern: "Output swallowed by a bad rg flag combination"
    detail: "rg -o -N -h ... printed the whole help text (12 lines of usage) because -h is help, not no-filename; wasted one call. Used -I afterwards."
    count: 1
  - pattern: "Guessed admin slug"
    detail: "Opened admin.php?page=sek-section-usage (403 'not allowed') before reading AdminPages.php for the real slug sek-pro-section-usage."
    count: 1
  - pattern: "Ambiguous UI target"
    detail: "The sections page has both a 'Remove demo install' link (starter) and a 'Remove demo content' button (demo content). I clicked the latter first through `find role button click`; it changed nothing, but a wrong click could have removed dev showcase data."
    count: 1
  - pattern: "Large unscoped agent-browser snapshot"
    detail: "snapshot -i on a WP admin page returns ~60 menu links; filtered with rg -v each time. A scoped selector would be smaller."
    count: 5
clean_runs:
  - "Row-driven substitution via the checker's own loadContract/findLineHits: dry-run pair table, then one apply, check:prefix to 0 first time; no manual per-file edits."
  - "wp eval-file of a generated PHP script with $wpdb; no argv; both sites exit 0, counts printed for every key."
  - "make test, vitest (both), type-check (both), lint, check-pot, release:free, plugin-check and both Playwright projects all green first run."
suggestions:
  - "In the task prompt's section 3 step 1, dump `${MYSQL_DATABASE}_showcase` (or tell the generator to read DB_NAME from docker/<site>-site/.env and `wp eval 'echo DB_NAME;'`) before any rename; the plain $MYSQL_DATABASE DB is unused by the sites. Also add a `SHOW DATABASES` line to commands.json docker-db-query."
  - "Add the Pro Section Usage page slug (sek-pro-section-usage) to the prompt's browser step, and tell the generator that starter install needs a non-SEK classic theme (a gitignored throwaway theme dir works)."
  - "Name the starter remove control ('Remove demo install' link, then 'Confirm and remove') so it is not confused with the 'Remove demo content' button."
