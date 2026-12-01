# Generator — skt-3-3: Branch PreviewController::renderTemplate full-page path to WP-native load_template

You are a generator adding the full-page classic-render branch. In classic mode, instead of Blade's `view('page'|'single')->render()`, the controller renders the full page via WordPress-native template loading (`locate_template`/`load_template`) under an output buffer, letting the classic theme's own `page.php`/`single.php` emit the `<html>` envelope through `wp_head()`/`wp_footer()`. The Sage path is preserved unchanged. This is PHP + WordPress only. This template adapts `generator/general.md`.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

This is the second and final preview seam. skt-3-2 branched the per-section render (`SectionRenderService::callView`); this task branches full-page render (`PreviewController::renderTemplate`). Together they make live preview theme-agnostic. After this task the plugin can preview a classic theme end-to-end in unit tests — but the true live conformance test is Phase 6 (the classic starter kit), where latent bugs are fixed in scope; do NOT try to reach live conformance here.

## Predecessor Output — read skt-3-1's and skt-3-2's handoffs at runtime

Depends on skt-3-2 (transitively skt-3-1). **Before editing, read both:**

- `.context/praxis/specs/starterkit-themes/tasks/skt-3-1/handoffs/generator-result-*.md` — the `renderMode()`/`resolveTemplateFile()` signatures on `SectionRenderer`.
- `.context/praxis/specs/starterkit-themes/tasks/skt-3-2/handoffs/generator-result-*.md` — under its "Contract for skt-3-3" heading, the classic-branch idiom skt-3-2 used (the `renderMode()` protected seam shape, the `ob_start` + isolated-include pattern). **Mirror that idiom** so the two seams read as one coherent design (`cross-source-schema-parity`).

Line numbers in this prompt are advisory; re-locate by identifier (`handoff-runtime-read`, weight 5). Prior tasks in this phase edited neighbouring files — trust the live code + handoffs over any offset here.

## The seam you branch

Read `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` in full first. The method to branch:

```php
protected function renderTemplate(\WP_Post $post): string
{
    $template = $post->post_type === 'page' ? 'page' : 'single';

    $renderer = new SectionRenderer();
    view()->share('_sek_data', $renderer->getData($post->ID));

    return view($template)->render();
}
```

**Blast radius — `renderTemplate` has TWO callers, not one.** It is called by `renderFullPage()` (the live full-page preview) AND by `renderPopupPage()` (the mass-migration preview popup, ifm-7.6-6). Both set a `SectionRenderer::setOverride($postId, $valuesRecord)` BEFORE calling `renderTemplate` and clear it in a `finally`. Your classic branch therefore affects the popup path too — your tests MUST cover both callers (or at least prove the popup path is not regressed). Read both callers before branching.

`renderTemplate` is `protected` so `TestablePreviewController` (and its subclasses) override it in the test file — preserve that overridability; your branch adds an arm, it does not remove the seam.

## How `_sek_data` reaches the template in each mode (the key design point)

In Sage mode, `view()->share('_sek_data', ...)` injects the data into the Blade view. A classic theme has no `view()->share`. But note: **the section override is already set by both callers before `renderTemplate` runs**, so a classic theme's `page.php` renders sections by calling the plugin's render primitive (`sek()` / `SectionRenderService`), which reads the override via `SectionRenderer::getData()` — it does NOT need `_sek_data` shared into a Blade scope. The classic full-page branch's job is therefore just: set up the query/post context (already done by the caller's `setupPostContext`), then buffer-and-load the theme's page template so its `wp_head()`/`wp_footer()`/loop fire naturally. How (if at all) the classic theme surfaces `_sek_data` is a design choice — see the recommended default and "If you deviate".

## Recommended design (steerable default)

Add an overridable protected render-mode seam mirroring skt-3-2's idiom, and branch `renderTemplate`:

```php
protected function renderMode(): string
{
    return SectionRenderer::renderMode();
}

protected function renderTemplate(\WP_Post $post): string
{
    if ($this->renderMode() === 'classic') {
        return $this->renderClassicTemplate($post);
    }

    $template = $post->post_type === 'page' ? 'page' : 'single';
    $renderer = new SectionRenderer();
    view()->share('_sek_data', $renderer->getData($post->ID));
    return view($template)->render();
}
```

The classic full-page render:

```php
protected function renderClassicTemplate(\WP_Post $post): string
{
    // The section override is already set by the caller (renderFullPage /
    // renderPopupPage); classic section templates read it through the render
    // primitive, so no view()->share is needed. Make the data reachable to the
    // classic theme via a plugin accessor the theme calls (sek()->getData()),
    // NOT via a Blade-only share.
    $templates = $post->post_type === 'page'
        ? ['page.php', 'singular.php', 'index.php']
        : ['single.php', 'singular.php', 'index.php'];

    $file = locate_template($templates);   // returns '' if none found
    if ($file === '') {
        // Parity with the Sage path's failure surface: never emit a raw fatal.
        return '';
    }

    ob_start();
    load_template($file, false);           // false = do not require_once; preview may render twice
    return (string) ob_get_clean();
}
```

Notes and rationale:
- **`load_template($file, false)`** (not `require_once`) so a second preview of the same post in one request still renders. `load_template` exposes the standard WP globals (`$wp_query`, `$post`, etc.) that the caller's `setupPostContext()` already populated — the classic theme's loop works normally.
- **`locate_template` fallback chain** mirrors WP's own template hierarchy loosely (page → singular → index). Do not over-engineer custom-post-type resolution beyond page/single here; the exact per-post-type divergence is an open question the spec defers to Phase 6 (What We Don't Know: "how much the classic full-page `load_template` path diverges across page/single/custom post types") — keep this branch to the page/single split the Sage path already makes, and flag anything you discover.
- **The injectors are unchanged.** `injectDetectionWarnings()` and `injectPreviewScripts()` (called by `renderFullPage` after `renderTemplate`) are already theme-agnostic string operations on the returned HTML — do NOT modify them. Confirm by reading them: they `str_replace('</body>', ...)`, which works on any theme's output that contains a literal `</body>` (a documented limitation for both modes). `renderPopupPage` deliberately skips `injectPreviewScripts` — preserve that asymmetry.
- **Keep the Sage branch byte-identical** to what exists now.

## cross-source-schema-parity — classic full-page mirrors the Sage contract (lesson, weight 5)

The classic and Sage full-page paths must be observationally equivalent to `renderFullPage`/`renderPopupPage`:

- Both return a complete HTML page string that the caller then feeds (in `renderFullPage`) to `injectDetectionWarnings` + `injectPreviewScripts`. The classic output must contain a literal `</body>` for those injectors to anchor — the classic starter-kit theme's `page.php` (Phase 6) is responsible for emitting `wp_footer()` before `</body>`; note this contract in your handoff so Phase 6 honours it.
- The popup path (`renderPopupPage`) must behave identically in classic mode minus the preview-script injection (same as Sage): it renders the single overridden section's page and does NOT auto-reload.
- Mirror skt-3-2's classic-branch idiom (the `renderMode()` seam name/shape, the `ob_start` buffering) so the two seams are symmetric — a reviewer reading both should see one design, not two.

## PHPUnit coverage

Validations are `[php-test]`; both suites run under the default `make test` (lesson `premium-suite-default-test` — do NOT gate any test behind an env var or `@group`). Extend `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php`. Read it first — it already carries the override machinery:

- `TestablePreviewController` overrides `renderTemplate()` (and `renderFragmentView`, `createAssetLoader`) to avoid a real Blade/asset environment. Its subclasses (`...WithCapture`, `...UnmarkedFullPage`, `...WithManifestForPopup`) show the established patterns.

Because a real WP theme + `locate_template`/`load_template` is awkward under PHPUnit, force classic mode via the `renderMode()` seam (override it to `'classic'` in a test subclass) and either (a) override `renderClassicTemplate()` in the subclass to return a deterministic full-page string (proving the mode selection + the caller integration), and/or (b) point `sek/theme_directory` at a throwaway theme dir containing a minimal `page.php` and assert `load_template`'s buffered output — clean up the temp dir + filters in teardown, never touching the committed Sage theme (`fixture-isolation-for-round-trip-tests`). Cover, by name:

- **Classic mode routes full-page render through the classic path** (mode selection is honoured; Sage `view()` is NOT called in classic mode).
- **Sage mode is unchanged** (no classic filter → the `view()->share` + `view($template)->render()` path, asserted via the existing capture subclass).
- **`renderFullPage` in classic mode still runs the injectors** — the returned HTML flows through `injectDetectionWarnings` + `injectPreviewScripts` unchanged (assert a preview-script tag / warning is injected given a classic HTML string containing `</body>`).
- **`renderPopupPage` in classic mode does NOT inject preview scripts** (parity with Sage popup behaviour) — the blast-radius caller is exercised, proving no regression.
- **Missing-template classic path returns '' (no fatal)** — `locate_template` returns `''`, the branch degrades gracefully.

## Runtime-read list

- `.context/praxis/specs/starterkit-themes/tasks/skt-3-1/handoffs/generator-result-*.md` and `.../skt-3-2/handoffs/generator-result-*.md` — predecessor contracts (read FIRST).
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — `renderTemplate` and its TWO callers (`renderFullPage`, `renderPopupPage`), plus the injectors (`injectPreviewScripts`, `injectDetectionWarnings`) you must NOT change.
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — `renderMode()`, `getData()`, `setOverride`/`clearOverride` (how the override reaches classic sections).
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — skt-3-2's classic branch idiom to mirror; READ, do not edit.
- `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php` — the `TestablePreviewController` override patterns and house style to mirror.

## Boundaries

You do not run `make test` — the evaluator does. You do not edit `SectionRenderService` (skt-3-2) or `SectionRenderer` (skt-3-1) — consume them. You do not modify the injectors (`injectPreviewScripts`/`injectDetectionWarnings`) — they are already theme-agnostic. You do not edit any `.tsx`/React source. You do not write progress entries, update task status, or `git commit`. You do not spawn sub-agents.

**In-scope override for latent preview bugs.** If branching `renderTemplate` surfaces a latent bug in `PreviewController` that directly breaks the classic full-page render (per `discovery-first-scope-expansion-vs-phase-boundary-deferral` and the in-scope-override boundary), fix it in scope, keep the fix self-contained, and record it as a Deviation (`pre_approved: true`, `budget_counted: false`). If the fix needs architectural reshape, stop and surface to the orchestrator.

Read before writing. `grep` is aliased to `rp`; use the Grep tool or `rg`. Syntax-check via `docker exec -i sek_free_php_cli php -l < <abs-path>`.

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per the process-reflection template (tool-call friction only). Under `predecessor_reads`, record reading skt-3-1's and skt-3-2's handoffs and any offset between their stated shapes and the live code.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the classic `renderTemplate` branch, the `renderMode()` seam, the `renderClassicTemplate` helper; the new test coverage across both callers.
2. **Files changed** — absolute paths (`PreviewController.php`, extended `PreviewControllerTest.php`).
3. **Deviations** — any departure from the recommended design (e.g. a different WP-native load mechanism, an in-scope latent-bug fix), framed per Boundaries; "none" if you followed it.
4. **Lessons applied** — enumerate `cross-source-schema-parity` (classic/Sage full-page parity points + mirroring skt-3-2's idiom) and `premium-suite-default-test` (both suites) by id.
5. **Contract for Phase 6** — the classic-theme `page.php` obligations this branch assumes (emit `wp_footer()` before a literal `</body>` so the injectors anchor; render sections via the plugin render primitive reading the override), so the skt-6-1 theme scaffold honours them.
