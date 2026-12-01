# C2 Finding and View-Finder Singleton Bug — Static Context for e2e-7.5-2

This file is task-specific context for the generator. Read it before any work; the verbatim quotes and file:line citations below are load-bearing.

## C2 Finding (verbatim from phase-7-review.md)

> **C2 (Chain 4.2 Layer 3 fragments-readback skip):** Free: `twentytwentyfive` theme has no Acorn; Premium: mu-plugin `app('view.finder')->addLocation()` mutates transient instance. Premium fix is to register path as singleton in Acorn container. Free requires switching site to Sage-based theme or providing pure-PHP `_wce_data` assertion path.

The free side of C2 was closed by e2e-7.5-1 (Sage now active on free). This task closes the premium side AND validates that the same singleton fix unblocks Layer 3 on both environments now that both run Sage.

## e2e-7-1 deviation (e) — verbatim bug description

> Acorn's `app('view.finder')` factory binding returns a NEW `Roots\Acorn\View\FileViewFinder` instance per call (verified via `spl_object_hash` in the premium php-cli). The `addLocation` mutates a transient instance; the next `view($templatePath)` call inside `PreviewController::renderFragmentView()` gets a fresh finder with no addition, throwing `InvalidArgumentException: Unrecognized extension in file: blocks.kitchen-sink-premium.`. PreviewController's catch arm wraps this as a `wce-preview-error` div — the kitchen-sink Layer 3 assertion sees the wrapper and (with the new annotation+skip code path) surfaces the structural gap rather than failing with an opaque substring mismatch.

## Current mu-plugin state — at task-creation time

**File**: `tests/e2e/mu-plugin/wce-e2e-fixtures.php`

The buggy line is **line 50** (NOT line 51 as the original Phase 7 audit cited — line numbers drifted after e2e-3-3's path-parity carry-forward fix added the `getenv('WCE_E2E_FIXTURES_PATH')` primary path resolution at line 14, shifting everything below by one). Use the structural marker, not the line number, to locate the edit site:

```php
add_action('wp_loaded', function () {
    // Guard against environments where Acorn has not booted (e.g. WP-CLI run
    // with --skip-themes). app() is registered by Sage's ThemeServiceProvider;
    // when the theme is skipped, the helper is undefined and calling it would
    // raise `Error: Call to undefined function app()`. The mu-plugin's only
    // intended consumer is the FPM-served browser path during a Playwright
    // run, where Acorn boots normally; this guard makes the file safe to
    // exercise under WP-CLI manual probes too.
    if (!function_exists('app')) {
        return;
    }
    app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');  // <-- THE BUG
});
```

**Empirical bug verification probe**:

```bash
docker exec wce_premium_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
```

Pre-fix output: two different hex hashes separated by `|` (factory binding — distinct instances). Post-fix output: identical hashes (singleton).

Run this probe BEFORE applying the fix to confirm the bug, and AFTER the fix to confirm the resolution. Run on both `wce_premium_php_cli` AND `wce_free_php_cli` (free is now Sage post e2e-7.5-1; the singleton fix must work on both).

## Fix candidates

Three viable approaches. Pick the cleanest one Acorn actually supports; record the choice as a deviation if you depart from option (a).

### Option (a) — Singleton override (recommended)

Replace `app('view.finder')->addLocation(...)` with a binding that converts the factory to a singleton, then mutate that singleton:

```php
add_action('wp_loaded', function () {
    if (!function_exists('app')) {
        return;
    }
    $container = app();
    // Resolve once and bind the resolved instance as a singleton so the path
    // mutation persists across the wp_loaded → request-time view() resolution.
    $finder = $container->make('view.finder');
    $finder->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
    $container->instance('view.finder', $finder);
});
```

Rationale: `instance()` is Laravel/Acorn's idiomatic way to bind a pre-resolved object as a singleton. It overrides the factory binding for the remainder of the request (and beyond, on persistent containers). The next `app('view.finder')` call returns the same instance with the addLocation already applied.

### Option (b) — Acorn `view.paths` config extension

If Acorn exposes a `view.paths` config array that the FileViewFinder reads at construction time, prepending the fixtures path to it before any view() call would achieve the same goal without mutating a resolved instance:

```php
add_action('wp_loaded', function () {
    if (!function_exists('config') || !function_exists('app')) {
        return;
    }
    $existingPaths = config('view.paths', []);
    config(['view.paths' => array_merge([WCE_E2E_FIXTURES_DIR . '/views'], $existingPaths)]);
});
```

Whether Acorn re-reads `view.paths` after FPM bootstrap completes is the open question; verify empirically before committing to this approach.

### Option (c) — Direct binding rebind via `singleton()`

Override the binding registration directly with a fresh closure that returns a path-augmented finder:

```php
add_action('wp_loaded', function () {
    if (!function_exists('app')) {
        return;
    }
    $container = app();
    $existingPaths = config('view.paths', []);
    $container->singleton('view.finder', function ($app) use ($existingPaths) {
        $resolver = $app['view.engine.resolver'];
        $finder = new \Illuminate\View\FileViewFinder(
            $app['files'],
            array_merge([WCE_E2E_FIXTURES_DIR . '/views'], $existingPaths),
        );
        return $finder;
    });
});
```

This is heavier — it reconstructs the FileViewFinder rather than mutating the existing one. Use only if (a) and (b) are both blocked by Acorn-specific quirks.

### Decision criterion

Try option (a) first. If the post-fix `spl_object_hash` probe shows identical hashes on both environments AND Chain 4.2 Layer 3 passes in the kitchen-sink dispatch, ship (a). Drop down to (b) or (c) only on empirical failure of (a).

## Un-skip targets — current state

Both kitchen-sink spec files contain a conditional skip block where Chain 4.2 Layer 3 detects the `wce-preview-error` wrapper (the symptom of the singleton bug) and surfaces a `test.skip(true, ...)` plus a `structural-gap` annotation. Once the singleton fix lands, the wrapper should never be returned (the fragments endpoint resolves Blade templates correctly), so the conditional `if` branch is dead code.

### Premium spec — `tests/e2e/premium/kitchen-sink.spec.ts`

Skip block at **lines 530–557** (subject to drift; locate by the comment `// STRUCTURAL GAP (mu-plugin view-finder singleton bug)`).

Edit shape: remove the entire `if (html.includes('class="wce-preview-error"')) { ... return; }` block AND its preceding multi-line comment. The Layer 3 assertions that follow (the JSON.parse + toMatchObject block at lines 559–579) are correct as-is and should now run unconditionally.

### Free spec — `tests/e2e/free/kitchen-sink.spec.ts`

Skip block at **lines 416–430** (subject to drift; locate by the comment `// Free-site structural gap surfacing`).

Edit shape: remove the `if (html.includes('class="wce-preview-error"')) { ... return; }` block AND its preceding multi-line comment. The Layer 3 assertions that follow (lines 432+) are correct as-is and should now run unconditionally.

### Why remove rather than keep as defensive code?

The conditional was always a "surface the gap" mechanism, not a defensive check. With the gap closed, keeping the conditional means future readers think `wce-preview-error` is an expected runtime state — it isn't. Per `lessons/refactors-replace` (weight 3): when migrating, remove the old path entirely rather than keeping both. The post-fix expectation is that PreviewController never returns the wrapper for our fixtures; if it ever does in the future, that is itself a finding.

The Chain 4.1-precondition skip block (`test.skip(true, 'Layer 3 readback requires Chain 4.1 success')`) at premium lines 494–496 and free lines 380–382 is DIFFERENT — it gates on Chain 4.1's success producing a postId/nonce, which is unrelated to the singleton bug. Leave that skip block intact.

## Cross-task discipline — handoff runtime read

The mu-plugin file has been mutated by two prior tasks: e2e-3-1 (initial author) and e2e-3-3 (path-parity carry-forward fix that introduced the `getenv('WCE_E2E_FIXTURES_PATH')` primary path resolution). Per `lessons/handoff-runtime-read` (weight 4), runtime-read these handoffs before editing:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-1/handoffs/generator-result-1.md` (latest passing iteration)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/generator-result-2.md` (latest passing iteration)

Locate the edit site by structural marker (`add_action('wp_loaded'`), not by line number. The wp_loaded callback's existing structure (function_exists guard + addLocation call) MUST be preserved; only the addLocation invocation pattern changes.

## Predecessor signal — e2e-7.5-1 confirms Acorn boots on free

e2e-7.5-1's generator handoff confirms `app('view.finder')` is callable on free post-Sage activation. Before starting work, verify the assumption is still true via:

```bash
docker exec wce_free_php_cli wp eval 'echo function_exists("app") ? "callable" : "missing";'
```

If it returns `missing`, the e2e-7.5-1 verification did not hold (perhaps the site was rebuilt in a way that dropped Sage's vendor/) — surface as a finding and route back rather than proceeding with a fix that won't take effect on free.

## What this task does NOT do

- Does NOT touch any production plugin code (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`).
- Does NOT modify the `wpce/theme_directory` filter, the `wce_e2e_test` post type registration, or any other mu-plugin behaviour beyond the singleton fix.
- Does NOT touch Chain 5 globals, Chain 4.3 React reconciliation, or Chain 6 clipboard. Those are e2e-7.5-3 and e2e-7.5-4's scope.
- Does NOT remove the function_exists('app') guard. The guard is correct defensive code per `generator/mu-plugin.md`'s discipline.
- Does NOT add tests for the singleton behaviour as a separate test file. The kitchen-sink Chain 4.2 Layer 3 IS the regression test for this fix.

## Coordination signal for downstream tasks

After this task lands, e2e-7.5-3 (global.yaml fixture) can rely on `view.finder` being a singleton when its Chain 5 fixture views need to resolve. e2e-7.5-4 (Chain 4.3) can rely on the fixture render pipeline working end-to-end on both environments. e2e-7.5-6 (audit re-run) inherits a kitchen-sink with Chain 4.2 Layer 3 active on both environments — material for the catch-verdict re-evaluation against pa-8.5-2.

Document the singleton-binding choice (option a/b/c) in your generator-result handoff's Coordination notes section so downstream tasks know which Acorn idiom is in play.
