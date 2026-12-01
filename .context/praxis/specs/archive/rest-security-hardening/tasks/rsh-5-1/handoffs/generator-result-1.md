# Generator Result — rsh-5-1

## What was implemented

This task was primarily a confirmation deliverable, not a fix: every non-REST nonce-gated handler in the free plugin (`section-editor-kit`) was independently enumerated and reconciled to a `covered` disposition, and a readme section was added documenting that network-level DoS is a host/edge responsibility, naming the `sek_migrations_sweep_chunk_size` operator-tuning filter added by rsh-3-2. This closes the rsh-3-review L3 coordination note (that filter shipped with no readme documentation).

The enumeration was run **inventory-independent**: rather than transcribing the plan's four named `admin_post_*` handlers, I ran a ripgrep sweep over the whole free plugin for `admin_post_|admin_action_|wp_verify_nonce|check_admin_referer` (plus a second sweep for `wp_nonce_field|check_ajax_referer|wp_ajax_` to catch any AJAX surface). The sweep surfaced **seven** nonce-verification call sites, not four: the plan's four (`ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, `DemoContentHandler::handleImport`, `DemoContentHandler::handleRemove`) plus three the plan did not name — `AdminPages::handleAction` (the GET-nonce delete/duplicate action at `AdminPages.php:1097`, reachable from both the Sections list and the Content Types list pages), `PreviewController::handleTemplateRedirect` (a non-`admin_post` nonce-gated rewrite endpoint), and `PostMeta::save` (the `_sek_data` save handler). No `wp_ajax_*` handlers exist in the free plugin — the AJAX sweep returned zero hits, so there is no AJAX surface to reconcile.

Every one of the seven handlers verifies both a nonce and a capability, in that order, before doing any state-changing work. All seven are disposed `covered`. No `GAP` was found — the coverage was already there; the value this task adds is that it is now auditable by structure (the table below), not asserted in prose.

As the optional Step 4 hygiene pass, I normalized all three of the direct, un-normalized `$_POST` nonce reads the sweep surfaced (`ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, `PostMeta::save`) to the `sanitize_text_field(wp_unslash($_POST[...]))` idiom `DemoContentHandler`'s pair already uses. All three landed cleanly with the nonce action strings and `isset()` guards byte-identical to before — see "Nonce-read normalization" below for the site-by-site record and the explicit skip decision on the GET-nonce read.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/readme.txt` — Added an `== Availability & DoS Scope ==` section stating that network-level/volumetric DoS is a host/edge responsibility, explaining why an in-application rate limiter was deliberately not added (would convert a CPU flood into a `wp_options`/transient write flood on an uncached site), naming the plugin's actual availability contribution (input caps, `LIMIT`-bounded queries, internal chunking), and naming the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp and `100` default.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` — `handleSubmission()`: normalized the `$_POST['sek_config_nonce_field']` read to `sanitize_text_field(wp_unslash(...))` before `wp_verify_nonce()`. No other change.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `handleCreateConfig()`: normalized the `$_POST['sek_create_config_nonce_field']` read the same way. The GET-nonce read in `handleAction()` (line ~1097) was left untouched — see Deviations/decision below. No other change.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — `save()`: normalized the `$_POST['sek_data_nonce']` read the same way. No other change.

No React/TypeScript file was touched (confirmed via `git diff --name-only` — all four changed files are `.php`/`.txt`).

## CSRF/nonce confirmation evidence table

Enumeration method: `rg -n 'admin_post_|admin_action_|wp_verify_nonce|check_admin_referer' site/web/app/plugins/section-editor-kit --type php` cross-referenced against `section-editor-kit.php`'s `admin_post_*` registrations, followed by a second sweep `rg -n 'wp_nonce_field|check_ajax_referer|wp_ajax_' ...` to confirm no AJAX/form surface was missed. This is independent of the plan's named-four list — it enumerates every `wp_verify_nonce`/`check_admin_referer` call site in the plugin and reconciles each one, rather than confirming only the plan's four.

| Handler (class::method) | Hook / trigger | Nonce action + verify line | Capability check line | Disposition |
|---|---|---|---|---|
| `ConfigFormHandler::handleSubmission` | `admin_post_sek_save_config` | `wp_verify_nonce($_POST['sek_config_nonce_field'], 'sek_config_nonce')` — `ConfigFormHandler.php:25` (post-normalization: `sanitize_text_field(wp_unslash(...))` wraps the read, same line range) | `current_user_can('manage_options')` — `ConfigFormHandler.php:34` | covered |
| `AdminPages::handleCreateConfig` | `admin_post_sek_create_config` | `wp_verify_nonce($_POST['sek_create_config_nonce_field'], 'sek_create_config_nonce')` — `AdminPages.php:912` (post-normalization) | `current_user_can('manage_options')` — `AdminPages.php:921` | covered |
| `AdminPages::handleAction` (GET-nonce delete/duplicate) — **not in the plan's named four; surfaced by the independent sweep** | Invoked from `renderSectionsPage()` (line 148) and `renderContentTypesPage()` (line 223), both `admin_menu`-registered page callbacks reached via `?page=sek-config&action=delete\|duplicate&_wpnonce=...` or `?page=sek-config-content-types&action=...` | `wp_verify_nonce($_GET['_wpnonce'], 'sek_config_action')` — `AdminPages.php:1097` | `current_user_can('manage_options')` — `AdminPages.php:1101` (also gated a second time at page-entry: `renderSectionsPage()`/`renderContentTypesPage()` both `wp_die` on `!current_user_can('manage_options')` before `handleAction()` is even called — belt-and-suspenders) | covered |
| `DemoContentHandler::handleImport` | `admin_post_sek_import_demo` | `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_import_demo_nonce'])), 'sek_import_demo')` — `DemoContentHandler.php:38-41` | `current_user_can('manage_options')` — `DemoContentHandler.php:46` | covered |
| `DemoContentHandler::handleRemove` | `admin_post_sek_remove_demo` | `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_remove_demo_nonce'])), 'sek_remove_demo')` — `DemoContentHandler.php:74-77` | `current_user_can('manage_options')` — `DemoContentHandler.php:82` | covered |
| `PreviewController::handleTemplateRedirect` — **not an `admin_post` action; non-REST nonce-gated rewrite endpoint, included per task Step 1** | `template_redirect` action, reached via the `sek-preview/{id}/{mode}` rewrite rule | `wp_verify_nonce($nonce, 'wp_rest')` where `$nonce` = `$_SERVER['HTTP_X_WP_NONCE']` — `PreviewController.php:61` (plus an `is_user_logged_in()` gate at line 53, checked before the nonce) | `current_user_can('edit_post', $postId)` — `PreviewController.php:68` | covered |
| `PostMeta::save` | `save_post` action | `wp_verify_nonce($_POST['sek_data_nonce'], 'sek_save_data')` — `PostMeta.php:36` (post-normalization: `sanitize_text_field(wp_unslash(...))` wraps the read) | `current_user_can('edit_post', $postId)` — `PostMeta.php:48` (plus an autosave/revision short-circuit at line 44, checked before the capability check) | covered |

Reconciliation note on non-state-changing hits the sweep also surfaced: `ConfigFormHandler::renderAdminNotice`, `DemoContentHandler::renderAdminNotice`, and `AdminPages::renderAdminNotices` all read `$_GET['notice']`/`$_GET['page']` but perform no nonce check and no state change — they only echo a notice string keyed off an already-completed action's redirect query param. Disposition: `n/a — read-only` (no `wp_verify_nonce` call exists for these; they are not in scope for a CSRF table since they mutate nothing). `PreviewController::registerRewriteRule`, `registerQueryVars`, and `onActivation` are registration/activation hooks with no request-time state mutation — `n/a — not a request handler`.

Every handler that processes a state-changing POST or GET-with-nonce request is `covered`. **No `GAP` was found.**

## The readme section added

Added to `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/readme.txt`, immediately after the `== Description ==` section, as a new top-level `== Availability & DoS Scope ==` section (matching the file's existing `== Section ==` heading convention; no restructuring of the existing content).

The sentence that closes the rsh-3-review L3 coordination note, quoted verbatim from the committed file:

> "If you run a large site and want to tune that chunking trade-off, the `sek_migrations_sweep_chunk_size` filter adjusts the batch size the migrations preview and apply-all sweeps use internally. Its value is always clamped to 1–200 (default 100) — a larger size trades higher peak memory for fewer internal round-trips, a smaller size trades lower peak memory for more of them."

This closes rsh-3-review's L3 coordination note: rsh-3-2 added the `sek_migrations_sweep_chunk_size` filter (verified live against `RestController.php:1680-1690` before writing — exact filter string, default `100` via `MIGRATIONS_SWEEP_CHUNK_SIZE`, clamp `[1, 200]` via `MIGRATIONS_SWEEP_MAX_BATCH`) but shipped with no readme documentation for it (grep-confirmed absent from both `readme.txt` files before this task); this task's readme edit is the first documentation of that filter.

## Nonce-read normalization (Step 4)

Normalized all three sites the sweep surfaced as direct, un-normalized `$_POST` nonce reads:

| Site | Before | After | Nonce action / semantics unchanged? |
|---|---|---|---|
| `ConfigFormHandler::handleSubmission` (`ConfigFormHandler.php:25`) | `wp_verify_nonce($_POST['sek_config_nonce_field'], 'sek_config_nonce')` | `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_config_nonce_field'])), 'sek_config_nonce')` | Yes — same action string `sek_config_nonce`, same `isset()` guard preceding it, unchanged |
| `AdminPages::handleCreateConfig` (`AdminPages.php:912`) | `wp_verify_nonce($_POST['sek_create_config_nonce_field'], 'sek_create_config_nonce')` | `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_create_config_nonce_field'])), 'sek_create_config_nonce')` | Yes — same action string `sek_create_config_nonce`, same `isset()` guard, unchanged |
| `PostMeta::save` (`PostMeta.php:36`) | `wp_verify_nonce($_POST['sek_data_nonce'], 'sek_save_data')` | `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_data_nonce'])), 'sek_save_data')` | Yes — same action string `sek_save_data`, same `isset()` guard, unchanged |

`sanitize_text_field(wp_unslash(...))` on a nonce value is a pure hygiene normalization: nonces are fixed-alphabet short strings, so unslashing/sanitizing a well-formed nonce is a no-op on the value `wp_verify_nonce()` receives; on a malformed/tampered value it still fails verification exactly as before (verification happens on the sanitized string either way). No behavioural change is possible for either the legitimate or the attack case.

**Skipped**: the GET-nonce read in `AdminPages::handleAction()` (`AdminPages.php:1097`, `wp_verify_nonce($_GET['_wpnonce'], 'sek_config_action')`). Rationale: the task named this as a normalize-only-if-confident-in-parity site with no forced requirement. The reference idiom (`DemoContentHandler`'s pair) is POST-sourced; there is no sibling GET-nonce read elsewhere in the plugin establishing what the "parity" idiom for a `$_GET['_wpnonce']` read should look like, and WordPress core's own admin-action links (`wp_nonce_url`) are conventionally read back with a bare `$_GET['_wpnonce']` in the vast majority of WP core/plugin code — there's no live sibling pattern in this codebase to mirror. Rather than invent a new idiom for a single call site with no established local precedent, I left it as-is. This is a judgment call, not a gap: the read is safe as-is (whatever bytes come through unslashed are simply strings compared to hashes inside `wp_verify_nonce`), it is just not normalized to match a sibling that doesn't exist for the GET case.

## Deviations

None. The task's three deliverables (confirmation table, readme section, optional normalization) were all completed as scoped. The optional normalization in Step 4 was completed for all three named/discovered sites; the GET-nonce site was explicitly left alone per the task's own stated conditionality ("Do not touch... unless you are confident it is trivial parity normalization... state your decision either way") — recorded above, not a deviation from instructions.

## make test results

Docker preflight: `make ps` initially showed both stacks down (empty container list). Brought up both with `make up SITE=free` and `make up SITE=premium`; confirmed with `make isAccessible` (`OK: https://sek.dev.tom-hopkins.com returned HTTP 200`).

`make test` ran both suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` baked into the Makefile target, confirming `premium-suite-default-test` is honored):

- **Free suite**: 662 tests, 3288 assertions, 1 skipped, 0 failures, 0 errors — `OK, but incomplete, skipped, or risky tests!` (the "incomplete/skipped/risky" banner is PHPUnit's standard wording for the 1 pre-existing skip; no failures).
- **Premium suite**: 313 tests, 1647 assertions, 0 failures, 0 errors — `OK (313 tests, 1647 assertions)`.

Both suites green — this is a non-regression confirmation per the task's Step 5 framing (the code change is a cosmetic nonce-read normalization; no new test was authored for it, since the existing handler tests already exercise the nonce-verification path for all three normalized sites, and normalizing the read cannot change verification outcome per the reasoning above).

After the test run, both Docker stacks were torn down (`make down SITE=free`, `make down SITE=premium`) since this generator brought them up.

`git diff --name-only` confirms zero `.ts`/`.tsx` files in the diff: only `readme.txt`, `ConfigFormHandler.php`, `AdminPages.php`, `PostMeta.php` were changed. No bundle rebuild was needed (PHP-FPM reads source at request time; readme.txt is not compiled).

## Lessons applied

- `enumerate-then-reconcile-for-completeness-contracts` — the core discipline of this task. Ran an inventory-independent ripgrep sweep for the handler surface rather than transcribing the plan's four named handlers, and reconciled every hit (including three the plan did not name: `AdminPages::handleAction`, `PreviewController::handleTemplateRedirect`, `PostMeta::save`) to an explicit disposition in the durable, greppable evidence table above — not just in this prose.
- `handoff-runtime-read` — re-read rsh-3-2's live source (`RestController.php`) at runtime for the exact filter name/default/clamp rather than trusting the task prompt's Predecessor Output section verbatim, per its own instruction to verify against current code.
- `test-failures-never-out-of-scope` / `premium-suite-default-test` — ran the full `make test` gate (both suites, unconditional premium inclusion) as a non-regression check even though the code change was cosmetic; confirmed both green rather than assuming a no-op change couldn't regress anything.
- `agent-git-discipline` — no `git commit` was run; all git interaction was read-only (`git diff --name-only`, `git diff --stat`) for self-verification.
