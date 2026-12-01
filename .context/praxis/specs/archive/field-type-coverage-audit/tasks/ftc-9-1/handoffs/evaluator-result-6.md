# Evaluator Result: ftc-9-1 — iter-6

```yaml
# Evaluator Result: ftc-9-1

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

# Playwright Dispatch — Phase 2
playwright:
  project: spot-check-premium
  spec: tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
  output_dir: test-results/premium

  pre_dispatch_checks:
    project_name_verification:
      command: "rg -F 'name:' playwright.config.ts"
      result: passed
      note: "'spot-check-premium' confirmed present in playwright.config.ts"

    docker_preflight:
      command: "make up SITE=premium && make isAccessible SITE=premium"
      result: passed
      note: "HTTP 200 from https://wp-component-editor.dev.tom-hopkins.com"

    permalink_structure:
      command: "docker exec wce_premium_php_cli wp option get permalink_structure --url=https://wp-component-editor.dev.tom-hopkins.com"
      result: passed
      value: "/%postname%/"

    bundle_freshness:
      command: "stat -c '%y %n' site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts"
      result: passed
      timestamps:
        bundle: "2026-05-28 12:12:38 +0100  main-ZP979-eQ.js"
        usePostSearch: "2026-05-27 10:37:29 +0100  src/hooks/usePostSearch.ts"
        useUserSearch: "2026-05-27 10:37:30 +0100  src/hooks/useUserSearch.ts"
      note: "Bundle is ~26 hours newer than source files. No rebuild required."

  dispatch:
    result: passed
    tests_run: 2  # setup-premium + spec
    tests_passed: 2
    wall_clock_ms: 10814
    budget_ms: 120000
    headroom: "10814 ms / 120000 ms = ~11× headroom"

  post_run_cleanup:
    mu_plugins_residue: none
    fixture_diff_from_spec_run: none
    note: >
      'git diff tests/e2e/fixtures/' shows a diff in kitchen-sink-premium.yaml
      (adding options.post_type: wce_e2e_test). This is the generator's
      uncommitted working-tree change from iter-2 — it predates and is
      independent of the spec run. git status confirms no new mutations were
      introduced by the test execution itself.
    leftover_mu_plugin_files: none
    leftover_test_posts: none
    note_posts: >
      docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test
      returned only the permanent fixture post (id=346 "WCE E2E Fixture Post
      for post-object"). The Spot Check Post created during the run was deleted
      by afterEach. Cleanup is reliable.

  regression_net_invariant_verification:
    baseline_hash: "main-ZP979-eQ.js"

    step_2_revert:
      action: "Edit src/hooks/usePostSearch.ts: replaced 'enabled,' with 'enabled: enabled && search.trim().length > 0,'"
      method: "Edit tool (not committed)"

    step_3_rebuild_reverted:
      command: "npm run build:premium"
      result: passed
      reverted_hash: "main-BVxLFSn8.js"
      hash_changed: true

    step_4_dispatch_reverted:
      result: FAIL  # expected
      wall_clock_ms: 26826
      failure_assertion: >
        "Newly-created post \"Spot Check Post 1779966862381\" must appear in
        the dropdown option list after clicking (without typing) — if the
        empty-search length-gate has been reintroduced to usePostSearch.ts
        this assertion will time out"
      failure_type: "toBeVisible timeout after 15000ms — element(s) not found"
      failure_line: "tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:203:7"
      regression_net_holds: true

    step_5_restore:
      command: "git checkout -- src/hooks/usePostSearch.ts"
      result: passed

    step_6_rebuild_restored:
      command: "npm run build:premium"
      result: passed
      restored_hash: "main-ZP979-eQ.js"
      hash_returned_to_baseline: true

    step_7_dispatch_restored:
      result: passed  # expected
      wall_clock_ms: 10650
      budget_ms: 120000
      headroom: "10650 ms / 120000 ms = ~11× headroom"

    summary: >
      Asset-hash chain: baseline main-ZP979-eQ.js → reverted main-BVxLFSn8.js →
      restored main-ZP979-eQ.js. Spec PASSED with baseline, FAILED with
      revert (Layer 1 toBeVisible timeout as expected), PASSED again after
      restore. Regression-net is correctly wired.

# Qualitative Review — Phase 3

qualitative:
  cross_spec_helper_divergence:
    note: >
      The spec defines no named function helpers (rg ^function returned zero
      hits). All REST interactions are inline. Three patterns were audited
      across the two existing premium spot-checks:
    table:
      - helper: "wpApiSettings.nonce extraction"
        new_spec: "page.evaluate(() => wpApiSettings?.nonce) on wce-config-edit admin page"
        live_preview_spec: "Same pattern; visits wce-config-edit page"
        post_type_yaml_spec: "Same pattern; visits wce-config list page (admin.php?page=wce-config)"
        classification: "Subtly different (admin page target differs)"
        finding: false
        note: >
          The new spec visits wce-config-edit (create action) rather than the
          config list page. Both pages enqueue wp-api-fetch, so both produce a
          valid nonce. The comment in the new spec explains the reasoning
          (list pages do NOT enqueue wp-api-fetch). This is informational, not
          a divergence finding — both shapes are correct and the inline comment
          names the reason. The admin page choice difference does not affect
          correctness.

      - helper: "REST POST create wce_e2e_test"
        new_spec: "page.request.post('/wp-json/wp/v2/wce_e2e_test', ...) with resp.ok() guard"
        live_preview_spec: "Same shape — resp.ok() guard before json()"
        post_type_yaml_spec: "Same shape — resp.ok() guard before json()"
        classification: "Byte-identical (shape-level)"
        finding: false
        note: "Consistent across all three specs. Extract threshold N≥3 not yet met — two existing consumers."

      - helper: "afterEach REST DELETE with force=true"
        new_spec: "page.request.delete(...?force=true) in try/catch, best-effort, no ok() guard"
        live_preview_spec: "Same shape — try/catch, best-effort, no ok() guard"
        post_type_yaml_spec: "Same shape — try/catch, best-effort, no ok() guard"
        classification: "Byte-identical"
        finding: false
        note: >
          The absence of an ok() guard on the cleanup DELETE is intentional
          per the project's best-effort cleanup pattern. This is correct —
          a cleanup failure must not mask the test result.

  multi_layer_assertion_shape:
    layer_1_present: true
    layer_1_empty_search_path: true
    note_layer_1: >
      spec line 191: comboboxInput.focus(); line 192: comboboxInput.click().
      No .fill() or .type() call precedes the Layer 1 assertion. The regression-
      net trigger is exercised correctly. getByRole('option') at line 199 with
      toBeVisible timeout 15000ms is present.
    layer_2_present: true
    layer_2_ok_guard_before_json: true
    note_layer_2: >
      spec lines 220-223: expect(searchResp.ok(), ...).toBe(true) immediately
      precedes line 224: (await searchResp.json()). Correct order.
    layer_3_present: false
    layer_3_correctly_absent: true

  apifetch_rejection_shape:
    all_get_calls_guarded: true
    all_post_calls_guarded: true
    note: >
      page.request.post (line 87) is wrapped in try/catch with resp.ok() check
      before json(). page.request.get (line 216) has expect(resp.ok()).toBe(true)
      at line 220 before resp.json() at line 224. The afterEach DELETE is
      intentionally unguarded (best-effort cleanup).

  independent_spec_discipline:
    describe_serial_hits: 0
    result: passed

  cross_source_schema_parity:
    wce_e2e_test_in_spec: 11  # hits including comments, REST URLs, assertion messages
    wce_e2e_test_in_mu_plugin: 17  # hits in wce-e2e-fixtures.php
    wce_e2e_test_in_fixture: 1  # kitchen-sink-premium.yaml referenced_post options
    byte_identical: true
    result: passed

  fixture_isolation:
    spec_modifies_committed_fixture_at_runtime: false
    git_diff_fixtures_after_run: >
      Shows only the generator's pre-existing kitchen-sink-premium.yaml
      working-tree change (options.post_type: wce_e2e_test). This modification
      was present before the spec ran and is the generator's uncommitted
      deliverable, not a spec-runtime mutation. Confirmed by git status showing
      the change is unstaged (not newly created by the test run).
    result: passed

  validations_array_correctness:
    current: "[type-check, lint, test, build, browser]"
    appropriate: true
    note: "Spec is a Playwright TypeScript file. All five checks are applicable."

  no_qualitative_issues: true

# Verdict
verdict: pass
iteration: 6
next_step: documentation
```

## Summary

All Phase 1 mechanical checks passed (type-check, lint, 130 test files / 2037 tests, build). All Phase 2 pre-dispatch environmental checks passed (project name `spot-check-premium` confirmed, Docker up, permalink `/%postname%/`, bundle fresh). Playwright dispatch passed in 10,814 ms (11× headroom against 120,000 ms budget). Post-run cleanup: no mu-plugin residue, no fixture mutation during spec run, no leftover test posts (afterEach DELETE confirmed reliable).

Regression-net invariant verification completed with all three required hash transitions:

- **Baseline** `main-ZP979-eQ.js` → PASS
- **Reverted** `main-BVxLFSn8.js` (enabled gate reintroduced) → FAIL (Layer 1 `toBeVisible` timed out after 15,000 ms, error message correctly identified the length-gate as cause)
- **Restored** `main-ZP979-eQ.js` → PASS

The regression net is correctly wired. Phase 3 qualitative checks found no issues: Layer 1 exercises the empty-search code path, Layer 2 has `ok()` guard before `json()`, no `describe.serial`, cross-source schema parity confirmed, fixture isolation confirmed. Verdict: **pass**.
