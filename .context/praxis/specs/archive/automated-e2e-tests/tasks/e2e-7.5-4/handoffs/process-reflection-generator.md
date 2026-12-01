```yaml
agent_step: generator
tool_friction:
  - pattern: "Smoke-test driven discovery loop — canonical body shapes were wrong on three independent axes"
    detail: "The static context's canonical Chain 4.3 body had three latent issues that only surfaced when running the smoke test against the live Docker site: (a) `page`/`admin` fixtures are forbidden in `test.beforeAll` (Playwright per-test scoping); (b) the standard `wp/v2/{type}` REST endpoint silently drops `_wce_data` because it's registered `'show_in_rest' => false`, so `meta: {_wce_data: ...}` in the POST body is a no-op; (c) the persisted JSON envelope is keyed by the post-type's sections-field handle (`content`), not a literal `\"sections\"` key. Each surfaced as a smoke-test failure, requiring a fix and re-run cycle. Total: four smoke-test iterations to reach green."
    count: 4
  - pattern: "Form-submit click-vs-evaluate gap — `page.click('#publish')` did not trigger form submission"
    detail: "Click on `#publish` was registered (per Playwright trace) but no POST to `wp-admin/post.php` ever fired; the page just sat there until 30s timeout. Switched to `page.locator('form#post').evaluate((form) => form.submit())` which bypasses click hit-testing and invokes the form's submit() directly. Worked first try after the switch. Root cause not fully diagnosed — likely click-time autosave dirty-tracking or React-rendered preview wrapper intercepts the click. Future post-edit form-submit chains should default to `form.submit()`, not `click('#publish')`."
    count: 1
  - pattern: "Trace-zip extraction loop to inspect rendered DOM"
    detail: "Twice had to unzip the Playwright trace zip into /tmp, grep through resources/*.html for the actual rendered HTML to discover the JSON envelope shape and confirm the form action. Each loop is ~5 commands (mkdir/unzip/grep/inspect). Faster than re-running smoke tests blindly, but tedious. Would be cheaper if the canonical body's shape assumptions had been validated empirically once at static-context-authoring time."
    count: 2
  - pattern: "Pre-existing IDE diagnostic noise about `node:fs`/`node:path`/`process`"
    detail: "After every Edit to a kitchen-sink spec, the IDE surfaced ~5 'Cannot find name node:fs' / 'Cannot find name process' diagnostics on lines 57-65 — pre-existing baseline noise (those imports were not touched by my edits, and `npm run type-check` reports clean). The diagnostics interrupted the editing flow but were correctly identified as IDE-side false positives once verified against the actual `tsc -b --noEmit` invocation."
    count: 5
  - pattern: "agent-browser auth dead-end"
    detail: "agent-browser open against the wce_e2e_test post-new URL on the premium site immediately redirected to wp-login (no auth state outside Playwright storageState). Agent-browser doesn't have access to the same auth-setup state. Fell back to canonical defaults + smoke-test execution per the static context's documented fallback path."
    count: 1
clean_runs:
  - "Reading predecessor handoffs (e2e-7.5-2, e2e-7.5-3, e2e-7-1) — single Read calls, no friction"
  - "Locating Chain 4 closing brace by structural marker via Grep — single call confirmed exact line in both spec files"
  - "WP-CLI shell-out via `docker exec ... wp post meta update` — worked first try once the WP path was identified via `cat /var/www/html/wp-cli.yml`"
  - "Final mechanical pre-flight (type-check + lint) — both clean on first run after the final Edit"
  - "Cross-environment correspondence verification via `rg -F` — single call confirmed both files have matching describe headings"
suggestions:
  - "Add a static-context-authoring discipline: when a generator template includes a 'canonical body shape' for a sequentially-coupled chain, the static context author should empirically validate the shape against the live system once. Specifically for kitchen-sink chains, the persisted JSON envelope shape (`{[fieldHandle]: [...]}` not `{sections: [...]}`) and the post-meta REST exposure (`'show_in_rest' => false` blocks both read AND write) are non-obvious but empirically discoverable in 60 seconds via WP-CLI."
  - "Add to the chain-4-3-react-reconciliation.md static context: 'Use form.submit() not page.click(#publish) for the load-and-save trigger — click does not reliably fire form submission on the wp-admin post-edit page.'"
  - "Add to the canonical body assumptions: 'Setup that requires `page` or `admin` fixtures must live in the test body or `beforeEach`, never in `beforeAll`. If the chain has multiple tests, prefer `beforeEach` with a singleton-guard.'"
  - "Add to `chain-4-3-react-reconciliation.md`: 'Layer 2 readback uses `input[name=\"wce_data\"][type=\"hidden\"]` value attribute (DOM read), not a REST GET — `_wce_data` is `show_in_rest: false` so REST returns undefined for the meta key.'"
```
