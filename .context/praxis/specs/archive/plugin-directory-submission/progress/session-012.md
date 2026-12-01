## Session 12 - 2026-10-05T12:00:00Z DEVIATION SESSION

### Task: pds-2-5 - Wire the admin flow (empty-state CTA, server-rendered confirmation screen, install/remove handlers, read-only degradation, strings) + agent-browser e2e
**Status**: passed (iteration 1)
**Complexity**: estimated: 8hr -> actual: 8hr

### What was done

The generator wired the pds-2-3 `StarterInstaller` and the pds-2-4 starter `DemoDescriptor` into the free plugin's admin. `git diff --stat` shows eight modified files and 2153 insertions against 139 deletions: `AdminPages.php` (+415), `DemoContentHandler.php` (+302), `Strings.php` (+164, a new 56-key `starterInstallMessages()` group), the regenerated `section-editor-kit.pot`, the main file `section-editor-kit.php` (+11, wiring only), and two test files (`AdminPagesTest.php` +17 tests, `DemoContentHandlerTest.php` +14 tests). `git status` also shows the generator, evaluator and reflection handoffs plus a `screenshots/` folder as untracked. `StarterInstaller`, `DemoImporter`, `DemoDescriptor`, `starter/`, any theme and the pro plugin were not touched.

The admin work is an "Install demo sections" card on the unconfigured Sections page; the hidden `sek-starter-install` screen (install mode itemises every change and offers the optional `page.php` edit only when detected, remove mode itemises the manifest); `admin_post_sek_install_starter` and `admin_post_sek_remove_starter` handlers (nonce, capability, install, import, `recordPageId()`, redirect, with a two-half rollback on import failure); read-only and block-theme degradation to the existing create-config form; and a showcase-import guard while an install exists. Every handler outcome ends in a redirect because the bootstrap `ConfigLoader` cannot see files written in the same request.

The evaluator drove an eight-step agent-browser matrix across `twentytwentyone`, a read-only theme dir, `twentytwentyfive` and `starterkit-classic`. Its rows, verbatim in outcome:

- 1. CTA: PASS. "Install demo sections" card above the create-config form.
- 2. Confirmation screen: PASS. Item list equals `plan()['items']`; no `page.php` checkbox on twentytwentyone (`pagePhpEditOffered: false`).
- 3. Confirm: PASS. Redirect to `notice=starter_installed`; front end roots `SECTION.sek-starter-hero` and `SECTION.sek-starter-features`, `.sek-preview-error` 0, hero naturalWidth 1280, body class `page-template-sek-starter-template`.
- 4. Editor and live preview: PASS. `POST /sek-preview/115/full` 200; `/fragments` 200; headline swapped to "Evaluator edit XYZ" with no reload and not saved.
- 5. Remove: PASS. Redirect to `notice=starter_removed`; container `ls` shows a stock theme dir; starter-marked page/attachment count `0`.
- 6. Read-only degradation: PASS. `chmod a-w` gave `555`; blocker shown, no Confirm, create-config form present; restored to `755`.
- 7. Block theme: PASS. `twentytwentyfive` shows the site-editor blocker with no Confirm.
- 8. Configured theme (`starterkit-classic`): PASS. No install CTA, no "Remove demo install"; `mode=remove` says "No demo install is recorded, so there is nothing to remove."

Pass S (Plugin Check, verbatim `pcp-baseline.md` command): `4 findings (3 ERROR, 1 WARNING)`, exactly B004/B005/B043/B044, none from the changed PHP. Teardown: before/after `state.sh` diff IDENTICAL (`val[1]=16` showcase marker rows before and after, `opt_install=false`, pages plus attachments 15, `twentytwentyone` deleted, active theme `starterkit-classic`, `git status --porcelain -- site/web/app/themes/` empty).

### Verification outputs

- `make test` exit 0: free `Tests: 782, Assertions: 4452, Skipped: 1` (751 before, +31 new); premium `OK (317 tests, 1659 assertions)`.
- `make check-pot` exit 0, both `.pot` files up to date. msgid-set diff against `HEAD`: 56 `>` lines, 0 `<` lines.
- Key uniqueness: `entries()` 164 entries (108 + 56), `uniq -d` empty.
- Non-vacuity: two mutations (skip `remove($starter)` in rollback; force the showcase Import form back on) each turned a named test red (`Tests: 2, Assertions: 9, Failures: 2.`), files restored byte-identical.

### Deviations from Plan

The generator reported three deviations, all `pre_approved: false`, `budget_counted: false`, and the evaluator accepted each.

**D1 (implementation_approach): admin-chrome screen id.** `section-editor-kit.php` adds `admin_page_sek-starter-install` to the admin-chrome enqueue branch so the hidden plain-PHP screen gets the same Bitter-title chrome as the Sections page. The prompt scoped the main-file edit to wiring only and did not list this. It is a one-line addition to existing wiring with no new asset.

**D2 (implementation_approach): remove handler stops on `filesystem-init-failed`.** The prompt said "otherwise call remove". When `uninstall()` returns `filesystem-init-failed`, nothing was deleted from the theme, so removing the page anyway would leave a configured theme with no demo page and a stale manifest `pageId` that breaks the `pageId(starter) == 0` kept-files detection. The handler redirects with `starter_remove_error` instead. `theme-mismatch` also stops; `not-installed` still proceeds to `remove()` to clean orphaned starter-marked entities.

**D3 (scope_expansion, additive): tests and screen items beyond the Step 5 list.** Extra tests (hidden-page registration with and without an installer, nothing-installed remove screen, `page.php` edit and restore in the handler, unsafe-path catch, panel absent when not installed), `createdDirs` itemised on the remove screen, and an import that returns without a recorded, existing page treated as failure and rolled back.

Prompt-prescribed and therefore not deviations: the optional trailing constructor arguments, the showcase-import guard, rollback on import failure, and evaluator-only full-matrix browser testing. In-scope fixes (not deviations): extracting `renderCreateConfigForm()` and `renderConfigSetupDocsLink()` (markup byte-identical) and updating the `Strings::entries()` docblock count.

### Disposition Shifts

- **Reinforced**: classic-first rendering with an additive page template is a safe default (A2), and the explicit-action, confirm-first, reversible install shape is sound code-side (A1). Evaluator-only full-matrix browser testing again surfaced unexercised branches (read-only, block theme, live preview) that the generator smoke pass left alone.
- **Challenged**: nothing about the plan was challenged. The evaluator's three qualitative notes are polish on the blocked-screen copy and display names, not design problems.
- **New pattern**: a handler that mutates files and database state in two services needs a symmetric two-half rollback and an explicit stop rule for each uninstall error code (D2), so a partial failure never leaves a configured theme with no demo page.

### Assumption Log audit (spec: plugin-directory-submission; lesson `flip-avl-row-at-validating-phase-not-closure`)

Spec read first: `rg -n 'Assumption Validation Log' spec.md` hits at line 52, rows A1 to A7. The prescribed set for this task was A1, A2, A3, A4, A5, A6, A7; each is dispositioned below and the `spec.md` edits are in the diff recorded in the documentation-result handoff.

- **A1**: flipped to `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`. Evidence: `WP_Filesystem`-only writes, explicit nonce-and-capability-checked action behind an itemised confirmation, read-only (step 6) and block-theme (step 7) degradation, full reversal (step 5 and teardown counts). The wp.org human review (pds-6-3) is the remaining dimension.
- **A2**: flipped to `Confirmed`. Matrix steps 3 to 5 passed on `twentytwentyone`: install, front-end render through the assigned `sek-starter-template.php`, live preview through the assigned template, removal.
- **A3**: left `Pending`, with the deferral written into the row. The `page.php` edit is proven only in PHPUnit (pds-2-3 and the pds-2-5 handler tests), was correctly not offered on `twentytwentyone`, and its validating step is the human review in pds-6-3.
- **A4**: flipped to `Confirmed`. Both bundled sections rendered with the hero image and no errors (step 3) and edited live (step 4), screenshots `ev-04-front-end.png` and `ev-05-editor-live-preview.png`. The aesthetic "convincing" judgement is the maker's at the Phase 2 review, as stated in the row's Outcome.
- **A5** (docs and marketing sites live): unchanged, `Pending`. This task produced no evidence; the pre-submission checklist in pds-6-1 owns it.
- **A6** (PCP warnings resolvable via justified `phpcs:ignore`): unchanged, `Pending`. Pass S shows only the four baseline findings and the one new line-scoped `NonceVerification.Recommended` annotation is accepted, but A6 is validated against the packaged artifact in pds-5-2, so this is supporting evidence only.
- **A7** (un-minified source satisfies guideline #4): unchanged, `Pending`. No packaging or human-review evidence this task; owned by Phase 3 and pds-6-3.

### Coordination Notes

Closed this session (flipped in place at their sources, body verbatim, a `(resolved: ...)` clause appended):

COORDINATION-NOTE (closed: pds-2-5): [pds-2-3 → pds-2-5] Service wiring and handler implementation (flipped at `progress/session-010.md:95`; see that line for the full text and resolution)
COORDINATION-NOTE (closed: pds-2-5): [pds-2-4 → pds-2-5] Install handler integration (flipped at `progress/session-011.md:78`; see that line for the full text and resolution)

Opened this session:

COORDINATION-NOTE (closed: pds-2.5-1): [pds-2-5 → docs-site] first-run install docs page (what the install writes, removal, read-only degradation) (resolved: first-run install documentation added in demo-sections.mdx)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-5 → pds-6-3] A3 guarded page.php edit — validated only in PHPUnit (pds-2-3, pds-2-5) and not offered on twentytwentyone, so no live-browser evidence exists; the spec.md A3 row stays Pending (deferred: its validating step is the wp.org human review, pds-6-3)
COORDINATION-NOTE (closed: phase-2-review): [pds-2-5 → pds-2-review] AdminPages::renderStarterInstallScreen() — blocked-install screens (ev-06, ev-07) still show "Installing the demo makes these changes to the theme ...:" and the full item list above the blocker notice, which reads as a promise the screen then withdraws; consider suppressing the intro and list when blockers is non-empty (deferred: evaluator-flagged non-blocking copy polish, for the Phase 2 review to disposition)
COORDINATION-NOTE (closed: phase-2-review): [pds-2-5 → pds-2-review] AdminPages install-screen intro — names the theme with themeDisplayName(get_template()) (the parent theme under a child theme) while StarterInstaller targets the sek/theme_directory-filtered dir, so the two differ under a child theme or a filter; display-only (deferred: evaluator-flagged non-blocking, for the Phase 2 review to disposition)
COORDINATION-NOTE (closed: phase-2-review): [pds-2-5 → pds-2-review] sek-starter-install remove mode — the browser-tab title reads "Install demo sections" (single registered page title) and a hand-crafted POST to sek_remove_starter with no manifest still runs remove(starter) and shows the "removed" notice; reachable only by hand, no data-loss path (deferred: evaluator-flagged non-blocking, for the Phase 2 review to disposition)

### Lessons Applied

- `fixture-isolation-for-round-trip-tests`: every `StarterInstaller` in both test files writes into a unique throwaway dir under `get_temp_dir()`, removed in `tearDown()` along with the install option and the real importer's `remove(starter)`; the committed `starter/` tree is read-only input. The browser matrix ran only against the auto-ignored `twentytwentyone` and was bracketed by recorded state that returned IDENTICAL.
- `host-vs-container-path-discipline`: theme writes were verified inside the free php-cli container (`docker exec sek_free_php_cli ls -la .../themes/twentytwentyone/`), installed and after removal, not through the host bind mount.
- `config-enablement`: `twentytwentyone` was confirmed absent, installed and activated through a flag-carrying `docker compose exec` wp-cli call before the flow, and deleted at teardown only because it had been recorded absent.
- `flip-avl-row-at-validating-phase-not-closure`: applied by this step (Assumption Log audit above) with a `git diff -- spec.md` check.
- `handoff-runtime-read`: the generator read pds-2-1 to pds-2-4 results and the two open notes before editing and took API shapes from the live files; the evaluator and this step read the live handoffs and files.
- `plugin-main-file-is-not-global-scope`: the installer is a local in `sek_bootstrap()` injected by constructor; no new global; the hook test reads handlers from `$GLOBALS['wp_filter']`.
- Universal lessons evidenced: `test-failures-never-out-of-scope` (`make test` and `make check-pot` green, no baseline failure passed through; the five `wp_is_block_theme` test-boot notices are pre-existing and identical for untouched tests); `fix-all-errors` (Pass S shows only baseline findings); `out-of-scope-validation` (the evaluator ran the full matrix and the generator left the unexercised branches to it); `agent-git-discipline` (no git state change by any step; the orchestrator commits).

### Next action

pds-2-review (Phase 2 review). All Phase 2 implementation tasks (pds-2-1 to pds-2-5) have now passed. The reviewer should disposition the three `pds-2-review` notes above and the maker's A4 aesthetic judgement.

## Summary

Task completed with three runtime deviations, all uncounted and evaluator-accepted. A1, A2 and A4 flipped in `spec.md`; A3 stays Pending with the deferral recorded; A5 to A7 unchanged. Two coordination notes closed, five opened. New diagram `architecture/first-run-install-flow.md`.
