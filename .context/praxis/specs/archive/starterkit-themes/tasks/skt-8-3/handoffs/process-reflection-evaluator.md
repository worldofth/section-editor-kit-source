agent_step: evaluator
predecessor_reads:
  - task_id: "skt-8-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read at session start per evaluator prompt instructions; every claim (DB state, active plugins/theme, build manifest hashes, section content, A4 no-Maps) was independently re-derived against the live site rather than trusted, and all matched exactly."
tool_friction:
  - pattern: "Multi-line `wp eval` CMD= form fails on nested-quote escaping"
    detail: "First DB-verification attempt used `make wp-cli SITE=premium CMD='eval \"...\\$wpdb...\"'` with a multi-statement PHP snippet; failed with a shell syntax error before even reaching wp-cli (the Makefile's own CMD interpolation choked on the nested escaping). Switched to writing a standalone .php script, `docker cp`-ing it into the container, and running `wp eval-file` — worked cleanly on the first try. This is the exact `prefer-eval-file` guidance already documented in commands.json's `wp-eval-bootstrap-globals` entry; should have gone straight there instead of attempting the CMD= form first."
    count: 1
  - pattern: "Overly broad regex during Maps-leak audit produced a false positive"
    detail: "First `googleapis` substring check on the full network resource log matched `fonts.googleapis.com` (Bitter/Manrope webfont CSS, benign) in addition to any real Maps API calls. Re-scoped to `maps\\.googleapis\\.com|maps\\.google\\.com|google\\.maps` and reran — zero hits, correctly excluding the font request."
    count: 1
clean_runs:
  - "Docker pre-checks (`make ps`, `make isAccessible`, `.env` DB_NAME grep, `wp plugin list`, `wp theme list`) all passed cleanly on first invocation."
  - "Build-freshness check (manifest.json read, asset directory listing, THEME_DIR Makefile grep) succeeded first try and matched the generator's claimed hashes exactly."
  - "agent-browser login flow, navigation, and screenshot capture (absolute paths into `<task-folder>/handoffs/screenshots/`) all worked first attempt with no CLI discovery loop needed — the skill's documented patterns (login flow, eval for network/script inspection, --full screenshot) were sufficient."
suggestions:
  - "For skt-8-3's specific `wp-eval-bootstrap-globals`-adjacent DB-read step, the evaluator prompt could explicitly point at the `prefer-eval-file` guidance in commands.json (it currently only names the fallback-1/fallback-2 TLS workaround, not the CMD=-escaping pitfall) to save the one failed attempt."
