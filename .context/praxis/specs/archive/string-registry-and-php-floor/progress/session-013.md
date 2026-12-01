# Session 013 - 2026-09-23T00:00:00Z DEVIATION SESSION

## Task: srf-4-3 - Settings + demo-content (_n plurals) + DocsHelpTabs + hub
**Status**: passed
**Complexity**: 4hr

## What was done

Migrated the third and final vertical slice of the free plugin's `SEK\Strings` registry — Google Maps settings (6 constants), demo-content import/removal (including the two `_n()` plural closures `demoContentImported` and `demoContentRemoved`), DocsHelpTabs help-tab titles/paragraphs/editor-tips (12 constants), two "Learn more" link labels (2 constants), and the Help & Resources hub with 11 link-label constants (17 constants) — from 48 `public static function` methods to keyed array entries behind the shared `ArrayRegistry` strict getter, extending the scaffold from srf-4-1 and srf-4-2.

All 48 old methods removed entirely; no shim, no dual path. Five new `protected static function` group methods appended to `Strings.php`:
- `googleMapsSettingsMessages()`
- `demoContentMessages()`
- `docsHelpTabsMessages()`
- `learnMoreLabels()`
- `helpResourcesHubMessages()`

The two `_n()` plural closures preserved byte-identical, with both plural literals and both `/* translators: %d: ... */` comments inline inside `_n()` exactly as they read in the original methods.

All 48 call sites across four consumer files (`Settings.php` ×7, `DemoContentHandler.php` ×5, `DocsHelpTabs.php` ×11, `AdminPages.php` ×25) rewritten to `Strings::get('key')` / `Strings::get('key', ...$args)`. Additionally rewrote 8 name-coupled references in `AdminPagesTest.php` (not named in the task prompt's illustrative test list, but surfaced by the repo-wide sweep); `SettingsTest.php` and `DocsHelpTabsTest.php` updated per prompt; `DemoContentHandlerTest.php` required zero changes (zero old-form references).

Rename ledger extended to 108 rows total (49 srf-4-1 + 11 srf-4-2 + 48 srf-4-3), all marked "No change needed" (all old method names were already role-named). Free `.pot` regenerated with 108 `#:` location relocations; msgid/msgid_plural set unchanged; pro `.pot` byte-identical.

Verification: `make test` passed for both suites (free: 606 tests, 3188 assertions, 1 skip, 0 failures; pro: 281 tests, 1382 assertions, 0 failures); aggregate repo-wide sweep `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` returned zero hits for any free-plugin `SEK\Strings` call; all remaining hits resolve to `\SEKPro\Strings` (the pro plugin's own separate class, Phase 5 scope, confirmed by absence of any `use SEK\Strings;` import in pro plugin).

## Deviations from Plan

**Expected approach:**
The prompt named `SettingsTest.php` and `DocsHelpTabsTest.php` as the test files to update, using these as illustrative examples of name-coupled-test sweep boundaries.

**Reality required:**
The repo-wide aggregate-zero sweep `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` independently surfaced 8 name-coupled `Strings::method()` references in `AdminPagesTest.php` (6 distinct migrated names: `learnMoreConfigSetupLabel` ×2, `learnMoreMapFieldLabel` ×1, `helpResourcesLabel` ×2, `helpResourcesIntro` ×1, `docsEditorTipSavingHalfFinished` ×1, `docsEditorTipUndoRedo` ×1) that neither of the two named test files covered. Since the task's actual completeness contract is the repo-wide aggregate zero (not "the two named test files"), `AdminPagesTest.php` was included in the sweep and rewritten to the getter form.

**Why the deviation:**
Per `enumerate-then-reconcile-for-completeness-contracts`, the sweep is inventory-independent — it reconciles every hit the live grep surfaces, not just the prompt's illustrative file list. The two named test files are examples; the completeness gate is all migrated names repo-wide, production and tests, and the sweep independently discovered `AdminPagesTest.php` as load-bearing. Inventory-anchored checks that skip beyond-named files silently miss reconciliation failures; this discipline surfaces them deterministically.

**What assumption was wrong:**
The assumption that the task prompt's illustrative file list (two test files) was the complete enumeration of all tests needing update. The prompt correctly named the two most obvious files but the completeness contract is the aggregate-zero sweep output, which is a mechanical artefact independent of any prompt boundary.

**What this teaches us:**
When a completeness contract is "aggregate zero over the whole repo" (not "every instance within this boundary"), the completeness gate must be the full sweep, not an inventory-filtered subset. Boundary examples in a task prompt are navigation aids; the contract is the sweep. This reinforces `enumerate-then-reconcile-for-completeness-contracts` as a non-negotiable load-bearing lesson for refactor tasks where "every old method removed" or "every old call replaced" is the acceptance criterion.

**Impact on remaining tasks:**
No impact. `AdminPagesTest.php` is within the free plugin's scope (Phase 4, not Phase 5 or beyond), and all eight references were migrated cleanly. Scope boundaries remain correctly positioned; this is a discipline reinforcement, not a boundary violation.

## Disposition Shifts

**Reinforced patterns:**
- The aggregate-zero sweep is more powerful than a prompt-bounded inventory because it is mechanical and discoverable at runtime. The `enumerate-then-reconcile-for-completeness-contracts` pattern validated once more.
- Call-site rewrites are exhaustively reconcilable when the old method form is grep-distinctive (`Strings::(?!get\b)...` negates the getter). No edge cases or false negatives.
- The `_n()` plural preservation via closure is a working pattern that preserves both literal and metadata inline, with no mangle or reordering.

**Challenged patterns:**
- None. No assumptions in the plan or spec were contradicted.

**New patterns emerged:**
- Three slices now complete the free `Strings` reshape at 108 keys with zero collisions. The per-domain grouping is a scalable, collision-free organizational pattern.
- Role-based naming (key independent of wording) is audit-trail-friendly: every rename row reads "No change needed" because names already described the slot, not the text.

## Validations

- Type-check: Not applicable (PHP refactor, no new surface/signatures)
- Lint: Not applicable
- Tests: PASS (free: 606 tests, 3188 assertions, 1 pre-existing skip, 0 failures; pro: 281 tests, 1382 assertions, 0 failures)
- `.pot` msgid-set: PASS (free msgid/msgid_plural set unchanged, plural count = 2, 108 `#:` location-only changes; pro `.pot` byte-identical)
- Build: Not applicable
- Overall: PASS

## Lessons Applied

- **`refactors-replace`** — All 48 migrated methods removed outright; no dual path, no shim, no legacy stub left behind. The class body contains zero `public static function` registry methods. The pattern is fully seated.
  
- **`handoff-runtime-read`** — The generator read srf-4-2's generator-result handoff in full to get the authoritative current shape of `Strings.php` before editing (the `entries()` merge list, the 12 group-method names already landed, the exact 48-method breakdown by banner group), then read the live source files directly rather than trusting the task prompt's advisory line numbers. Confirmed the prompt's "48 methods, 3 closures" claim and the 6+11+12+2+17 group breakdown against the live file before editing.

- **`enumerate-then-reconcile-for-completeness-contracts`** — The sweep was built by first enumerating the 48 old method names independently from the live `Strings.php` (grouped by banner comment in the source, not reusing the prompt's list uncritically), then running the repo-wide `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` sweep independent of any inventory, and reconciling every hit to either a zero-post-sweep migrated-name row or an explicitly-dispositioned out-of-scope pro-plugin hit. This discipline surfaces the eight `AdminPagesTest.php` references the prompt's two named test files did not cover, which are load-bearing for the aggregate-zero gate.

- **`sweep-table-in-handoff`** — The 48-row sweep table in the generator handoff is the structural, scan-auditable completeness artefact. Each row names the migrated method, the new key, the files containing rewritten call sites, and the post-sweep count (all zero, confirming complete coverage).

- **`test-failures-never-out-of-scope`** — `make test` was run to completion and is green (both suites pass, all 887 tests, 4570 assertions). The `.pot` msgid-set check and pro `.pot` byte-identity check were both run to completion and pass. No failure was deferred or classified as baseline-acceptable.

## Assumption Log Audit

**Spec under review**: `string-registry-and-php-floor` (`.context/praxis/specs/string-registry-and-php-floor/spec.md`).

**Rows considered**: A4 ("Per-domain grouping resolves all role-name collisions") and A5 ("Targeted render coverage").

**Disposition**:

**A4 — Partial evidence update (stays Pending for srf-4-review closure):**
This task completes the free-plugin enumeration with 48 new keys (Groups 13–17: Google Maps, demo-content, DocsHelpTabs, Learn-more, Help & Resources hub). All 108 cumulative free keys (49 srf-4-1 + 11 srf-4-2 + 48 srf-4-3) are now landed. Verified via `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php | sort | uniq -d` (empty output — zero duplicate keys) and `sort -u | wc -l` (108 distinct keys total, matching the rename-ledger row count). A4 gains full free-plugin evidence: per-domain grouping across all three slices yields flat role-key uniqueness at 108-key scale, no collisions. Stays Pending because the definitive confirmation across the complete ledger and the aggregate zero sweep is appropriately the srf-4-review gate, per the task prompt's direction.

**A5 — No change:** This task adds zero new render-coverage assertions. The composed-output coverage from srf-4-1 and srf-4-2 (11 surfaces covered) is carried forward; A5 remains Pending for the Phase 6 full-surface audit and full-spec review, as already recorded in the spec.

## Coordination Notes

Re-carrying from srf-2-2 per prompt instruction:

```
COORDINATION-NOTE (open): [srf-2-2] Strings.php / DocsHelpTabs.php / Settings.php — 23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) surfaced during Phase 2 diagnostic run (deferred: i18n polish opportunities documented for Phase 4/5/6 consideration; not blocking because extraction correctness is verified; owners Phase 4/5/6 to add translators: comments and positional placeholders %1$s, %2$s as follow-up polish)
```

This task does not resolve the audit warnings (scope is the three free-plugin clusters: Google Maps settings, demo-content, DocsHelpTabs, Learn-more, Help & Resources hub). The warnings remain deferred to Phase 5/6 for potential polish. The msgid-set integrity (the load-bearing constraint for this task) is confirmed: free `.pot` msgid/msgid_plural set unchanged, plural count = 2, zero new msgids introduced, only location (`#:`) churn from line-number shifts as methods became array returns.

## Next action

- srf-4-review (Phase 4 review task) is the next pending task; all three Phase 4 standard tasks (srf-4-1, srf-4-2, srf-4-3) now have `status: passed`. The review task depends on all three being complete.
