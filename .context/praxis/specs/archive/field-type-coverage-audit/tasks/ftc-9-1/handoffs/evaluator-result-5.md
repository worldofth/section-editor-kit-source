# Evaluator Result — ftc-9-1 iter-5

```yaml
# Evaluator Result: ftc-9-1 iter-5

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed

# Errors
errors:
  - check: browser
    command: "npx playwright test --project=spot-check-premium --output=test-results/premium tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"
    exit_code: 1
    baseline: false
    output: |
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Container wce_free_php_fpm Started
      Container wce_premium_php_fpm Recreate
      Container wce_premium_php_fpm Recreated
      Container wce_premium_php_fpm Starting
      Container wce_premium_php_fpm Started

      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (301ms)
      Google Maps JavaScript API error: BillingNotEnabledMapError
      https://developers.google.com/maps/documentation/javascript/error-messages#billing-not-enabled-map-error
      Google Maps JavaScript API error: BillingNotEnabledMapError
      https://developers.google.com/maps/documentation/javascript/error-messages#billing-not-enabled-map-error
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.0s)
      Container wce_free_php_fpm Recreate
      Container wce_free_php_fpm Recreated
      Container wce_free_php_fpm Starting
      Container wce_free_php_fpm Started
      Container wce_premium_php_fpm Recreate
      Container wce_premium_php_fpm Recreated
      Container wce_premium_php_fpm Starting
      Container wce_premium_php_fpm Started


        1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing

          Error: Newly-created post "Spot Check Post 1779965695991" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

          expect(locator).toBeVisible() failed

          Locator: getByRole('option', { name: 'Spot Check Post 1779965695991' })
          Expected: visible
          Timeout: 15000ms
          Error: element(s) not found

          Call log:
            - Newly-created post "Spot Check Post 1779965695991" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out with timeout 15000ms
            - waiting for getByRole('option', { name: 'Spot Check Post 1779965695991' })


            199 |       postOption,
            200 |       `Newly-created post "${testPostTitle}" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out`,
          > 201 |     ).toBeVisible({ timeout: 15_000 });
                |       ^
            202 |
            203 |     // ── Layer 2: REST readback — server-side queryability ─────────────────────
            204 |     // Re-read the nonce from the current page context (a fresh nonce is issued

          Error Context: test-results/premium/spot-check-relational-drop-3fac4-ect-dropdown-without-typing-spot-check-premium/error-context.md

        1 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:57:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing
        1 passed (25.1s)
      spot-check-premium wall-clock: 25728 ms
      Exit code: 1

# Qualitative Feedback
feedback:
  - issue: "Wrong combobox element selected — spec clicks the Radix Select trigger in LinkField, not the SearchCombobox input in PostObjectField"
    why: |
      The kitchen-sink-premium section renders fields in declaration order. The Link field (handle: cta_link) appears
      ABOVE the Referenced Post field (handle: referenced_post). LinkField renders a Radix UI Select component for
      "Link type" which emits a <button role="combobox"> (not <input>). The spec's selector
      `page.locator('[role="combobox"]').filter({ hasText: '' }).first()` matches ALL elements with role="combobox" —
      the .filter({ hasText: '' }) is a no-op (empty string matches any element's text). The .first() therefore
      resolves to the Radix Select trigger from LinkField, not the SearchCombobox <input> from PostObjectField.
      The spec focuses and clicks the Link-type Select button, which opens a Radix Select dropdown with URL/Page/Anchor
      options — none of which is the newly-created post. The getByRole('option', { name: testPostTitle }) assertion
      then times out (15 s) because the Spot Check Post is never in the Radix Select's option list.

      Root-cause confirmation from trace analysis:
        • Trace frame-snapshot at `before@call@40` shows exactly one role="combobox" element in the captured DOM:
          a BUTTON with `data-slot="select-trigger"` and `aria-controls="radix-_r_p_"` — this is the Radix Select
          trigger, not the SearchCombobox input.
        • Network trace shows the REST search DID fire:
            GET /wp-json/wp/v2/search?search=&...&subtype=wce_e2e_test&... → HTTP 200
            Response body: [{"id":409,"title":"Spot Check Post 1779965966663",...},{"id":346,...}]
          The iter-5 wp_rest_search_handlers fix IS working — the REST endpoint returned the correct post.
          The test failure is entirely a UI-interaction selector bug in the spec, not a backend issue.
        • The afterEach DELETE for post id=409 succeeded (HTTP 200 in network trace). No orphaned posts remain.
    suggestion: |
      The spec must scope the combobox selector to the Referenced Post field's label container. Three approaches:

      1. Use the label-scoped locator pattern:
           const referencedPostLabel = page.getByText('Referenced Post', { exact: true }).first();
           const referencedPostWrapper = referencedPostLabel.locator('xpath=ancestor::div[contains(@class,"space-y-2")]');
           const comboboxInput = referencedPostWrapper.locator('input[role="combobox"]');

      2. Distinguish input vs button — SearchCombobox renders an <input role="combobox">, Radix Select
         renders a <button role="combobox">:
           const comboboxInput = page.locator('input[role="combobox"]').first();
         This works IFF the PostObjectField's SearchCombobox input appears before any other input[role="combobox"]
         on the page. Since LinkField's SearchCombobox (for the Page sub-type) is only rendered when
         linkData.type === 'page' (conditional — not visible for 'url' type which is the default), this approach
         is safe as long as the Link type remains 'url'.

      3. Most robust: anchor to the aria-label or a field-scoped data-testid:
           const comboboxInput = page.getByRole('combobox', { name: /search posts/i });
         This works if the SearchCombobox placeholder "Search posts..." is used as aria-label.
         Check search-combobox.tsx: the input does NOT have an aria-label attribute, only aria-expanded.
         So approach 1 (label-ancestor scoping) is the most robust.

      Recommended fix: replace lines 176-179 in the spec with an ancestor-scoped locator:
        const referencedPostFieldWrapper = page.getByText('Referenced Post').locator('xpath=ancestor::div[1]');
        const comboboxInput = referencedPostFieldWrapper.locator('input[role="combobox"]').first();
      Or alternatively, replace the filter-based selector with input-type discrimination:
        const comboboxInput = page.locator('input[role="combobox"]').first();
      The generator should verify which approach works in the live editor via trace inspection.
    files:
      - "tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"

# Phase 2 Environmental Pre-checks
phase2_prechecks:
  project_name_verification: "spot-check-premium confirmed in playwright.config.ts"
  docker_preflight:
    premium_up: "make up SITE=premium → containers up (wce_premium_nginx Running, wce_premium_php_fpm Started)"
    premium_accessible: "make isAccessible SITE=premium → OK: HTTP 200"
    free_up: "Required by global-setup.ts (unconditional preflight for both sites) — site was already accessible"
  permalink_structure: "docker exec wce_premium_php_cli wp option get permalink_structure → /%postname%/"
  bundle_freshness: |
    stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts
    2026-05-28 11:54:16.659265020 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
    2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
    2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
    Bundle (2026-05-28 11:54) is newer than both source files (2026-05-27). PASS.

# Regression-Net Invariant Verification
regression_net_invariant:
  status: SKIPPED
  rationale: |
    The baseline Playwright dispatch failed (exit code 1). Per the evaluator prompt's skip condition
    (also established as a process pattern in iter-2 and iter-3 process reflections): when the baseline
    dispatch fails, the regression-net invariant verification is formally skipped. Running the reverted
    build against a failing baseline would produce misleading results — the spec would fail both before
    and after the revert for different reasons (selector bug vs gate re-introduced), masking whether
    the regression is detectable. The revert cycle is only meaningful against a passing baseline.

# Post-Run Cleanup Verification
cleanup_verification:
  git_status_mu_plugins: "nothing to commit, working tree clean — globalTeardown removed the mu-plugin. PASS."
  git_diff_fixtures: |
    diff shows tests/e2e/fixtures/sections/kitchen-sink-premium.yaml modified (options: post_type: wce_e2e_test
    added) — this is the generator's uncommitted working-tree delta, not a spec mutation. PASS.
  mu_plugins_ls: "Only bedrock-disallow-indexing/ and bedrock-autoloader.php — no leftover wce-e2e-fixtures.php. PASS."
  orphaned_posts: |
    docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test:
    ID 346 WCE E2E Fixture Post for post-object (publish) — only the permanent fixture.
    No "Spot Check Post" orphans. afterEach DELETE (HTTP 200, confirmed in network trace) worked. PASS.

# Phase 1 Mechanical Check Evidence
mechanical_checks:
  type_check:
    command: "npm run type-check"
    exit_code: 0
    output: "(no output — clean)"
  lint:
    command: "npm run lint"
    exit_code: 0
    output: "(no output — clean)"
  test:
    command: "npm run test --"
    exit_code: 0
    output: "130 passed (130) / 2037 tests / Duration 20.41s"
  build:
    command: "npm run build"
    exit_code: 0
    output: "vite v7.3.1 building client environment for production... ✓ built in 2.75s. Bundle: main-ZP979-eQ.js (hash unchanged — PHP-only iter-5 change)"

# iter-5 REST Endpoint Verification
rest_endpoint_verification:
  notes: |
    Manually deployed mu-plugin and force-recreated PHP-FPM with WCE_E2E_FIXTURES=1 to verify the
    wp_rest_search_handlers fix works at the REST level:
      curl -sk -u admin:admin "https://wp-component-editor.dev.tom-hopkins.com/wp-json/wp/v2/search?search=WCE&subtype=wce_e2e_test&type=post"
      → HTTP 200, body: [{"id":346,"title":"WCE E2E Fixture Post for post-object",...}]
    The fix IS working. The REST endpoint accepts subtype=wce_e2e_test and returns results.
    The spec failure is entirely due to the wrong combobox being selected in the spec, not any backend issue.
  trace_confirmation: |
    Network trace from Playwright run confirms:
      GET /wp-json/wp/v2/search?search=&_fields=id%2Ctitle%2Csubtype%2Curl&per_page=10&page=1&subtype=wce_e2e_test&_locale=user → HTTP 200
      Response: [{"id":409,"title":"Spot Check Post 1779965966663",...},{"id":346,...}]
    The correct data was fetched. The option simply never appeared because the test focused the wrong combobox.

# Verdict
verdict: iterate
iteration: 5
next_step: generator
handoff_to_generator:
  summary: |
    The iter-5 wp_rest_search_handlers + WCE_E2E_Post_Search_Handler fix is confirmed working at the
    REST level (HTTP 200, correct post returned). The spec failure is a UI-interaction selector bug:
    the combobox locator on lines 176-179 matches the Radix Select trigger from LinkField, not the
    SearchCombobox <input> from PostObjectField.

    Fix required in the spec only (no PHP changes needed):
      Replace `page.locator('[role="combobox"]').filter({ hasText: '' }).first()`
      with a selector that specifically targets the <input role="combobox"> element,
      anchored to the "Referenced Post" field's label or using tag-type discrimination
      (input vs button).

    Recommended approach (input-type discrimination — simplest):
      const comboboxInput = page.locator('input[role="combobox"]').first();
    This works because the LinkField's SearchCombobox (for the Page sub-type) is only rendered
    when linkData.type === 'page', which is NOT the default state ('url'). So the only
    visible input[role="combobox"] at section-add time is the one from PostObjectField.

    Alternative (ancestor scoping — most robust):
      const referencedPostLabel = page.getByText('Referenced Post').first();
      const comboboxInput = referencedPostLabel.locator('xpath=ancestor::div[contains(@class,"space-y-2")] >> input[role="combobox"]');
    The generator should verify the exact ancestor selector shape against the rendered DOM.
```
