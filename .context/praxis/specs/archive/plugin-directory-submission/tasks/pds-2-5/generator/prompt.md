# Generator: pds-2-5 — Wire the first-run install admin flow

You are a generator wiring the first-run install into the free plugin's admin. The pieces are:

- an "Install demo sections" card on the unconfigured Sections page;
- a server-rendered confirmation screen that itemises every change;
- `admin-post` handlers that install and remove;
- read-only degradation;
- a remove flow;
- the strings.

The services already exist: `StarterInstaller` (pds-2-3) and the descriptor-driven `DemoImporter` (pds-2-4). Your job is to connect them safely and present them clearly. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, line-number drift, the self-contained runtime-read list (empty `context` array by design), Read-before-Edit, Docker preflight before `make test`, the shell hazards, and the Admin-notice / hook-registration assertions sub-block (`has_action()` is not a count). This prompt adds the task specifics. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full paths.

## Why (read first)

Read `spec.md` (Requirements § First-run, Acceptance Criteria bullet 3, § Planning Decisions D4 and D6, and the 2026-10-05 task-creation decisions) and `project-plan.md` § pds-2-5 and Phase 2 Gotchas. The confirmation "dialog" is a server-rendered screen (D4), which works with JavaScript off and adds no Vite entry. `DISALLOW_FILE_MODS` and a non-direct filesystem degrade the screen to instructions (D6a). Writes made during the install request are invisible to the bootstrap `ConfigLoader` until the next request, so **every handler ends in a redirect**.

## Step 0 — Predecessor and runtime reads (locate by identifier)

Your dependencies are pds-2-3 and pds-2-4. Read the latest `generator-result-*.md` of both, and of pds-2-1 and pds-2-2, under `.context/praxis/specs/plugin-directory-submission/tasks/` (Glob, then take the highest iteration; lesson `handoff-runtime-read`). Each lists exact return shapes and API names, and the live code wins over this prompt. In particular, take from them:

- `StarterInstaller`: the constructor `(themeDir, starterDir)`; `plan()` → `items[]` (`type`, `path`), `pagePhpEditOffered`, `blockers[]` (`code`, `path`); `install(bool)` / `uninstall()` result shapes and error codes; `isInstalled()`, `manifest()`, `manifestMatchesTheme()`, `recordPageId()`.
- `DemoImporter` / `DemoDescriptor`: `import(DemoDescriptor::starter())`, `remove(DemoDescriptor::starter())`, `isImported(...)` and `pageId(...)`. The showcase calls stay argument-free. **The importer's option is the authoritative record of the demo page**; `StarterInstaller::recordPageId()` stores a display-only copy.
- `progress/` coordination notes addressed to you: `rg -n 'COORDINATION-NOTE \(open\): \[pds-2-[34] → pds-2-5\]' .context/praxis/specs/plugin-directory-submission/progress/`.

Then read the live files:

- `FREE/section-editor-kit.php` → `sek_bootstrap()`: service locals, the `admin_post_*` registrations, and the `AdminPages`/`DemoContentHandler` constructor calls.
- `FREE/includes/AdminPages.php`:
  - the constructor;
  - `registerMenu()`, including the hidden `sek-config-edit` page registered under parent `'options.php'` (the pds-1-review M1 precedent, with the comment explaining why not `null` or `''`) and the `parent_file`/`submenu_file` highlighting;
  - `renderSectionsPage()`, which calls `renderEmptyState()` and returns when not configured, and otherwise renders `renderDemoContentPanel()`;
  - `renderEmptyState()` (the create-config form and docs link);
  - `renderDemoContentPanel()` (showcase Import/Re-import/Remove forms);
  - the existing `phpcs:ignore WordPress.Security.NonceVerification.Recommended` annotations on read-only routing params, which are the precedent for any `$_GET` you read on the new screen.
- `FREE/includes/DemoContentHandler.php`: `handleImport()` / `handleRemove()` (nonce → `manage_options` → service → `redirectWithNotice()`), `renderAdminNotice()` (page gate + the notice-key whitelist + per-user transient), `redirectWithNotice()`, and the `terminate()` seam tests override.
- `FREE/includes/Strings.php`: the `ArrayRegistry` shape, `entries()` (an `array_merge` of group methods), `demoContentMessages()` as the nearest sibling, closures for parameterised/plural strings with `/* translators: */` comments, numbered placeholders, and the literal domain `'section-editor-kit'`.
- `FREE/tests/AdminPagesTest.php`, `FREE/tests/DemoContentHandlerTest.php`: the existing test shapes and seams.
- `Makefile` targets `make-pot` and `check-pot`; `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (Pass S).

## Step 1 — Wiring

In `sek_bootstrap()`, construct `$starterInstaller = new \SEK\StarterInstaller(apply_filters('sek/theme_directory', get_template_directory()), SEK_PLUGIN_DIR . 'starter');` as a local, next to the other services (lesson `plugin-main-file-is-not-global-scope`: no new global). Pass it to `AdminPages` and `DemoContentHandler` as a new **optional trailing** constructor argument (`?StarterInstaller $starterInstaller = null`). Existing constructor calls and tests keep working unchanged, and every new code path no-ops when it is null. Register `admin_post_sek_install_starter` and `admin_post_sek_remove_starter` beside the existing `admin_post_sek_*` actions.

## Step 2 — Screens (`AdminPages`)

- **Empty-state card.** In `renderEmptyState()`, above the create-config form, add an "Install demo sections" card. It holds a short explanation (the install adds two example sections and a demo page to the active theme, and everything can be removed) and a link to the hidden `sek-starter-install` screen. Render the card only when the starter installer is present.
- **Hidden screen** `sek-starter-install`. Register it the way `sek-config-edit` is registered: parent `'options.php'`, `manage_options`, and the same sidebar highlighting of the SEK menu. It has two modes, selected by a sanitised `mode` query arg (`install` default, `remove`). The arg is a read-only routing param, annotated like the existing ones.
  - **Install mode**: render `plan()` as an itemised list. Map each item `type` to a `Strings` label and show its theme-relative `path` in `<code>`. The `demo-content` item becomes a line such as "A demo page with one image, using the SEK Starter page template". Show the target theme's name. If `pagePhpEditOffered`, add an **unchecked** checkbox explaining the optional `page.php` edit: what it changes, that a backup is written first, and that removal restores it. Below that, a form posting to `admin-post.php` with `action=sek_install_starter`, a nonce, the checkbox and a Confirm button, plus a Cancel link back to the Sections page. **If `blockers` is non-empty**, list each blocker's reason (mapped from its `code` to a `Strings` message, with its path when present) and show **no Confirm button**. Then show the existing create-config form (reuse its renderer; do not duplicate the markup) and the docs link. That is the read-only degradation.
  - **Remove mode**: itemise what removal will do from `manifest()`: each recorded file to delete, the `page.php` restore if one is recorded, and the demo page with its image. Post to `action=sek_remove_starter` with a nonce, a Confirm button and a Cancel link. Do not use a native `confirm()`. If nothing is installed, say so and link back. If `StarterInstaller::manifestMatchesTheme()` is false (the manifest records another theme), show no Confirm; do not re-implement the comparison. Instead, say the demo was installed into the theme named by the manifest's `stylesheet`, and that the user must switch back to that theme to remove it.
  - **`already-installed`**: this blocker (an install exists, possibly in another theme) gets its own `Strings` message. When `manifestMatchesTheme()` is false, the message names the manifest's recorded `stylesheet`. Use the method; never compare theme dirs in the screen code. That is the only state in which an unconfigured theme shows the CTA while an install exists.
- **Sections page once installed.** When `StarterInstaller::isInstalled()` is true, the configured Sections page shows a "Remove demo install" link to the screen in remove mode. It also shows a "View demo page" link, but only when `pageId(DemoDescriptor::starter()) > 0`, because after a removal that kept files the page is already gone. **Kept-files state on an unconfigured theme:** if a removal kept an edited section file, `uninstall()` has still deleted the untouched `.sek.yml`, so the theme is unconfigured and `renderSectionsPage()` returns after `renderEmptyState()`. In that state, when `isInstalled()` and `manifestMatchesTheme()` are both true, the empty state must show a "Remove demo install" link to the remove-mode screen, both on the card and in the `already-installed` blocker message on the install screen. Otherwise the guidance to run "Remove demo install" again has no path in the UI. While it is installed, `renderDemoContentPanel()` must **not** offer the showcase "Import demo" form: the showcase fixture would import against the two-section starter config. Its Remove form for an already-imported showcase may stay.
- **Escape at output** everywhere: `esc_html` for text, `esc_url` for links built with `admin_url()`/`add_query_arg()`, `esc_attr` for attributes. Build every admin URL with `admin_url()`.

## Step 3 — Handlers (`DemoContentHandler`)

Model both on `handleImport()` exactly: `wp_verify_nonce(sanitize_text_field(wp_unslash(...)))`, then `current_user_can('manage_options')`, then the service calls, then `redirectWithNotice()`.

- **`handleInstallStarter()`**:
  1. Read the checkbox as a boolean.
  2. Call `install($editPagePhp)`. On failure, redirect with an error notice carrying the error codes.
  3. On success, call `import(DemoDescriptor::starter())`, then `recordPageId(pageId(DemoDescriptor::starter()))`.
  4. If the import throws or fails **after** the install succeeded, roll back both halves. Call `remove(DemoDescriptor::starter())`, which deletes any page or attachment the partial import created; pds-2-4's marker-value scoping makes this safe. Then call `uninstall()`, so the theme is not left configured without its demo. Redirect with an error notice.
  5. On success, redirect with a notice that names the demo page and links to it.
- **`handleRemoveStarter()`**:
  1. Call `uninstall()`. If it returns `theme-mismatch`, stop: remove nothing and redirect with a notice naming the recorded theme.
  2. Otherwise call `remove(DemoDescriptor::starter())`. Removal must reach the demo page even when `uninstall()` kept edited files.
  3. Redirect with a notice listing any files kept because they were edited, plus the `page.php` restore outcome. When files were kept, the install record stays (so a later removal still reports them), and the `already-installed` blocker therefore prevents a reinstall. The notice must say so plainly: the user must delete or restore the listed files and run "Remove demo install" again before the demo can be reinstalled. Give the `already-installed` blocker message the same guidance when the manifest only lists kept files. Detect that state as "a manifest exists but `pageId(DemoDescriptor::starter())` is 0": after a removal the importer's record is gone, and only `uninstall()`'s kept files keep the manifest alive.
- Add the new notice keys to `renderAdminNotice()`'s whitelist and render their transient payloads with the same escaping the existing notices use. Notices still appear only on the Sections page.

## Step 4 — Strings and the `.pot`

Add a new group method, e.g. `starterInstallMessages()`, and merge it in `entries()`. Every key must be **globally unique** across the merged map: a flat `array_merge` silently drops an earlier duplicate. Use closures for parameterised and plural strings (`sprintf(__())`, `_n()`), with a `/* translators: */` comment on the line before each call and numbered placeholders (`%1$s`) wherever there is more than one. Use the literal domain `'section-editor-kit'`. Follow the brand voice: no em dashes, and none of the banned terms in `.context/brand/subjects/wp-component-editor/system/voice.yaml`. Then run `make make-pot`; never hand-edit the `.pot`. The `.pot` gate is **msgid-set identity plus your additions**, not byte identity (the committed `.pot` carries `#:` locations that shift). Every pre-existing msgid must still be present, and the only new msgids are yours.

## Step 5 — Tests

Extend `FREE/tests/AdminPagesTest.php` and `FREE/tests/DemoContentHandlerTest.php`, using throwaway theme dirs under `get_temp_dir()` for any installer you construct (lesson `fixture-isolation-for-round-trip-tests`). Cover:

- the CTA renders on the empty state with an installer, and not without one;
- install mode lists every planned item;
- the checkbox renders only when `pagePhpEditOffered`;
- blockers suppress the Confirm button and show the create-config form;
- remove mode itemises the manifest;
- the showcase Import form is hidden while a starter install exists;
- handler nonce failure;
- handler capability failure;
- install success (files written in the temp theme, starter page created, page id recorded, redirect + notice);
- a blocked install, including `already-installed`;
- the import-failure rollback (the theme files are gone again, and no starter-marked page or attachment remains);
- remove on a theme mismatch removes nothing and shows the switch-back notice;
- the remove screen shows no Confirm on a theme mismatch and names the recorded theme;
- the `already-installed` blocker message names the recorded theme when it differs from the active one;
- the kept-file notice tells the user that reinstalling needs the kept files dealt with first;
- the `already-installed` message, when the manifest lists only kept files, gives the same delete/restore-then-remove guidance;
- in the kept-files state on an unconfigured theme (no `.sek.yml`, manifest present and matching), the empty state and the `already-installed` blocker both render a link to `sek-starter-install` in remove mode;
- "View demo page" is not rendered when `pageId(DemoDescriptor::starter())` is 0;
- remove success;
- remove with a kept edited file reported.

Use the existing `terminate()` / redirect seams rather than real exits. A hook-registration assertion uses `$GLOBALS['wp_filter']` traversal or `do_action` + output capture, not `has_action()` as a count.

## Step 6 — Smoke pass in a real browser (the evaluator runs the full matrix)

Prove that the flow works end to end once, then leave the site exactly as you found it. Follow `.context/praxis/config/commands.json`:

- `wordpress.free.*` for URLs and credentials;
- `browser-testing.wp-login-flow`;
- quote every `admin.php?page=…` URL;
- `snapshot -i` first, then use `@ref`;
- `agent-browser screenshot --full <ABSOLUTE path>` under `.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/`.

Shell state does not persist between Bash calls, so **every** `docker compose` command below carries its own `cd /data/projects/wp-component-editor/docker/free-site &&` prefix.

0. **Bundle preflight**: the plugin `dist/` is untracked. Run `stat -c '%y %n' /data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/dist/assets/main-*.js`. If it is missing, or older than the newest `src/` change, run `npm run build:free` first; the editor and live preview need it.
1. Record the free site's active theme: `cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp theme list --status=active --field=name`. Also record whether `twentytwentyone` is already installed: `cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp theme is-installed twentytwentyone; echo "installed=$?"`.
2. Install (only if it is absent) and activate `twentytwentyone` through `docker compose exec`, because flag-carrying wp-cli calls cannot go through `make wp-cli CMD=…`: `cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp theme install twentytwentyone --activate`. If it is already installed, use `wp theme activate twentytwentyone` (lesson `config-enablement`). It is auto-ignored by `site/.gitignore`. **Never run the install against `starterkit-classic` or any committed theme.**
3. Run the flow: CTA → screen → Confirm → open the demo page's front end (take its URL from the success notice) → both `sek-starter-` roots present → Remove → Confirm.
4. Confirm inside the container that the theme files are gone: `docker exec <free php_cli from make ps> ls -la /var/www/html/web/app/themes/twentytwentyone/` (lesson `host-vs-container-path-discipline`).
5. Teardown: reactivate the recorded theme, then run `wp theme delete twentytwentyone` **only if step 1 recorded it as not installed**. Verify no starter rows remain by running `wp eval` with a `$wpdb` count of `meta_key = '_sek_demo_content' AND meta_value = 'starter'` across postmeta (the `docker-db-query` fallback; `wp db query` fails on TLS).

Record each step's evidence in the handoff.

## Step 7 — Plugin Check: nothing new

Run Pass S verbatim. The result must be exactly B004, B005, B043 and B044. Any new finding in `AdminPages.php`, `DemoContentHandler.php`, `Strings.php` or `section-editor-kit.php` gets fixed. A read-only routing `$_GET` read gets the same line-scoped `NonceVerification.Recommended` annotation style as its neighbours, on the reported line.

## Boundaries

Edit `FREE/section-editor-kit.php` (wiring only), `AdminPages.php`, `DemoContentHandler.php`, `Strings.php`, the regenerated free `.pot` (via `make make-pot` only), and the two test files. Do not edit `StarterInstaller`, `DemoImporter`/`DemoDescriptor`, `SectionRenderService`, the starter tree, `spec.md` (the documentation step owns the AVL), any committed theme, or the pro plugin. Do not commit.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`).
- `make check-pot` green.
- The msgid-set gate. `diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort)` shows only `>` lines (additions), and they are exactly your new strings.
- Key uniqueness. Extract every key from `Strings::entries()` (for example `php -r` inside the php-cli container, or an `rg` over the group arrays) and pipe the key list through `sort | uniq -d`, which must print nothing. Record the command and its empty output.
- `git status --porcelain -- site/web/app/themes/` is empty after teardown.
- Pass S per Step 7.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the file list;
- the new Strings keys with their English text;
- the notice keys;
- the test list;
- the smoke-pass evidence (absolute screenshot paths, the container `ls`, the teardown DB count);
- the msgid diff;
- the Pass S count line;
- the verification outputs verbatim.

Record departures in Deviations, with `pre_approved`/`budget_counted` per item. In "Lessons applied", enumerate `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `config-enablement`, `flip-avl-row-at-validating-phase-not-closure` (note it is the documentation step's to apply), `handoff-runtime-read` and `plugin-main-file-is-not-global-scope` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
