---
title: wporg-rules-gaps
spec: public-source-launch
created: 2026-11-24
source: create-spec Phase 2 research agent (web research)
---

> Follow-up to wporg-review-practice.md: updater detection (Update URI severity 9), update_plugins_{hostname} implementation, bundled React, import/export, uninstall, readme, CPT keys, changes since 2026-11-23. Its 'migrate stored options in 1.0.1' line is superseded by decision D7 (no migration).

## SEK wp.org gap research: follow-up to the 2026-11-23 report
All sources were fetched on 2026-11-24. Nothing in the repo was edited. I cloned the Plugin Check source and downloaded core files into the scratchpad (`pcp/` is a clone of WordPress/plugin-check at HEAD b9b1081 with tags 2.1.0 and 2.2.0; `update.php`, `functions.php` and `post.php` come from wordpress-develop trunk).

**Main findings:**
- The GitHub updater can never reach the wp.org build. Three separate things stop it: a Plugin Check upload error at severity 9, the wp.org importer, and the update API.
- Any `uninstall.php` without a `WP_UNINSTALL_PLUGIN` check also blocks the upload (severity 7).
- The readme's `Contributors: tomhopkins` points to a profile that returns 404.
- The React false positive now has an open upstream issue, #1548.

---

### Q1. How the updater is detected
**Plugin Check `Plugin_Updater_Check`** (`includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php`) is in the `plugin_repo` category. The only change between 2.1.0 and 2.2.0 is that the `auto_update_plugin` pattern gained `\b`.

| What it looks for | Where | Result | Severity |
|---|---|---|---|
| `Update URI` header (L111-145). Passes only if it matches `!^(https?://)?(wordpress.org\|w.org)/plugins?/(?P<slug>[^/]+)/?$!i` and the slug equals the plugin's own slug | header | ERROR `plugin_updater_detected`, message "Use of the Update URI header is not allowed in plugins hosted on WordPress.org" | **9** |
| A file named `plugin-update-checker.php` | file name | ERROR | 9 |
| Code patterns (L189-198): `'plugin-update-checker'`, `WP_GitHub_Updater`, `WPGitHubUpdater`, `class [A-Z_]+_Plugin_Updater`, `updater\.\w+\.\w{2,5}`, `site_transient_update_plugins`, `YahnisElsts\PluginUpdateChecker`, `PucFactory::buildUpdateChecker` | PHP files | ERROR | 9 |
| `auto_update_plugin\b`, `pre_set_site_transient_update_\w+`, `_site_transient_update_\w+` (L232-237) | PHP files | WARNING `update_modification_detected` | 9 |

- **Blind spots.** No pattern matches `update_plugins_{hostname}` or `plugins_api`. The AI prompt `prompts/ai-review-plugin-updater.md` does tell its model to look for custom classes that check external servers for updates. Under the meta #7840 threshold from the prior report (severity 7 or more blocks), the header alone blocks the upload. Confidence: high (read from source).
- **The wp.org importer also refuses it.** Meta changeset 13016, ticket #5747, closed "fixed" in December 2023: "Plugin Directory: Import: Do not import plugins containing invalid Update URI headers" (wp-meta list mails 2023-December/056403 and 056602). So even an SVN commit that got past review would not be imported. Confidence: high. I could not read the trac page itself (403); this comes from the mailing-list copies.
- **The update API ignores it as well.** WordPress 5.8 dev note (make.wordpress.org/core/2021/06/29/introducing-update-uri-plugin-header-in-wordpress-5-8/) says that for any value other than `https://wordpress.org/plugins/{slug}/` or `w.org/plugin/{slug}`, "the API will not return any result. It will ignore the plugin for update purposes." Confidence: high.
- **Core's handling** (`wp-includes/update.php` trunk):
  - L508-512: the filter runs only when the plugin has an `UpdateURI` and wp.org returned no response for it.
  - L514: the hostname comes from `wp_parse_url(sanitize_url(UpdateURI))`.
  - L555: `apply_filters("update_plugins_{$hostname}", false, $plugin_data, $plugin_file, $locales)`.
- **One build or two: strip at build time.** Runtime detection still ships the code, and Common Issues "Update checker" says "Please remove the checks you have in your plugin to provide for updates." Put the updater in its own directory, load it with a `file_exists` guard, and have the wp.org build script delete that directory and the `Update URI:` line. A `.distignore` file can drive the excludes.
  - Run Plugin Check in CI against the wp.org artifact only. Run against the GitHub build it will always show a severity-9 error.
  - Plugin Check 2.2.0's `.pcpignore` affects only local runs; it does not change what wp.org checks.
  - Confidence: high on the need to strip; the method is my recommendation.
- **Moving GitHub-installed sites to wp.org updates.**
  - Ship a final GitHub release with no `Update URI` line, or with `Update URI: https://wordpress.org/plugins/section-editor-kit/`. That value is accepted by core, the API, Plugin Check and the importer, provided the slug matches.
  - The FAQ says the update API "compares the plugin folder name (i.e. the permalink) to every plugin it has hosted on WordPress.org". The GitHub zip must therefore unzip to `section-editor-kit/`. I checked the current 1.0.0 release asset and it does.
  - Do this only after the wp.org slug is approved and has a stable version at least as new as the final GitHub release. Until then the header is what protects those sites from slug hijacking.
- **Related FAQ risk.** A submission can fail because the "permalink exists outside WordPress.org and has a significant user base" (the FAQ mentions plugins released "via Github"). This is low risk for SEK's install count; email plugins@ if it happens.

### Q2. Implementing `update_plugins_{hostname}`
**Return shape.** Core docblock, `update.php` L524-550: `id`, `slug`, `version` (required, L564), `url`, `package`, `tested`, `requires_php`, `autoupdate`, `icons[]`, `banners[]`, `banners_rtl[]`, `translations[]`. Core then:
- sets `id` to the Update URI and `plugin` to the plugin file (L569-570);
- copies `version` into `new_version` (L573);
- puts the item in `response` if it is newer, otherwise in `no_update` (L591-595);
- strips `translations` and `compatibility` before saving the transient (L598-607).

**Pitfalls:**
1. The hook is shared by hostname. Every plugin whose header points at `github.com` triggers `update_plugins_github.com`, so the callback must return `$update` unchanged unless `$plugin_file === plugin_basename(MAIN_FILE)`.
2. If `slug` is set, the "View details" link becomes `plugin-install.php?tab=plugin-information&plugin={slug}` (`wp-admin/includes/update.php` L471-479). That calls `plugins_api()`, filtered at `plugin-install.php` L138, which otherwise asks wp.org for that slug. Either:
   - add a `plugins_api` filter that, for `action === 'plugin_information'` and SEK's slug, returns an object with `name`, `slug`, `version`, `author`, `homepage`, `requires`, `tested`, `requires_php`, `last_updated`, `sections[description|changelog]` (run through `wp_kses`), `download_link` and `banners`; or
   - leave `slug` out so core uses `url`.
3. Caching.
   - `wp_update_plugins()` runs the filter on every real check: at most every 12 hours by default, 2 hours from cron, 1 hour on plugins.php and update.php, and 1 minute on update-core.php (L378-395).
   - Keep the parsed `update.json` in your own site transient for about 6-12 hours. Bypass it when `force-check` is set.
   - Cache a failure for about 1 hour, use a short timeout, and fail soft by returning `false`.
4. Package URL.
   - `/releases/latest/download/x.zip` returns a 302 to `release-assets.githubusercontent.com`, a signed URL that expires in about 1 hour (`se=` parameter; I checked 2026-11-24).
   - Put the stable `https://github.com/worldofth/section-editor-kit/releases/download/{tag}/section-editor-kit.zip` in `package`, never the resolved URL.
   - Core downloads with `download_url()` → `wp_safe_remote_get` (`file.php`), which follows redirects and rejects unsafe URLs. Plugin packages are not signature-checked (`download_package($package, false)`).
   - Validate that `package` uses https, has host `github.com` and starts with `/worldofth/section-editor-kit/releases/download/`. Validate `version` as semver before returning it.
   - Optionally put a sha256 in `update.json` and verify it in `upgrader_pre_download`.
5. Rate limits.
   - api.github.com allows 60 unauthenticated requests per hour per IP, and shared hosts share IPs. GitHub changelog 2025-05-08 tightened unauthenticated limits for REST, HTTPS clones and raw.githubusercontent.com.
   - Release-asset downloads are not named in that changelog. Use `releases/latest/download/update.json`, not the API.
   - "Latest" means "the most recent non-prerelease, non-draft release" (GitHub REST docs).
   - Confidence: medium, since asset-download limits are unpublished.

### Q3. Bundled React
**Plugin Check.** 2.2.0 is confirmed: `React_Usage_Check`, categories general and `plugin_repo`.
- A file is flagged when it contains the `'react.element'` literal (L249-251) and a package marker; for react-dom the marker is `__reactFiber$` (L394).
- The error is `inlined_react_dom`, severity 5 (L270-279). That is non-blocking.
- **Upstream issue #1548**, opened 2026-11-17: "React_Usage_Check reports React 19's react-dom as inlined_react_dom (pre-19)". It is a reproduced, confirmed false positive with a proposed fix: skip the file when `react.transitional.element` or `__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE` is present. A contributor has offered a PR; there is no maintainer reply yet. Nothing after 2.2.0 on HEAD changes this.

**Policy.**
- Guideline 13 (2026-03-11) and the Checklist's "Use core-bundled scripts" both apply.
- Core's 2018 interop post (make.wordpress.org/core/2018/12/06/…) allows a plugin's own React provided it does not clobber core's globals, for example by keeping it under a unique global name.
- WordPress 7.2 will not ship React 19 (Roadmap to 7.2, 2026-09-18: "unlikely to fully land for WordPress 7.2").
- I found no 2025-2026 review email for or against bundling React. Confidence on what reviewers will do: low.

**Mitigations:**
- (a) Never write `window.React` or `window.ReactDOM`. Vite ES modules don't, and an assignment would also defeat the externalization exception at L305-316.
- (b) Cite #1548 in the submission's additional-info box.
- (c) Bump the pin once a release fixes #1548.
- (d) Externalizing to `wp-element` means going back to React 18.3, so it is not viable until core ships React 19.
- Rejected option: renaming the marker strings at build time. It would look like evasion, and guideline 4 treats code obfuscation seriously.

### Q4. Import and export
- **Uploads.** Common Issues (2026-03-20) has "Files: Use the WordPress file uploader" (no `move_uploaded_file`, use `wp_handle_upload`) and "Files: Unfiltered uploads" (no `ALLOW_UNFILTERED_UPLOADS`; use the `upload_mimes` filter). There is no section on "arbitrary file uploads".
- **Reading the temp file without moving it is accepted in practice.** ACF on wp.org (`class-acf-admin-tool-import.php` L161-179) checks size, error and the `.json` extension, then calls `file_get_contents($file['tmp_name'])`. Meta Box Builder does the same. Behind those are a nonce and the capability check. For a config import this beats `wp_handle_upload`, which would leave the YAML publicly readable in uploads.
- **If SEK does use `wp_check_filetype_and_ext()`.** YAML is not in `wp_get_mime_types()`, and finfo reports YAML as `text/plain`. Only a mapping of `'yml|yaml' => 'text/plain'` survives the real-MIME branch (`functions.php`, the text/plain branch after L3330). Mapping to `text/yaml` or `application/yaml` gets rejected.
- **Rules for the import:**
  - `current_user_can('manage_options')` plus `check_admin_referer`, or a REST `permission_callback` (never `__return_true`).
  - `is_uploaded_file`, a size cap, and an extension allowlist.
  - Parse with Symfony YAML with no `PARSE_OBJECT`, `PARSE_CONSTANT` or `PARSE_CUSTOM_TAGS` flags. This is from my own knowledge of the Symfony YAML API (medium confidence), not a fetched source.
  - Validate against the JSON schema (opis is already a dependency) and sanitize every value before saving.
  - Run HTML defaults through `wp_kses_post` unless the user has `unfiltered_html`. The Checklist excludes "raw JS/CSS/HTML without sanitization".
  - Keep the `templatePath` allowlist.
- **Export.** ACF's pattern is `Content-Disposition: attachment`, the content type, `echo`, then `die`, on an admin request before any output, with a nonce and capability check and a phpcs-ignore reason on the raw echo. Add `nocache_headers()` and `sanitize_file_name` on the filename. A REST endpoint returning JSON to a JS Blob download avoids the raw-echo question.
- Confidence: high on the core behaviour; medium on reviewer tolerance, which rests on ACF precedent.

### Q5. Uninstall
- **Plugin Check `Plugin_Uninstall_Check`.** If `uninstall.php` exists and lacks `defined(...WP_UNINSTALL_PLUGIN...)`, it raises ERROR `uninstall_missing_constant_check` at **severity 7, which blocks the upload**.
- **`register_uninstall_hook`** takes only a function or static method; anything else triggers `_doing_it_wrong` (`plugin.php` L956).
- **Handbook** ("Uninstall Methods", last updated 2024-02-20): clean up "plugin options and/or settings … and/or other database entities such as tables".
- **User content.** No guideline requires or forbids deleting it, and I found no review comment either way. Recommendation: always delete options and transients; delete CPT posts and meta only when the user ticked an opt-in "remove all data on uninstall" setting (off by default). Confidence: medium.

### Q6. Activation, demo content and notices
- **Guideline 11:** notices must be "limited in scope… contextually or only on the plugin's setting page"; site-wide notices "must be dismissible or self-dismiss when resolved"; error notices must say how to resolve them.
- **Changing other plugins.** Common Issues "Changing Active Plugins" forbids changing other plugins' activation status or interfering with activation and deactivation.
- **No written rule on creating content or redirecting at activation.** WooCommerce creating its pages is long-standing precedent.
- **Recommendation:**
  - Importing the example configs into SEK's own storage at first install is fine.
  - Any demo pages should come from an explicit button, or be created as drafts.
  - Redirect only on a single, non-bulk, non-network activation, once, through a transient.
- Confidence: medium/low (no primary text).

### Q7. Readme
- **No required heading for source code.** The rule is the template "No publicly documented resource": the link "may be in your source code, however we require you to also have it in your readme". Guideline 4 asks for "public, maintained access to their source code and any build tools", and "strongly recommend[s]" build directions. A `= Source code and build =` subsection under Description, with the repo URL and `npm ci && npm run build`, meets that. Confidence: high.
- **External services.**
  - SEK's readme already has `== External services ==` covering Google Maps with terms-of-service and privacy links, and the FAQ describes oEmbed. That fits the Checklist and Common Issues.
  - oEmbed calls to a provider are explicitly allowed in "Files: Calling files remotely"; documenting them is a sensible extra.
  - The GitHub updater is not in the wp.org build, so nothing to disclose there. The GitHub build's README should still mention it.
- **Contributors.** `Contributors: tomhopkins` → profiles.wordpress.org/tomhopkins returns **404**, as does `worldofth`. Plugin Check's readme parser warns `contributor_ignored` for names that are not wp.org usernames. The maker's real wp.org username is needed.
- **Fields.**
  - Stable tag: numbers only; `trunk` is prohibited for new plugins (readme page, 2026-03-11).
  - Tested up to: major version only.
  - Changelog: keep the current and one previous major; the rest goes to `changelog.txt` (FAQ).
  - An outdated "Tested up to" is still a severity-7 ERROR on a new submission (`Plugin_Readme_Check` ~L282-307).

### Q8. Custom post types and menus
- **Post type key:** at most 20 characters, lowercase letters, numbers, `-` and `_` (`post.php` L1712, L1869). `sekeditor_` uses 10, leaving 10 (`sekeditor_page_type` = 19, fine; `sekeditor_section_config` = 24, fails).
- **Taxonomy key:** at most 32 characters (`taxonomy.php` L537).
- **Prefixes.** The Checklist's prefix rule covers "everything the plugin defines in the public namespace" (CPT keys, meta, REST namespace `sekeditor/v1`, script handles, nonces).
- **Menus.**
  - No guideline on menu position.
  - Plugin Check has `menu_image_icon` (2.2.0) and External_Admin_Menu_Links.
  - The convention is `manage_options` for import, export and settings, and an `edit_posts`-type capability for editing.

### Q9. New since 2026-11-01, or missed by the prior report
- **Plugins Team weekly update, 2026-11-23:** 4,755 in the queue; new/unprocessed 378 (down from 727); awaiting reviewer 702; awaiting author 3,495; that week 1,334 requested, 908 approved, 347 rejected, 64 closed. The make/updates weekly posts are the canonical source for the queue numbers.
- **jQuery 4 x-post** (2026-11-17), plus Plugin Check issue #1549 (2026-11-18) proposing jQuery 4 checks. SEK uses no jQuery, so no action.
- **HelpScout → FreeScout migration** (x-post 2026-10-02). Plugins is the last phase; review-email plumbing will change, with no date. The 2026-11-23 stats still cite Help Scout.
- **Plugin Check HEAD after 2.2.0:** no new checks (trademark test, SVN display tweak, dependency bumps). wp.org still serves 2.2.0, dated 2026-11-06.
- **AI-related warnings since ≤2.0.0, not in the prior report:**
  - `ai_instruction_directory` for `.cursor`, `.claude`, `.aider`, `.continue`, `.windsurf`, `.ai`;
  - `github_directory` for `.github`;
  - `unexpected_markdown_file` for any root `.md` except README, LICENSE, CHANGELOG, CONTRIBUTING and SECURITY.
  
  All are warnings at severity 9. The wp.org zip must not contain `CLAUDE.md`, `.claude/`, `.context/` or `.github/`. The public repo can.
- **Write_File check (2.0.0):** a `plugin_repo` sniff that flags saving data inside the plugin folder.
- **Plugin Directory MCP server** (page published 2026-03-20): it can validate readmes, check review status and submit. It states "You are responsible for all code in your plugin"; AI-assisted code is reviewed like any other code.
- **FAQ arbitrary-code exclusion** names "AI tools that generate code intended to be executed on the site"; "HTML output is permitted, provided it is properly escaped".
- **"Hundreds of comparable alternatives" and theme territory.** No change. Registering a fallback page template through `template_include` has Elementor and WooCommerce precedent; low risk.

### Q10. Spot-checks of the prior report
- **The 3-letter prefix wording still holds.** Common Issues, still dated 2026-03-20, now places it under a "Prefixing" heading.
- **Plugin Check** is still 2.2.0.
- **WordPress 7.2:** release 2026-12-08 (RC1 2026-11-17, RC3 2026-11-24). Latest is 7.1.5. React 19 is not in 7.2.
- **Page dates unchanged:** Detailed Guidelines 2026-03-11, FAQ 2026-11-10, Checklist 2026-10-14, readme page 2026-03-11.
- **`sekeditor` is unused:** the slugs `section-editor-kit`, `sekeditor` and `sek-editor` all return 404 from the plugins API, and a web search finds no other `sekeditor` use.

---

## Rules SEK must satisfy
**Spec 1: rename, GitHub updater, public repo**
1. Rename every public identifier to the `sekeditor` / `SEKEditor\` prefix: functions, namespace, constants, options, meta, hooks, REST namespace, handles, nonces, transients, CPT keys (20 characters or fewer) and JS globals, including `__googleMapsCallback__` and `sekCurrentValues`.
2. Migrate stored `sek_*` options and `_sek_data` meta in 1.0.1. The text domain stays `section-editor-kit`.
3. GitHub build:
   - header `Update URI: https://github.com/worldofth/section-editor-kit`;
   - callback on `update_plugins_github.com` that is guarded by plugin basename;
   - its own transient cache (6-12 hours, `force-check` bypass, failures cached for about 1 hour);
   - fetch `releases/latest/download/update.json`, not api.github.com;
   - validate `package` (https, github.com, repo path) and `version`; use the stable `releases/download/{tag}/` URL;
   - set `tested` and `requires_php`;
   - add a `plugins_api` filter if `slug` is set.
4. The release zip's root folder is `section-editor-kit/`, matching the future wp.org slug.
5. The wp.org build is produced by a build-time strip: no updater code, no `Update URI` line, no `.claude/`, `.context/`, `.github/`, `CLAUDE.md` or tests. Run Plugin Check in CI on this artifact only.
6. Public repo: source, `package.json`, lockfile, `vite.config.ts`, `composer.json`, build instructions, kept current. The wp.org readme links to it.
7. Never assign `window.React` or `window.ReactDOM`.
8. Plan the migration release: drop `Update URI`, or set it to `https://wordpress.org/plugins/section-editor-kit/`, only after the wp.org slug is live with a version at least as new.

**Spec 2: DB config mode and submission**
1. No writes to theme or plugin folders (Checklist; Write_File sniff). Config lives in the DB.
2. YAML import: capability plus nonce; read and validate the temp file without moving it into uploads (if `wp_check_filetype_and_ext` is used, map yml/yaml to `text/plain`); size cap; safe parse flags; schema validation; sanitize, with `wp_kses_post` for HTML unless the user has `unfiltered_html`.
3. Export: capability plus nonce, `nocache_headers`, attachment headers, `exit`; or REST plus a Blob download.
4. `uninstall.php` with the `WP_UNINSTALL_PLUGIN` guard (severity 7 otherwise). Delete options and transients; delete content only with opt-in.
5. Import the example configs at first install. Demo pages only through an explicit action. Notices contextual and dismissible; one-time redirect only for a single activation.
6. Readme:
   - real wp.org username in Contributors (`tomhopkins` returns 404);
   - a source and build section;
   - the External services section (already present);
   - Tested up to 7.1 if submitted before 2026-12-08, otherwise 7.2;
   - numeric Stable tag; short Changelog.
7. Plugin Check 2.2.0 clean apart from `inlined_react_dom` (severity 5). Explain that one in the additional-info box with a link to #1548.
8. Main file and readme carry no `Update URI` other than the wp.org form.

## Changes to make to the prior report
- §1: update the queue to the 2026-11-23 weekly post (378 unprocessed, 702 awaiting reviewer, 4,755 total). Cite make.wordpress.org/updates weekly "Plugins Team" posts as the source.
- §3: Common Issues now puts the prefix text under a "Prefixing" heading; the wording is unchanged.
- §6 and the hardening list: add the specific updater blocks (severity-9 header error, importer refusal from changeset 13016, API ignore) and the build-time strip requirement.
- §7: add #1548 (open, confirmed false positive, fix proposed), the 2018 core interop guidance, and that React 19 is not in 7.2.
- Add the AI-instruction, `.github` and root-`.md` warnings, and the Write_File sniff.
- Add the `uninstall.php` severity-7 blocker.
- Add the Contributors 404 finding, which makes F-S2 concrete.
- Add the Plugin Directory MCP server and its AI-responsibility statement.
- Add the FAQ risk that a slug "exists outside WordPress.org with significant user base".
- Add the HelpScout→FreeScout migration as a pending change to review email.
- Add the WordPress 7.2 RC schedule: RC1 2026-11-17, RC3 2026-11-24, final 2026-12-08.

## Sources (all fetched 2026-11-24)
- github.com/WordPress/plugin-check (tags 2.1.0 and 2.2.0, HEAD b9b1081): `Plugin_Updater_Check.php`, `React_Usage_Check.php`, `File_Type_Check.php`, `Plugin_Uninstall_Check.php`, `Plugin_Readme_Check.php`, `Write_File_Check.php`, `prompts/ai-review-plugin-updater.md`, `readme.txt` changelog
- github.com/WordPress/plugin-check/issues/1548 and issues?q=react (#1549)
- raw.githubusercontent.com/WordPress/wordpress-develop/trunk: `src/wp-includes/update.php`, `functions.php`, `post.php`, `taxonomy.php`, `plugin.php`; `src/wp-admin/includes/class-wp-upgrader.php`, `plugin-install.php`, `update.php`, `file.php`, `class-wp-plugins-list-table.php`
- make.wordpress.org/core/2021/06/29/introducing-update-uri-plugin-header-in-wordpress-5-8/
- lists.wordpress.org/pipermail/wp-meta/2023-December/056403.html and 056602.html; 2022-April/049053.html
- developer.wordpress.org/plugins/wordpress-org/common-issues/ (2026-03-20), detailed-plugin-guidelines/ (2026-03-11), plugin-developer-faq/ (2026-11-10), how-your-readme-txt-works/ (2026-03-11), using-the-mcp/ (2026-03-20)
- developer.wordpress.org/plugins/plugin-basics/uninstall-methods/ (2024-02-20)
- make.wordpress.org/plugins/handbook/performing-reviews/review-checklist/ (2026-10-14)
- make.wordpress.org/plugins/ (post list); make.wordpress.org/plugins/2026/10/02/xpost-heads-up-helpscout-to-freescout-migration/
- make.wordpress.org/updates/2026/11/23/plugins-team-22-nov-2026/
- make.wordpress.org/core/2026/07/24/react-19-punted-beyond-wordpress-7-1-experiment-in-gutenberg/; make.wordpress.org/core/2026/09/18/roadmap-to-7-2/; make.wordpress.org/core/7-2/
- make.wordpress.org/core/2018/12/06/javascript-packages-and-interoperability-in-5-0-and-beyond/
- github.blog/changelog/2025-05-08-updated-rate-limits-for-unauthenticated-requests/; docs.github.com (linking-to-releases; REST "Get the latest release")
- api.wordpress.org plugin info and core version-check; profiles.wordpress.org (tomhopkins and worldofth return 404); api.github.com/repos/worldofth/section-editor-kit (public, created 2026-11-19, release 1.0.0 with asset `section-editor-kit.zip`, root folder `section-editor-kit/`)
- ACF and Meta Box Builder code from the copies in the scratchpad `plugins/` folder, for the import and export precedent.
