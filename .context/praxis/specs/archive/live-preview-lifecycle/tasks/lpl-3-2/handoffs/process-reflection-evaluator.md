agent_step: evaluator
predecessor_reads: []
tool_friction:
  - pattern: "wp db query fails with TLS self-signed-cert error on this Docker environment"
    detail: "Attempted `docker exec sek_premium_php_cli wp db query 'SELECT COUNT(*) FROM wp_sek_global_sections' --url=... ` to independently verify global-section cleanup; failed with `ERROR 2026 (HY000): TLS/SSL error: self-signed certificate in certificate chain`. Adding `--skip-ssl` failed with `unknown --skip-ssl parameter` (not a valid wp-cli global flag on this version). Worked around with `wp eval 'global $wpdb; echo $wpdb->get_var(\"SELECT COUNT(*) FROM wp_sek_global_sections\");' --url=...`, which succeeded immediately and returned `0`. This matches a tool-friction pattern the generator's own process-reflection already flagged (same TLS issue, different workaround chosen — mysql-container-direct-query vs wp eval). Both workarounds are viable; wp eval is one command shorter.
    count: 1
clean_runs:
  - "wp post get <id> for fixture-deletion verification worked cleanly (clean non-zero exit + 'Could not find the post' message)."
  - "make ps SITE=premium resolved the container name correctly on first call, matching the handoff's named container without needing to guess."
  - "All source-citation spot-checks (PreviewController.php, preview.ts, usePreview.ts, GlobalSectionField.tsx, Bootstrap.php, sek-section.blade.php, sectionsDataLayer.ts) resolved on the first Read at the exact cited line ranges — no line-range drift between the handoff's citations and the live files."
suggestions:
  - "Same suggestion as the generator's process-reflection: commands.json's docker section should record the wp-cli TLS incompatibility plus a working fallback (either the mysql-container-direct-query form or `wp eval` against $wpdb) so future evaluator/generator dispatches don't independently rediscover it."
