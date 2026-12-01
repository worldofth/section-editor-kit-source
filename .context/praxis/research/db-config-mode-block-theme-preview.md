---
title: db-config-mode-block-theme-preview
spec: database-config-mode
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase and web)
---

> Rendering on classic and block themes, the front-end preview request (Customizer pattern), register_block_template specifics including the 6.7.0/6.7.1 underscore rejection, and the cookie-gated Twenty Twenty-Five e2e setup.

# Research report: out-of-the-box rendering and live preview on classic and block themes

All core citations are from the local core at `site/web/wp`, which is WordPress 7.1.2. I diffed it against tags 6.7.0, 6.7.2 and 6.8.0 on raw.githubusercontent where version differences matter. Nothing in the repo was edited. The Docker sites were down (`sek_free_php_cli` is "not running"), so nothing below was probed live.

## TL;DR

1. **Stop rendering inside `template_redirect`.** Send the full and popup previews through a normal front-end request for the post and let `template-loader.php` run.
   - The preview URL is query-var based, e.g. `home_url('/')` + `?sekeditor_preview=full&sekeditor_preview_post_id=ID`.
   - A late `request` filter checks auth, sets the `SectionRenderer` override from the POSTed JSON, and rewrites the query vars to `page_id=ID` or `p=ID&post_type=T`.
   - WordPress then picks the template itself: classic PHP, Sage/Acorn, block theme via `template-canvas.php`, plugin `register_block_template()`, the assigned page template, or front-page. The preview script is enqueued normally.
   - This is one code path for all theme types, and it needs no rewrite rules. It copies the Customizer preview pattern (a real front-end request, POSTed unsaved state, filters, `show_admin_bar(false)`, `nocache_headers`).
2. **Out-of-the-box rendering:** the `sekeditor/sections` dynamic block in a block template registered with `register_block_template()` (block themes only), plus `template_include` with a plugin PHP file (classic themes only), plus a guarded `the_content` filter as the universal fallback.
   - **Blocker for the 6.7 floor:** in WP 6.7.0 and 6.7.1, `register_block_template()` rejects names containing `_`, so `section-editor-kit//single-sekeditor_page` fails. This was fixed in 6.7.2.
3. **E2E:** no third Docker site and no global `wp theme activate`. Add a cookie-gated, per-request theme switch to the existing e2e mu-plugin (the same filters core's Customizer and `wp_theme_preview` use), plus a new Playwright project that sets the cookie. Twenty Twenty-Five is already installed at `site/web/app/themes/twentytwentyfive` (v1.4, from composer `wpackagist-theme/twentytwentyfive ^1.0`; gitignored, so a fresh clone gets it from `composer install`).

---

## 1. Rendering a full page for a post on a block theme

### How core does it
- **`template-loader.php`** runs `do_action('template_redirect')`, walks the `is_*` → `get_*_template()` getters, applies `template_include`, then `include $template` (7.1 lines 1-140).
  - Since 6.9 it fires `wp_before_include_template` just before the include. That starts the "template enhancement output buffer" (`default-filters.php:437`).
- **`get_query_template()`** calls `locate_template()` and then `locate_block_template($template, $type, $templates)` (`template.php:63-66`).
- **`locate_block_template()`** (`block-template.php:62-138`):
  - It does nothing unless `current_theme_supports('block-templates')`.
  - It calls `resolve_block_template()`, which uses `get_block_templates(['slug__in'=>…])` and sorts by position in the hierarchy.
  - It sets the globals `$_wp_current_template_id` and `$_wp_current_template_content`, adds the viewport and title `wp_head` hooks, and returns `ABSPATH . WPINC . '/template-canvas.php'`.
- **`template-canvas.php`** calls `$template_html = get_the_block_template_html()` before printing `<head>`. The file's own comment: "This needs to run before <head> so that blocks can add scripts and styles in wp_head()". This ordering is what puts block-support, layout and global styles in the head.
- **`get_the_block_template_html()`** (`block-template.php:249-302`):
  - It runs shortcodes, autoembed and `do_blocks`.
  - It starts the main loop (`the_post()`) only when `$_wp_current_template_id` starts with `get_stylesheet().'//'` and the query is singular with one post.
  - It wraps the output in `.wp-site-blocks` and inserts the skip link. In 7.0+, `_block_template_add_skip_link()` needs a `<main>`.
  - Plugin-registered templates qualify for the loop, because the registry sets `$template->id = get_stylesheet() . '//' . $slug` (`class-wp-block-templates-registry.php`).

### Why rendering inside `template_redirect` is the wrong layer
- **Fake query.** `setupPostContext()` patches `$wp_query` but never sets `queried_object`. The hierarchy getters use `get_queried_object()`:
  - `get_single_template()` would only try `single.php`, never `single-sekeditor_page`;
  - `body_class()`, `is_front_page()` and the assigned page template would all diverge.
  - The `sek_render_sections()` docblock (`helpers.php:~150`) already admits that "front-page.php, page-{slug}.php … are never what the preview renders".
- **Hand-copying `locate_block_template()`.** On a block theme you would have to replicate it: set the two globals, add the `wp_head` hooks, then `include template-canvas.php`. That duplicates private core behaviour that has changed in 6.9 and 7.0.
- **6.9+ classic themes lose style hoisting.** `wp_load_classic_theme_block_styles_on_demand()` (`script-loader.php:3690-3733`) hoists late-printed block styles into `<head>` via `wp_hoist_late_printed_styles` on `wp_template_enhancement_output_buffer_started`. That fires only from `wp_before_include_template` inside `template-loader.php`. Today's preview exits before that point, so its CSS order already differs from the live page on 6.9+.
- **Sage needs its own branch today.** It works only through the separate `locateSageView()`/`view()` branch. Under the normal loader, Acorn's own `template_include` handles it.

### Precedents: nobody server-renders a block template outside the loader for previews
- **Core post preview.** A real front-end request (`?preview=true`). WP_Query sets `is_preview` for drafts (`class-wp-query.php:3535-3578`), and the `the_preview` filter calls `_set_preview`, which overlays unsaved data.
- **Customizer.** Iframe requests go to real front-end URLs with the unsaved state POSTed (`$_POST['customized']`, `class-wp-customize-manager.php:1760-1801`) and applied through filters. It calls `show_admin_bar(false)` when embedded (571) and `nocache_headers()` plus `X-Robots-Tag` (1907-1925). This is exactly SEK's shape: POSTed unsaved state, a nonce, and filters on a real URL.
- **WooCommerce and The Events Calendar.** Both always stay inside the loader: `register_block_template` / `get_block_templates` / `pre_get_block_file_template` / `*_template_hierarchy` on block themes, `template_include` on classic (precedent research §5).
- **Site Editor preview.** Client-side canvas rendering, not relevant here.

### Recommended code sketch (one path for classic, Sage and block themes)
```php
// PreviewController — no rewrite rule; query vars only.
public function registerQueryVars(array $v): array { $v[]='sekeditor_preview'; $v[]='sekeditor_preview_post_id'; return $v; }

// add_filter('request', [$c,'routePreviewRequest'], PHP_INT_MAX);
// Runs after WP::parse_request's publicly_queryable post_type strip (class-wp.php:376-409),
// so non-public SEK post types (e.g. e2e sek_e2e_test) still preview.
public function routePreviewRequest(array $qv): array {
    $id = (int) ($qv['sekeditor_preview_post_id'] ?? 0);
    $mode = $qv['sekeditor_preview'] ?? '';
    if (!$id || !in_array($mode, ['full','fragments','popup'], true)) return $qv;
    $this->authorizeOrExit($id);                 // logged in, X-WP-Nonce 'wp_rest', edit_post (as today)
    if ($mode === 'fragments') { $this->pendingFragments = $id; return $qv; } // handled at template_redirect → JSON + exit (as today)
    $data = json_decode($this->readInput(), true);       // validate as today
    SectionRenderer::setOverride($id, $mode === 'popup' ? $this->patchSectionInRecord(...) : $data['values']);
    $this->activeMode = $mode;
    add_filter('show_admin_bar', '__return_false');      // before _wp_admin_bar_init (template_redirect:0)
    add_filter('wp_robots', 'wp_robots_no_robots');
    add_action('send_headers', 'nocache_headers');
    if ($mode === 'full') add_action('wp_enqueue_scripts', [$this, 'enqueuePreviewModule']);
    add_action('template_redirect', [$this, 'startDetectionBuffer'], PHP_INT_MAX);
    $post = get_post($id);
    return $post->post_type === 'page' ? ['page_id' => $id] : ['p' => $id, 'post_type' => $post->post_type];
}

public function enqueuePreviewModule(): void {
    wp_enqueue_script_module('sekeditor-preview', $url, [], SEK_VERSION);
    // 6.7+ filter; prints <script type="application/json" id="wp-script-module-data-sekeditor-preview">
    add_filter('script_module_data_sekeditor-preview', fn() => ['fragmentUrl' => add_query_arg([...'fragments'...], home_url('/')), 'postId'=>…, 'nonce'=>wp_create_nonce('wp_rest'), 'adminOrigin'=>…]);
}

// Whole-document detection warnings (FR5) need the final HTML: an outer buffer started at
// template_redirect, flushed by wp_ob_end_flush_all() at shutdown. Core's 6.9+ enhancement
// buffer nests inside it, so style hoisting has already run when this callback sees the HTML.
public function startDetectionBuffer(): void { ob_start(fn(string $html) => $this->injectDetectionWarnings($html, $this->overrideRecord)); }
```

**Behaviour notes**
- **Redirects.** `redirect_canonical()` returns early for non-GET/HEAD (`canonical.php:46`), so the POST is never redirected to the pretty URL.
- **Drafts.** They render for users with `edit_post` (WP_Query sets `is_preview=true`). New posts still need saving first, because `auto-draft` is dropped.
- **Front page.** `page_id` = `page_on_front` yields `is_front_page()`, so front-page.php/html is used, matching the live site.
- **Assigned templates.** Page templates and block custom templates are honoured natively. This deletes `renderClassicTemplate`, `isSafePageTemplateSlug`, `locateSageView`, `setupPostContext` and `renderTemplate`.

**Client changes**
- `PreviewPanel.buildPreviewUrl()` and `MassMigrationPreviewDialog.tsx:152` should use a server-provided `previewUrl`. Note that `MassMigrationPreviewDialog.tsx:152` currently hardcodes the root-relative `/sek-preview/…`, which already breaks on subdirectory installs.
- `preview.ts` `readConfig()` should read `#wp-script-module-data-sekeditor-preview`.
- The reload logic in `PreviewPanel.tsx:118-127` cache-busts every `script[type="module"][src]`. On block themes that would re-execute core Interactivity API modules (for example the TT5 navigation block). Restrict it to the SEK module (`#sekeditor-preview-js-module`).

**Sage compatibility**
- The theme partials gate the empty preview container on `isset($_sek_data)` (`themes/sage|starterkit/.../content-page.blade.php`).
- Either keep a small hook that runs `view()->share('_sek_data', …)` at `template_redirect` when `renderMode()==='sage'`, or change the partials to `SectionRenderer::isPreviewContext()`.

**Smaller risks**
- `_set_preview` overlays the autosave's `post_content` and title for drafts. That is harmless; `_sek_data` is not a revisioned meta key, so `_wp_preview_meta_filter` does not touch it.
- Any third-party `template_redirect` redirect (maintenance or membership plugins) can now intercept. The same exposure exists today.

## 2. The `sekeditor/sections` block vs `the_content`

### The dynamic block
- Register it with `block.json` (apiVersion 3), `render_callback`, `usesContext: ["postId","postType"]` and `supports.align: ["wide","full"]`.
- Ship a tiny `editorScript` placeholder. Without one, the Site Editor shows the "doesn't include support for this block" warning for the block inside the registered template.
- Render sketch: `$id = $block->context['postId'] ?? get_the_ID();` and if `post_password_required($id)`, return `get_the_password_form()`. Otherwise take `$html = SectionRenderService::renderPage($id)` (in preview this is always `<div data-sek-sections>…</div>`, even when empty).
- Merge `get_block_wrapper_attributes()` onto that same `div` with `WP_HTML_Tag_Processor` (add class and attributes on the first tag). Do not wrap it: the section roots must stay direct children of `[data-sek-sections]` (`preview.ts:194-200`).
- Set a static "rendered for post X" flag to suppress the `the_content` path, so nothing renders twice.
- Block-support and layout CSS created while the template renders lands in `<head>` because of the canvas ordering above.

### The `the_content` filter
- `core/post-content` calls `apply_filters('the_content', get_the_content())` inside the loop (`blocks/post-content.php:43-50`), so a filter reaches block-theme `page.html` and `single.html` as well as classic themes.
- Drawbacks on TT5:
  - **Layout constraint.** The content sits inside `.entry-content` with `layout:constrained` (contentSize ≈ 645px), so the container needs `class="alignfull"` or the sections are boxed.
  - **Theme chrome.** The surrounding template adds post-title, featured image, and on `single.html` the byline, terms, comments and "more posts" patterns.
  - **Filter-chain hazards.** Hook after `wpautop` (10) and `do_shortcode` (11). Later filters such as `convert_smilies` (20) and `wp_filter_content_tags` (12) still run over the HTML. TEC uses 25 and WooCommerce uses 10 (prior research §5).
  - **Guards.** `is_singular() && in_the_loop() && is_main_query() && get_the_ID()===get_queried_object_id()`, a re-entrancy flag, and skip feeds, REST, excerpts and password-protected posts.
- **When to use which:** the plugin template plus the block for the CPT; `the_content` as the fallback when the template toggle is off, for core `page` or other configured types, and for themes that override `single-sekeditor_page.html` with `post-content`.
- **Preview on block themes for non-CPT types:** a `[data-sek-sections]` container exists only if the `the_content` path is active for that type, or the theme template includes the block. The spec needs to decide this.

### Proposed template content
```
<!-- wp:template-part {"slug":"header","area":"header"} /-->
<!-- wp:group {"tagName":"main","layout":{"type":"default"}} --><main class="wp-block-group">
<!-- wp:sekeditor/sections {"align":"full"} /-->
</main><!-- /wp:group -->
<!-- wp:template-part {"slug":"footer","area":"footer"} /-->
```
- The `<main>` is required for the skip link.
- A template-part with no `theme` attribute resolves to `get_stylesheet()` (`blocks/template-part.php:25`).
- **Risk:** themes without `header` or `footer` part slugs render nothing there. With `WP_DEBUG` on, they show "Template part has been deleted or is unavailable". Document the convention (TT2–TT5 follow it); users can fix it in the Site Editor.

## 3. `register_block_template` specifics (6.7 to 7.1)

**API.** `register_block_template('section-editor-kit//single-sekeditor_page', ['title','description','content','post_types'])`. The `plugin` arg is also accepted. Call it on `init`, which is the documented hook. Registrations are in memory per request, so there is nothing to cache or invalidate. No functional change from 6.8 to 7.1.2 (diffed).

**Name validation (critical).**
- 6.7.0 and 6.7.1 use the regex `/^[a-z0-9-]+\/\/[a-z0-9-]+$/`; 6.7.2+ uses `/^[a-z0-9_\-]+\/\/[a-z0-9_\-]+$/`.
- So on 6.7.0 and 6.7.1, `single-sekeditor_page` triggers `_doing_it_wrong` and returns a `WP_Error`.
- Options:
  - (a) raise the floor to 6.7.2. `is_wp_version_compatible` handles x.y.z; how wp.org treats a 3-part "Requires at least" is unverified.
  - (b) a version guard: below 6.7.2, skip the block template and rely on `the_content`.
  - (c) a CPT key without an underscore (`sekeditor-page`, valid as a post type key), which conflicts with the D5 `sekeditor_` naming.
- No uppercase letters are allowed.

**How the slug is applied.**
- The hierarchy for the CPT is `single-{type}-{slug}`, then `single-{type}`, then `single` (`template.php:553-576`).
- The registered `single-sekeditor_page` sorts ahead of the theme's `single.html`, so it applies automatically with no user action.
- Do not pass `post_types` for it:
  - `register()` sets `is_custom = ! isset($default_template_types[$template_name])`. It checks the namespaced name, not the slug, so `is_custom` is always true.
  - With an empty `post_types`, `WP_Theme::get_post_templates()` (`class-wp-theme.php:1372-1386`) keeps it out of the dropdown.
  - Passing `post_types` would also list it as a selectable per-post template.

**Precedence.**
- `get_block_templates()` (`block-template-utils.php:1119-1270`): user DB `wp_template` posts for the current stylesheet come first. Theme files of the same slug come next; they filter the registered template out entirely. The plugin registration is last.
- If a theme ships `single-sekeditor_page.html`, the theme wins.
- User edits in the Site Editor are stored per theme, persist after the toggle is turned off or the plugin is deactivated, and still resolve. Turning the toggle off does not remove a user's customisation; document this.
- Block hooks are applied to registered templates (added after 6.7.0, present in 7.1).
- Block-template file lists are cached in the theme cache, so a theme that adds an override file may need a cache flush when a persistent object cache is in use.

**Conditional registration.**
```php
add_action('init', function () {
  if (!sekeditor_setting('default_template')) return;
  if (wp_is_block_theme()) {
      if (version_compare(get_bloginfo('version'), '6.7.2', '>=')) register_block_template('section-editor-kit//single-sekeditor_page', [...]);
  } else {
      add_filter('template_include', fn($t) => (is_singular('sekeditor_page') && !locate_template(['single-sekeditor_page.php'])) ? SEK_PLUGIN_DIR.'templates/single-sekeditor_page.php' : $t, 99);
  }
}, 20); // after the CPT is registered
```

**Classic themes.**
- The plugin PHP template is `get_header(); echo sekeditor_render_sections(); get_footer();`.
- Never call it when `wp_is_block_theme()`: `get_header()` falls back to the deprecated `theme-compat/header.php` (core tickets #55023 and #55317).
- Respect a theme's own `single-sekeditor_page.php`.

**Gate on `wp_is_block_theme()`, not on `block-templates` support.**
- A hybrid theme (classic, but with `add_theme_support('block-templates')`) would let `locate_block_template()` choose the registered template over `single.php`, and the classic theme has no header or footer parts. So hybrids take the PHP path.
- Optional, for core `page`: list `sekeditor-canvas.php` via `theme_page_templates` (classic) and register `section-editor-kit//sekeditor-canvas` with `post_types => ['page']` (block). `_strip_template_file_suffix` maps the stored `sekeditor-canvas.php` to the block slug, so an assignment survives a theme switch.

## 4. Pretty permalinks

- **What breaks without them.** The route `sek-preview/(\d+)/(full|fragments|popup)` exists only as a rewrite rule.
  - Under plain permalinks, nginx/Bedrock sends the request to `index.php`, but with no rules WordPress ignores the path. The request renders the home page with HTTP 200, no override and no preview script, so the iframe silently shows the wrong page.
  - Under Apache without `.htaccess` the server returns a 404.
- **Upgrade hazard in the active `public-source-launch` spec.** It renames the route to `sekeditor-preview/…` (spec.md:199). Activation hooks do not run on update, so upgraded sites keep the old rules until permalinks are re-saved, and preview breaks.
- **The fix.** A query-var URL (`home_url('/')` plus `add_query_arg`) is parsed from `$_GET` under any permalink structure, needs no `add_rewrite_rule` and no flush, and removes the hazard. Drop `onActivation()`'s rule (keep `ClipboardTable::install`) and flush once on version change to clear the stale rule.

## 5. E2E against Twenty Twenty-Five

**Current setup**
- `playwright.config.ts` has the projects setup-free, setup-premium, spot-check-free and spot-check-premium.
- `global-setup.ts` copies the mu-plugin into `site/web/app/mu-plugins/`, sets `SEK_E2E_FIXTURES`, and force-recreates both php-fpm containers.
- The mu-plugin (`tests/e2e/mu-plugin/sek-e2e-fixtures.php`) gates on `SEK_E2E_FIXTURES=1`, registers `sek_e2e_test*` CPTs (`public=false`), and points `sek/theme_directory` at the fixtures. The fixtures ship both `blocks/*.php` (classic mode) and `views/blocks/*.blade.php`. Its `wp_loaded` Sage hook already guards `function_exists('app')`.
- Sites: free is `docker/free-site` (DB `wordpress_free_showcase`); premium is `docker/premium-site`.

**Options**

| Option | Cost and risk |
|---|---|
| Third Docker site | A new compose stack, DB, Traefik router, subdomain (new `sek.*` subdomains already fail ACME: self-signed cert, per the `playwright.config.ts` comment), env forwarding through 3 layers, another force-recreate and `isAccessible` in globalSetup, another auth project. Highest friction. |
| `wp theme activate twentytwentyfive` in a setup project plus a teardown project | Changes global site state. The Sage-dependent spot-check-free tests break whenever they overlap (Playwright runs independent projects in parallel), which is the same class of failure as lesson `playwright-concurrent-dispatch-shared-docker-race`. It needs dependency chaining and a guaranteed restore, and a killed run leaves TT5 active. Precedent exists (the evaluator prompt's theme-switch → run → restore), but it is fragile in an automated suite. |
| **Recommended: per-request theme override in the e2e mu-plugin** | No Docker, compose or env changes. Reuses the existing `SEK_E2E_FIXTURES` gate, so lesson `docker-runner-env-var-propagation-is-three-layers` does not come into play. No global state, so it is safe alongside other projects, and there is nothing to restore. |

**Sketch (in `sek-e2e-fixtures.php`, at file scope after the env gate)**
```php
$sek_theme = $_COOKIE['sek_e2e_theme'] ?? '';
if (in_array($sek_theme, ['twentytwentyfive'], true)) {      // allowlist
    $f = fn() => $sek_theme;
    foreach (['template','stylesheet','pre_option_template','pre_option_stylesheet'] as $h) add_filter($h, $f);
}
```
- These are the same filters as `WP_Customize_Manager::start_previewing_theme()` (`class-wp-customize-manager.php:680-700`) and core's `wp_theme_preview` (`theme-previews.php`).
- Mu-plugins load at `wp-settings.php:548`, before `setup_theme` (705), `wp_templating_constants()` (708) and the theme's `functions.php` (741-757).
- `wp_is_block_theme()`, `current_theme_supports('block-templates')` and the script-module hook placement therefore all see TT5.
- A cookie, not a header and not `?wp_theme_preview`, because it rides along on the admin page, the preview `fetch()` and the iframe document. `extraHTTPHeaders` would also reach cross-origin requests.

**Playwright wiring**
- Add a project `spot-check-free-block` with `testDir: tests/e2e/free-block`, `dependencies: ['setup-free']`, the free baseURL and the free storageState.
- Add a shared fixture or `beforeEach` that calls `context.addCookies([{ name:'sek_e2e_theme', value:'twentytwentyfive', url: getSiteRoot('free') }])`.
- Under TT5, `sek/render_mode` is classic, so the fixtures' `blocks/*.php` templates resolve.
- A second cookie value could turn off the `sek/theme_directory` fixtures override to test true out-of-the-box (database config) behaviour.

**Caveats**
- `after_switch_theme` and `theme_mods_twentytwentyfive` never run or exist. TT5 needs neither.
- WP-CLI calls in specs run under the real active theme. That is fine for seeding posts and meta.
- Run sequentially as usual.
- Per lesson `host-vs-container-path-discipline`, confirm the theme is visible in the container once:
  `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli ls web/app/themes/twentytwentyfive/templates`
  (the bind mount `../../site:/var/www/html` implies yes; not verified live).
- Use compose service names, not container names (lesson `docker-exec-container-name-hardcoding-coupling`).
- PHPUnit can cover the block path with `switch_theme('twentytwentyfive')` plus `go_to()`, if the test bootstrap's theme root includes `app/themes` (verify).

## Main risks
1. The 6.7.0/6.7.1 underscore rejection for `single-sekeditor_page` (see §3).
2. The header/footer part-slug convention on non-standard block themes.
3. Detection warnings depend on an outer output buffer. Some hosts or plugins close buffers, which only loses the console warnings.
4. Cache-busting core interactivity modules on reload, until `PreviewPanel` is scoped to the SEK module.
5. Sage's `isset($_sek_data)` gate.
6. Double rendering if a template contains both `post-content` and the SEK block. The static "rendered" flag prevents it.
7. User Site Editor copies of the template outlive the toggle.
8. On block themes, preview containers for configured non-CPT types exist only when the `the_content` path is on.
9. Fragments mode renders PHP section templates only. Any blocks inside a section template lose their block-support CSS in fragment updates.

## Sources
- **Local core 7.1.2 (`site/web/wp/`):**
  - `wp-includes/template-canvas.php`
  - `template-loader.php` (lines 1-140)
  - `wp-includes/template.php` (23-110, 553-576, 897-1160)
  - `block-template.php` (62-138, 153-230, 249-410, 437-450, 506-523)
  - `class-wp-block-templates-registry.php`
  - `block-template-utils.php` (600-650, 1119-1300)
  - `class-wp.php` (376-409)
  - `canonical.php:46`
  - `class-wp-query.php` (3525-3580)
  - `revision.php` (869, 1121)
  - `blocks/post-content.php`, `blocks/template-part.php`
  - `script-loader.php` (3690-3743)
  - `class-wp-script-modules.php` (434-465)
  - `class-wp-theme.php` (1372-1386)
  - `class-wp-customize-manager.php` (560-575, 680-700, 1760-1801, 1907-1925)
  - `theme-previews.php`
  - `default-filters.php` (437, 576, 624, 655-656, 715, 776-782)
  - `wp-settings.php` (548-757)
- **Version diffs:** github.com/WordPress/wordpress-develop at tags 6.7.0, 6.7.1, 6.7.2 and 6.8.0 (`class-wp-block-templates-registry.php` regex; `get_block_templates`).
- https://developer.wordpress.org/news/2024/08/registering-block-templates-via-plugins-in-wordpress-6-7/
- https://make.wordpress.org/core/2024/10/20/new-plugin-template-registration-api-in-wordpress-6-7/ (via prior research)
- https://core.trac.wordpress.org/ticket/62523 (underscore fix; returned 403 to fetch, so the fix was confirmed by the tag diff)
- https://core.trac.wordpress.org/ticket/55023 and https://core.trac.wordpress.org/ticket/55317 (`get_header` on block themes)
- **Repo:**
  - `site/web/app/plugins/section-editor-kit/includes/PreviewController.php`, `helpers.php` (138-183), `SectionRenderService.php` (150-237), `section-editor-kit.php` (73, 149-151), `readme.txt`
  - `src/components/PreviewPanel.tsx` (21-30, 78-127), `src/preview/preview.ts` (25, 50, 194, 234), `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:152`
  - `.context/praxis/research/db-config-mode-current-state.md` §2, §3, §8; `db-config-mode-precedent.md` §5, §6
  - `.context/praxis/specs/public-source-launch/spec.md:199`
  - `docker/README.md`, `docker/free-site/docker-compose.yml` and `.env`, `Makefile`
  - `playwright.config.ts`, `tests/e2e/shared/{global-setup,site-config,docker-config}.ts`, `tests/e2e/mu-plugin/sek-e2e-fixtures.php`, `tests/e2e/fixtures/`
  - `site/composer.json:45`
  - Lessons in `.context/praxis/lessons/`: `playwright-concurrent-dispatch-shared-docker-race`, `docker-runner-env-var-propagation-is-three-layers`, `host-vs-container-path-discipline`, `playwright-globalsetup-failure-skips-globalteardown`, `docker-exec-container-name-hardcoding-coupling`, `test-docker-exec-discipline`
  - `.context/praxis/templates/evaluator/prompt.md` (480-500)

