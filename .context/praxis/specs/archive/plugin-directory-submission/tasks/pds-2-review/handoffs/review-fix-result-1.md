# Review-Fix Result: pds-2-review (iteration 1) — Phase 2: First-run install

```yaml
agent_step: review-fix
task_id: pds-2-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-2-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all / lessons and templates approve" + four sign-off answers
path: inline (M1, L1–L9, A4 restyle, child-theme page.php rule) + task creation (docs-site sign-off → sub-phase 2.5)
findings_fixed: [M1, L1, L2, L3, L4, L5, L6, L7, L8, L9]
signoff_items_done: [A4-restyle, A3-keep (no change), child-theme-page-php-offer, docs-site-task]
findings_deferred: []
tasks_created: [pds-2.5-1, pds-2.5-review]   # meta.total_tasks 30 -> 32; phase 2.5 added
lessons: {new: 1, sharpened: 3, weight_changes: 1, total_lessons: 89 -> 90}
templates: {recommendations_applied: 7, files_changed: 10}
behaviour_change: yes   # installer manifest shape, page.php offer/restore rules, admin screens, starter restyle
validation: all-green
browser: STATE-IDENTICAL (free); themes restored (free starterkit-classic, premium starterkit)
git_commits: none
```

## Scope honoured

I applied the scope recorded in `handoffs/human-decision-result-1.md` and did not re-ask the human:

- **Decision 1:** REQUEST_CHANGES "fix all", so M1 and L1–L9.
- **Sign-off points:** A4 restyle (CTA label and target agree, trim hero desktop padding, theme font via `inherit`); A3 keep the opt-in `page.php` edit (no code change, no template-only removal); child themes: install into the parent (unchanged) plus "do not offer the `page.php` edit when a child theme has its own `page.php`" with tests; docs-site: one fractional task (Task Creation Path).
- **Decision 2:** lesson actions 1–4 and 6 (5 routed to Rec 6).
- **Decision 3:** Recommendations 1–7.

`FREE/` below means `site/web/app/plugins/section-editor-kit/`.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: page-template `OutputNotEscaped` reason is false | Medium | Fixed | `FREE/starter/page-templates/sek-starter-template.php`: the reason now states the real trust model (assembled markup from the theme's configured section templates, each owning its output; the bundled ones escape attributes/URLs and print text neutralised at save time by `SectionDataSanitizer`, the post-content trust model; error text `esc_html()`'d; escaping would destroy the markup). Same line, same sniff. Pass S still exactly B004/B005/B043/B044. |
| L1: blocked screen promises changes it then withdraws | Low | Fixed | `AdminPages::renderStarterInstallScreen()`: when `blockers` is non-empty it renders only the blockers notice and the manual setup; the intro and item list render only on the Confirm path. Test: `test_starter_install_blockers_suppress_confirm_and_show_the_create_config_form` now asserts no intro, no `sek-starter-plan`, no item label. Live: `rf-07` (read-only `555`: `plan:false, intro:false, confirm:false, createConfig:true`). `session-012.md:74` flipped to `(closed: phase-2-review)`. |
| L2: install and remove screens name different themes; duplicated `themeDisplayName()` | Low | Fixed | `StarterInstaller` gains `targetThemeName()` (the target dir's own `Theme Name` header via `wp_get_theme(basename, dirname)`, falling back to the dir name; never `get_template()`/`get_stylesheet()`) and `installedThemeName()` (reads the manifest). `install()` records `themeName` in the manifest **instead of** `stylesheet` (replaced, not added beside; no install exists in the wild). `uninstall()`'s theme-mismatch result carries `themeName`. The install intro uses `targetThemeName()`; the remove intro, `starterRemoveOtherTheme`, `starterBlockerAlreadyInstalledOtherTheme` and the mismatch notice use `installedThemeName()` (handler payload key `theme_name`). Both `themeDisplayName()` copies (`AdminPages`, `DemoContentHandler`) are deleted. Translator comment for `starterInstallIntro` updated (`make make-pot`: comment-only `.pot` diff). Tests: `test_manifest_records_theme_dir_and_the_target_theme_name`, `test_targetThemeName_names_the_target_dir_not_the_active_theme`, `test_starter_remove_screen_names_the_theme_recorded_at_install`, updated mismatch tests. Live: manifest `"themeName":"Twenty Twenty-One"`; under a throwaway child theme `sek-rf-child` the install intro names "Twenty Twenty-One" (`rf-08`); remove screen names it too (`rf-05`). `session-012.md:75` flipped. |
| L3: remove-mode tab title; no-manifest POST reports "removed" | Low | Fixed | Tab title: new `AdminPages::filterAdminTitle()` on `admin_title` (registered in `registerMenu()`), keyed on screen `admin_page_sek-starter-install` and `mode=remove`, swaps the registered title for `starterRemoveLinkLabel`. Live: `get title` → "Remove demo install ‹ …" (install mode unchanged). Notice: `handleRemoveStarter()` still runs `remove(starter)` on `not-installed` (orphan cleanup, unchanged), but when that deletes nothing it redirects to new `starter_remove_nothing` (notice-info, reuses `starterNothingInstalled`; no new string). Tests: `test_admin_title_names_remove_mode_on_the_starter_screen_only`, `test_register_menu_hooks_the_admin_title_filter`, `test_handleRemoveStarter_with_nothing_installed_reports_nothing_to_remove`, `test_handleRemoveStarter_with_no_manifest_still_removes_an_orphaned_starter_page`. Live: stale Confirm after an out-of-band wp-cli removal → `notice=starter_remove_nothing`, "No demo install is recorded, so there is nothing to remove." (`rf-06`). `session-012.md:76` flipped. |
| L4: `renderPage()` docblock omits three deltas | Low | Fixed | `SectionRenderService::renderPage()` docblock now lists the stated deltas from the theme loops with the config-is-truth reason (orphan-skip, config `templatePath` precedence, missing-file error text). Comment only; `render()`/`renderSectionInstance()`/`descendFields()` untouched. |
| L5: `page.php` not-offered branches lack coverage | Low | Fixed | `notOfferedPagePhpProvider` + 4 rows (wrong-case `The_Content();`, qualified `Foo\the_content();`, relative `namespace\the_content();`, function declaration) and `test_page_php_edit_not_offered_when_page_php_is_a_symlink` (skips if `symlink()` unavailable; positive control with the same bytes as a regular file). All pass at HEAD too (behaviour was already right; this is the regression net). |
| L6: backup restored without integrity check | Low | Fixed | `install()` records `pagePhp.originalSha1`; `uninstall()` restores only while `page.php` matches `editedSha1` **and** the backup matches `originalSha1`, otherwise the existing leave-both-and-report branch. No back-compat branch for manifests without `originalSha1` (none exist; a missing value fails closed). Test: `test_uninstall_leaves_page_php_and_the_backup_when_the_backup_no_longer_matches_the_original` (truncated backup kept and not restored; restoring the original bytes lets a second removal finish). Existing edit test asserts the new manifest shape. |
| L7: stray `;` in hero CTA annotation | Low | Fixed | `FREE/starter/sections/sek-hero.php`. Pass S unchanged. |
| L8: A3 `Validated When` cell names Phase 2 | Low | Fixed | `spec.md` A3 row → `Phase 6 (pds-6-3); Phase 2 evidence PHPUnit-only (pds-2-3, pds-2-5)`. |
| L9: `session-009.md:76` owner wrong | Low | Fixed | Re-addressed to `[pds-2-2 → docs-site]`, body verbatim. The other four `session-009.md` tokens brought to the arrow shape: `:72`/`:74` `[pds-2-2 → docs-site]`, `:78` `[pds-2-2 → pds-6-4]`, `:80` `[pds-2-2 → pds-6-2]` (bodies verbatim). |

### Sign-off items

| Item | Status | Notes |
|---|---|---|
| A4 restyle | Done | Starter files only, every class still `sek-starter-`, no theme dependency. **CTA:** fixture label "Open the editor" → "See how it works" (truthful for a front-end visitor), target `#sek-features` kept; the features section previously had **no** id, so the anchor went nowhere. It now renders `id="sek-features"` via a hidden config-set `sectionId` field (`sek-feature-highlights.yaml`, fixture value, template fallback), mirroring the hero's `sectionId` pattern. **Padding:** hero desktop 112px → 80px (the existing MD preset) in the fixture, the YAML defaults and the template fallback; mobile 48px unchanged. **Font:** both sections `font-family: inherit` (no `system-ui`). Tests: `test_hero_cta_links_to_an_anchor_the_demo_page_renders`, `test_starter_sections_use_the_theme_font_stack`, features render asserts `id="sek-features"`. Live (`rf-02` desktop, `rf-03` mobile): CTA "See how it works", `href=#sek-features`, target exists, hero padding 80px/80px (48px mobile, no horizontal scroll), hero/features/h1 font = twentytwentyone's body stack; editor preview roots `SECTION#sek-hero` and `SECTION#sek-features` with 0 errors (`rf-04`). `spec.md` A4 Outcome records the maker sign-off and the restyle. |
| A3 `page.php` path | Kept | No code change, per the human. The template-only fallback stays ready for pds-6-3; no A3 disposition change to record. |
| Child theme with own `page.php` | Done | `StarterInstaller` takes an optional third constructor arg `activeThemeDir` (bootstrap passes `get_stylesheet_directory()`); `editedPagePhp()` returns not-offered when that dir is a different realpath from the target and holds its own `page.php` (file or symlink). Tests: `test_page_php_edit_not_offered_when_a_child_theme_has_its_own_page_php` (also `install(true)` → `page-php-edit-not-offered`, rest of install still offered) and `test_page_php_edit_still_offered_for_a_child_theme_without_page_php_or_the_target_itself`. Implemented as not-offered (what the human asked), not as a blocker. |
| Docs-site task | Created | See Task Creation Path. |

**Negative controls.** The new tests were run against HEAD sources (`git show HEAD:<file>` written over the seven source/fixture files, run by `--filter`, then restored and `cmp`-checked; no `git stash`/`checkout`): 13 failed/errored as expected (L1, L2 ×4, L3 ×3, L6, child-theme, A4 ×3, plus the edit test's new manifest shape). The L5 rows/symlink test and the orphan-cleanup test pass at HEAD by design. **Incident, recovered:** a first zsh attempt at this swap failed before writing (no word-splitting), but left a directory named like the backup path in my scratchpad, so the bash rerun's restore of `StarterInstaller.php` failed; the working tree briefly held the HEAD file. I restored it from the saved copy, confirmed the diff stat was identical (93+/16−), and re-ran the affected suites green (191 tests) before continuing.

## Deferred Findings

None.

## Task Creation Path (sign-off point "Docs-site notes")

Sub-phase **2.5** (mirrors 1.5; the template requires a closing review):

- **`pds-2.5-1`** — "Fix: Docs-site — classic render default + sage opt-in on render-pipeline.mdx, sek_render_sections() template-tag page, first-run install page, manifest.yaml stale fixture path". Generator `product-docs-content.md`, evaluator `prompt.md` (docs-site gate set + truthfulness re-trace + stale-default sweep), documentation `standard.md`; validations `[docs-build, docs-test, docs-type-check]`; deps `[pds-2-review]`. Edits land in the nested `docs-site/` repo; the docs step writes a commit message per repo. It owns the four routed notes (`session-009.md:72/:74/:76`, `session-012.md:72`, all `→ docs-site`) and flips them to `(closed: pds-2.5-1)`. Its prompt tells it to document the **post-review-fix** behaviour, and carries a prose-only screenshot token owned by `docs-site` (pds-4-3 was checked and rejected as owner: it makes the wp.org SVN assets, not docs captures).
- **`pds-2.5-review`** — phase review (review-pipeline: review/human-decision/review-fix/documentation), deps `[pds-2.5-1]`.
- Files: `tasks/pds-2.5-1.md`, `tasks/pds-2.5-1/{index.yaml, manifest.yaml, generator/prompt.md, evaluator/prompt.md, documentation/prompt.md, handoffs/}`, `tasks/pds-2.5-review/{index.yaml, manifest.yaml, review/{prompt.md, human-decision.md, review-fix.md}, documentation/prompt.md, handoffs/}`.
- `tasks/index.yaml`: `meta.phases` gains 2.5; `meta.total_tasks` 30 → 32; `pds-3-1` and `pds-4-1` now also depend on `pds-2.5-review` ("ahead of Phase 3/4"). YAML parses (32 tasks).

## Coordination notes for the documentation step

- **Closed here (flipped in place):** `session-012.md:74`, `:75`, `:76` → `(closed: phase-2-review)` (L1–L3).
- **Re-addressed (still open):** `session-009.md:72`, `:74`, `:76` → `[pds-2-2 → docs-site]` (owned by pds-2.5-1); `:78` → `[pds-2-2 → pds-6-4]`; `:80` → `[pds-2-2 → pds-6-2]`. Re-carry with these tags.
- **Unchanged open:** `session-012.md:72` `[pds-2-5 → docs-site]` (owned by pds-2.5-1), `:73` `[pds-2-5 → pds-6-3]`, and the eight Phase 1 notes listed in the review's Process Observations.
- No new note created.

## Lesson Changes Applied

- **Sharpened `prefer-escaping-fix-over-annotation`** (Action 1): reason-audit clause in the index summary and a new "Reason audit" paragraph + M1 origin bullet in the detail file.
- **Sharpened `section-callsites-must-mirror-reconciliations-recursive-descent`** (Action 2): narrower-visited-set facet appended to the summary and a new detail paragraph (render walk stops at each instance; state the delta at the callsite, including against a docblock-named reference contract, cf. L4).
- **New `wp-insert-post-page-template-rejects-unlisted-template`** (Action 3): detail file written first, then index entry (weight 2, platform). Verified against `wp-includes/post.php` `wp_insert_post()` (with `$wp_error=true` the row is already inserted when `invalid_page_template` returns).
- **Sharpened `mirror-canonical-persistence-write-not-post-coupled-saver`** (Action 4): cite the mirrored write by identifier, never line number (summary + detail steps).
- **Weight** `playwright-concurrent-dispatch-shared-docker-race` 2 → 3 (Action 6); `fixture-isolation-…` and `section-callsites-…` stay 5.
- `total_lessons` 89 → 90; entry count 90; YAML parses.

## Template Catalogue Changes Applied

1. **Rec 1** — `config/commands.json` `sek-preview-payload-capture`: snippet uses `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))` with a why-comment; `purpose` names the filter (JSON valid). Mirrored as a pattern in `evaluator/php-evaluator.md` § Browser Testing → Patterns.
2. **Rec 2** — `pcp-baseline.md` § 2: output-shape note (one bare JSON array; slice from the first `[{`, not `[`, because make's `[make …]` lines contain one) with a tested one-liner, plus the exact owned-row carry check.
3. **Rec 3** — `generator/general.md` § Shell (zsh) hazards: positive-form separator bullet (`echo '--- <name>'`), host-`php` bullet (`docker exec sek_free_php_cli php -l`), container-`rg` bullet.
4. **Rec 4** — `evaluator/php-evaluator.md` Baseline-Failure Triage: patch round-trip (`git diff HEAD --binary` + untracked backup → `git apply -R` → re-run → `git apply` + `cmp`), "never `git stash -u` in this repo". Applied identically to `evaluator/prompt.md` (same pattern, same hazard), including its fixture-test-bed bullet that suggested `git stash push`.
5. **Rec 5** — `evaluator/php-evaluator.md` new `### State-Bracketed Live Installs` + named Pass S carry-check snippet.
6. **Rec 6** — `.frameworks/praxis/routes/create-plan/SKILL.md`: Process step 9 "Delegate-target contract read" (fills the previously missing step number) + a NO_PRIOR_KNOWLEDGE_TEST checkbox.
7. **Rec 7** — `documentation/deviation.md` Step 3b: `[<origin> → <owner>]` token shape, owner kinds, owner self-check against `tasks/index.yaml`; format line and worked example updated. Mirrored in `documentation/standard.md` Step 3d (same register).

- **Composition diagram sync:** `templates/composition-diagram.md` updated — php-evaluator entry (pds-2-review bullet for Recs 1/4/5, a new "Suited for" line and a pds-2-5 example), evaluator/prompt.md triage bullet (patch round-trip), general.md paragraph (positive-form shell hazards), documentation registers paragraph (owner shape). No template file was added, renamed or removed, so the reference list is unchanged.
- Also updated (consistency, not a recommendation): `.context/praxis/diagrams/architecture/first-run-install-flow.md` (manifest `themeName`/`originalSha1`, blocked branch, child-theme rule, `starter_remove_nothing`; changelog entry).

## Validation

| Gate | Result |
|---|---|
| `make up SITE=free && make up SITE=premium && make isAccessible` | exit 0 |
| `make test` | exit 0. Free `Tests: 798, Assertions: 4523, Skipped: 1` (782 + 16 new; pre-existing skip); premium `OK (317 tests, 1659 assertions)`. Runtime-notice check: 10 `wp_is_block_theme … called incorrectly` lines, all from the test-lib install subprocess (core, pre-existing); 0 `Deprecated`/`Warning`. |
| `make make-pot` / `make check-pot` | `.pot` diff is one translator comment; check-pot exit 0, both up to date |
| `npm run type-check` / `lint` / `test` | exit 0 / 0 / 0 (135 files, 2123 tests) |
| `npm run build:free` / `build:premium` | exit 0 / 0; no tracked `dist/` change |
| `npm run lint:config` | exit 0 (starter tree 6/6) |
| Playwright `spot-check-free` → then `spot-check-premium` (sequential) | 25 passed, 2 skipped (`--output=test-results/pds-2-review-fix/free`); 33 passed (`…/premium`) |
| Plugin Check Pass S (verbatim `pcp-baseline.md` § 2) | exactly B004, B005, B043, B044 (run after all source edits, and again at the end) |
| PHP lint (`php -l`, in container) | all changed PHP files clean |
| Browser (free, throwaway `twentytwentyone`, state-bracketed) | install screen intro "Twenty Twenty-One" + 8 items (`rf-01`); install → `starter_installed`, manifest `themeName`; front end desktop/mobile (`rf-02`, `rf-03`); editor live preview (`rf-04`); remove screen title "Remove demo install ‹ …" (`rf-05`); UI removal → `starter_removed`, theme tree `THEME-IDENTICAL` (242 lines); second install + out-of-band wp-cli removal + stale Confirm → `starter_remove_nothing` (`rf-06`); read-only `555` → blockers + manual setup only (`rf-07`), mode restored `755 www-data`; throwaway child theme `sek-rf-child` → intro names the parent (`rf-08`). |
| Teardown | `starterkit-classic` re-activated; `sek-rf-child` and `twentytwentyone` deleted (both absent before); state dump `diff` → `STATE-IDENTICAL` (postmeta/termmeta/usermeta `'1'` 16/4/1, starter options ABSENT, showcase options 1/4, pages 10, attachments 12); container temp files removed; premium active theme `starterkit`; `git status -- site/web/app/themes/` empty. |

Screenshots (absolute, untracked): `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-2-review/handoffs/screenshots/rf-01-install-screen.png` … `rf-08-child-theme-install-screen.png`.

Not run: `npm run docs-*` (no docs-site change in this step; those gates belong to pds-2.5-1).

## Notes for the documentation step

- **No progress session was written here** (precedent: pds-1.5-review); the pipeline's `documentation` step (`documentation/review.md`) writes it, with this findings table, the sign-off outcomes, the lesson/template changes, the sub-phase 2.5 creation and the coordination-note dispositions above. `handoffs/index.yaml` was not touched.
- `current_phase`/`next_task`: with pds-2-review passed, the next task by priority is `pds-2.5-1` (phase 2.5 precedes 3; `pds-3-1` and `pds-4-1` now depend on `pds-2.5-review`).
- Recommend a re-review is not required for the docs-only follow-up; sub-phase 2.5 carries its own review. A phase re-review of the code changes here is at the orchestrator's discretion (the template recommends one after fixes).
