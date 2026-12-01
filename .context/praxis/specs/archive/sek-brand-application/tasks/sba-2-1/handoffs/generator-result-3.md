# Generator Result — sba-2-1 (Runtime Identity Rename), Iteration 3

## Iteration Context

This is iter-3 after the iter-2 evaluator (`evaluator-result-2.md`) returned verdict `iterate`. iter-2 was the first iteration Phase 1 (mechanical gates) went fully green, which unlocked Phase 2 (rename-completeness sweeps) and Phase 3 (qualitative diff review) for the first time on the 91-row / 233+-file sba-2-1 deliverable. Phase 2's ledger-scoped residual sweep surfaced exactly one category-3 finding (F1, blocking) plus one informational finding (F2, explicitly not blocking — "no ledger row governs it," routed to a future ledger amendment or task, not this one). This iteration's sole job is closing F1. iter-2's deliverable (all mechanical gates green, handshake contract intact, scope containment clean, 91 ledger rows `done`) is preserved as-is; this handoff documents only the delta.

## What Was Fixed

### F1 — Living residue of a `done` sba-2-1 row: stale display string in `Bootstrap.php:86`

The rename ledger's plugin-header display-name prose row (`WP Component Editor` / `WordPress Component Editor` → `Section Editor Kit`, `assigned_task: sba-2-1`, `status: done`) explicitly names `wp-component-editor-pro/includes/Bootstrap.php:86` in its `locations_sample`. Live code at `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php:86` (the admin-notice heading shown when `global.yaml` is invalid — the Global Sections degraded-mode notice) read:

```php
. '<strong>' . esc_html__('WP Component Editor Pro', 'section-editor-kit-pro') . ':</strong> '
```

Prior iterations correctly renamed the `esc_html__()` text-domain argument (`wp-component-editor-pro` → `section-editor-kit-pro`) but missed the translatable **display string** on the same line — the exact string the row authorises and claims done. Fixed by renaming the display string to match the header rename already applied everywhere else:

```php
. '<strong>' . esc_html__('Section Editor Kit Pro', 'section-editor-kit-pro') . ':</strong> '
```

No test file changed: the evaluator confirmed (and I independently re-confirmed via `rg -n "Global Sections feature is disabled|WP Component Editor Pro|Section Editor Kit Pro" site/web/app/plugins/section-editor-kit-pro/tests/*.php` → zero hits) that no PHPUnit test asserts this string, so there is no test-side consumer to update.

No ledger row status change: the row was already correctly `status: done` before this iteration — the row correctly claims the location, iter-1/2's execution of it was simply incomplete at that one line. This is a completeness fix within an already-flipped row, not a new row addition or a status flip. I added a changelog entry to `rename-ledger.md` documenting the fix for auditability (see Files Changed below).

**F2 is explicitly out of authorized scope for this iteration** (per the dispatch instructions) and was left untouched. For completeness: F2 is the evaluator's informational note about a systematic `'WP Component Editor: '` error-message-prefix convention across `ConfigFileManager.php`, `ConfigLoader.php`, `AssetLoader.php`, `helpers.php`, and `src/types/index.ts` — the evaluator's own framing states "not blocking, no ledger row governs it" and "reads as a ledger-authoring gap... rather than an sba-2-1 execution failure." No code or ledger change was made for F2.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` | Line 86: `esc_html__('WP Component Editor Pro', 'section-editor-kit-pro')` → `esc_html__('Section Editor Kit Pro', 'section-editor-kit-pro')` — closes evaluator Finding F1 |
| `/data/projects/wp-component-editor/.context/praxis/specs/sek-brand-application/rename-ledger.md` | Appended a changelog entry (frontmatter `changelog:` array) documenting the iter-3 targeted fix and its disposition of F2 as out-of-scope; no row status changes (the row was already `done`) |

## No Changes to Other Files

The remaining iter-2 deliverable — all `git mv` operations, composer manifests, namespaces, constants, the free↔pro handshake (`plugins_loaded` 5/10/20 hierarchy, duplicate `version_compare`, six-element fallback guard), hooks, meta key, REST + preview route, tables, nonces, admin slugs, asset handles, theme partials, `.sek.yml` loaders, mount class, JS globals, data attributes, BEM blocks, postMessage protocol, `SEK_BUILD_PROFILE`, npm scripts, the schema-pipeline rename, composer regeneration, and all test files including the two targeted fixes from iter-2 (`scripts/lint-config.test.ts`'s `'component'`→`'section'` schemaType, `WP_TESTS_LOAD_WPCE_PRO` revert across nine files) — is unchanged. See `generator-result-1.md` (233 files touched, full "What was implemented"/"Files changed" detail) and `generator-result-2.md` (the two iter-2 targeted fixes) for the unchanged carry-forward. No `git mv` operations were reverted or altered.

## Verification Run This Iteration

- `rg -n "WP Component Editor Pro" site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — zero hits (exit 1), confirms F1 closed.
- `rg -n "Section Editor Kit Pro" site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — one hit at line 86, confirms the new string landed.
- `rg -n "Global Sections feature is disabled|WP Component Editor Pro|Section Editor Kit Pro" site/web/app/plugins/section-editor-kit-pro/tests/*.php` — zero hits, confirms no test needed updating.
- `rg -n "WP Component Editor Pro" .` repo-wide (excluding `node_modules`, `.context`, `vendor`, `dist`) — only remaining hits are the ledger-exempted `"Install WP Component Editor Pro"` CTA string in `src/components/GreyedOutTab.tsx`, `GreyedOutTab.test.tsx`, `ComponentSelectorModal.tsx` (routed to Phase 7 per its own ledger row, out of scope for sba-2-1). No other residue.
- `docker exec wce_free_php_cli php -l /var/www/html/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — "No syntax errors detected."
- `npx vitest run scripts/lint-config.test.ts` — 17/17 passed (unaffected by this PHP-only change; re-run to confirm no regression).
- `npm run type-check` — exit 0.
- `make test` (both live docker sites) — free suite 462/462 (1 skipped, matches baseline), premium suite 255/255, 1358 assertions, 0 failures, no fatal. Premium suite exercises `Bootstrap.php` directly (`BootstrapTest.php`) with no regression.

## Deviations

None beyond iter-1's pre-approved Makefile path split (carried forward unchanged — see `generator-result-1.md` Deviations item 1). This iteration's fix is a single-line, direct, targeted response to the evaluator's one named blocking finding (F1) — no scope expansion, no new ledger rows, no additional identifiers touched, and F2 (informational, explicitly out of authorized scope for this retry) was correctly left untouched.

## Lessons applied

- **`refactors-replace`**: F1 was a partial-rename residue — the text-domain argument had been renamed but the co-located display string had not, leaving a "half-migrated" state on a single line. The fix completes the migration on that line rather than leaving the old string as a de-facto secondary identity string; no dual naming survives.
- **`test-failures-never-out-of-scope`**: not directly exercised this iteration — Phase 1 (mechanical gates) was already fully green entering iter-3 per the evaluator's iter-2 report, and this iteration's fix did not touch any failing gate. Re-ran the full `make test` suite regardless to confirm the fix introduced no regression (see Verification Run above), consistent with the lesson's discipline of never assuming a change is gate-neutral without checking.
- **`handoff-runtime-read`**: read `generator-result-2.md` and `evaluator-result-2.md` in full at session start per the dispatch instructions before making any edit, rather than relying on task-prompt line numbers (which the prompt itself warns go stale across sequential edits) — the exact blocking location (`Bootstrap.php:86`) and its precise defect (text-domain renamed, display string not) came directly from the evaluator's Finding F1 write-up.
- Other prescribed lessons (`wp-cross-plugin-hook-contract`, `cross-source-schema-parity`, `schema-generation-invariant`) were not re-exercised this iteration — the fix does not touch the handshake mechanism, cross-language mirrors, or the schema pipeline. Carry-forward unchanged; see `generator-result-1.md` Lessons applied section for how they applied to the original pass.

## Coordination notes for sba-2-2 and sba-2-3

Carry-forward unchanged from `generator-result-1.md`'s and `generator-result-2.md`'s "Coordination notes" sections — no new coordination surface was introduced by this iteration's single-line fix. F2 (the `'WP Component Editor: '` error-message-prefix convention across `ConfigFileManager.php`/`ConfigLoader.php`/`AssetLoader.php`/`helpers.php`/`src/types/index.ts`) remains an ungoverned surface with no ledger row and no assigned task — per the evaluator's own framing this most likely routes to a ledger amendment or a new task rather than silently surviving to the Phase 8 closure audit; flagging again here for whoever picks up ledger maintenance next, since sba-2-1's mandate does not extend to authoring new ledger rows outside a discovered-row (ledger-miss) scenario, and F2 is explicitly not a ledger miss (the evaluator characterizes it as an authoring gap, not an unauthorized-but-necessary rename).
