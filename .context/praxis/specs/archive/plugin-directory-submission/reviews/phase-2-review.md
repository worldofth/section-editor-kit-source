# Code Review: plugin-directory-submission - Phase 2: First-run install

## Summary

Phase 2 lets the free plugin demonstrate itself on a classic theme that has no SEK configuration. Five tasks, five commits (`f80f84cc`..`9b3ac54a`), 41 source files changed, +6250/-291 lines.

- **pds-2-1** bundles the self-contained starter tree (`starter/sek.yml`, two scoped `sek-starter-` classic sections, a flat `page.yaml`, `starter-demo.json`) and gives `ConfigLoader` an optional config-filename argument.
- **pds-2-2** flips the default render mode to `classic`. Both Sage themes opt in, and `starterkit-classic`'s redundant filter is gone. It adds `SectionRenderService::renderPage()`, the `sek_render_sections()` template tag (read through `$GLOBALS['sek_section_render_service']`), page-template-aware classic preview, and a Sage view-hierarchy fix. The maker-sanctioned in-task scope extension also landed: classic `.php` twins for four e2e fixtures and the `mass-migration-test` Blade fixture moved into `tests/e2e/fixtures`.
- **pds-2-3** adds `StarterInstaller`. Writes go only through `WP_Filesystem`, every target is realpath-contained and symlink-refused, the `page.php` edit is token-detected and backed up first, a failed write rolls back, and uninstall is hash-checked against a sha1 manifest.
- **pds-2-4** parameterises `DemoImporter` with `DemoDescriptor` (`showcase()` keeps marker `'1'` and its original options; `starter()` uses marker `'starter'`, the hero image only, no menu, and the page template).
- **pds-2-5** wires the admin flow: the empty-state card, the hidden `sek-starter-install` screen (install and remove modes), both `admin_post` handlers with a two-half import-failure rollback, read-only and block-theme degradation, 56 new `Strings` keys, and the A1/A2/A4 AVL flips.

The phase is coherent and the acceptance clause it owns is met. I re-ran the browser flow myself on `twentytwentyone`, and all five clauses of AC 3 are MET with enumerated domains (Appendix A). The full gate set is green:

- PHPUnit: free 782 tests, premium 317.
- Playwright: free 25 passed and 2 skipped; premium 33 passed.
- Plugin Check Pass S: exactly B004/B005/B043/B044.

My throwaway-theme spot-run confirmed the installer's safety properties: byte-identical theme after uninstall, byte-identical after rollback at five failure points, symlink refusal, and realpath containment through a symlinked theme dir.

There are no Critical or High findings. One Medium: the shipped page template's `OutputNotEscaped` annotation gives a reason that is not true. There are nine Lows: the three evaluator notes addressed to this review, plus small documentation, test-coverage and register items.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `SEK/includes/StarterInstaller.php` (new) | +862/-0 | PASS: containment, symlink refusal, TOCTOU re-plan, backup-verify, rollback and hash-checked uninstall all verified live (spot-run). L6: the backup is restored without an integrity check |
| `SEK/includes/AdminPages.php` | +395/-20 | WARN: the security surface is sound. L1, L2 and L3 are copy/naming polish (the three evaluator notes) |
| `SEK/includes/DemoContentHandler.php` | +299/-3 | PASS: nonce sanitised before verify, capability before any service call, every outcome redirects (`redirectWithNotice()` → `terminate()`), two-half rollback. L3 is the not-installed "removed" notice |
| `SEK/includes/SectionRenderService.php` | +274/-5 | PASS: `render()`/`renderSectionInstance()`/`descendFields()`/`renderSection()` are byte-identical to before the phase (token-hash). L4: `renderPage()` docblock deltas vs the theme loops |
| `SEK/includes/DemoImporter.php` | +178/-84 | PASS: every `deleteMarked*()`, the marked-page lookup and the attachment-reuse lookup filter on key AND value; `remapFields()`/`expandLeafValue()` are byte-identical |
| `SEK/includes/DemoDescriptor.php` (new) | +113/-0 | PASS: `showcase()` keeps `'1'`, `sek_demo_content_version` and `sek_demo_content_page_id` |
| `SEK/includes/PreviewController.php` | +104/-15 | PASS: the page-template slug is vetted (`.php`, no `..`, no leading `/` or `\`, NUL-free, `validate_file()===0`); Sage `page|single → singular → index` via `view()->exists()` |
| `SEK/includes/Strings.php` | +161/-3 | PASS: 56 keys, globally unique (164 in the free registry; no new collision with pro), a translators comment on every placeholder closure, single `%s` each |
| `SEK/includes/helpers.php` | +47/-0 | PASS: `sek_render_sections()` uses the explicit slot, with no accessor function |
| `SEK/includes/SectionRenderer.php` | +9/-6 | PASS: default `classic`; only the literal `'sage'` selects Blade |
| `SEK/includes/ConfigLoader.php` | +18/-2 | PASS: bare-filename-only config argument (path-like rejected, tested) |
| `SEK/section-editor-kit.php` | +12/-3 | PASS: slot, installer local, two hooks, chrome screen id (D1) |
| `SEK/starter/**` (7 new) | +296/-0 | WARN: M1 (page-template annotation reason); L7 (stray `;` in the hero CTA annotation) |
| `SEK/languages/section-editor-kit.pot` | +368/-108 | PASS: msgid-set diff +56 / -0 |
| `SEK/tests/*` (5 new, 5 edited) | +2918/-35 | PASS: renderMode tests renamed-and-flipped, 5 → 6 (+`returns_sage_when_filter_selects_sage`); `DemoImporterTest.php` and `DemoImporterClassicThemeTest.php` unchanged. L5: not-offered `page.php` variants |
| `themes/{sage,starterkit}/app/filters.php`, `themes/starterkit-classic/functions.php` | +10/-13 | PASS: opt-ins added, redundant classic filter removed |
| `tests/e2e/fixtures/blocks/*.php` (4 new), `mass-migration-test.blade.php` (moved), `tests/e2e/free/inactive-fields.spec.ts` | +150/-1 | PASS: maker-sanctioned scope extension (D5/D6) plus the D2 locator scoping; both Playwright projects green on their configured themes |
| `package.json` | +1/-1 | PASS: `lint:config` covers `starter/` |
| `spec.md` | +9/-5 | WARN: L8 (A3 `Validated When` cell) |
| `.context/praxis/diagrams/architecture/first-run-install-flow.md` (new) | +134 | PASS |

**Out-of-pipeline-commit sweep.** `git log --oneline f80f84cc~1..HEAD | rg -v '\[pds-'` printed one commit: `6a29138c [ce]: chore - Create task folders …`. It touched only `.context/` (`git show --name-only 6a29138c | rg -v '^\.context'` → exit 1), so it is pipeline scaffolding and needed no review. The same sweep over the source paths (`site tests docker package.json Makefile bin src`) returned exit 1. Per-repo sweeps: `docs-site` has no commits since 2026-10-02. `marketing-site`'s last commit is `1c50813` (2026-10-02 13:07), which predates the phase. No unreviewed phase material.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| PHP tests (`make test`) | PASS | exit 0. Free `Tests: 782, Assertions: 4452, Skipped: 1` (pre-existing skip); premium `OK (317 tests, 1659 assertions)` |
| `make check-pot` | PASS | exit 0; both `.pot` up to date |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test`) | PASS | 135 files / 2123 tests |
| Build (`build:free`, `build:premium`) | PASS | both exit 0; `main-D5rPvyjM.js` unchanged from Phase 1; `git status` clean afterwards |
| Playwright `spot-check-free` | PASS | `25 passed`, `2 skipped` (`--output=test-results/pds-2-review/free`); active theme `starterkit-classic` |
| Playwright `spot-check-premium` | PASS | `33 passed` (`--output=test-results/pds-2-review/premium`); run **after** free finished (lesson `playwright-concurrent-dispatch-shared-docker-race`); active theme `starterkit` |
| Plugin Check Pass S (third run) | PASS | verbatim `pcp-baseline.md` § 2 command: exactly `.phpunit.result.cache` hidden_files ERROR (B004), `phpunit.xml.dist` application_detected ERROR (B005), `readme.txt` outdated_tested_upto_header ERROR (B043), `.gitignore` hidden_files WARNING (B044) |
| Installer spot-run (throwaway theme, `wp eval-file`) | PASS | see Section 1 Observations and Appendix A |
| Browser re-run (free, `twentytwentyone`) | PASS | install, render, live preview, remove, read-only; state diff IDENTICAL before vs after (Appendix A) |

## What's Good

- **The installer's safety design holds under adversarial checks.** My spot-run on a throwaway theme under the container's temp dir:
  - `install(true)` then `uninstall()` returned a byte- and mode-identical tree.
  - A forced write failure at writes 1, 3, 7 (page template), 8 (backup) and 9 (`page.php`) left the tree identical every time, with no option left behind.
  - A symlinked `post-types` dir pointing outside threw before any write.
  - A theme dir reached through a symlink recorded and matched the realpath.

  `install()` recomputes `plan()` itself, so a stale confirmation screen cannot slip a write past a new blocker.
- **The `page.php` detector is genuinely token-based and fails closed.** It counts every spelling: case-insensitive `T_STRING`, qualified and relative names, and string-literal callbacks. It then requires an exact-case, statement-initial, argument-less call, and re-parses the result, so even a `?:`-preceded call that passes the statement-start test is rejected.
- **`renderPage()` is a documented fork, not a silent one.** The callsite comment states the visited-set delta from `descendFields()` and why. The walker recurses `tabs` → `tab` and finds instances by discriminator. All four pre-existing render functions are byte-identical to before the phase.
- **Marker-value scoping is complete.** Every destructive or adopting query filters on key and value, cross-demo isolation is tested in both removal orders, and the showcase's back-compat surface (`'1'`, both option names, `DemoImporterTest.php` untouched) is intact.
- **The default flip left no residue.** Both sweeps reconcile with pds-2-2's Step 7 table (Appendix B context). The renderMode test file was renamed and flipped, not deleted (5 → 6).
- **The import-failure rollback is symmetric.** The importer removes the starter-marked entities and then the installer removes the files, and the `filesystem-init-failed` stop rule (D2) prevents a configured theme with no demo page.
- **The pds-2-2 scope extension paid off.** Classic e2e twins mean the free site now exercises the plain-PHP branch it actually runs. Fixing the Sage preview in the plugin rather than adding a theme `single.blade.php` was the right layer.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1. The shipped page template's `OutputNotEscaped` annotation states a false reason.**
- **Where:** `site/web/app/plugins/section-editor-kit/starter/page-templates/sek-starter-template.php:21`.
- **What it says:** `// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- section templates escape every field at output; sek_render_sections() returns their assembled HTML`.
- **Why it is false:** the starter's own section templates deliberately do **not** escape their text fields at output. Every `sek_text()` sink in `sek-hero.php` and `sek-feature-highlights.php` is raw and annotated "neutralised at save time by SectionDataSanitizer … the same trust model as post content". `sek_render_sections()` also renders whatever theme templates the active config names, not only the starter's.
- **What is correct:** the line is on the reported line, names the reported sniff and is honoured (Pass S clean).
- **Why it matters:** this file ships in the plugin and is written into user themes. A wp.org reviewer reading an annotation whose claim is contradicted two files away is exactly the scrutiny the annotation discipline exists to avoid (A6; lesson `prefer-escaping-fix-over-annotation`). The pds-2-3 session also paraphrased the reason as "assembled section HTML contains scoped `<style>`", so the reason was never pinned.
- **Fix:** reword the reason to the real trust model, for example: `-- assembled section HTML from the theme's section templates (each escapes or save-time-sanitises its own fields per the SectionDataSanitizer trust model, as for post content); escaping here would destroy the markup`. Re-run Pass S to confirm it is still honoured.

### Low (L)

**L1. The blocked install screen still promises the changes it then withdraws.** (Disposition (b) of `session-012.md:74`.)
- **Where:** `AdminPages::renderStarterInstallScreen()`, `includes/AdminPages.php:1195-1205`. The method prints the `starterInstallIntro` ("Installing the demo makes these changes to the theme …:") and the full item list before checking `$plan['blockers']`.
- **Reproduced:** my read-only run (`rv-07-read-only-degradation.png`) shows all 8 items above "The demo cannot be installed into this theme:".
- **Fix:** when `blockers` is non-empty, render the blockers notice and the manual setup only. If the list should stay as context, introduce it with a conditional sentence ("The install would make these changes …"). Flip the source token to `(closed: phase-2-review)` in the same wave.

**L2. The install and remove screens name different themes under a child theme.** (Disposition (b) of `session-012.md:75`.)
- **Install:** the install intro names `themeDisplayName(get_template())` (`AdminPages.php:1195`), the parent, which is also where the files go.
- **Remove:** the remove intro (`:1262`), `starterRemoveOtherTheme`, `starterBlockerAlreadyInstalledOtherTheme` and `DemoContentHandler::renderStarterNotice()`'s mismatch notice all name `manifest['stylesheet']`, which `install()` records as `get_stylesheet()` (the child).
- **Effect:** a child-theme user installs into "Parent" and is asked to remove from "Child". Under a `sek/theme_directory` filter, neither name is the target directory. `themeDisplayName()` is also duplicated verbatim in `AdminPages.php:1455` and `DemoContentHandler.php:456`.
- **Fix:** record the target theme's slug or display name in the manifest at install time, derived once from the installer's target dir. Have both screens and the notices read that value through one shared helper, and delete the duplicate. Flip the source token when it lands.

**L3. Remove mode has the wrong tab title, and a no-manifest POST reports "removed".** (Disposition (b) of `session-012.md:76`.)
- **Tab title:** `admin.php?page=sek-starter-install&mode=remove` has the browser title "Install demo sections" (verified: `agent-browser get title`), because one page title is registered for both modes (`AdminPages.php:111-112`).
- **Notice:** `handleRemoveStarter()` treats `not-installed` as "proceed to `remove(starter)`" (deliberate, to clean orphans), then always redirects to `starter_removed`, whose notice says the files, page and image were removed even when nothing existed. Reachable only by a hand-crafted POST, so there is no data-loss path.
- **Fix:** set the remove-mode title through the `admin_title` filter, keyed on the screen id and `mode=remove`. For `not-installed`, choose the notice from the `remove()` result: when nothing was deleted, redirect to a "nothing to remove" notice that reuses the existing `starterNothingInstalled` string. Flip the source token.

**L4. The `renderPage()` docblock claims to reproduce the theme loops but does not state three deltas.**
- **Where:** `SectionRenderService.php:156-191` says "This method reproduces their output". Appendix B finds three divergences that are documented only relative to `descendFields()` (`:502-504`), not relative to the theme loops the docblock names as the reference contract.
- **Orphan instances:** an instance whose handle is no longer in the field config is skipped, where both theme loops render it from its stored `templatePath`.
- **`templatePath` precedence:** the config-derived `templatePath` wins over the instance's stored one, where the theme loops use only the stored one.
- **Error text:** a disallowed or empty path gives the loops' "Template … not found or disallowed" text. An allowed path with no file gives "Template render failed: Unresolvable classic template path …" (via `callView()`), where the loops print the not-found text.
- **Fix:** add these as stated deltas with their reason (config-is-truth, matching the REST/Yoast walker) to the docblock's contract list. The behaviour is defensible and needs no code change.

**L5. Five `page.php` "not offered" branches lack PHPUnit coverage.**
- **Already covered:** `StarterInstallerTest::notOfferedPagePhpProvider()` (`:334`) covers zero, two, arguments, method, callback string, fully qualified, echoed, static and syntax error, plus the existing-backup test.
- **Missing:** branches that `editPagePhpSource()`/`editedPagePhp()` document but no test exercises:
  - a symlinked `page.php`;
  - a wrong-case call (`The_Content();`, counted then rejected on exact case);
  - qualified and relative names (`Foo\the_content();`, `namespace\the_content();`);
  - a function declaration.
- **Spot-run:** all five returned "not offered", and two positive controls ("one call plus a commented copy", "call inside an alt-syntax `if:`") returned OFFERED. The behaviour is right; the regression net is not.
- **Fix:** add the four source variants to the provider and one symlink test, which skips if `symlink()` is unavailable.

**L6. `page.php` is restored from the backup without checking the backup's bytes.**
- **Where:** `StarterInstaller::uninstall()` (`:345-360`) hash-checks that `page.php` still equals the edited bytes, then writes whatever `page.php.sek-backup` currently holds.
- **Gap:** `install()` verifies the backup when it writes it (`:210`), but the manifest records no sha1 of the original. A backup edited or truncated after install (an editor's autosave, a partial deploy) would therefore be restored into `page.php` silently.
- **Fix:** record `originalSha1` in `manifest['pagePhp']` at install. In `uninstall()`, restore only when the backup's sha1 matches it; otherwise take the existing "leave both and report" branch. Add one test. Manifests written before the fix carry no `originalSha1`; treat that as "unverified, restore as today" only if back-compat matters, since no install exists in the wild yet.

**L7. The hero CTA annotation carries a stray `;`.**
- **Where:** `starter/sections/sek-hero.php:79` ends its annotation with `…the same trust model as post content; ?>`.
- **Origin:** this is the leftover the pds-2-1 generator reflection describes (the regex that "left a stray ';' inside an annotation comment"). Session-008 records it as fixed, but one copy remains.
- **Fix:** delete the `;`, and verify Pass S is unchanged.

**L8. AVL A3's `Validated When` cell still names Phase 2.**
- **Where:** `spec.md:60`.
- **Problem:** the cell reads `Phase 2 (pds-2-5) — deferred, not forgotten`, while the row's own method and outcome say the validating step is the wp.org human review in pds-6-3. A Pending row that names the current phase as its validating phase is the exact pattern the AVL checkpoint flags. The deferral itself is legitimate, because no live-browser evidence exists, so this is a cell retarget, not a missed flip.
- **Fix:** set `Validated When` to `Phase 6 (pds-6-3); Phase 2 evidence PHPUnit-only (pds-2-3, pds-2-5)`.

**L9. One pds-2-2 coordination note is addressed to a task that never owned it.**
- **Where:** `progress/session-009.md:76` reads `COORDINATION-NOTE (open): [pds-2-2] pds-2-3 — theme-facing API requirement: sek_render_sections() template tag needs a docs page …`.
- **Problem:** pds-2-3 (`StarterInstaller`) never owned the docs site, ran without seeing the note, and passed. The note's own deferral says "nested docs-site repo". pds-2-2's manifest planned "two to docs-site", and the documentation step mislabelled one of them.
- **Fix:** re-address the owner to `[pds-2-2 → docs-site]`, keeping the body verbatim, so the next sweep routes it correctly. The same edit can bring the other four `session-009.md` tokens to the `[origin → owner]` shape the rest of the register uses.

### Observations (no action)

- **Installer spot-run, full results** (throwaway theme under `sys_get_temp_dir()`, `wp eval-file` in `sek_free_php_cli`, no committed theme touched, option absent before and after):
  - `plan()` gave 9 items with `pagePhpEditOffered: true`.
  - `install(true)` added exactly 7 files, 2 dirs and `page.php.sek-backup`, and changed only `page.php`. The backup equals the original. Replacing `PAGE_PHP_REPLACEMENT` back reproduces the original byte-for-byte, and the manifest sha1s match disk.
  - The second `plan()` listed 7× `target-exists`, 2× `config-dir-occupied` and `already-installed`.
  - `uninstall()` deleted 10 entries, restored `page.php`, and removed the option. The theme was **byte-identical**.
  - Rollback at writes 1, 3, 7, 8 and 9 left the theme identical with no option.
  - The symlinked `post-types` was refused with "goes through a symlink", writing nothing inside or outside.
  - The symlinked theme dir recorded the realpath and round-tripped identical.
- **Writes only via `$wp_filesystem`.** Every write, mkdir, delete and rmdir goes through `put_contents`/`mkdir`/`delete`/`rmdir` on the `WP_Filesystem` instance. The only direct filesystem calls are reads (`file_get_contents($page)` in `editedPagePhp()`, `is_file`, `scandir`), which Pass S accepts. `get_filesystem_method()` writes and deletes core's own probe file, and leaves nothing behind (spot-run snapshot identical).
- **Admin security, verified on both handlers and the screen:**
  - `wp_verify_nonce(sanitize_text_field(wp_unslash(...)))`, then `current_user_can('manage_options')`, before any service call.
  - Every service outcome ends in `redirectWithNotice()` → `exit`; nonce and capability failures `wp_die` (the existing handlers' idiom).
  - The `mode` arg is `sanitize_key()`'d and only `'remove'` changes the branch.
  - No Confirm form is rendered while `blockers` is non-empty.
  - The showcase Import form is hidden while `isInstalled()`.
  - All output is escaped at the echo: `esc_html`, `esc_attr`, `esc_url`. A `RuntimeException` message is `esc_html`'d at the throw and again at the echo, and `esc_html` does not double-encode.
- **The read-only degradation offers a form that cannot succeed there.** The "existing instructions" are the create-config form, which also writes `.sek.yml` and would fail on a read-only theme, and its default directory values are Sage-shaped (`resources/views/blocks`). This matches the spec wording ("degrades to the existing instructions") and predates the phase; noted for the human, not a finding.
- **Hero CTA copy.** The CTA reads "Open the editor" but links to `#sek-features`. This is an A4 aesthetic matter, listed under the sign-off points.
- **CSS-context output in the starter `<style>` blocks** (`esc_html` inside `padding-block:`) is safe, because `SectionDataSanitizer` constrains `block-padding` `start`/`end` to a CSS-length grammar (`SectionDataSanitizer.php:90`, `:311`, `:357`).
- **The spec's Implementation Phases table** still shows Phases 1 and 2 as `pending`. Phase 1's review left it the same way, and `tasks/index.yaml` carries the live phase state, so this is consistent with the spec's established convention.
- **Coordination-note register.** These are recorded under Process Observations so that "fix all" stays equal to the numbered list.

### Process Observations

**Coordination-note sweep** (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`), each note's disposition as found:

| Note (source) | Disposition |
|---|---|
| `[pds-2-5 → pds-2-review]` blocked-screen intro/list (`session-012.md:74`) | (b) routed as **L1**; the review-fix flips it to `(closed: phase-2-review)` |
| `[pds-2-5 → pds-2-review]` theme name, `get_template()` vs target (`session-012.md:75`) | (b) routed as **L2**; the review-fix flips it |
| `[pds-2-5 → pds-2-review]` remove-mode title / no-manifest POST (`session-012.md:76`) | (b) routed as **L3**; the review-fix flips it |
| `[pds-2-2]` `render-pipeline.mdx:60-61` stale default (`session-009.md:72`) | (c) re-carried. Re-verified still stale (`:61` reads "default `'sage'`"); the owner is the nested docs-site repo. Scheduling is a sign-off point |
| `[pds-2-2]` `manifest.yaml:483` stale fixture path (`session-009.md:74`) | (c) re-carried. Re-verified (`:483` cites the old Sage path); a comment-only docs-site reference |
| `[pds-2-2]` template-tag docs page (`session-009.md:76`) | (c) re-carried as a docs-site item. `rg -l sek_render_sections docs-site/src` → exit 1 (no page). Its owner tag is wrong, routed as **L9** |
| `[pds-2-2]` pds-6-4 starter-kit ZIP must carry the `sek/render_mode` opt-in (`session-009.md:78`) | (c) re-carried to pds-6-4 (not yet run) |
| `[pds-2-2]` pds-6-2 prefix inventory gains `sek_render_sections()` (`session-009.md:80`) | (c) re-carried to pds-6-2 |
| `[pds-2-5 → docs-site]` first-run install docs page (`session-012.md:72`) | (c) re-carried; nested docs-site repo |
| `[pds-2-5 → pds-6-3]` A3 `page.php` edit is PHPUnit-only (`session-012.md:73`) | (c) re-carried to pds-6-3 (human review) |
| `[pds-2-3 → pds-2-5]` (`session-010.md:95`), `[pds-2-4 → pds-2-5]` (`session-011.md:78`) | Found already `(closed: pds-2-5)`. Resolution verified in code: `handleInstallStarter()` catches `\Throwable`, calls `recordPageId()`, removes via `uninstall()` then `remove(starter)`, and the showcase guard is present |
| Phase 1: `[pds-1-1 → pds-3-1]` (`session-001.md:102`), `[pds-1-1 → pds-4-2]` (`:104`), `[pds-1-2 → pds-3-1]` (`session-002.md:82`), `[pds-1-2 → pds-3-2]` ×2 (`:84`, `:86`), `[pds-1-4 → pds-5-2 / A6]` (`session-004.md:108`), `[ms-6-2]` (`spec.md:171`, live copy in marketing-site `session-028.md`), `[pds-1-review → pds-6-2]` (`session-007.md:84`) | (c) re-carried untouched; all eight owners are later phases. Phase 2 made no `.map`, packaging, readme or runbook change, so none was resolved in phase |

No `pds-2-1`-origin token exists (its downstream hand-offs were prose, as session-011 notes). The `session-005.md`/`session-007.md` duplicates of the Phase 1 notes are numbered-list re-carries, not separate notes.

**AVL terminal-state checkpoint.** Phase 2 is the `Validated When` target of A1–A4:
- **A1:** reads exactly `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`, with substantive method and outcome cells. Terminal.
- **A2:** `Confirmed`, with the matrix steps and screenshots cited. Terminal; my browser re-run reproduces its evidence.
- **A4:** `Confirmed`. Its outcome explicitly reserves the aesthetic judgement for the maker (sign-off point). Terminal.
- **A3:** `Pending`, with the deferral to pds-6-3 written into the method and outcome. Legitimate, because no live evidence exists, but the `Validated When` cell is mis-targeted (**L8**).
- **A5–A7:** unchanged (`Pending`, `-`), as expected.

#### Common Friction Points

1. **A bare `document.querySelector('iframe')` resolves to the TinyMCE frame.** This hit the pds-2-2 evaluator ("first probe falsely showed 0 sections") and the pds-2-5 evaluator ("made the live preview look broken for one round"). The `agent-browser` skill already documents the WYSIWYG-exclusion filter, but `commands.json` → `browser-testing.sek-preview-payload-capture.snippet` still uses the bare selector, and that is what evaluators copy.
2. **Plugin Check `--format=strict-json` output shape** (a bare array behind a wp-cli preamble) was mis-parsed by the pds-2-2 evaluator, the pds-2-3 generator and the pds-2-3 evaluator.
3. **The zsh `=====` separator hazard** recurred for the pds-2-1 evaluator, the pds-2-2 generator and the pds-2-5 generator, even though `generator/general.md` § Shell (zsh) hazards already names it in negative form.
4. **There is no host PHP and no `rg` in the containers.** This affected the pds-2-2 generator (`php -l`), the pds-2-4 generator (`php -l`) and the pds-2-5 generator (`rg` in php-cli). I hit it too, for the token-hash function comparison.
5. **Large template reads overflowed the output cap**: the pds-2-2, pds-2-3 and pds-2-5 generators, and the pds-2-5 documentation step.

#### Effective Patterns

- **State-bracketed live installs.** pds-2-5's evaluator snapshotted the active theme, marker-value counts, options and page/attachment totals, and diffed before and after. I reused the shape and got a one-line `STATE-IDENTICAL` proof.
- **Mutation non-vacuity checks**, restored with `cmp`: pds-2-3 relaxed the hit count and disabled the `is_link` refusal; pds-2-5 skipped the rollback `remove()` and forced the Import form back on. Both proved the new tests bite.
- **Python heredoc edits with assert-on-count** landed first time in pds-2-2 and pds-2-4.
- **Evaluator-only full-matrix browser testing** (pds-2-5) reached branches the generator smoke pass left alone: read-only, block theme, live preview.

#### Prompt Improvement Recommendations

These are carried into Section 3 as Recommendations 1–4: the iframe selector in `commands.json`, the strict-json shape note in `pcp-baseline.md`, positive-form shell hazards in `general.md`, and a stash-free baseline in `php-evaluator.md`. Evidence for each is the reflections cited in the friction list above.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (session) | Code evidence | Verdict |
|---|---|---|---|---|
| pds-2-1 | `fixture-isolation-for-round-trip-tests`, `spec-trajectory-decisions-in-spec-durable-records` | both, plus `sweep-table-in-handoff`, `handoff-runtime-read`, `test-failures-never-out-of-scope` (session-008) | `StarterSourceRenderTest` reads the committed tree read-only, uses a metadata-only attachment and removes its filters in `tearDown()`; the `sek.yml` decision is in `spec.md:89` | Confirmed |
| pds-2-2 | `section-callsites-…-recursive-descent`, `refactors-replace`, `playwright-concurrent-dispatch-…`, `sweep-table-in-handoff`, `handoff-runtime-read`, `plugin-main-file-is-not-global-scope`, `fixture-isolation-…` | all seven (session-009) | `descendPageFields()` discriminator walk with the callsite delta comment; old default and classic filter deleted, no shim; nine sequential Playwright runs; Step 7 table; explicit `$GLOBALS` slot set inside `sek_bootstrap()`; `TemplateTagTest` writes only under `get_temp_dir()` | Confirmed. The recursive-descent lesson was **effective**: it is why the page walker is discriminator-driven, not a hard-coded `page_tabs.content_tab.content` path like `page.php` |
| pds-2-3 | `fixture-isolation-…`, `handoff-runtime-read` | both, plus `test-failures-…`, `fix-all-errors` (session-010) | every test builds `get_temp_dir()/sek-starter-installer-test-<uniqid>`; `ConfigFileManager::validatePath` mirrored in `targetPath()` | Confirmed |
| pds-2-4 | `section-callsites-…`, `mirror-canonical-persistence-write-not-post-coupled-saver`, `handoff-runtime-read` | all three (session-011) | `remapFields()` byte-identical (token-hash); one `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode(...)))`; docblock cites `PostMeta::save()` by identifier | Confirmed |
| pds-2-5 | `fixture-isolation-…`, `host-vs-container-path-discipline`, `config-enablement`, `flip-avl-row-at-validating-phase-not-closure`, `handoff-runtime-read`, `plugin-main-file-is-not-global-scope` | all six (session-012) | throwaway installer dirs in both test files; container-side `ls`; `twentytwentyone` recorded absent, installed, then deleted; A1/A2/A4 flipped in the same task; installer is a bootstrap local | Confirmed. `flip-avl-row-…` was **effective** (three rows terminal in-phase). One residual: A3's `Validated When` cell (L8) |

**Non-prescribed lessons.** `prefer-escaping-fix-over-annotation` / `phpcs-ignore-on-the-reported-line` were not prescribed to pds-2-3, and its one new annotation is on the right line but carries an untrue reason (M1). Placement was verified by the tool; the reason was verified by nobody. No other non-prescribed lesson is contradicted by the diff.

### Suggested Actions

1. **Sharpen `prefer-escaping-fix-over-annotation` with a reason-audit clause** (or add it to `phpcs-ignore-on-the-reported-line`).
   - **Clause:** "An annotation's reason must be true of every value that can reach the sink, including values produced by a delegated renderer; Plugin Check verifies placement, never the reason. Before writing 'escaped at output', read the callee's sinks."
   - **Rationale:** M1. Pass S passed on a false reason, and the generator, the evaluator and the documentation step each restated a different reason.
2. **Sharpen `section-callsites-must-mirror-reconciliations-recursive-descent` with the narrower-visited-set facet** (task-creation candidate, endorsed).
   - **Facet:** "A *render* walk must recurse the same discriminators but STOP at each instance boundary (the instance template renders its own nested sections); the content-extraction walk visits the superset. State the visited-set delta at the callsite."
   - **Evidence:** `descendPageFields()` (pds-2-2). `TemplateTagTest` pins render-once (`renderPage`) against render-twice (`render()`).
3. **New platform lesson, or a note in an existing WordPress lesson: `wp_insert_post`'s `page_template` argument** (task-creation candidate, endorsed).
   - **Content:** the argument is validated against the active theme's template list, so a template written in the same request is rejected; set `_wp_page_template` with `update_post_meta`.
   - **Evidence:** `DemoImporter::import()` comment at the `pageTemplate` branch (pds-2-4). Weight 2, category platform.
4. **Sharpen `mirror-canonical-persistence-write-not-post-coupled-saver`: cite the mirrored write by identifier, not by line number** (task-creation candidate, endorsed). pds-2-4 replaced a "`PostMeta::save()` line 47" citation that had drifted to around L86/L116.
5. **Planning-time delegate-target contract reading: route it as a create-plan verification step (Section 3, Recommendation 6), not a lesson.** Three of five tasks needed a maker decision at task creation (`render()` vs `renderPage()`, `.sek.yml` vs `hidden_files`, marker key vs value). The fix is a plan-template checklist item, which is cheaper than a lesson every task must read.
6. **Weights.**
   - Keep `fixture-isolation-for-round-trip-tests` at 5 and `section-callsites-…` at 5: both were decisive this phase.
   - Increase `playwright-concurrent-dispatch-shared-docker-race` from 2 to 3: pds-2-2's root-causing ran nine Playwright runs, and every one had to be sequential to be trustworthy. This review's two runs were sequential too.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **pds-2-1** (`generator/general.md` + `evaluator/php-evaluator.md`).
  - *Prompt effectiveness:* high. The tree, the scoped CSS and the self-containment sweep all landed as intended.
  - *Prompt issues:* the prompt did not say Plugin Check flags `<?= ?>`, so D1 (long echo tags) was found at fix time. The four "post-review (fix all)" rounds at task creation were all about annotation and output-policy wording, yet the shipped hero annotation still kept a stray `;` (L7).
  - *Template usage:* matched.
  - *Validations:* adding `check-pot` was right.
- **pds-2-2** (`generator/refactor.md` backbone + `evaluator/prompt.md` Playwright-Dispatch Variant).
  - *Prompt effectiveness:* high for the flip and `renderPage()`.
  - *Prompt issues:* the prompt did not state the expected active theme per Docker site or the environment-caused Playwright reds. That cost nine Playwright runs and a second iteration, and led to the maker-sanctioned scope extension (D5–D7).
  - *Template usage:* the refactor backbone fitted the default flip well; the anchored reader sweep reconciles exactly with my re-run.
  - *Validations:* correct. The sequential-Playwright variant prevented a race.
- **pds-2-3** (`general.md` + `php-evaluator.md`).
  - *Prompt effectiveness:* very high. The generator exceeded the prompt on path safety (D1/D2) for the right reasons.
  - *Prompt issues:* the prompt's sweep was write-function-based and had no check on annotation **reasons**, so M1 passed.
  - *Validations:* the bespoke `WP_Filesystem`-only sweep and branch-coverage diff were exactly right. A not-offered-variant enumeration check would have caught L5.
- **pds-2-4** (`general.md` + `php-evaluator.md`).
  - *Prompt effectiveness:* high. The regression-net-unchanged diff, the single-write count and the byte-identical `remapFields()` were all checkable and all held.
  - *Prompt issues:* none material.
- **pds-2-5** (`general.md` + `php-evaluator.md`; generator smoke pass, evaluator full matrix).
  - *Prompt effectiveness:* high. The eight-step matrix with a state bracket is the best browser evidence this spec has produced.
  - *Prompt issues:* the evaluator prompt did not name the preview-iframe selector (friction 1). The three qualitative notes went to this review as coordination notes rather than being fixed in task. That was a reasonable call for copy polish, but it sends small fixes through a heavier path.
  - *Validations:* correct and complete.

**Cross-task pattern.** Every Phase 2 task went through 2–5 "post-review (fix all)" rounds at task creation, as listed in each manifest's `customisations`. Many corrected plan statements that a live-contract read would have caught at planning time (Recommendation 6).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-2-1 | `templates/base/standard-pipeline.yaml` (general / php-evaluator / deviation) | 11 (1 maker decision, 4 post-review rounds) | D1 long-form echo tags (Pass S); D2 two extra tests |
| pds-2-2 | `templates/base/standard-pipeline.yaml` (refactor / evaluator prompt / deviation) | 10 (3 maker decisions, 2 post-review rounds) | 2 generator iterations; D1–D4 (iteration 1), D5–D7 maker-sanctioned (iteration 2) |
| pds-2-3 | `templates/base/standard-pipeline.yaml` (general / php-evaluator / deviation) | 10 (maker design calls, 3 post-review rounds) | D1–D3 stricter-than-prompt safety and return shapes |
| pds-2-4 | `templates/base/standard-pipeline.yaml` (general / php-evaluator / deviation) | 10 (2 maker decisions, 4 post-review rounds) | D1 generic error message; D2 `pages` key |
| pds-2-5 | `templates/base/standard-pipeline.yaml` (general / php-evaluator / deviation; doc model raised to sonnet) | 12 (5 post-review rounds) | D1 chrome screen id; D2 stop on `filesystem-init-failed`; D3 extra tests and items |

### Pattern Observations

- **Customisation candidates.**
  - "Maker decision at task creation" appears in 4 of 5 manifests, and "post-review (fix all)" rounds in 5 of 5. The plan template lacks a delegate-target contract read (Recommendation 6).
  - "Context delivery: Mode B" is restated in 5 of 5 manifests. It is now this spec's house style and could become the default rather than a customisation.
- **Context removal candidates.** None. Mode B (runtime-read lists) was used throughout, and every reflection cites its predecessor reads as load-bearing.
- **Optional step candidates.** None. No step was skipped.
- **Handoff format candidates.**
  - The documentation step's coordination-note owner field was free-text: `session-009.md:76` addressed a docs-site item to `pds-2-3` (L9).
  - The `deviation.md` Step 3b register should require the owner to be a not-yet-run task id or a named nested repo (Recommendation 7).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` § `browser-testing.sek-preview-payload-capture` (`snippet`), mirrored in `templates/evaluator/php-evaluator.md` § `## Phase 2: Browser Testing (Conditional)` → `### Patterns`
- **Change**: Replace `document.querySelector('iframe')` with `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))`, the filter the agent-browser skill already documents, and add one line explaining why (TinyMCE mounts its own iframe).
- **Evidence**: The pds-2-2 evaluator ("first probe falsely showed 0 sections") and the pds-2-5 evaluator ("made the live preview look broken for one round") both copied the bare selector. This review used the filtered form and resolved the preview iframe first time.
- **Rationale**: The canonical snippet is what evaluators paste. Fixing it at the source removes a recurring false-negative on any page with a wysiwyg field.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § `## 2. Command lines`
- **Change**: Add: "`make wp-cli` prints a short preamble, then `--format=strict-json` prints ONE bare JSON array of `{file,line,column,type,code,message,docs}` objects. Extract it with `rg -o '\"file\":…'` or by slicing from the first `[`."
- **Evidence**: The pds-2-2 evaluator, pds-2-3 generator and pds-2-3 evaluator each mis-parsed it once.
- **Rationale**: Phases 3–5 run Pass S again, and pds-5-2 runs it against the packaged artifact.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/generator/general.md` § `### Shell (zsh) hazards`
- **Change**: Rewrite the `=====` bullet in positive form: "Label output sections with `echo '--- <name>'` (a leading word, not `=`)." Add two bullets:
  - "There is no host `php`: lint with `docker exec sek_free_php_cli php -l <file>`."
  - "`rg` is not installed in the containers: run rg on the host against the bind-mounted tree, or use `grep` inside the container."
- **Evidence**: `=====` recurred in the pds-2-1 evaluator, the pds-2-2 generator and the pds-2-5 generator despite the existing negative-form bullet. `php -l` failed in the pds-2-2 and pds-2-4 generators; `rg` was absent in the pds-2-5 generator.
- **Rationale**: Negative-form instructions keep regressing (user memory `feedback_negative_instructions_need_positive_form`). Giving the replacement action removes the guess.

**Recommendation 4** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/php-evaluator.md` § `### Baseline-Failure Triage (Stash-Test Pattern — Diagnostic Only)`
- **Change**: Replace steps 1/4 (`git stash` / `git stash pop`) with a patch round-trip: `git diff > <scratch>/wt.patch && git apply -R <scratch>/wt.patch`, run the check, `git apply <scratch>/wt.patch`, with untracked files backed up separately. State "never `git stash -u` in this repo".
- **Evidence**: The pds-2-2 generator's `git stash push -u` aborted partway on root-owned `docker/{mysql,nginx,php}` bind-mount dirs and lost track of an untracked test file; recovery needed a pre-saved diff. This review's own instructions forbid `git stash -u` for the same reason.
- **Rationale**: Root-owned untracked dirs are a permanent property of this repo, so the stash pattern is unsafe here.

**Recommendation 5** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/php-evaluator.md` § `## Phase 2: Browser Testing (Conditional)` → new `### State-Bracketed Live Installs`
- **Change**: Codify the pds-2-5 pattern (task-creation candidate, endorsed):
  - Before: record the active theme, theme presence, file permissions, marker counts by meta value (post/term/user), the relevant options, and page and attachment totals.
  - Act only on an auto-ignored theme installed for the test, never a committed theme.
  - After: restore exactly, and `diff` the two state dumps to `IDENTICAL`.
  - Also provide the frozen-tool-baseline carry check as a named snippet: "Plugin Check Pass S must equal exactly the owned rows", with the verbatim command and row list.
- **Evidence**: pds-2-5's matrix and teardown, my own re-run (`STATE-IDENTICAL` and `THEME-IDENTICAL`), and every Phase 2 evaluator restating the Pass S carry check by hand.
- **Rationale**: Theme-writing flows remain in Phases 4–5 (screenshots, the packaged-artifact Plugin Check). A reusable bracket prevents residue across sites shared by many tasks.

**Recommendation 6** (priority: medium)
- **Template**: `.frameworks/praxis/routes/create-plan/SKILL.md` § `## Process` (as a numbered step), cross-referenced from § `## NO_PRIOR_KNOWLEDGE_TEST`
- **Change**: Add a "delegate-target contract read". For every plan line that says "delegate to X", "reuse mechanism Y" or "scope by Z", read X/Y/Z's live contract (signature, visited set, side effects, Plugin Check category constraints) and record a one-line confirmation or correction in the plan.
- **Evidence**: The maker decisions at task creation in pds-2-1 (`.sek.yml` vs `hidden_files`), pds-2-2 (`render()` double-renders nested instances; no accessor) and pds-2-4 (marker key vs value), plus 2–5 post-review rounds per task.
- **Rationale**: Moving the correction to plan time removes most task-creation churn.

**Recommendation 7** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § `### Step 3b: Coordination-Note Carry-Forward Register (Conditional)`
- **Change**: Require the token shape `[<origin> → <owner>]`, where `<owner>` is a not-yet-run task id, a phase review, or a named nested repo (`docs-site`, `marketing-site`). Add a self-check that the owner has not already passed in `tasks/index.yaml`.
- **Evidence**: `session-009.md:72-80` used `[pds-2-2] <owner> —` and addressed a docs-site item to the already-scheduled pds-2-3 (L9). `session-012.md` used the arrow form correctly.
- **Rationale**: A note addressed to a task that never reads it is silently orphaned until a phase review catches it.

---

## Phase 2-Specific Analyses

### Appendix A — First-Run Acceptance Closure

**Environment:** the free site. Before: active theme `starterkit-classic`, `twentytwentyone` absent, `twentytwentyfive` present (left as found). The pre-phase state dump (`state.php` via `wp eval-file`):
- postmeta `_sek_demo_content`: `'1'` = 16;
- termmeta `'1'` = 4;
- usermeta `'1'` = 1;
- `sek_starter_install`, `sek_starter_demo_version` and `sek_starter_demo_page_id` ABSENT;
- showcase options `1` / `4`;
- pages 10, attachments 12.

`twentytwentyone` was installed and activated as `www-data` (`docker compose exec -u www-data … wp theme install twentytwentyone --activate`, mode 755). Its tree was hashed inside the container: 242 lines of `sha1sum` plus the dir list. Screenshots are in `tasks/pds-2-review/handoffs/screenshots/` (`rv-01` … `rv-07`), captured at 1280×900 with `agent-browser screenshot --full <absolute-path>`.

| Clause | Verdict | Domain, command and count |
|---|---|---|
| (a) The confirmation screen itemises **every** change | **MET** | **Domain:** `plan()['items']` for the live target, `wp eval '… new \SEK\StarterInstaller(apply_filters("sek/theme_directory", get_template_directory()), SEK_PLUGIN_DIR."starter") … plan()'` → 8 items (`.sek.yml`, 4 section files, `post-types/page.yaml`, `sek-starter-template.php`, demo content), `pagePhpEditOffered:false`, blockers `[]`. **Screen:** `[...document.querySelectorAll('.sek-starter-plan li')]` → the same 8, in the same order (`rv-02`); no `page.php` checkbox; Confirm present. **Against the actual change set** (clause b): every written file is itemised. The two created dirs are implicit in the itemised paths, and the plugin's own options are bookkeeping, not theme changes. 8/8 |
| (b) Confirming writes the config, templates and render invocation, and creates the demo page and media | **MET** | Redirect `notice=starter_installed`. **Theme diff:** `diff t21-before.txt t21-installed.txt` → exactly +7 files (`.sek.yml`, 4 under `sections/`, `post-types/page.yaml`, `sek-starter-template.php`) and +2 dirs, 0 modified, 0 removed. Manifest sha1s match. **DB:** postmeta `'starter'` = 2 (page 127 + 1 attachment), pages 10→11, attachments 12→13, `sek_starter_demo_page_id` = 127, manifest `pageId` 127. Showcase counts unchanged (`'1'` = 16/4/1) |
| (c) The two sections render on the front end | **MET** | `/sek-starter-demo/`: body classes `page-template-sek-starter-template(-php)`; 1 `[data-sek-sections]`; roots `SECTION.sek-starter-hero`, `SECTION.sek-starter-features`; 0 `.sek-preview-error`; 0 `[data-section-id]` (live); hero `naturalWidth` 1280 (`rv-04`). **Live preview through the assigned template:** the editor iframe body has `page-template-sek-starter-template`, roots `#sek-hero-1` and `#sek-feature-highlights-1` carry `data-section-id`, 0 errors. Typing a headline issued `POST /sek-preview/127/fragments` → 200, the hero headline swapped to "Reviewer edit RV-42" with 0 navigations, and `_sek_data` stayed unsaved (`rv-05`) |
| (d) Removal reverses all of it (files, page, media, options, `page.php` if edited) | **MET** | The remove screen itemised 7 files, 2 dirs and the page plus image (`rv-06`); Confirm → `notice=starter_removed`. **Theme:** `diff t21-before.txt t21-removed.txt` → `THEME-IDENTICAL` (242/242). **DB:** postmeta `'starter'` = 0, pages 11→10, attachments 13→12, all three starter options ABSENT, showcase rows unchanged. **`page.php` branch** (not offered on `twentytwentyone`): proven by my throwaway spot-run (`install(true)` → `uninstall()` restored `page.php` byte-identically and deleted the backup) and by PHPUnit |
| (e) A read-only theme degrades to instructions without error | **MET** | `chmod a-w twentytwentyone` → `555`. The screen shows the blocker ("WordPress cannot write files to the theme folder directly…"), Confirm absent, create-config form present, no PHP notice in the body, nothing written. `debug.log` last modified 09:53, before this run. Permissions restored to `755 www-data`. Copy polish: L1 (`rv-07`) |

**Teardown.** I activated `starterkit-classic`, deleted `twentytwentyone` (it was recorded absent), re-ran `state.php` and diffed it against the pre-run dump: `STATE-IDENTICAL`. `git status --porcelain` shows only the new `screenshots/` folder; both sites have their configured themes (`starterkit-classic` / `starterkit`).

**AVL dispositions against this evidence.**
- A2 (Confirmed) and A4 (Confirmed, aesthetic reserved) are reproduced by clauses (b)–(d).
- A1 reads exactly `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` and is supported by (b), (d) and (e) plus the `WP_Filesystem`-only observation.
- A3 is `Pending`, with an explicit deferral to pds-6-3 in its method and outcome (cell retarget: L8).
- A5–A7 are unchanged.

### Appendix B — `renderPage()` ↔ theme-loop contract parity

| Contract element | `starterkit-classic/inc/render.php` (+ `page.php`) | Sage `sek-sections` / `sek-section` partials (`starterkit`, `sage` identical bar comments) | `renderPage()` / `descendPageFields()` / `renderPageInstance()` | Verdict |
|---|---|---|---|---|
| Wrapper | `<div data-sek-sections>` … `</div>` | `<div data-sek-sections>` … `</div>` | `'<div data-sek-sections>' . $html . '</div>'` | MATCH |
| `sekAttr` preview vs live | `' data-section-id="' . esc_attr($section['id'] ?? '') . '"'` when `isPreviewContext()`, else `''` | same expression | `pageSekAttr()`: same, plus an `is_scalar` guard on the id | MATCH (hardening) |
| Global wrapper action and child `sekAttr` | `do_action_ref_array('sek/render_global_section', [&$resolved, $uniqueId])` when `!empty($uniqueId)`; each child rendered with `''` | same | same action; `!empty && is_scalar`, cast to string; children with `''`, recursing | MATCH (hardening) |
| Error-div shape and `sekAttr` | `<div{$sekAttr} class="sek-preview-error" style="…">Template "X" not found or disallowed</div>` for a disallowed **or missing** file | same shape and text | same tag, class, style and `sekAttr`. Text "Template "X" not found or disallowed" for a disallowed or empty path, but **"Template render failed: Unresolvable classic template path …"** for an allowed-but-missing file (via `callView()` throw) | DIVERGES (text only, unstated) → **L4** |
| Allow-gate | `isAllowedPath()` AND `resolveTemplateFile()` non-null | `isAllowedPath()` AND `View::exists()` | `isAllowedPath()`, then `callView()` (classic → `resolveTemplateFile()` or throw; Sage → `view()` or throw), with `\Throwable` caught | EQUIVALENT (same accept set; the failure text differs, see the row above) |
| Value source (preview override vs stored) | `sek()->getData(get_the_ID())`: override in preview, stored `_sek_data` live | Sage full-page preview shares the same `getData()` result into the view | `$this->sectionRenderer->getData($postId)` | MATCH |
| Instance location | hard path `page_tabs.content_tab.content` (`page.php`) | the view supplies `$sections` | discriminator walk: `tabs` → `tab`, `sections`/`children` → instances | MATCH by design (lesson-mandated generalisation, documented) |
| `templatePath` source | the instance's stored `templatePath` | the instance's stored `templatePath` | config `templatePath` first, the instance's as fallback | DIVERGES (stated only vs `descendFields()`) → **L4** |
| Orphan instance (handle not in config) | rendered via the stored path (or error div) | same | skipped silently | DIVERGES (stated only vs `descendFields()`) → **L4** |
| Nested-instance handling | does not descend; the block template renders its own nested instances | same | stops at each instance; the callsite comment states the delta from `descendFields()` and the reason (double render, outside the `:scope > [data-section-id]` swap set) | MATCH, documented |
| Empty values in preview | `page.php`: `! empty($sections) \|\| isPreviewContext()` → prints the empty `<div data-sek-sections></div>` | the partial always prints the wrapper | `instanceCount === 0 && inPreview` → `<div data-sek-sections></div>` | MATCH |
| Empty values live | `page.php` → `the_content()` | the view decides | returns `''`; the starter template falls back to `the_content()` | MATCH. Edge: a post type with no config → `''` even in preview, stated in the docblock |

**Verdict.** The fork is documented where it matters most (the nested-instance stop). Three divergences (orphan-skip, `templatePath` precedence, missing-file error text) carry a reason only relative to `descendFields()`, not to the theme loops the docblock names as the reference contract. That is a documentation fix (L4) with no behaviour change.

---

## Recommendation: APPROVE (review-fix: 10 items, ~small: M1 one annotation reword; L1–L3 admin copy, naming and title polish plus three token flips; L4 docblock; L5 provider rows; L6 manifest `originalSha1`, one test; L7 one character; L8 one `spec.md` cell; L9 one token owner)

Phase 2 is coherent and correct.
- **Acceptance:** every AC 3 clause is MET on an independent browser re-run with enumerated domains.
- **Installer:** the throwaway-theme spot-run proves byte-identical install/uninstall and rollback, symlink refusal and realpath containment. No theme write bypasses `WP_Filesystem`.
- **Plugin Check:** Pass S shows exactly the four owned rows.
- **Gates:** every gate is green, including both Playwright projects run sequentially.
- **Decided scope:** all five task-creation decisions are implemented as decided: `starter/sek.yml` with the `ConfigLoader` argument, `renderPage()` rather than `render()`, `get_page_template_slug()` in the classic preview, the `$GLOBALS` slot with no accessor, and no starter menu with marker-value scoping.

None of the REQUEST_CHANGES-or-BLOCK triggers applies: there is no UNMET clause, no Plugin Check finding beyond the owned four, no write outside `WP_Filesystem`, and no containment gap. M1 is a wording fix to a reviewer-facing annotation, and the Lows are polish, coverage and register hygiene. The review-fix should flip `session-012.md:74-76` to `(closed: phase-2-review)` as it lands L1–L3. All other open notes are re-carried as recorded in Process Observations.

### Sign-off points for the human-decision gate

- **A4 aesthetic.** Screenshots: `tasks/pds-2-review/handoffs/screenshots/rv-04-front-end.png` (front end on `twentytwentyone`), `rv-05-editor-live-preview.png`, plus pds-2-5's `ev-04`/`ev-05`.
  - **My read:** convincing for a first-run demo. There is a clear hero with a real photo, a strong headline and a pill CTA, and a three-card "How it works" row. Both inherit the theme's colour and background, so the sections look native to Twenty Twenty-One rather than pasted in.
  - **Weaknesses for you to weigh:** the CTA reads "Open the editor" but links to `#sek-features` (label and target disagree). The hero's desktop padding (112px top and bottom), on top of the theme's own spacing, leaves a lot of empty space above and below the hero. The sections use `system-ui` rather than the theme's font stack. The decision is yours.
- **A3 / the `page.php` path.** It was proven in PHPUnit and in my throwaway spot-run (edit, verified backup, hash-checked byte-identical restore), but it is not offered on `twentytwentyone` and has never been exercised in a browser.
  - **My recommendation:** keep it for submission. It is opt-in, unchecked by default, offered only on a strict token match, backed up first, and reversible, which is the "user-initiated, reversible" shape guideline reviewers accept.
  - **Fallback:** keep a template-only fallback ready. Removing the checkbox and the `page.php` branch is a small `refactors-replace` edit if the wp.org review objects (pds-6-3).
- **Child themes.** The install writes into `get_template_directory()` (the parent), matching the bootstrap `ConfigLoader`, and the page template in the parent is available to the child.
  - **My read:** acceptable for v1. However: (1) the naming must be consistent (L2); (2) the `page.php` edit reads the **parent's** `page.php`, so under a child theme that overrides `page.php` the edit is offered but has no effect.
  - **Suggestion:** either make "child theme with its own `page.php`" suppress the edit offer, or make any child theme a blocker for the `page.php` option only. Blocking the whole install for child themes seems unnecessary.
- **Docs-site notes.** Open items:
  - `render-pipeline.mdx:60-61` still says the default is `'sage'`. A Sage-theme developer following it will not add the now-required `fn () => 'sage'` opt-in, and will get error divs.
  - The `sek_render_sections()` template tag has no docs page.
  - The first-run install has no docs page.

  I recommend scheduling one docs-site task now, either as a fractional 2.5 task or as the first item ahead of Phase 4's readme work, instead of leaving them as open notes until Phase 6. The render-pipeline page is actively wrong for an existing audience, not merely incomplete.
