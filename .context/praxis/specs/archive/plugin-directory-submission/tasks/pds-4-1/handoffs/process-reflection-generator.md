```yaml
agent_step: generator
predecessor_reads: []  # dependencies (pds-1/2/2.5 reviews) did not touch site/composer.json's WP pin or the Makefile test recipe; canonical files were read live instead
tool_friction:
  - pattern: "Prompt-prescribed `rm -rf` on a path that is actually a Docker volume mount"
    detail: "`rm -rf /tmp/wordpress-tests-lib` failed with 'Device or resource busy' because the path is a per-site named volume (docker-compose wp_tests_lib_{free,premium}). The first attempt chained the later steps with `;` instead of gating them on the install, so the library contents were wiped and a marker was written with no install behind it. Recovered immediately with `find … -mindepth 1 -delete` plus a gated install. One wasted round-trip."
    count: 1
  - pattern: "`rg` invoked inside a container"
    detail: "`docker exec … rg …` failed (rg is not installed in the containers); retried with grep inside the container. general.md already names this hazard."
    count: 1
  - pattern: "Attribution of Playwright console 'Failed to load resource' lines"
    detail: "The nginx access log showed the 403 but not the 404s (static extensions have access_log off). It took an nginx-config read plus a second traced Playwright run, with the trace.zip .network entries parsed in Python, to get the 404 URL."
    count: 1
clean_runs:
  - "Composer resolution (`composer show -a`) and the scoped `composer update roots/wordpress --with-dependencies` via docker compose exec, first try"
  - "Makefile variable with $$-escaping: one `make -n` dry-run confirmed the expansion, and every proof run passed first time"
  - "PHP_INI_SCAN_DIR + auto_prepend_file + pre-seeded $wp_filter['doing_it_wrong_run'] backtrace probe reached the test library's install.php subprocess on the first attempt"
  - "Plugin Check Pass S parsed from '[{' as pcp-baseline § 2 instructs, first try"
  - "rg -U multiline deprecation sweep with --count-matches + awk sum, first try"
suggestions:
  - "Step 3 of a test-library task prompt should name /tmp/wordpress-tests-lib as a per-site named volume (docker-compose wp_tests_lib_*) and prescribe `find /tmp/wordpress-tests-lib -mindepth 1 -delete` rather than `rm -rf` (friction 1). It should also say to gate the marker write on the install's success."
  - "For the runtime-notice / console-noise check, mention that the free nginx config sets access_log off for static extensions, so asset 404s must be attributed from Playwright traces (`--trace=on`, parse *.network in trace.zip), not from nginx logs (friction 3)."
```
