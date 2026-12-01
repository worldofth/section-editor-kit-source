# Evaluator Result — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix + Chain 4.2 Layer 3 Un-Skip

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: failed
  overall: failed

# Browser Checkpoints
browser_checkpoints:
  - description: "Pre-dispatch environmental check — permalink structure (free)"
    status: passed

  - description: "Pre-dispatch environmental check — permalink structure (premium)"
    status: passed

  - description: "Pre-dispatch environmental check — container env-var propagation"
    status: skipped
    expected: "WCE_E2E_FIXTURES and WCE_E2E_FIXTURES_PATH visible in FPM container env"
    observed: "Check blocked by permission system (reading live container env leaks secrets into transcript). Not a precondition blocker — vars are propagated by globalSetup's force-recreate at dispatch time."

  - description: "Pre-dispatch leftover mu-plugin check"
    status: passed

  - description: "Pre-dispatch singleton-binding probe — premium site (spl_object_hash)"
    status: passed

  - description: "Pre-dispatch singleton-binding probe — free site (spl_object_hash)"
    status: passed

  - description: "Pre-dispatch build scope check (git diff --stat src/)"
    status: passed

  - description: "Kitchen-sink-free dispatch — Chain 4.2 Layer 3 passes"
    status: failed
    expected: "Chain 4.2 Layer 3 PASSES — fragments endpoint returns HTML containing class=\"test-data-dump\". Test counts shift from 10 passed + 2 skipped to 11 passed + 1 skipped."
    observed: "Chain 4.2 Layer 3 FAILS with real assertion error. expect(received).toContain(expected): Expected substring \"class=\\\"test-data-dump\\\"\" not found. Received HTML is a wce-preview-error div: \"Template render failed\". Wall-clock: 14520 ms. Test counts: 10 passed, 1 failed, 2 skipped."

  - description: "Kitchen-sink-premium dispatch — Chain 4.2 Layer 3 passes"
    status: failed
    expected: "Chain 4.2 Layer 3 PASSES — fragments endpoint returns HTML containing class=\"test-data-dump\". Test counts shift from 11 passed + 2 skipped to 12 passed + 1 skipped."
    observed: "Chain 4.2 Layer 3 FAILS with real assertion error. expect(received).toContain(expected): Expected substring \"class=\\\"test-data-dump\\\"\" not found. Received HTML is a wce-preview-error div: \"Template render failed\". Wall-clock: 16417 ms. Test counts: 11 passed, 1 failed, 1 skipped."

  - description: "Post-run cleanup — mu-plugin residue check (git status site/web/app/mu-plugins/)"
    status: passed

  - description: "Post-run cleanup — theme contamination check (git diff site/web/app/themes/)"
    status: passed

  - description: "Post-run cleanup — mu-plugins contents (ls site/web/app/mu-plugins/)"
    status: passed

  - description: "Post-run cleanup — fixture isolation check (git diff tests/e2e/fixtures/)"
    status: passed

# Errors
errors:
  - check: browser
    command: "npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free"
    exit_code: 1
    output: |
      Running 13 tests using 4 workers

        ✓   1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (240ms)
        ✓   4 [kitchen-sink-free] › tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:42:3 › spot-check-post-type-yaml-save (free) › saves post-type YAML and writes expected structure to disk (free) (1.6s)
        ✓   5 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:155:3 › Chain 1 — Section authoring (free) › 1.1 saves new section YAML with metadata round-trip (1.6s)
        ✓   2 [kitchen-sink-free] › tests/e2e/free/spot-check-section-yaml-save.spec.ts:49:3 › spot-check-section-yaml-save (free) › saves section YAML and writes expected fields to disk (free) (1.8s)
        ✓   3 [kitchen-sink-free] › tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:47:3 › spot-check-clipboard-between-pages (free) › clipboard entry persists section data across page navigations (1.8s)
        ✓   6 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:208:3 › Chain 2 — Post-type authoring (free) › 2.1 saves new post-type YAML to a throwaway path (1.2s)
        -   7 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:247:3 › Chain 3 — Live preview (free) › 3.1 live preview chain is premium-only (skip)
        ✓   8 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:299:3 › Chain 4 — Publish + render (free) › 4.1 creates wce_e2e_test post and writes section data via meta (844ms)
        ✘   9 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:355:3 › Chain 4 — Publish + render (free) › 4.2 fragments endpoint renders data-dump JSON for the saved section (53ms)
        -  10 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:429:3 › Chain 5 — Globals (free) › 5.1 globals chain is premium-only (skip)
        ✓  11 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:480:3 › Chain 6 — Clipboard variants (free) › 6a page-to-page clipboard round-trip preserves section data (891ms)
        ✓  12 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:520:3 › Chain 6 — Clipboard variants (free) › 6b multi-entry clipboard preserves distinct entries independently (868ms)
        ✓  13 [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:588:3 › Chain 6 — Clipboard variants (free) › 6c clipboard delete removes entry from list (753ms)

        1) [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:355:3 › Chain 4 — Publish + render (free) › 4.2 fragments endpoint renders data-dump JSON for the saved section

          Error: expect(received).toContain(expected) // indexOf

          Expected substring: "class=\"test-data-dump\""
          Received string:    "<div data-section-id=\"c4-section-1778330837325\" class=\"wce-preview-error\" style=\"padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;\">Template render failed</div>"

            402 |     ).toBeDefined();
            403 |
          > 404 |     expect(html).toContain('class="test-data-dump"');
                |                  ^
            405 |     expect(html).toContain('data-test-data=');
            406 |

          at /data/projects/wp-component-editor/tests/e2e/free/kitchen-sink.spec.ts:404:18

        1 failed
          [kitchen-sink-free] › tests/e2e/free/kitchen-sink.spec.ts:355:3 › Chain 4 — Publish + render (free) › 4.2 fragments endpoint renders data-dump JSON for the saved section
        2 skipped
        10 passed (13.8s)
      kitchen-sink-free wall-clock: 14520 ms

  - check: browser
    command: "npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium"
    exit_code: 1
    output: |
      Running 13 tests using 4 workers

        ✓   1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (233ms)
        ✓   3 [kitchen-sink-premium] › tests/e2e/premium/spot-check-section-yaml-save.spec.ts:41:3 › spot-check-section-yaml-save (premium) › saves section YAML and preserves premium field types through round-trip (premium) (1.7s)
        ✓   2 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:144:3 › Chain 1 — Section authoring (premium) › 1.1 saves new section YAML with metadata round-trip (1.9s)
        ✓   4 [kitchen-sink-premium] › tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:116:3 › spot-check-live-preview-fragment-update (premium) › premium build dispatches wce:update postMessage when a field changes (2.1s)
        ✓   5 [kitchen-sink-premium] › tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:93:3 › spot-check-post-type-yaml-save (premium) › saves post-type YAML and writes expected structure to disk (premium) (2.4s)
        ✓   6 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:197:3 › Chain 2 — Post-type authoring (premium) › 2.1 saves new post-type YAML to a throwaway path (1.4s)
        ✓   7 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:246:3 › Chain 3 — Live preview (premium) › 3.1 preview-active wrapper renders and any wce:* postMessage is dispatched (1.4s)
        ✓   8 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:438:3 › Chain 4 — Publish + render (premium) › 4.1 creates wce_e2e_test post and writes section data via meta (809ms)
        ✘   9 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:487:3 › Chain 4 — Publish + render (premium) › 4.2 fragments endpoint renders compound link round-trip in data-dump (70ms)
        -  10 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:561:3 › Chain 5 — Globals (premium) › 5.1 globals chain requires global.yaml fixture (skip)
        ✓  11 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:617:3 › Chain 6 — Clipboard variants (premium) › 6a page-to-page clipboard round-trip preserves compound link data (893ms)
        ✓  12 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:665:3 › Chain 6 — Clipboard variants (premium) › 6b multi-entry clipboard preserves distinct entries independently (889ms)
        ✓  13 [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:717:3 › Chain 6 — Clipboard variants (premium) › 6c clipboard delete removes entry from list (879ms)

        1) [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:487:3 › Chain 4 — Publish + render (premium) › 4.2 fragments endpoint renders compound link round-trip in data-dump

          Error: expect(received).toContain(expected) // indexOf

          Expected substring: "class=\"test-data-dump\""
          Received string:    "<div data-section-id=\"c4-section-1778330861433\" class=\"wce-preview-error\" style=\"padding: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;\">Template render failed</div>"

            528 |     ).toBeDefined();
            529 |
          > 530 |     expect(html).toContain('class="test-data-dump"');
                |                  ^
            531 |

          at /data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts:530:18

        1 failed
          [kitchen-sink-premium] › tests/e2e/premium/kitchen-sink.spec.ts:487:3 › Chain 4 — Publish + render (premium) › 4.2 fragments endpoint renders compound link round-trip in data-dump
        1 skipped
        11 passed (15.8s)
      kitchen-sink-premium wall-clock: 16417 ms

# Qualitative Feedback

feedback:
  - issue: "Option (a) singleton-instance rebind mutates the container binding but does not reach the already-resolved view Factory"
    why: |
      The generator's fix applies $container->instance('view.finder', $finder) in the wp_loaded
      callback. This correctly makes subsequent app('view.finder') calls return the same pre-mutated
      instance — which the spl_object_hash probe confirms (identical hashes on both environments).

      However, the Illuminate ViewServiceProvider registers 'view' as a singleton via
      app->singleton('view', function($app) { $finder = $app['view.finder']; return new Factory($resolver, $finder, ...); }).
      Sage/Acorn boots the 'view' singleton during theme load, which fires BEFORE wp_loaded.
      At boot time, the Factory resolves app['view.finder'] (which, pre-fix, produces a fresh
      FileViewFinder via the bind() factory) and stores that instance as $this->finder — a direct
      PHP object reference.

      From this point forward, the Factory does not re-query the container for 'view.finder'.
      It owns a reference to the instance it received at construction. When the mu-plugin's
      wp_loaded callback runs $container->instance('view.finder', $finder), it rebinds a DIFFERENT
      object in the container. The Factory's $this->finder is unchanged. When PreviewController
      calls view($templatePath), it resolves the already-cached 'view' singleton and calls
      $this->finder->find($templatePath) against the ORIGINAL finder — not the mu-plugin's
      fixture-augmented one. The fixture view path was never added to the original finder, so
      FileViewFinder throws InvalidArgumentException, the catch arm in renderFragments() emits
      'Template render failed', and the test fails.

      This is distinct from the original bug (factory binding producing new instances per call).
      The original bug produced distinct spl_object_hash values because each app('view.finder')
      call returned a new object. The fixed code produces identical hashes because instance()
      makes repeated container lookups return the same object. But neither the original nor the
      fixed code ever touches the specific FileViewFinder instance the Factory already owns.
    suggestion: |
      Replace the container-rebind approach with a direct mutation of the Factory's finder.
      The Illuminate Factory exposes addLocation() and getFinder() at the facade level:

        app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');

      This calls Factory::addLocation($location) which delegates to $this->finder->addLocation($location)
      — operating on the exact FileViewFinder instance the Factory owns. The Factory singleton
      is already resolved, so this mutation is immediately visible when view($templatePath) is
      called later in the request. No container rebind is needed; no spl_object_hash probe is
      needed to verify (though one can still confirm with:
        docker exec wce_premium_php_cli wp eval 'app()->boot(); $f = app("view")->getFinder(); echo count($f->getPaths());'
      to confirm the path count increases).

      Alternatively, the factory-level variant is:
        $container->make('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');

      Both are equivalent. The WCE_E2E_FIXTURES_DIR constant and all guards (env-gate,
      function_exists('app'), WCE_E2E_FIXTURES_PATH resolution) remain unchanged.
    files:
      - "tests/e2e/mu-plugin/wce-e2e-fixtures.php"

  - issue: "spl_object_hash probe verifies the wrong thing — identical hashes are necessary but not sufficient"
    why: |
      The generator prompt's spl_object_hash probe is designed to verify that the container
      returns a singleton binding (same object per call). The fix achieves this. But the
      probe does not verify that the Factory is using that container-bound instance — it only
      shows that app('view.finder') twice returns the same object. The Factory may hold a
      completely different FileViewFinder. A probe targeting the Factory would be:
        docker exec wce_premium_php_cli wp eval 'echo count(app("view")->getFinder()->getPaths());'
      before and after the mu-plugin's addLocation. Before: 1 path (the theme views). After: 2 paths
      (theme views + fixture views). The spl_object_hash probe passing does not guarantee the
      fixture path is reachable by view().
    suggestion: |
      The generator prompt should add a second probe verifying the Factory's finder path count,
      not just the container singleton identity. This is a prompt improvement, not a code fix
      for this iteration.
    files:
      - "tests/e2e/mu-plugin/wce-e2e-fixtures.php"

# Verdict
verdict: iterate
iteration: 1
```

## Root Cause Summary

The failure is a real Layer 3 assertion failure (not a skip with structural-gap annotation), and the singleton fix applied via `$container->instance()` is the wrong fix target. The generator correctly identified the factory-binding bug (each `app('view.finder')` call returns a new instance) and correctly applied `instance()` to make subsequent container lookups return the same object. However, the `view` Factory singleton was already resolved at theme boot (before `wp_loaded`) with its own private reference to the original FileViewFinder. The container rebind does not affect the Factory's internal `$this->finder`. The correct fix is `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` — which operates on the Factory's owned finder.

**Discriminating evidence:**
- `spl_object_hash` probe: identical hashes on both environments → singleton fix DID take effect at the container level
- Template render still fails → the Factory is using the original finder, not the container-bound one
- `illuminate/view/ViewServiceProvider.php:registerFactory()`: `$this->app->singleton('view', function ($app) { $finder = $app['view.finder']; return new Factory($resolver, $finder, ...); })` — the Factory receives the finder by value at boot time

**Pre-dispatch checks that passed:**
- Permalink structure: `/%postname%/` on both environments
- Leftover mu-plugin: clean
- Singleton probe: identical hashes on both environments
- src/ scope: empty diff

**Post-run cleanup checks that passed (all four):**
1. `git status site/web/app/mu-plugins/` — clean
2. `git diff site/web/app/themes/` — empty
3. `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing/` and `bedrock-autoloader.php`
4. `git diff tests/e2e/fixtures/` — empty

**Wall-clock times:**
- Free: 14,520 ms (within 60,000 ms budget)
- Premium: 16,417 ms (within 60,000 ms budget)

**Qualitative review:**
- Spec changes are clean: skip blocks removed correctly, Layer 3 assertions intact, Chain 4.1-precondition skip intact, Chain 5 skips intact, no `test.describe.serial` regressions
- Singleton-binding option disclosure: present (Option a named explicitly)
- Sweep table: complete and accurate
- Scope containment: only expected files modified
- Mu-plugin non-code criteria (env-gate, function_exists guard, no namespace, getenv() use, empty-string defence): all pass

**What the generator must fix for iteration 2:**
Replace the `$container->make('view.finder')` + `addLocation()` + `$container->instance('view.finder', $finder)` block with `app('view')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. The container-level singleton rebind is unnecessary and does not produce the correct effect. The Factory-level `addLocation()` mutates the finder instance the Factory actually owns.
