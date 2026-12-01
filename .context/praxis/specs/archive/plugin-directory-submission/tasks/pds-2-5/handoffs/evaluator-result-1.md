# Evaluator Result: pds-2-5

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  check-pot: passed
  browser: passed
  overall: passed
verdict: pass
iteration: 1
```

No `next_step`: nothing requires the generator to re-run. Three non-blocking observations are listed under Feedback.

## Mechanical results

- Docker preflight: `make up SITE=free`, `make up SITE=premium`, `make isAccessible` OK (HTTP 200).
- `make test` exit 0. Free: `OK, but incomplete, skipped, or risky tests! Tests: 782, Assertions: 4452, Skipped: 1.` Premium: `OK (317 tests, 1659 assertions)`.
- `make check-pot` exit 0 (both .pot files up to date).
- Runtime notices: `PHP Notice: Function wp_is_block_theme was called incorrectly` appears 5 times per phpunit invocation. It appears identically for untouched `StarterInstallerTest` and `DemoImporterTest`, so it comes from test boot, not from this diff. No new notices or deprecations.
- `--testdox` run separately: `AdminPagesTest` OK (98 tests, 1013 assertions); `DemoContentHandlerTest` OK (33 tests, 130 assertions). Every Step 5 case maps to a named passing test:
  - CTA with and without an installer; install mode lists every item; checkbox only when offered; blockers suppress Confirm and show the create-config form; remove itemises the manifest.
  - Showcase Import hidden; nonce failure; capability failure; install success; blocked install and `already-installed` in another theme; import-failure rollback.
  - Theme-mismatch remove (handler and screen); blocker names the recorded theme; kept-file notice guidance; kept-files `already-installed` guidance; kept-files empty-state link to remove mode.
  - View demo page not rendered when pageId is 0; remove success; remove with a kept edited file.
  - Hook registration is covered by a `wp_filter` walk.

### Strings audit

- msgid-set diff against `HEAD`: 56 `>` lines, 0 `<` lines (additions only). They match the generator's 56 keys.
- `uniq -d` key-uniqueness extraction prints nothing.
- No new em dash in a string; the only em-dash hit in the diff is a `//` code comment (`// AdminPages.php / DemoContentHandler.php — first-run demo sections`).
- No new string has two placeholders (every parameterised string has a single `%s`), so numbered placeholders are not required. The `.pot` carries translators comments.

## Bespoke checks

1. Plugin Check Pass S (verbatim command from pcp-baseline § 2): exactly 4 findings: `hidden_files` (`.phpunit.result.cache`, ERROR), `application_detected` (`phpunit.xml.dist`, ERROR), `outdated_tested_upto_header` (`readme.txt`, ERROR) and `hidden_files` (`.gitignore`, WARNING). That is B004/B005/B043/B044, with nothing from the changed PHP files. The one new `phpcs:ignore` is line-scoped on the `$_GET['mode']` read, names `WordPress.Security.NonceVerification.Recommended`, and its reason ("read-only routing param, sanitized, no state change") is true and matches its neighbours.
2. Wiring: `sek_bootstrap()` constructs `\SEK\StarterInstaller(apply_filters('sek/theme_directory', get_template_directory()), SEK_PLUGIN_DIR . 'starter')` as a local. No `$GLOBALS` slot was added. `admin_post_sek_install_starter` and `admin_post_sek_remove_starter` are both registered. The `AdminPages` and `DemoContentHandler` constructor additions are optional trailing arguments.
3. Scope: `git diff --stat` touches only `AdminPages.php`, `DemoContentHandler.php`, `Strings.php`, the `.pot`, `section-editor-kit.php`, the two test files, and the task's own handoffs index. `StarterInstaller`, `DemoImporter`, `DemoDescriptor`, `starter/`, `spec.md` and the themes are untouched. D1 (the screen id in the admin-chrome enqueue) is a one-line addition and acceptable.

## Browser matrix (free site, 1280x900; admin/admin via wp-login-flow)

Setup record (before): active theme `starterkit-classic`; `twentytwentyone` NOT installed (`is-installed` rc=1; installed then activated by me); `twentytwentyfive` on disk, inactive. `sek_demo_content_version=1`. `_sek_demo_content` postmeta by value: `val[1]=16`. `sek_starter_install` option false. `starterkit-showcase` page id 4 existed (so step 8 was verify-only). No `sek-starter-demo` page. Pages+attachments (any status) = 15. Bundle `dist/assets/main-D5rPvyjM.js` (10:52:35) has no newer `src/` file, so no build was needed.

1. CTA: PASS. The Sections page (`twentytwentyone` active, no `.sek.yml`) shows "Install demo sections" with the description and a "Review the changes" link to `admin.php?page=sek-starter-install`. It sits above the create-config form (DOM order asserted). Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-01-cta.png
2. Confirmation screen: PASS. The theme is named "Twenty Twenty-One". The items are `.sek.yml`, `sections/sek-feature-highlights.php`, `sections/sek-feature-highlights.yaml`, `sections/sek-hero.php`, `sections/sek-hero.yaml`, `post-types/page.yaml`, `sek-starter-template.php`, and "A demo page with one image, using the SEK Starter page template". This equals `plan()['items']` from a live `wp eval`: config, 4 sections, post-type, page-template, demo-content, with `blockers: []` and `pagePhpEditOffered: false`. Checkboxes: 0 (the page.php box is absent, as expected). The only submit is "Confirm and install", plus a Cancel link. The Sections menu entry is highlighted. Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-02-confirmation.png
3. Confirm: PASS. The redirect went to `admin.php?page=sek-config&notice=starter_installed`. The notice read: `The demo sections are installed and the demo page "SEK starter" is ready. View demo page`, linking `https://free.sek.dev.tom-hopkins.com/sek-starter-demo/` (page id 115). Front end at that URL: roots `SECTION.sek-starter-hero` and `SECTION.sek-starter-features`, `.sek-preview-error` count 0, hero `<img src=".../uploads/2026/10/hero.jpg">` naturalWidth 1280, body class `page-template-sek-starter-template`. The configured Sections page shows the "Demo sections" panel (View demo page, Remove demo install) and "The Fieldwork showcase cannot be imported while the demo sections install is in place." with no Import form. Screenshots: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-03-installed-notice.png, /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-04-front-end.png, /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-05a-configured-sections.png
4. Editor and live preview: PASS. Page 115 edit screen. The nginx log shows `POST /sek-preview/115/full` 200. The `iframe.h-full` contentDocument holds `SECTION.sek-starter-hero` (id sek-hero-1) and `SECTION.sek-starter-features` (id sek-feature-highlights-1) as direct children of `[data-sek-sections]`, with no preview errors. I filled the hero Headline with "Evaluator edit XYZ". A `POST /sek-preview/115/fragments` returned 200; the response is a `fragments` map keyed `sek-hero-1`. The iframe headline became "Evaluator edit XYZ" with the iframe's patched `fetch` still in effect (fragment swap, no reload). The edit was NOT saved: after navigating away, the `_sek_data` headline was still "Define your sections once. Edit them anywhere." Note: `document.querySelector('iframe')` first resolves to the TinyMCE iframe once it mounts, so the preview iframe must be addressed as `iframe.h-full`. Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-05-editor-live-preview.png
5. Remove: PASS. The remove screen (`mode=remove`) lists "Delete the file" for the 7 files, "Remove the folder if it is empty" for `sections` and `post-types`, `Delete the demo page "SEK starter" and its image`, and the kept-edited-file note. Confirm redirected to `notice=starter_removed`: "The demo install was removed: the files it added to the theme, the demo page and its image." The Sections page is back to the empty state with the CTA. Container `ls -la /var/www/html/web/app/themes/twentytwentyone/` after removal: 404.php archive.php assets classes comments.php footer.php functions.php header.php image.php inc index.php package-lock.json package.json page.php postcss.config.js readme.txt screenshot.png search.php searchform.php single.php style-rtl.css style.css style.css.map template-parts (all dated Oct 5 10:50; parent dir 10:52). There is no `.sek.yml`, `sections/`, `post-types/`, `sek-starter-template.php` or `temp-write-test-*` (rg count 0). `wp post list --post_type=page,attachment --post_status=any --meta_key=_sek_demo_content --meta_value=starter --format=count` returned `0`. Screenshots: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-05b-remove-confirmation.png, /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-05c-removed.png
6. Read-only degradation: PASS. `stat` recorded `755 www-data`. After a non-recursive `chmod a-w` it read `555`. The confirmation screen shows the blocker "WordPress cannot write files to the theme folder directly on this server, so the install cannot run here.", no Confirm button (the only button is "Create Configuration"), the create-config form, and the "Learn more" docs link. Restored with `chmod 755`; `stat` verified `755 www-data /var/www/html/web/app/themes/twentytwentyone`, and no probe file was left behind. Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-06-readonly-blocker.png
7. Block theme: PASS. With `twentytwentyfive` active, the Sections page still offers the CTA. The confirmation screen shows "The active theme is built for the site editor (it has templates/index.html). The demo install supports classic themes only." with no Confirm, plus the manual setup line and the create-config form. Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-07-block-theme-blocker.png
8. Configured theme (`starterkit-classic`, showcase already imported, so verify-only; nothing was run): PASS. There is no install CTA and no "Remove demo install" (starter links: none). The showcase panel renders the `sek_import_demo` form ("Re-import demo content") and the `sek_remove_demo` form ("Remove demo content"). `mode=remove` says "No demo install is recorded, so there is nothing to remove." Screenshot: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/ev-08-configured-theme.png

Active theme before: `starterkit-classic`. Active theme after: `starterkit-classic`. The premium site's active theme is still `starterkit` (never touched).

### Teardown and residue

`twentytwentyone` was deleted (it was absent at setup). No showcase page was created, so there was nothing to delete. A before/after `state.sh` diff reported IDENTICAL: `ver='1'`; `val[1]=16`; `opt_install=false`; showcase page id 4; no starter page ids; pages+attachments 15; themes `sage`, `starterkit-classic` (active), `starterkit`, `twentytwentyfive` (inactive). Both counts match exactly: before `val[1]=16`, after `val[1]=16` (no `starter`-valued rows). `git status --porcelain -- site/web/app/themes/` is empty. Theme-root mode is back to 755. My screenshots are in `handoffs/screenshots/ev-*.png`.

## Qualitative review (Phase 4)

Handlers (`includes/DemoContentHandler.php`):
- The nonce is `sanitize_text_field(wp_unslash())`-ed before `wp_verify_nonce` (lines 128-136, 214-222). `manage_options` is checked before any service call (139, 225).
- Every path ends in `redirectWithNotice()`, which calls `wp_safe_redirect` and then `terminate()` (469-474). Nothing is echoed before the redirect.
- `rollBackStarterInstall()` calls `remove(starter)` and then `uninstall()`, continues if the first throws, and reports leftovers (267-290).
- `remove(DemoDescriptor::starter())` still runs after `uninstall()` returns kept files.
- `theme-mismatch` redirects with the recorded `stylesheet` and removes nothing.
- `recordPageId()` is fed from `demoImporter->pageId($starter)`.

Screens (`includes/AdminPages.php`):
- Escaping at output sites is correct (`esc_html`, `esc_url`, `esc_attr`). Admin URLs use `admin_url()`.
- The `mode` arg is `sanitize_key`-ed and anything other than `remove` falls to install mode, so it is effectively whitelisted (~1170).
- The page.php checkbox is unchecked and rendered only when `pagePhpEditOffered`.
- No Confirm is rendered when blockers exist, and none on a manifest/theme mismatch (~1254).
- The create-config form is reused via the extracted `renderCreateConfigForm()`.
- Theme-match decisions use `manifestMatchesTheme()` (lines 1254, 1307, 1361). `rg themeDir` shows only the pre-existing sections-path code at 1040-1042, with no hand-rolled comparison.
- The showcase Import form is hidden while `isInstalled()` (`renderDemoContentPanel()`).
- Notices: the five new keys are whitelisted, payloads come from the per-user transient, and they are escaped.

## Feedback (non-blocking; do not require iteration)

1. Blocked install screens (ev-06, ev-07) still show "Installing the demo makes these changes to the theme ...:" and the full item list above the blocker notice. This reads as a promise the screen then withdraws. Consider suppressing the intro and list when `blockers` is non-empty, or rewording it. File: `includes/AdminPages.php` (`renderStarterInstallScreen()`, the intro at ~1197-1207).
2. The install-screen intro names the theme with `themeDisplayName(get_template())` (the parent theme under a child theme), while the installer targets the `sek/theme_directory`-filtered dir. They differ under a child theme or a filter. Display-only. File: `includes/AdminPages.php` (~1196).
3. Generator-reported, confirmed by code reading: the tab title on the remove screen reads "Install demo sections" (a single registered title). A direct POST to `sek_remove_starter` with no manifest still runs `remove(starter)` and shows "removed". It is reachable only by hand and has no data-loss path.

## AVL evidence for the documentation step

A2 and A4 are evidenced end to end on a stock classic theme (`twentytwentyone`): install, front-end render of both sections plus the hero image, editor live preview via `POST /sek-preview/115/full` and `/fragments`, remove with a container-verified clean theme directory, and the demo page and attachment gone. A3 stays PHPUnit-only, because page.php is not offered on `twentytwentyone`.

verdict: pass
