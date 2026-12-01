# Session 12 — Documentation Step for rsh-5-1 — 2026-09-29

## Task: rsh-5-1 - CSRF confirmation table on admin_post handlers + readme host/edge DoS-responsibility docs

**Status**: passed
**Complexity**: 1hr (documentation step, no code changes)

## What was done

This documentation step received a completed CSRF/nonce confirmation deliverable from the generator and a passed evaluation result. The generator performed an inventory-independent ripgrep sweep of the free plugin's nonce-verification surface and reconciled seven handler call sites (four named in the plan, plus three the independent sweep surfaced) to a structured evidence table. All seven handlers verified both nonce and capability in the correct order before any state-changing work. The generator also added a readme section documenting network-level DoS as a host/edge responsibility and named the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp and 100 default, closing the rsh-3-review L3 coordination note. As an optional Step 4 hygiene pass, the generator normalized all three direct `$_POST` nonce reads it surfaced to the `sanitize_text_field(wp_unslash(...))` idiom already used by `DemoContentHandler`, while leaving a GET-nonce read alone per the task's stated conditionality (no established local GET-nonce sibling pattern to mirror).

## Files changed

**In-repo changes (git-tracked):**
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-5-1/handoffs/index.yaml` — registered generator and evaluator result handoffs
- `site/web/app/plugins/section-editor-kit/readme.txt` — added "Availability & DoS Scope" section documenting host/edge ownership of network-level DoS, explaining why in-app rate limiting is not added (would convert CPU flood to database write flood), naming the plugin's actual availability contribution (input caps, LIMIT-bounded queries, internal chunking), and documenting the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp and 100 default
- `site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` — `handleSubmission()`: normalized the `$_POST['sek_config_nonce_field']` read to `sanitize_text_field(wp_unslash(...))` before `wp_verify_nonce()`
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `handleCreateConfig()`: normalized the `$_POST['sek_create_config_nonce_field']` read the same way
- `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — `save()`: normalized the `$_POST['sek_data_nonce']` read the same way

**Summary**: 5 files changed, 31 insertions(+), 4 deletions(-). All changes are either documentation (readme) or hygiene-only (nonce-read normalization; nonces are fixed-alphabet short strings, so sanitizing before verification is a no-op on well-formed values and cannot change verification outcome for either legitimate or attack cases).

## CSRF confirmation result

The generator enumerated the non-REST nonce-gated surface inventory-independently by grepping for `admin_post_`, `admin_action_`, `wp_verify_nonce`, and `check_admin_referer` across the free plugin, surfacing seven call sites instead of the plan's named four:

1. `ConfigFormHandler::handleSubmission` (`admin_post_sek_save_config`) — `wp_verify_nonce` + `current_user_can('manage_options')` ✓
2. `AdminPages::handleCreateConfig` (`admin_post_sek_create_config`) — `wp_verify_nonce` + `current_user_can('manage_options')` ✓
3. **AdminPages::handleAction** (GET-nonce delete/duplicate action, `sek_config_action`) — not in the plan's named four; independent sweep found it at line 1094 — `wp_verify_nonce` + `current_user_can('manage_options')` ✓ (belt-and-suspenders: both `renderSectionsPage()` and `renderContentTypesPage()` also gate at entry point)
4. `DemoContentHandler::handleImport` (`admin_post_sek_import_demo`) — `wp_verify_nonce` + `current_user_can('manage_options')` ✓
5. `DemoContentHandler::handleRemove` (`admin_post_sek_remove_demo`) — `wp_verify_nonce` + `current_user_can('manage_options')` ✓
6. **PreviewController::handleTemplateRedirect** (non-`admin_post` nonce-gated rewrite endpoint, `template_redirect` action) — not in the plan's named four; independent sweep found it — `wp_verify_nonce` + `current_user_can('edit_post', $postId)` ✓
7. **PostMeta::save** (`save_post` action, `_sek_data` save handler) — not in the plan's named four; independent sweep found it — `wp_verify_nonce` + `current_user_can('edit_post', $postId)` ✓

No nonce-verification `GAP` was found. All state-changing handlers verify nonce before capability in the correct order. The sweep's discovery of three un-named handlers (AdminPages::handleAction, PreviewController::handleTemplateRedirect, PostMeta::save) reflects the `enumerate-then-reconcile-for-completeness-contracts` discipline the generator applied — an independent inventory rather than a hand-transcribed confirmation of the four named handlers. This confirms the completeness of the CSRF surface by structure rather than assertion.

## Readme DoS-responsibility section

The generator added a new top-level `== Availability & DoS Scope ==` section immediately after `== Description ==` (matching the file's existing heading convention, no restructuring). The section states that network-level and volumetric DoS belongs at the host/edge (CDN, WAF, reverse proxy), explains why an in-app rate limiter is not added (it would convert a CPU-bound spike into a database write flood on an uncached site), names the plugin's actual availability contribution (input size caps, `LIMIT`-bounded list queries, internal chunking), and documents the `sek_migrations_sweep_chunk_size` filter with its exact name, `[1, 200]` clamp, and 100 default. The evaluator verified the filter name, clamp, and default against live `RestController.php` source (lines 1680–1690) and confirmed all values are correct.

## Nonce-read normalization (Step 4 hygiene pass)

The generator normalized three direct, un-normalized `$_POST` nonce reads to the `sanitize_text_field(wp_unslash(...))` idiom `DemoContentHandler` already uses:
- `ConfigFormHandler::handleSubmission` (line 25) — nonce action `sek_config_nonce` unchanged, `isset()` guard unchanged
- `AdminPages::handleCreateConfig` (line 912) — nonce action `sek_create_config_nonce` unchanged, `isset()` guard unchanged
- `PostMeta::save` (line 36) — nonce action `sek_save_data` unchanged, `isset()` guard unchanged

The GET-nonce read in `AdminPages::handleAction` (line 1094, `$_GET['_wpnonce']`) was left untouched per the task's stated conditionality. The generator's decision: there is no local GET-nonce sibling pattern elsewhere in the plugin to establish parity (the reference idiom `DemoContentHandler` uses is POST-sourced), and WordPress core's own admin-action links (`wp_nonce_url`) conventionally read back with a bare `$_GET['_wpnonce']` in the vast majority of WP core and plugin code, so inventing a new normalization idiom for this single call site lacks precedent and confidence. The generator explicitly stated this decision rather than silently leaving it inconsistent.

## Make test results

Both Docker stacks were brought up and confirmed accessible. `make test` was run unconditionally (both free and premium suites, `WP_TESTS_LOAD_SEK_PRO=1` per the Makefile):

- **Free suite**: 662 tests, 3288 assertions, 1 skipped (pre-existing, unrelated), 0 failures, 0 errors — `OK, but incomplete, skipped, or risky tests!` (PHPUnit's standard banner for pre-existing skip, not a failure)
- **Premium suite**: 313 tests, 1647 assertions, 0 failures, 0 errors — `OK (313 tests, 1647 assertions)`

Both suites green. This is a non-regression confirmation per the task's framing (the code change is cosmetic nonce-read normalization; no new test was authored, since existing handler tests already exercise the nonce-verification path for all three normalized sites, and normalizing a value before verification cannot change verification outcome). The evaluator re-ran both suites and confirmed the same counts exactly.

## Coordination Notes

COORDINATION-NOTE (closed: rsh-5-1): [rsh-3-review L3] sek_migrations_sweep_chunk_size filter documentation — the filter is now named, documented, and durable in the readme's "Availability & DoS Scope" section with exact filter string, `[1, 200]` clamp, and 100 default value. This closes the rsh-3-review L3 forward coordination note that recorded the gap after rsh-3-2 shipped the filter with no operator-facing documentation.

## Lessons Applied

**`sweep-table-in-handoff` (weight 3, architecture)** — The generator applied this lesson by making the CSRF confirmation auditable by structure rather than prose. The per-handler nonce/capability evidence table (seven rows, including three un-planned handlers surfaced by inventory-independent enumeration) is the durable, greppable artefact that a downstream Phase 6 review can read directly without resorting to walking the prose or re-running the grep. The table's inclusion of the plan-omitted GET-nonce action reflects the independent enumeration the lesson prescribes.

**`enumerate-then-reconcile-for-completeness-contracts` (not in prescribed list, but load-bearing)** — Although not in the task's prescribed `lessons` array, this discipline was the core load-bearing pattern the generator applied. The generator ran an independent ripgrep sweep across the plugin's nonce surface (not merely confirming the plan's named four) and reconciled every hit to an explicit disposition, surfacing three handlers the plan did not name (AdminPages::handleAction, PreviewController::handleTemplateRedirect, PostMeta::save). This enumeration-first approach is distinct from acceptance-criteria confirmation (which would only check the four named handlers) and enforces completeness by structure — the table must be reconciled before closure, and the reconciliation is greppable. This is precisely the machine-readable ledger discipline the lesson teaches.

## Next Action

With rsh-5-1 passed, the next pending task is rsh-5-2 (depends on rsh-5-1). Phase 5 continues with the starter-kit template escaping sweep.
