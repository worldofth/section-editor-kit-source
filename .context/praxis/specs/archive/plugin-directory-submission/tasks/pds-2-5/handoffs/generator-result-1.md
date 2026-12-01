# Generator result: pds-2-5 (iteration 1)

## What was implemented

The first-run install flow is now wired into the free plugin's admin, using `StarterInstaller` (pds-2-3) and the descriptor-driven `DemoImporter` (pds-2-4). Neither service was edited.

**Wiring (`sek_bootstrap()`).**
- `$starterInstaller = new \SEK\StarterInstaller(apply_filters('sek/theme_directory', get_template_directory()), SEK_PLUGIN_DIR . 'starter')` is a local beside the other services. No global was added.
- It is passed as a new optional trailing argument (`?StarterInstaller $starterInstaller = null`) to `AdminPages` and `DemoContentHandler`. Every existing constructor call and test is unchanged.
- `admin_post_sek_install_starter` and `admin_post_sek_remove_starter` are registered beside the existing `admin_post_sek_*` actions.
- The hidden screen's id is added to the admin-chrome enqueue branch (D1).

**Screens (`AdminPages`).**
- **Empty-state card.** `renderEmptyState()` renders the card above the description and the create-config form. It renders only when an installer is injected. The create-config form and the "Learn more" docs link were extracted into `renderCreateConfigForm()` and `renderConfigSetupDocsLink()`, so the read-only degradation reuses them rather than duplicating the markup. In the kept-files state, the card instead explains the situation and links to remove mode. That state is: install record present, `manifestMatchesTheme()` true, and `pageId(starter)` 0.
- **Hidden screen `sek-starter-install`.**
  - Registration copies `sek-config-edit`: parent `'options.php'`, `manage_options`. It is registered only when an installer is injected.
  - `filterParentFile()` and `filterSubmenuFile()` highlight Config Editor › Sections for `admin_page_sek-starter-install`.
  - `mode` is read with `sanitize_key(wp_unslash($_GET['mode']))` and carries the same line-scoped `NonceVerification.Recommended` annotation as its neighbours.
- **Install mode.**
  - It shows the target theme's name and renders `plan()['items']` as a `<ul class="sek-starter-plan">`. Each item `type` maps to a `Strings` label, with its theme-relative `path` in `<code>`.
  - The unchecked `page.php` checkbox and its explanation render only when `pagePhpEditOffered`.
  - The form posts `action=sek_install_starter` with a nonce, a Confirm button, and a Cancel link to the Sections page.
  - When `blockers` is non-empty, it lists each reason from `Strings`, with the path embedded where present. `already-installed` is moved to the front. The screen shows no Confirm and renders the manual-setup line, the docs link and the existing create-config form.
  - If `plan()` throws `RuntimeException`, the screen shows an error notice plus the manual setup.
- **`already-installed` blocker.** The screen calls `manifestMatchesTheme()` and never compares theme dirs itself.
  - False: the message names the theme recorded in the manifest's `stylesheet`, using its display name and falling back to the slug.
  - True: the message is "already installed" when `pageId(starter) > 0`, or the kept-files delete/restore-then-remove guidance when it is 0. Either way it links to the remove-mode screen.
- **Remove mode.**
  - It itemises the manifest: each recorded file, each created dir (removed only if empty), the `page.php` restore when `pagePhp` is recorded, and the demo page with its image when `pageId(starter) > 0` and the post exists.
  - The form posts `action=sek_remove_starter` with a nonce, Confirm and Cancel. There is no native `confirm()`.
  - With no manifest, it says so and links back.
  - When `manifestMatchesTheme()` is false, it shows no Confirm and tells the user to switch back to the recorded theme.
- **Configured Sections page.** While `isInstalled()`, a "Demo sections" panel shows "Remove demo install" (remove mode). "View demo page" appears only when `pageId(starter) > 0` and a permalink resolves.
- **Showcase panel.** While `isInstalled()`, `renderDemoContentPanel()` replaces the showcase Import/Re-import form with a one-line explanation. The Remove form for an already-imported showcase stays.
- All output is escaped where it is printed: `esc_html` for text, `esc_url` for every `admin_url()`/`add_query_arg()`/permalink, `esc_attr` for attributes. Every admin URL is built with `admin_url()`.

**Handlers (`DemoContentHandler`).** Both follow the `handleImport()` shape: `wp_verify_nonce(sanitize_text_field(wp_unslash(...)))`, then `current_user_can('manage_options')`, then the services, then `redirectWithNotice()`.
- **`handleInstallStarter()`.**
  - It reads the checkbox as a boolean (`=== '1'`) and calls `install($editPagePhp)` inside a `\Throwable` catch. This catches the unsafe-path `RuntimeException` from the pds-2-3 coordination note.
  - On `ok: false`, it redirects with `errors` and `failed`.
  - On success, it calls `import(DemoDescriptor::starter())`, then `pageId(DemoDescriptor::starter())`. A thrown import, a zero page id or a missing post all count as failure. Failure rolls back both halves: `remove(DemoDescriptor::starter())`, then `uninstall()`. Any leftovers are reported in `failed`.
  - Otherwise it calls `recordPageId($pageId)` and redirects with `page_id` and `page_php_edited`.
- **`handleRemoveStarter()`.**
  - It snapshots whether `pagePhp` was recorded, then calls `uninstall()`.
  - `theme-mismatch` stops the handler and redirects with the recorded `stylesheet`. `filesystem-init-failed` also stops it (D2).
  - Otherwise it calls `remove(DemoDescriptor::starter())`, which still runs when files were kept, and redirects with `kept`, `page_php_recorded` and `page_php_restored`.
- **`renderAdminNotice()`.**
  - The whitelist gains five keys.
  - Their payloads are rendered by `renderStarterNotice()`. Each part is composed into a translated sentence and escaped once with `esc_html`, and the view link uses `esc_url`.
  - The page gate is still `page=sek-config` only.

Every handler outcome ends in a redirect, because of the `ConfigLoader` freshness gotcha. Live, the post-install redirect landed on a configured Sections page.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`: wiring only. It adds the `$starterInstaller` local, the two constructor arguments, the two `admin_post_*` registrations and the admin-chrome screen id (D1).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php`:
  - constructor argument and `STARTER_SCREEN_SLUG`;
  - hidden page registration and parent/submenu highlighting;
  - `renderStarterInstalledPanel()` call;
  - empty-state card plus the `renderCreateConfigForm()` / `renderConfigSetupDocsLink()` extraction;
  - showcase Import gating;
  - `renderStarterInstallPage()` / `renderStarterInstallScreen()` / `renderStarterRemoveScreen()` / `renderStarterInstallCard()` / `renderStarterBlocker()` / `renderStarterManualSetup()` and their helpers.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php`: constructor argument, `handleInstallStarter()`, `handleRemoveStarter()`, `rollBackStarterInstall()`, notice whitelist, `renderStarterNotice()`, `stringList()`, `themeDisplayName()`, plus a class docblock paragraph.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php`: new group `starterInstallMessages()` (56 keys) merged last in `entries()`. The `entries()` docblock now reads "18 group methods" and has a uniqueness note.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`: regenerated with `make make-pot` only.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php`: 17 new tests, throwaway-theme helpers, and a tearDown that also deletes the install option and the temp dirs.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DemoContentHandlerTest.php`: 14 new tests, the `FailingAfterImportDemoImporter` double, throwaway-theme helpers, and a tearDown that removes starter entities, sideloaded files, options and temp dirs.
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/01..06-*.png` (new): smoke-pass evidence.

Not touched: `StarterInstaller`, `DemoImporter`, `DemoDescriptor`, `SectionRenderService`, `starter/`, `spec.md`, any committed theme, the pro plugin. Context staging was declined because the `context` array is empty by design, and every file was read live.

## New Strings keys (group `starterInstallMessages()`)

| Key | English text |
|---|---|
| `starterInstallHeading` | Install demo sections |
| `starterInstallCardDescription` | Add two example sections and a demo page to your active theme to see SEK working straight away. You review every change before anything is written, and you can remove it all again. |
| `starterInstallCardLink` | Review the changes |
| `starterRemoveLinkLabel` | Remove demo install |
| `starterKeptFilesCardDescription` | A demo install is still recorded for this theme because an earlier removal kept files you had edited. Delete those files or restore their original contents, then run Remove demo install again. |
| `starterInstalledPanelHeading` | Demo sections |
| `starterInstalledPanelDescription` | The demo sections install is in place. Removing it deletes the files it added to the theme, the demo page and its image. |
| `starterViewDemoPageLabel` | View demo page |
| `starterInstallIntro` | Installing the demo makes these changes to the theme "%s": |
| `starterItemConfig` | The SEK config file |
| `starterItemSection` | A section file |
| `starterItemPostType` | A post type config |
| `starterItemPageTemplate` | The SEK Starter page template |
| `starterItemPagePhpEdit` | An edit to page.php, made only if you tick the box below |
| `starterItemDemoContent` | A demo page with one image, using the SEK Starter page template |
| `starterPagePhpEditLabel` | Also edit page.php so your other pages can show SEK sections |
| `starterPagePhpEditDescription` | This replaces the one the_content() call in page.php with a call that shows the page's SEK sections and falls back to the_content() when a page has none. A backup is written to page.php.sek-backup first, and removing the demo install restores the original file. |
| `starterConfirmInstallButton` | Confirm and install |
| `starterCancelLabel` | Cancel |
| `starterBlockersIntro` | The demo cannot be installed into this theme: |
| `starterManualSetupIntro` | You can still set up SEK by hand: create the config file below, then add your own sections. |
| `starterBlockerNoThemeDir` | The active theme's folder could not be found. |
| `starterBlockerSiteEditorTheme` | The active theme is built for the site editor (it has %s). The demo install supports classic themes only. |
| `starterBlockerFilesystemMethod` | WordPress cannot write files to the theme folder directly on this server, so the install cannot run here. |
| `starterBlockerFileModsDisallowed` | File changes are turned off on this site (DISALLOW_FILE_MODS), so the install cannot run here. |
| `starterBlockerTargetExists` | The theme already has %s. The install never overwrites an existing file. |
| `starterBlockerConfigDirOccupied` | The theme folder %s already holds YAML config files. |
| `starterBlockerAlreadyInstalled` | The demo sections are already installed in this theme. |
| `starterBlockerAlreadyInstalledOtherTheme` | The demo sections are already installed in the theme "%s". Switch back to that theme and remove the demo install there before installing it here. |
| `starterBlockerAlreadyInstalledKeptFiles` | An earlier removal kept files you had edited, so the demo install is still recorded. Delete those files or restore their original contents, then run Remove demo install again before you reinstall the demo. |
| `starterBlockerUnknown` | The install cannot run here (%s). |
| `starterPlanFailed` | The install could not be checked: %s |
| `starterRemoveIntro` | Removing the demo install makes these changes to the theme "%s": |
| `starterRemoveItemFile` | Delete the file |
| `starterRemoveItemDir` | Remove the folder if it is empty |
| `starterRemoveItemPagePhp` | Restore page.php from page.php.sek-backup, then delete the backup |
| `starterRemoveItemDemoPage` | Delete the demo page "%s" and its image |
| `starterRemoveKeptNote` | A file you have edited since the install is kept, not deleted, and the notice after removal lists it. |
| `starterConfirmRemoveButton` | Confirm and remove |
| `starterNothingInstalled` | No demo install is recorded, so there is nothing to remove. |
| `starterRemoveOtherTheme` | The demo sections were installed in the theme "%s". Switch back to that theme to remove them. |
| `starterBackToSectionsLabel` | Back to Sections |
| `starterInstalledNotice` | The demo sections are installed and the demo page "%s" is ready. |
| `starterPagePhpEditedNotice` | page.php was edited, and the original is saved as page.php.sek-backup. |
| `starterInstallFailedNotice` | The demo sections were not installed (%s). Your theme was left as it was. |
| `starterInstallErrorNotice` | The demo sections were not installed: %s |
| `starterUndoIncompleteNotice` | Undoing the failed install did not finish. These files are still in the theme: %s. Delete them from the theme folder. |
| `starterImportFailedNotice` | The demo page could not be created (%s), so the install was undone: the theme files and any demo page or image were removed. |
| `starterRemovedNotice` | The demo install was removed: the files it added to the theme, the demo page and its image. |
| `starterRemovedPartlyNotice` | The demo page and its image were removed, and the unchanged files were deleted from the theme. |
| `starterKeptFilesNotice` | These files were kept because they changed after the install: %s. Delete them or restore their original contents, then run Remove demo install again. The demo cannot be reinstalled until then. |
| `starterPagePhpRestoredNotice` | page.php was restored from its backup. |
| `starterPagePhpNotRestoredNotice` | page.php was not restored because it changed after the install, so page.php and page.php.sek-backup were left in place. |
| `starterRemoveMismatchNotice` | Nothing was removed. The demo sections were installed in the theme "%s". Switch back to that theme to remove them. |
| `starterRemoveFailedNotice` | The demo install was not removed: %s |
| `demoImportUnavailableWhileStarterInstalled` | The Fieldwork showcase cannot be imported while the demo sections install is in place. |

Every parameterised entry is a closure of the form `sprintf(__())`. Each has a `/* translators: */` comment on the line before the gettext call and uses the literal domain `'section-editor-kit'`. Each has a single placeholder, so no numbered placeholders were needed. No plural string was needed.

Voice:
- The site-editor blocker avoids the banned word "block", and no new string contains an em dash.
- A sweep over the 56 added msgids for all 19 banned stems plus `\x{2014}` returned zero hits (`sweep-done exit=1`).
- A source-level sweep of the group matched "block" only inside the `starterBlocker*` key identifiers. Those are code identifiers, not copy.

## Notice keys

All five were added to `renderAdminNotice()`'s whitelist. They are still gated to `page=sek-config`.

| Key | Payload | Rendering |
|---|---|---|
| `starter_installed` | `page_id`, `page_php_edited` | `notice-success`: `starterInstalledNotice(<page title>)`, plus `starterPagePhpEditedNotice` when edited, plus a "View demo page" link (`esc_url(get_permalink())`) |
| `starter_install_error` | `errors`/`failed` (refusal or write failure); `message` (thrown); `import_failed`/`message`/`failed` (rollback) | `notice-error`: `starterInstallFailedNotice(<codes>)`, `starterInstallErrorNotice(<message or codes>)`, or `starterImportFailedNotice(<message>)`, plus `starterUndoIncompleteNotice(<paths>)` when the rollback left anything |
| `starter_removed` | `kept`, `page_php_recorded`, `page_php_restored` | `notice-success` with `starterRemovedNotice`, or `notice-warning` with `starterRemovedPartlyNotice` and `starterKeptFilesNotice(<kept>)`, plus the restored or not-restored `page.php` sentence |
| `starter_remove_mismatch` | `stylesheet` | `notice-warning`: `starterRemoveMismatchNotice(<recorded theme name>)` |
| `starter_remove_error` | `message` | `notice-error`: `starterRemoveFailedNotice(<message>)` |

## Tests

All throwaway theme dirs live under `get_temp_dir()`. A post-run check of the container's `/tmp` found 0 leftover `sek-(handler|adminpages)-starter*` dirs, and no new upload files.

**`AdminPagesTest` (+17):**
- `test_register_menu_registers_hidden_starter_install_page_with_sek_highlighting`: options.php parent, no deprecations, hook name, parent/submenu highlighting.
- `test_register_menu_skips_the_starter_install_page_without_an_installer`
- `test_empty_state_renders_the_install_demo_sections_card_with_an_installer`: CTA with an installer; the card sits above the create-config form.
- `test_empty_state_has_no_install_card_without_an_installer`: no CTA without an installer.
- `test_starter_install_screen_lists_every_planned_item`: install mode lists every planned item with its path and label, plus the Confirm form, nonce, Cancel, and no `confirm(`.
- `test_starter_install_screen_offers_an_unchecked_page_php_checkbox_only_when_offered`: the checkbox renders only when `pagePhpEditOffered`, and unchecked.
- `test_starter_install_blockers_suppress_confirm_and_show_the_create_config_form`: blockers suppress Confirm and show the create-config form and the docs link.
- `test_already_installed_blocker_names_the_recorded_theme_when_it_differs`
- `test_already_installed_message_gives_the_kept_files_guidance_when_only_kept_files_remain`
- `test_kept_files_state_on_an_unconfigured_theme_links_the_empty_state_to_remove_mode`: with no `.sek.yml` and a matching manifest, the empty-state card links to remove mode. The previous test covers the blocker's remove link.
- `test_starter_remove_screen_itemises_the_manifest`: files, dirs, `page.php` restore and demo page.
- `test_starter_remove_screen_shows_no_confirm_on_a_theme_mismatch_and_names_the_recorded_theme`
- `test_starter_remove_screen_says_so_when_nothing_is_installed`
- `test_sections_page_hides_the_showcase_import_while_a_starter_install_exists`: also checks that Remove stays for an imported showcase.
- `test_sections_page_offers_view_and_remove_links_once_installed`
- `test_view_demo_page_is_not_rendered_when_the_starter_page_id_is_zero`
- `test_sections_page_omits_the_starter_panel_when_nothing_is_installed`

**`DemoContentHandlerTest` (+14):**
- `test_starter_handlers_are_registered_on_their_admin_post_hooks`: walks the `$GLOBALS['wp_filter']` callbacks rather than using `has_action()`.
- `test_handleInstallStarter_rejects_a_missing_or_wrong_nonce_and_writes_nothing`: nonce failure.
- `test_handleInstallStarter_rejects_a_user_without_manage_options_and_writes_nothing`: capability failure.
- `test_handleRemoveStarter_rejects_a_bad_nonce_or_capability_and_removes_nothing`
- `test_handleInstallStarter_writes_the_theme_creates_the_page_records_it_and_redirects`: install success, checked at three levels: the redirect and notice, the files in the temp theme, and the starter-marked page plus attachment, the template meta and the manifest `pageId`.
- `test_handleInstallStarter_edits_page_php_only_when_the_box_is_ticked`
- `test_handleInstallStarter_on_a_blocked_theme_redirects_with_the_codes_and_writes_nothing`: blocked install.
- `test_handleInstallStarter_is_refused_while_an_install_exists_in_another_theme`: `already-installed`.
- `test_handleInstallStarter_catches_an_unsafe_path_and_redirects_with_an_error`: a symlinked `sections` escaping the theme.
- `test_handleInstallStarter_rolls_back_both_halves_when_the_import_fails`: the import fails after it has created a real page and attachment. Afterwards the theme is exactly `style.css`, the option is gone, and no starter-marked page or attachment remains.
- `test_handleRemoveStarter_removes_the_files_the_page_and_its_image`: remove success.
- `test_handleRemoveStarter_restores_page_php_and_reports_it`
- `test_handleRemoveStarter_reports_a_kept_edited_file_with_the_reinstall_guidance`: the kept file is reported, the page is still removed, the record stays, `already-installed` is in the plan, and the notice text carries "run Remove demo install again" and "cannot be reinstalled until then".
- `test_handleRemoveStarter_on_a_theme_mismatch_removes_nothing_and_names_the_recorded_theme`: the theme tree, page, attachment, importer record and manifest are all unchanged, and the notice names the theme.

**Non-vacuity.** I applied two mutations at once and ran the two tests that should catch them. Both failed (`Tests: 2, Assertions: 9, Failures: 2.`). I then restored both files and confirmed them byte-identical with `cmp` (`restored-identical`). The mutations were:
- skipping `remove($starter)` in the rollback, caught by `test_handleInstallStarter_rolls_back_both_halves_when_the_import_fails`;
- forcing the showcase Import form back on, caught by `test_sections_page_hides_the_showcase_import_while_a_starter_install_exists`.

## Smoke pass (free site, agent-browser)

0. **Bundle preflight.** `stat` gave `2026-10-05 10:52:35 ... dist/assets/main-D5rPvyjM.js`, and `find src -newer <that file>` returned nothing. The bundle is fresh, so no build was needed.
1. **Recorded state.** Active theme `starterkit-classic`. `wp theme is-installed twentytwentyone` gave `installed=1`, meaning not installed. The DB baseline (`wp eval` `$wpdb`) was `starter_rows=0 showcase_rows=16 option=NULL starter_page=0`.
2. **Setup.** `wp theme install twentytwentyone --activate` printed `Success: Switched to 'Twenty Twenty-One' theme.` `git status --porcelain -- site/web/app/themes/` was empty, because the theme is auto-ignored. Nothing was run against `starterkit-classic` or any committed theme.
3. **Flow** (admin/admin via `wp-login-flow`, every admin URL quoted, `snapshot -i` then `@ref`, viewport 1280×900):
   - The Sections page showed the CTA: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/01-empty-state-cta.png`.
   - "Review the changes" opened `admin.php?page=sek-starter-install`: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/02-install-confirmation.png`. The list read: `.sek.yml`, `sections/sek-feature-highlights.php`, `sections/sek-feature-highlights.yaml`, `sections/sek-hero.php`, `sections/sek-hero.yaml`, `post-types/page.yaml`, `sek-starter-template.php`, and "A demo page with one image, using the SEK Starter page template". The theme was named "Twenty Twenty-One". There was no `page.php` checkbox, as pds-2-3 predicted for twentytwentyone.
   - Confirm redirected to `admin.php?page=sek-config&notice=starter_installed`: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/03-installed-notice.png`. The notice read `The demo sections are installed and the demo page "SEK starter" is ready. View demo page` and linked to `https://free.sek.dev.tom-hopkins.com/sek-starter-demo/`. The page was configured, with the "Demo sections" panel (View demo page, and Remove demo install pointing at `...page=sek-starter-install&mode=remove`). The showcase panel showed "The Fieldwork showcase cannot be imported while the demo sections install is in place." with no Import form.
   - The front end at the URL from the notice: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/04-demo-page-front-end.png`. The DOM assertion returned `{"hero":1,"features":1,"heroImg":true,"cards":3,"errors":0,"bodyClass":"page-template-sek-starter-template"}`. Both `sek-starter-` roots are present.
   - The remove screen: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/05-remove-confirmation.png`. It listed the 7 files, `sections` and `post-types` (removed if empty), and `Delete the demo page "SEK starter" and its image`.
   - Confirm redirected to `...&notice=starter_removed`: `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/06-removed-empty-state.png`. The notice read `The demo install was removed: the files it added to the theme, the demo page and its image.` The page was back to the empty state with the CTA.
4. **Theme files gone, checked in the container** (installed state, then after removal):
   - Installed state:
   ```
   $ docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/twentytwentyone/ | grep -E 'sek|sections|post-types'
   -rw-r--r-- 1 www-data www-data     41 Oct  5 10:43 .sek.yml
   drwxr-xr-x 2 www-data www-data   4096 Oct  5 10:43 post-types
   drwxr-xr-x 2 www-data www-data   4096 Oct  5 10:43 sections
   -rw-r--r-- 1 www-data www-data    774 Oct  5 10:43 sek-starter-template.php
   ```
   - After removal, the full listing is stock twentytwentyone. It has no `.sek.yml`, `sections/`, `post-types/` or `sek-starter-template.php`, and no `temp-write-test-*` probe file:
   ```
   $ docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/twentytwentyone/
   404.php archive.php assets/ classes/ comments.php footer.php functions.php header.php image.php inc/ index.php
   package-lock.json package.json page.php postcss.config.js readme.txt screenshot.png search.php searchform.php
   single.php style-rtl.css style.css style.css.map template-parts/
   ```
   The listing above is condensed to names. The raw output had 26 entries, all dated `Oct 5 10:43` (the theme install time), and the parent dir is dated 10:44.
5. **Teardown.**
   - The DB count after removal was `starter_rows=0 showcase_rows=16 option=NULL starter_page=0 starter_version=NULL`. This is identical to the baseline, and the showcase marker count is unchanged.
   - `wp theme activate starterkit-classic` printed `Success: Switched to 'Starterkit Classic' theme.`
   - `wp theme delete twentytwentyone` printed `Success: Deleted 1 of 1 themes.` It was deleted because step 1 recorded it as not installed.
   - `wp theme list --status=active --field=name` printed `starterkit-classic`, and `wp theme is-installed twentytwentyone` gave `installed=1`.
   - `find /var/www/html/web/app/uploads -newermt "-30 minutes" -type f` was empty, so the sideloaded hero went with its attachment.
   - `git status --porcelain -- site/web/app/themes/` was empty.
   - The premium site was not touched.

## msgid diff (verbatim)

```
$ diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort)
5a6,12
> msgid "Add two example sections and a demo page to your active theme to see SEK working straight away. You review every change before anything is written, and you can remove it all again."
> msgid "A demo install is still recorded for this theme because an earlier removal kept files you had edited. Delete those files or restore their original contents, then run Remove demo install again."
> msgid "A demo page with one image, using the SEK Starter page template"
> msgid "A file you have edited since the install is kept, not deleted, and the notice after removal lists it."
> msgid "Also edit page.php so your other pages can show SEK sections"
> msgid "An earlier removal kept files you had edited, so the demo install is still recorded. Delete those files or restore their original contents, then run Remove demo install again before you reinstall the demo."
> msgid "An edit to page.php, made only if you tick the box below"
7a15
> msgid "A post type config"
8a17
> msgid "A section file"
9a19,20
> msgid "Back to Sections"
> msgid "Cancel"
17a29,30
> msgid "Confirm and install"
> msgid "Confirm and remove"
24a38,39
> msgid "Delete the demo page \"%s\" and its image"
> msgid "Delete the file"
29a45
> msgid "Demo sections"
48a65
> msgid "File changes are turned off on this site (DISALLOW_FILE_MODS), so the install cannot run here."
60a78,79
> msgid "Install demo sections"
> msgid "Installing the demo makes these changes to the theme \"%s\":"
67a87
> msgid "No demo install is recorded, so there is nothing to remove."
72a93,96
> msgid "Nothing was removed. The demo sections were installed in the theme \"%s\". Switch back to that theme to remove them."
> msgid "page.php was edited, and the original is saved as page.php.sek-backup."
> msgid "page.php was not restored because it changed after the install, so page.php and page.php.sek-backup were left in place."
> msgid "page.php was restored from its backup."
81a106,110
> msgid "Remove demo install"
> msgid "Remove the folder if it is empty"
> msgid "Removing the demo install makes these changes to the theme \"%s\":"
> msgid "Restore page.php from page.php.sek-backup, then delete the backup"
> msgid "Review the changes"
103a133,134
> msgid "The active theme is built for the site editor (it has %s). The demo install supports classic themes only."
> msgid "The active theme's folder could not be found."
104a136,153
> msgid "The demo cannot be installed into this theme:"
> msgid "The demo install was not removed: %s"
> msgid "The demo install was removed: the files it added to the theme, the demo page and its image."
> msgid "The demo page and its image were removed, and the unchanged files were deleted from the theme."
> msgid "The demo page could not be created (%s), so the install was undone: the theme files and any demo page or image were removed."
> msgid "The demo sections are already installed in the theme \"%s\". Switch back to that theme and remove the demo install there before installing it here."
> msgid "The demo sections are already installed in this theme."
> msgid "The demo sections are installed and the demo page \"%s\" is ready."
> msgid "The demo sections install is in place. Removing it deletes the files it added to the theme, the demo page and its image."
> msgid "The demo sections were installed in the theme \"%s\". Switch back to that theme to remove them."
> msgid "The demo sections were not installed: %s"
> msgid "The demo sections were not installed (%s). Your theme was left as it was."
> msgid "The Fieldwork showcase cannot be imported while the demo sections install is in place."
> msgid "The install cannot run here (%s)."
> msgid "The install could not be checked: %s"
> msgid "These files were kept because they changed after the install: %s. Delete them or restore their original contents, then run Remove demo install again. The demo cannot be reinstalled until then."
> msgid "The SEK config file"
> msgid "The SEK Starter page template"
105a155,156
> msgid "The theme already has %s. The install never overwrites an existing file."
> msgid "The theme folder %s already holds YAML config files."
107a159
> msgid "This replaces the one the_content() call in page.php with a call that shows the page's SEK sections and falls back to the_content() when a page has none. A backup is written to page.php.sek-backup first, and removing the demo install restores the original file."
111a164
> msgid "Undoing the failed install did not finish. These files are still in the theme: %s. Delete them from the theme folder."
112a166
> msgid "View demo page"
113a168
> msgid "WordPress cannot write files to the theme folder directly on this server, so the install cannot run here."
115a171
> msgid "You can still set up SEK by hand: create the config file below, then add your own sections."
```

The diff has 56 `>` lines and 0 `<` lines, so every pre-existing msgid is still present. The 56 additions are exactly the 56 new keys' msgids. All 18 placeholder msgids carry a `#. translators:` comment in the `.pot`, checked per msgid with `rg -B3`. The pro `.pot` is unchanged.

## Pass S count line

`4 findings (3 ERROR, 1 WARNING)`. They are exactly B004, B005, B043 and B044, and there is nothing in `AdminPages.php`, `DemoContentHandler.php`, `Strings.php` or `section-editor-kit.php`. The command is verbatim from `pcp-baseline.md` § 2:
```
$ make wp-cli SITE=free CMD='plugin check section-editor-kit --format=strict-json --fields=file,line,column,type,code,message,docs --exclude-directories=tests,vendor,bin,cli,docs'
[{"file":".phpunit.result.cache","line":0,"column":0,"type":"ERROR","code":"hidden_files","message":"Hidden files are not permitted.","docs":""},{"file":"phpunit.xml.dist","line":0,"column":0,"type":"ERROR","code":"application_detected","message":"Application files are not permitted.","docs":""},{"file":"readme.txt","line":0,"column":0,"type":"ERROR","code":"outdated_tested_upto_header","message":"Tested up to: 6.7 < 7.1. ...","docs":"https:\/\/developer.wordpress.org\/plugins\/wordpress-org\/how-your-readme-txt-works\/#readme-header-information"},{"file":".gitignore","line":0,"column":0,"type":"WARNING","code":"hidden_files","message":"Hidden files are not permitted.","docs":""}]
```
The readme message is elided above only for length. The new `$_GET['mode']` read carries the neighbours' line-scoped `NonceVerification.Recommended` annotation and produced no finding.

## Verification outputs (verbatim)

The Docker preflight `make up SITE=free && make up SITE=premium && make isAccessible` exited 0 with `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`. Both stacks were already running, so no `make down` followed.

`php -l` in the container gave `No syntax errors detected` for `includes/AdminPages.php`, `includes/DemoContentHandler.php`, `includes/Strings.php` and `section-editor-kit.php`.

`make test` exited 0. The free suite grew from 751 (pds-2-4) to 782, which is the +31 new tests. The one skipped test is pre-existing.
```
OK, but incomplete, skipped, or risky tests!
Tests: 782, Assertions: 4452, Skipped: 1.
[make test] Running premium-plugin suite...
OK (317 tests, 1659 assertions)
```

`make check-pot` exited 0:
```
[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.
[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
```

Key uniqueness:
```
$ rg -o "^\s+'([A-Za-z0-9_]+)' =>" -r '$1' site/web/app/plugins/section-editor-kit/includes/Strings.php | sort | uniq -d
(no output)
$ rg -o "^\s+'([A-Za-z0-9_]+)' =>" -r '$1' .../Strings.php | wc -l
164
$ wp eval (ReflectionMethod SEK\Strings::entries, count)
entries(): 164
```
The source has 164 key lines and the merged map has 164 entries (108 before plus 56 new), so `array_merge` dropped nothing.

Themes:
```
$ git status --porcelain -- site/web/app/themes/
(empty)
```

## Deviations

- D1: `section-editor-kit.php` adds `admin_page_sek-starter-install` to the admin-chrome enqueue branch (`enqueueAdminChrome()`), beside the Sections and Post Types list screens. That gives the hidden plain-PHP screen the same Bitter-title chrome as the page it is reached from. This is a one-line screen-id addition to existing wiring, with no new asset, but the prompt scoped the main-file edit to "wiring only" and did not list it.
  - pre_approved: false
  - budget_counted: false
- D2: `handleRemoveStarter()` also stops, without calling `remove(DemoDescriptor::starter())`, when `uninstall()` returns `filesystem-init-failed`. The prompt says "Otherwise call remove". In that case nothing was deleted from the theme. Removing the page anyway would leave a configured theme with no demo page, and a manifest whose stale `pageId` makes the `pageId(starter) == 0` kept-files detection misfire. The handler redirects with `starter_remove_error` instead. `not-installed` still proceeds to `remove()`, which cleans any orphaned starter-marked entities.
  - pre_approved: false
  - budget_counted: false
- D3: Tests and screen items beyond the Step 5 list:
  - The tests are hidden-page registration with and without an installer, nothing-installed remove screen, handler `page.php` edit, `page.php` restore, unsafe-path catch, and starter panel absent when not installed.
  - The remove screen also itemises the manifest's `createdDirs` as "Remove the folder if it is empty", because they are part of the recorded change.
  - The install handler treats an import that returns without a recorded, existing page as a failure and rolls back. This is the "fails after the install succeeded" branch.
  - pre_approved: false
  - budget_counted: false

In-scope fixes:
- `renderEmptyState()`'s form and docs link were extracted into `renderCreateConfigForm()` and `renderConfigSetupDocsLink()`, as prescribed: "reuse its renderer; do not duplicate the markup". The rendered markup is byte-identical, and the existing empty-state tests pass unchanged.
- The `Strings::entries()` docblock count was updated.

## Coordination notes

Closing the open notes addressed to pds-2-5 (the documentation step owns the token flip):

- `[pds-2-3 → pds-2-5]` (session-010): closed by this task. Every item it asked for is now in place:
  - the service is constructed in `sek_bootstrap()`;
  - `RuntimeException` from `install()` is caught by the handler, and from `plan()` by the screen;
  - `recordPageId()` is called after the import;
  - removal is `uninstall()` then `remove(starter)`;
  - every plan item and blocker code, plus `theme-mismatch`, has a `Strings` message;
  - the `page.php` edit was not offered on twentytwentyone, as predicted;
  - the `get_filesystem_method()` probe left no `temp-write-test-*` file behind (container `ls` above).
- `[pds-2-4 → pds-2-5]` (session-011): closed by this task. The handler imports with `DemoDescriptor::starter()`, passes `pageId(DemoDescriptor::starter())` to `recordPageId()`, and removes with `remove(DemoDescriptor::starter())`. The showcase panel does not offer Import while `isInstalled()`. The showcase calls stay argument-free.

For the evaluator matrix, which the smoke pass did not exercise:
- the editor and live preview on the demo page;
- `chmod` read-only degradation;
- the `twentytwentyfive` block-theme blocker;
- the `starterkit-classic` "no CTA" check.

Two small observations for the reviewer:
- The browser-tab title on the hidden screen reads "Install demo sections" in remove mode too, because the registered page title is single; the h1 does switch to "Remove demo install".
- A direct POST to `sek_remove_starter` with no manifest (`not-installed`) still runs the starter `remove()` and shows the "removed" notice. This is reachable only by hand, since the UI shows no Confirm without a manifest.

AVL: A1, A2 and A4 are validated in substance by this flow, and in full by the evaluator matrix. The flip belongs to the documentation step (see Lessons applied). `spec.md` was not edited.

## Lessons applied

- `fixture-isolation-for-round-trip-tests`:
  - Every `StarterInstaller` in both test files writes into a unique throwaway theme dir under `get_temp_dir()`. The dirs are removed in `tearDown()` along with `sek_starter_install` and the starter importer options. The real importer's `remove(starter)` runs in `tearDown()` so the sideloaded hero file is unlinked too.
  - The committed `starter/` tree is passed only as the read-only install source (the installer only `get_contents()` from it). Nothing under `site/web/app/themes/**` is written by any test.
  - The browser pass ran against the auto-ignored `twentytwentyone`, never `starterkit-classic`. It was bracketed by recorded state (active theme, installed flag, marker counts by value, option) and restored exactly. The proof is the DB count, the theme state, empty uploads and `git status`.
- `host-vs-container-path-discipline`: the theme writes were verified inside the free php-cli container (`docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/twentytwentyone/`), both installed and after removal, not through the host bind-mount view.
- `config-enablement`: before the browser pass I confirmed `twentytwentyone` was absent (`wp theme is-installed` exit 1), then installed and activated it through `docker compose exec` (a flag-carrying call), and checked the active theme was `twentytwentyone` before driving the flow. Teardown deleted it only because it had been recorded as absent.
- `flip-avl-row-at-validating-phase-not-closure`: not applied here, because it is the documentation step's to apply. The evidence for that step:
  - A2 and A4: the end-to-end install, render and removal on a stock classic theme (smoke pass above, with the evaluator matrix to follow).
  - A1: confirmed code-side, closed with deferral (human review moves to Phase 6).
  - A3: stays Pending, because the `page.php` edit is not offered on twentytwentyone. It is covered in PHPUnit only.
- `handoff-runtime-read`:
  - Before editing, I read the latest generator results of pds-2-1 (`generator-result-1.md`), pds-2-2 (`generator-result-2.md`), pds-2-3 (`generator-result-1.md`) and pds-2-4 (`generator-result-1.md`).
  - I also read the two open `COORDINATION-NOTE` entries addressed to pds-2-5 (session-010, session-011).
  - The API shapes used came from the live `StarterInstaller.php` / `DemoImporter.php` / `DemoDescriptor.php` and were confirmed against those handoffs: `plan()` items/blockers, the `install()`/`uninstall()` result codes, `manifest()['stylesheet'|'files'|'createdDirs'|'pagePhp']`, and the importer's `pageId()`/`remove()`.
  - Edit sites were located by method name, not line number.
- `plugin-main-file-is-not-global-scope`: the installer is a local inside `sek_bootstrap()`, injected by constructor into `AdminPages` and `DemoContentHandler`. There is no new file-scope variable or `$GLOBALS` slot. The hook-registration test reads the handlers from `$GLOBALS['wp_filter']`, populated by the PHPUnit bootstrap's function-scope include, which proves the wiring holds in that load shape.
