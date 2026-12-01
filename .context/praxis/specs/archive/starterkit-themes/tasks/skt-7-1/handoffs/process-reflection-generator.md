agent_step: generator
predecessor_reads:
  - task_id: "skt-4-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the manifest.yaml filename->field->placeholder-id table (read the live manifest directly rather than the contract doc's 'representative rows'); also read task-creation-result.md for the deliverable's placement rationale (spec-assets dir, not a theme fixtures dir)."
  - task_id: "skt-5-6"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration 2 (the passing one) — load-bearing for the embeddedCta handle correction (cta, never cta-1), the values-nesting shape, and the ConfigLoader theme-scoping mechanism that explains why a theme-local cta section is required."
  - task_id: "skt-6-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for confirming the four relational field shapes (post-object/taxonomy/user/menu) are identical across both themes, and for the classic theme's own theme-local cta.yaml/cta.php precedent that DemoImporterClassicThemeTest re-verifies against."
tool_friction:
  - pattern: "make test could not install the WordPress PHPUnit test suite"
    detail: "bin/install-wp-tests.sh's download() used `curl -sL` (no -f), so a 404 response for the exact-tag GitHub archive URL (api.wordpress.org's version-check returned bare '7.1' but the actual tag is '7.1.0') was treated as a successful non-empty download, the coded trunk-fallback branch never fired, and `tar xzf` failed on the HTML error body. Diagnosed by manually curling the exact URL inside the container with -w '%{http_code}' and inspecting the downloaded file's contents. Fixed with a one-line `-f` addition to the curl call, which let the existing fallback-to-trunk logic work as designed."
    count: 1
  - pattern: "wp eval with embedded PHP via CMD= Makefile passthrough"
    detail: "Multi-line `wp eval \"...\"` via `make wp-cli CMD='eval \"...\"'` hit shell quoting/escaping errors (nested quotes broke the Makefile's $(filter-out) forwarding). Switched to writing the PHP to a local temp file, `docker cp` into the container, and running `wp eval-file` — worked cleanly on the first attempt."
    count: 1
  - pattern: "global $configLoader not visible inside wp eval-file"
    detail: "Assumed the plugin bootstrap's top-level `$configLoader` variable would be reachable via `global $configLoader;` inside a wp-cli eval-file script (as it would be from a directly-included top-level file). It resolved to null. Worked around by re-instantiating a ConfigLoader with the same `apply_filters('sek/theme_directory', get_template_directory())` call the plugin bootstrap uses, which is the same value the real global would have held."
    count: 1
clean_runs:
  - "PHPUnit WP_UnitTestCase pattern (ConfigLoader pointed at a temp/real theme dir, WP_Query/get_terms/get_users marker-meta lookups) worked first-try by following ConfigLoaderTest.php's and SectionRenderServiceTest.php's existing conventions directly."
  - "media_handle_sideload() via wp_tempnam()+copy() from the plugin's own bundled demo-content/images/ worked on the first live-crucible attempt — no sideload-specific debugging needed."
  - "The full 522-test PHPUnit suite ran clean in ~15s once the test-suite install issue was fixed; no flakiness across three separate full-suite runs during this session."
suggestions:
  - "For tool_friction #1: a future task-creation pass could pin `bin/install-wp-tests.sh` (or the Makefile) to a known-working WP_VERSION rather than 'latest', or add the `-f` fix proactively — the version-check API returning a bare minor version without a matching bare git tag will recur on every WordPress point release that happens to have a '.0' patch."
  - "For tool_friction #3: document the 'plugin bootstrap globals are not literally global-scope-visible from wp eval/eval-file' fact in commands.json's docker-db-query-style notes, alongside the existing wp-cli TLS workaround — it would have saved one round-trip."
