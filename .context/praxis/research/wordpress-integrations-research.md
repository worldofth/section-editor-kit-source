# Research artefacts: wordpress-integrations spec

Consolidated reference material from the five Phase 2 research agents run during spec creation on 2026-05-21. Downstream phases should consult this file when implementing rather than re-doing the web searches.

## 1. WP-data field audit (codebase analysis)

All 9 WordPress-related field types are already async or self-managing. The "always-live" framing was empty as originally conceived; the real opportunity is UX/cache consistency.

| Field | Mechanism | File |
|---|---|---|
| image / file / gallery | `wp.media` modal via `useCms().openMediaPicker()` | `WordPressProvider.tsx:135` |
| post-object | `useContentSearch()` → `apiFetch('/wp/v2/search')` | `useContentSearch.ts:54` |
| taxonomy | `useContentSearch()` → `apiFetch('/wp/v2/{restBase}')` | `TaxonomyField.tsx:116` |
| user | `useContentSearch()` → `apiFetch('/wp/v2/users')` (gated on `list_users`) | `UserField.tsx:69` |
| menu | `useContentSearch()` → `apiFetch('/wp/v2/menus')` on mount (gated on `edit_theme_options`) | `MenuField.tsx:55` |
| wysiwyg | `window.wp.editor` (TinyMCE) | `WysiwygField.tsx:45` |
| oembed | `useOEmbedPreview()` → `apiFetch('/oembed/1.0/proxy')` | `useOEmbedPreview.ts:34` |

The four candidates for TanStack Query migration in Phase 5 are post-object, taxonomy, user, menu. The five media/wysiwyg/oembed fields are out of scope (self-managing via WP JS globals).

## 2. Render endpoint reuse (codebase analysis)

Existing PreviewController routes (all at `/wce-preview/{postId}/{mode}`):

| Route | Input | Output | Auth |
|---|---|---|---|
| `/wce-preview/{id}/full` | POST `{values}` | `text/html` full WP page | `wp_rest` nonce + `edit_post` cap |
| `/wce-preview/{id}/fragments` | POST `{sections: [{id, templatePath, values}], include_envelope?}` | `application/json` `{fragments: {id1: html, ...}, [envelope?]}` | Same |
| `/wce-preview/{id}/popup` | POST `{sectionId, templatePath, values}` | `text/html` full page (visual parity with `/full`) | Same |

Key facts:
- Routes registered via WP rewrite rules + query vars in `wp-component-editor.php:72-74`
- No server-side `config.preview` gating (client gates at `App.tsx:88`)
- `SectionRenderer.php` is the data-load class (`getData()` at lines 37-44, template allowlist at 27-35); actual Blade rendering happens at `PreviewController.php:366` via `view($template)->render()`
- For Phase 4 (Yoast feed), extract render logic into a `SectionRenderService` class consumed by both `PreviewController` and the new `/wce/v1/render-content/{postId}` route

Files to read in Phase 2 task creation:
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`
- `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php`
- `src/preview/usePreview.ts` (or `src/hooks/usePreview.ts`)
- `.context/praxis/diagrams/preview/initial-load-sequence.md`
- `.context/praxis/diagrams/preview/live-update-cycle.md`

## 3. Yoast SEO custom content API (web research)

**Canonical pattern** (used by Yoast's own `yoast-acf-analysis` addon):

```js
jQuery(window).on("YoastSEO:ready", () => {
  if (!window.YoastSEO?.app?.registerPlugin) return;  // feature-detect
  try {
    YoastSEO.app.registerPlugin("WPComponentEditor", { status: "ready" });
    YoastSEO.app.registerModification(
      "content",
      (data) => data + cachedRenderedHtml,
      "WPComponentEditor",
      10
    );
  } catch (e) { /* swallow — never break the editor */ }
});

// After cachedRenderedHtml updates (debounced fetch):
YoastSEO.app.refresh();
```

**Modification keys**: `content` (analysed body), `data_page_title`, `title`, `snippet_title`, `snippet_meta`, `excerpt`.

**Critical constraints**:
- Modifications must be **synchronous** (5s timeout, async forbidden)
- Cache server data client-side; do NOT fetch on every refresh
- `refresh()` is the trigger to re-run analysis after cache update

**Yoast SEO for ACF precedent** (`Yoast/yoast-acf-analysis` on GitHub, 100k+ installs):
- Wraps non-headline ACF field text in `<p>` tags
- Wraps headline fields in `<h1>`–`<h6>` (mapped via `Yoast\WP\ACF\headlines` filter)
- URL fields emitted as `<a>` links (changelog 2.3.0)
- Debounce via `Yoast\WP\ACF\refresh_rate` filter (ms; default ~500ms)
- Pins minimum Yoast version (currently 24.6)

**API stability**: Stable since 2015 but Yoast ships breaking changes ~yearly at majors (14.6, 22.0, 26.0 Abilities API, 27.x). Defensive coding:
1. Feature-detect at runtime
2. Listen for `YoastSEO:ready` event
3. Wrap registration in `try/catch`
4. Pin minimum Yoast version in plugin headers + admin notice
5. Keep callbacks synchronous; pre-fetch and cache HTML

**Why rendered HTML, not raw text**: Yoast assessments that depend on HTML structure include subheading distribution, single H1 check, keyphrase in subheadings, image alt-attribute analysis, internal/outbound/competing link classification, and keyphrase-in-introduction. Raw concat zeros all of those out.

**URLs**:
- https://developer.yoast.com/customization/yoast-seo/adding-custom-data-analysis/
- https://developer.yoast.com/customization/apis/overview/
- https://github.com/Yoast/yoast-acf-analysis
- https://wordpress.org/plugins/acf-content-analysis-for-yoast-seo/
- https://github.com/Yoast/wordpress-seo/blob/trunk/packages/yoastseo/src/scoring/assessments/SCORING%20SEO.md

## 4. TanStack Query + WordPress patterns (web research)

**React 19 compatibility**: TanStack Query v5 declares `react >=18.0.0`; React 19 + RQ v5 confirmed working. Pin to latest 5.x.

**Bootstrap pattern** at editor root:

```js
import apiFetch from '@wordpress/api-fetch';
const nonceMiddleware = apiFetch.createNonceMiddleware(window.wpceData.nonce);
apiFetch.use(nonceMiddleware);
apiFetch.use(apiFetch.createRootURLMiddleware(window.wpceData.restUrl));
```

PHP localises `nonce: wp_create_nonce('wp_rest')` and `restUrl: rest_url()`. Hold `nonceMiddleware` at module scope so its `.nonce` property is mutable from refresh handlers.

**Nonce expiry**: returns `403 + {code: "rest_cookie_invalid_nonce"}`.

Refresh strategy (two layers):
1. **Proactive** — Heartbeat tick listener:
   ```js
   jQuery(document).on('heartbeat-tick', (e, data) => {
     if (data.rest_nonce) nonceMiddleware.nonce = data.rest_nonce;
   });
   ```
   WordPress's `wp_refresh_heartbeat_nonces()` (core) auto-injects `rest_nonce` into heartbeat responses.
2. **Reactive fallback** — custom apiFetch middleware:
   ```js
   apiFetch.use(async (options, next) => {
     try { return await next(options); }
     catch (err) {
       if (err?.code === 'rest_cookie_invalid_nonce') {
         const fresh = await fetch('/wp-admin/admin-ajax.php?action=rest-nonce')
           .then(r => r.text());
         nonceMiddleware.nonce = fresh;
         return next(options);  // replay once
       }
       throw err;
     }
   });
   ```

**Query key shape**:
```js
['wp', 'posts', { postType, search, perPage, page }]
['wp', 'terms', { taxonomy, search }]
['wp', 'users', { search, roles }]
['wp', 'menus', { search }]
```

**Pagination**: Use `useInfiniteQuery` for relational pickers. Read `X-WP-TotalPages` from response headers (apiFetch exposes via `parse: false`). `getNextPageParam: (last, all) => all.length < last.totalPages ? all.length + 1 : undefined`. Use `placeholderData: keepPreviousData` to prevent flicker.

**Always-live configuration**:
```js
{
  staleTime: 30_000,
  refetchOnWindowFocus: true,
  refetchOnMount: 'always',
  retry: (n, err) => err?.code !== 'rest_cookie_invalid_nonce' && n < 2,
}
```

**Bundle size**: ~10-13 KB min+gz tree-shaken (just useQuery + QueryClient + QueryClientProvider + useInfiniteQuery). Devtools are a separate package — don't ship them.

**URLs**:
- https://github.com/TanStack/query/discussions/7074 (React 19 compatibility)
- https://developer.wordpress.org/block-editor/reference-guides/packages/packages-api-fetch/
- https://developer.wordpress.org/reference/functions/wp_refresh_heartbeat_nonces/
- https://github.com/WordPress/gutenberg/pull/2790 (nonce refresh pattern)
- https://tanstack.com/query/v5/docs/framework/react/guides/query-keys
- https://developer.wordpress.org/rest-api/using-the-rest-api/pagination/

## 5. Bedrock composer install for CF7 + Yoast (documentation review)

**Composer commands**:
```bash
composer require wpackagist-plugin/contact-form-7:^6.1
composer require wpackagist-plugin/wordpress-seo:^27.6
```

**Install path**: `web/app/plugins/{name}/` (Bedrock's `installer-paths` directs wpackagist plugins here)

**Activation**: Composer installs files only; does NOT activate. Use WP-CLI in deploy/provisioning:
```bash
wp plugin activate contact-form-7 wordpress-seo
```
Bedrock's `wp-cli.yml` already points `path` at `web/wp`, so WP-CLI works from project root.

**Latest stable** (2026-05):
- Contact Form 7: 6.1.6 (PHP 8.2 compatible; **CF7 6.2 in H1 2026 will require PHP 8.3+**)
- Yoast SEO: 27.6 (requires PHP `^7.4 || ^8.0`; covers 8.2)

**Gotchas**:
- Yoast's historical `WP_CONTENT_URL` issue (#13449) resolved in 24.x+
- Yoast Premium is NOT on wpackagist (paid); free version only
- CF7 writes to `web/app/uploads/wpcf7_uploads/` (Bedrock default uploads dir, writable)
- Caret ranges + committed `composer.lock` is the de facto Bedrock convention

**Install sequence**:
```bash
# 1. From Bedrock project root (where composer.json lives)
composer require \
  wpackagist-plugin/contact-form-7:^6.1 \
  wpackagist-plugin/wordpress-seo:^27.6

# 2. Verify files landed
ls web/app/plugins/contact-form-7
ls web/app/plugins/wordpress-seo

# 3. Activate via WP-CLI (inside container if Dockerised)
wp plugin activate contact-form-7 wordpress-seo

# 4. Verify
wp plugin list --status=active --fields=name,version,status

# 5. Commit composer.json + composer.lock
git add composer.json composer.lock
git commit -m "Add Contact Form 7 and Yoast SEO via Composer"
```

**URLs**:
- https://wpackagist.org/search?q=contact-form-7&type=plugin
- https://wpackagist.org/search?q=wordpress-seo&type=plugin
- https://roots.io/bedrock/docs/composer/
- https://discourse.roots.io/t/automatically-activate-plugin-roots-bedrock/2345
- https://developer.wordpress.org/cli/commands/plugin/activate/
- https://github.com/Yoast/wordpress-seo/issues/13449
- https://yoast.com/help/plugin-requirements/
- https://contactform7.com/2025/12/02/wordpress-support-policy-revised/
