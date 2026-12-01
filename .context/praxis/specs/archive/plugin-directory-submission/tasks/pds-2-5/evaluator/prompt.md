# Evaluator: pds-2-5 — First-run install admin flow (end-to-end)

You are an evaluator. You run the PHP and `.pot` gates and audit the strings. Then you drive the whole first-run install end to end in a real browser across four themes, leaving the free site exactly as you found it. You also review the admin code for WordPress security discipline. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its:

- Docker preflight;
- PHPUnit `--testdox` named-test verification (one file per invocation);
- error capture;
- git-diff discipline;
- Phase 2 browser Patterns, including re-snapshotting after any scroll-then-expand;
- verdict rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`);
- "What You Do NOT Do".

Its PHP/WordPress Review Dimensions (nonces, capability, sanitisation, escaping, redirects) are the core of Phase 4. `type-check`, `lint` and `build` are `not-applicable`, because there is no TypeScript.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&` (or the stated `docker/free-site` directory for `docker compose` calls). Use `rg` or the Grep tool; `grep` is aliased. `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first. The `validations` are `[php-test, check-pot, browser]`.

## Phase 1: Mechanical checks (collect-all)

After the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`):

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-2-5-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > /tmp/pds-2-5-pot.log 2>&1; echo "exit=$?"
```

Both suites must be green, with the runtime-notice check applied. Run `--testdox` on `AdminPagesTest.php` and `DemoContentHandlerTest.php` separately, and confirm every case in the generator prompt's Step 5 has a test. A missing case is a finding.

**Strings audit**:

- The msgid-set gate: `diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort)` shows only additions, and they match the handoff's new keys.
- Key uniqueness: re-run the generator's `uniq -d` extraction yourself. It must print nothing.
- Every multi-placeholder string uses numbered placeholders, with a `/* translators: */` comment on the line before the call.
- No em dash in any new string (`rg -n '\x{2014}' site/web/app/plugins/section-editor-kit/includes/Strings.php` hits nothing new).

## Phase 2: Bespoke checks

1. **Plugin Check Pass S.** Run it from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim. The result must be exactly B004, B005, B043 and B044. Every new `phpcs:ignore` must be line-scoped, on the reported line, name the reported sniff, and carry a true reason (a read-only routing param, matching its neighbours).
2. **Wiring.** `sek_bootstrap()` constructs `StarterInstaller` as a local with the `sek/theme_directory`-filtered theme dir and `SEK_PLUGIN_DIR . 'starter'`. Nothing writes a new `$GLOBALS` slot. Both `admin_post_sek_install_starter` and `admin_post_sek_remove_starter` are registered. The `AdminPages`/`DemoContentHandler` constructor additions are optional and trailing.
3. **Scope.** `git diff --stat` touches only the files the generator prompt's Boundaries allow. `StarterInstaller`, `DemoImporter`, `DemoDescriptor`, the starter tree, `spec.md` and the themes are unchanged.

## Phase 3: Browser — the end-to-end matrix

Follow `.context/praxis/config/commands.json` → `wordpress.free.*` and `browser-testing`. That means `wp-login-flow`, quoted `admin.php?page=…` URLs, `snapshot -i` first then `@ref` (never label text), `agent-browser screenshot --full <ABSOLUTE path>` under `.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/handoffs/screenshots/`, and `agent-browser close` before restarting. Get the free php-cli container name from `make ps SITE=free`. Run wp-cli with flags as `cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp …`, never through `make wp-cli CMD=…`.

Shell state does not persist between Bash calls, so every `docker compose` command carries its own `cd /data/projects/wp-component-editor/docker/free-site &&` prefix.

**Setup** (lesson `config-enablement`):

- **Bundle preflight**: run `stat -c '%y %n' /data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/dist/assets/main-*.js`. If it is missing or stale against `src/`, run `npm run build:free`. This is the Bundle Freshness Check from `.context/praxis/templates/evaluator/prompt.md` § Phase 2; `php-evaluator.md` has no such section.
- Record the active theme.
- Record whether `twentytwentyone` is already installed (`wp theme is-installed twentytwentyone; echo "installed=$?"`).
- Record the starterkit showcase import state (`wp eval 'echo get_option("sek_demo_content_version", 0);'`).
- Record the `$wpdb` count of `_sek_demo_content` postmeta rows by `meta_value`.
- Record the id of any page with slug `starterkit-showcase` (for step 8's teardown).
- Install `twentytwentyone` if it is absent, then activate it (`wp theme install twentytwentyone --activate`, or `wp theme activate twentytwentyone`).

**Never run an install against `starterkit-classic` or any committed theme.**

1. **CTA.** The Sections page (`admin.php?page=sek-config`) shows the empty state with the "Install demo sections" card above the create-config form.
2. **Confirmation screen.** It itemises the following, which you compare against `StarterInstaller::plan()` as described in the pds-2-3 handoff:
   - every file (`.sek.yml`, both section YAMLs and templates, `post-types/page.yaml`, `sek-starter-template.php`);
   - the demo page and its image;
   - the page template.

   The `page.php` checkbox is **absent**, because `twentytwentyone`'s `page.php` renders through `template-parts/`. If it is present, report it and inspect why. Take a screenshot.
3. **Confirm.** The browser redirects to the Sections page with a success notice. The demo page's front end (take its URL from the notice, not a guessed slug) renders both sections: DOM-assert both `sek-starter-` roots, no `sek-preview-error`, and the hero `<img>`. Take a screenshot.
4. **Editor and live preview.** Open the demo page in the editor. The preview iframe loads (network `POST /sek-preview/{id}/full` plus `contentDocument` body), and the iframe contains both `sek-starter-` roots under a `[data-sek-sections]` container. That proves pds-2-2's page-template resolution and `renderPage()` wrapper. Edit the hero headline and confirm the iframe updates by fragment swap without a reload. Do not save the edit.
5. **Remove.** The Sections page shows "Remove demo install". The remove screen itemises the manifest. Confirm it. Then:
   - the success notice appears;
   - `docker exec <free php_cli> ls -la /var/www/html/web/app/themes/twentytwentyone/` shows none of the written files (no `.sek.yml`, `sections/`, `post-types/`, `sek-starter-template.php`), checked inside the container per lesson `host-vs-container-path-discipline`;
   - the demo page and its attachment are gone (`wp post list --post_type=page,attachment --meta_key=_sek_demo_content --meta_value=starter --format=count` returns `0`);
   - the Sections page is back to the empty state.
6. **Read-only degradation.** Inside the container, record the theme root's mode with `stat -c '%a %n' /var/www/html/web/app/themes/twentytwentyone`. Run a **non-recursive** `chmod a-w` on that directory only. That is enough: `get_filesystem_method()`'s probe file and every target write live directly under the root. Reload the confirmation screen: it lists a blocker reason, shows **no** Confirm button, and shows the create-config form and the docs link. Restore the recorded mode with `chmod <recorded mode>` and verify it with `stat`. Take a screenshot.
7. **Block theme.** Activate `twentytwentyfive`, which is on disk and untracked. The Sections page still offers the CTA, and the confirmation screen shows the block-theme blocker with no Confirm. Take a screenshot.
8. **Configured theme.** Activate `starterkit-classic`. There is no install CTA (the theme is configured) and no "Remove demo install" action. The existing showcase demo panel still offers its controls.
   - **If the showcase was already imported** (from setup), only verify that the panel renders its Re-import and Remove controls. Do **not** run them. A remove-then-reimport cannot restore state exactly: re-import adopts the existing page by slug without re-marking it, so the `'1'` count would drop by one and read as residue.
   - **If it was not imported**, run Import, confirm the showcase page renders, then run Remove and confirm it removes. Expect the `'1'`-valued count to return to its recorded value, except for the showcase page, which keeps its post but loses its marker. That is today's keep-the-page behaviour, so it adds no row. The kept page is still a leftover post, though. In setup, record whether a page with slug `starterkit-showcase` existed (`wp post list --post_type=page --name=starterkit-showcase --field=ID`). If it did not, and this run created it, delete it in teardown with `wp post delete <id> --force` and record that.

**Teardown** (lesson `fixture-isolation-for-round-trip-tests`, DB-seeding clause):

- Reactivate the recorded theme.
- Run `wp theme delete twentytwentyone` only if setup recorded it as not installed.
- If step 8 created the `starterkit-showcase` page (none existed at setup), run `wp post delete <id> --force` on it.
- Re-run the setup's `$wpdb` count by `meta_value`. It must match the recorded counts exactly; record both.
- `git status --porcelain -- site/web/app/themes/` is empty.

Any residue is a finding.

## Phase 4: Qualitative review

Run `git status` and `git diff`; Read each changed method in full. Assess:

- **Handlers**:
  - the nonce is sanitised and unslashed before `wp_verify_nonce`;
  - `manage_options` is checked before any service call;
  - every exit path redirects with `wp_safe_redirect` + `terminate()`;
  - the import-failure rollback calls both `remove(DemoDescriptor::starter())` and `uninstall()`;
  - removal reaches the demo page even when files were kept;
  - a `theme-mismatch` uninstall removes nothing and names the recorded theme;
  - `recordPageId()` is fed from `pageId(DemoDescriptor::starter())`, and nothing treats the installer's copy as authoritative;
  - nothing is echoed before the redirect.
- **Screens**: escaping at every output site; admin URLs via `admin_url()`/`add_query_arg()` escaped with `esc_url`; the `mode` routing arg sanitised and whitelisted; the checkbox unchecked by default and only rendered when offered; no Confirm button whenever blockers exist; the create-config form reused, not duplicated; every theme-match decision calls `StarterInstaller::manifestMatchesTheme()` (`rg -n 'themeDir' site/web/app/plugins/section-editor-kit/includes/AdminPages.php site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php` shows no hand-rolled comparison).
- **Showcase guard**: the showcase Import form is hidden while a starter install exists.
- **Kept-files path**: in the kept-files state (theme unconfigured, manifest present and matching), the empty state and the `already-installed` blocker link to the remove-mode screen. "View demo page" is gated on `pageId(DemoDescriptor::starter()) > 0`. Confirm both have tests.
- **Notices**: the new keys are whitelisted; payloads come from the per-user transient and are escaped.
- **Copy**: the confirmation copy is truthful against `plan()`/`manifest()`. It promises nothing the code does not do, and the page.php copy states that a backup is written and restored.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- the mechanical checks and the strings audit;
- the three bespoke checks;
- the eight-step browser matrix with absolute screenshot paths, the container `ls` and `stat` outputs, the before/after DB counts, and the active theme before and after;
- qualitative findings with `file:line`;
- the verdict.

The documentation step uses your matrix as the A2 and A4 evidence, so record exact observations, not summaries.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
