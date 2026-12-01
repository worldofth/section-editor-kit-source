# Predecessor Output Briefing — wpi-3-1

This task's declared dependency in `tasks/index.yaml` is `wpi-2-2`. By transitive ordering, the relevant completed predecessors are `wpi-1-1`, `wpi-1-2`, `wpi-2-1`, and `wpi-2-2`. **None of their public surfaces are consumed by this task.** This briefing exists so you do not spend cycles investigating surfaces that are not load-bearing here.

## Phase 1 — Bedrock plugin install

### wpi-1-1: Composer require + WP-CLI activation

- Added `wpackagist-plugin/contact-form-7: ^6.1` and `wpackagist-plugin/wordpress-seo: ^27.6` to `site/composer.json` and `site/composer.lock`.
- Activated both plugins via WP-CLI on the free and premium docker sites.
- No PHP public API surface. CF7's `[contact-form-7 id="..."]` shortcode is registered globally on both docker sites; you can rely on it being available at runtime.

### wpi-1-2: Documentation only

- Added a "Permanent Plugin Installs (Composer + WP-CLI)" section to `docker/README.md` documenting the install + activation flow.
- No code surface.

## Phase 2 — SectionRenderService extraction

### wpi-2-1: SectionRenderService class

- New file `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` containing `\WCE\SectionRenderService` with:
  - `__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)`
  - `renderSection(string $templatePath, array $values): string` — per-section primitive
  - `render(int $postId, array $valuesRecord): string` — higher-level entry point
- `PreviewController` now takes `?SectionRenderService = null` and delegates `renderFragmentView()` to the service.
- Bootstrap at `wp-component-editor.php:29` instantiates the service.

**Not consumed by this task.** The shortcode-expansion path runs inside Blade templates (via `do_shortcode()`); it does NOT route through `SectionRenderService`. Phase 4 (Yoast) will be the first consumer that touches both `SectionRenderService` and `wce_text()`.

### wpi-2-2: POST /wce/v1/render-content/{postId} REST route

- Added route registration + `handleRenderContent` handler in `WCE\RestController`.
- `RestController::__construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)` — additive constructor extension.

**Not consumed by this task.** Same reason as wpi-2-1 — the helper does not call the REST route.

## What this task IS consuming

- WordPress core's `do_shortcode($content)` function (built-in; no plugin dependency).
- WordPress core's `wp_kses_post($content)` function (built-in).
- WordPress core's `apply_filters($tag, $value, ...$args)` function (built-in).
- The existing plugin entry file `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — your edit adds a `require_once` for the new helper file at the appropriate place in the bootstrap block.

## What this task IS producing

- `site/web/app/plugins/wp-component-editor/includes/helpers.php` (NEW)
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` (NEW)
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified: adds the `require_once`)

## Predecessor deviation footprint

Two pre-approved deviations exist in earlier tasks. **Neither affects this task.**

- `wpi-2-1` deviation `nullable-constructor-default` — `PreviewController` takes `?SectionRenderService = null`. Irrelevant; you do not touch `PreviewController`.
- `wpi-2-2` deviation `nullable-constructor-parameter` — `RestController` takes `?SectionRenderService = null`. Irrelevant; you do not touch `RestController`.

If you find yourself reading `PreviewController.php` or `RestController.php` while implementing this task, stop and re-read the prompt — neither file is in scope.
