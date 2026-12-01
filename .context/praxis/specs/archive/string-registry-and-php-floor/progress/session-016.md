## Session 016 - 2026-09-24T00:00:00Z DEVIATION SESSION

### Task: srf-5-1 - Convert pro Strings to array + trait, mirroring the free pattern
**Status**: passed
**Complexity**: 3hr

### What was done

The entire pro `SEKPro\Strings` class was reshaped from 28 individual `public static function` methods to keyed array entries behind the shared `ArrayRegistry` strict getter, mirroring the completed free `SEK\Strings` canonical shape byte-symmetrically. All 28 old methods were removed (no shim, no dual path); every call site across 5 pro consumer/test files (46 call sites total) was rewritten from `Strings::oldMethod()` to `Strings::get('newKey')`, including the load-bearing version-guard closure at `section-editor-kit-pro.php:95`. The reshaped class mirrors the free shape exactly: `use SEK\Core\Support\ArrayRegistry;` + `use ArrayRegistry;` inside the class body, 8 `protected static function <group>(): array` methods (one per banner group) with docblock and banner-comment preservation, `protected static function entries(): array` returning a single `array_merge()` of all groups. Constant entries are stored as `'roleKey' => __('literal', self::DOMAIN)`; the one parameterized closure (`versionGuardNotice`) is stored with its `sprintf(__(...))` body inline. The pro `.pot` was regenerated via `make make-pot` (msgid set unchanged, only 28 `#:` location lines relocated); the free `.pot` remains byte-identical (no free source was touched). A new `rename-ledger-pro.md` was created with 28 rows across 8 groups, mirroring `rename-ledger-free.md`'s format. Both PHPUnit suites are green (free: 606 tests / 3188 assertions / 1 pre-existing skip / 0 failures; premium: 281 tests / 1538 assertions / 0 failures).

### Deviations from Plan

**No deviations.** The approach followed the task prompt exactly: mirrored the free canonical shape byte-symmetrically (trait-use form, `entries()`/group-method structure, constant/closure storage, banner-comment preservation), migrated all 28 methods in a single pass (no vertical-slice split, per the prompt's explicit note that Phase 5 has none), rewrote every call site across all 5 consumer/test files the prompt named, preserved every literal byte-identical (including the two multi-line concatenations and the trailing-colon-space literal), did not touch the free `SEK\Strings` class, `DocsLinks.php`, or the `ArrayRegistry` trait, and did not add out-of-scope i18n polish. The pro tree sweep returned the aggregate zero the task requires: `rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` → zero matches, exit 1. All 28 keys landed as distinct entries (global-uniqueness check via `sort | uniq -d` → empty).

### Disposition Shifts

**Reinforced patterns:**
- The pro reshape confirms the free-phase pattern: array+closure shape + strict getter + per-domain grouped methods + role-based keys. The structural symmetry holds at scale: both the 108-key free class and the 28-key pro class follow the identical shape, with no adaptation forced by domain-specific constraints.
- The single-task phase-5 scope confirms: large reshapes can be done monolithically for a smaller registry (pro's 28 methods vs. free's 108 split across 3 tasks in Phase 4) without loss of clarity or completeness.

**Patterns reinforced at spec level:**
- The naming-convention rule 2 update from srf-4-review (group-local → global uniqueness per class) holds correctly: the pro class's 28 flat keys are globally unique within pro's own `entries()` map, and the cross-plugin key-space separation (pro 28 keys are fully independent of free 108 keys) is honored in `rename-ledger-pro.md`'s opening note.

### Assumption Validation Log Audit

The spec's Assumption Validation Log (A1–A6) was reviewed. A1 and A6 gain reinforced grounding from this phase:

**A1** ("Array+closure make-pot extraction-safe, incl. `_n()` plurals"): **Confirmed, reinforced.** The pro reshape preserves the pro msgid set across the full-class transformation: all 28 literal strings extracted identically to pre-reshape (only the 28 `#:` location lines relocated; zero msgid-semantic changes). No `_n()` plurals in the pro class (the class carries no plural entries), but the closure-storage shape for `versionGuardNotice` (parameterized `sprintf(__(...))`) proved extraction-safe within the closure body, consistent with A1's proven array+closure shape.

**A6** ("Real-codebase make-pot run is clean"): **Confirmed, reinforced.** The real-codebase pro `.pot` run shows:
- msgid set invariant: `diff <(git show HEAD:...pro.pot | rg '^msgid' | sort) <(rg '^msgid' ...pro.pot | sort)` → empty (set identity held)
- `git diff --stat` on the pro `.pot`: 56 insertions / 56 deletions; independently confirmed every changed line is a `#:` location comment (zero non-location diff lines)
- free `.pot` byte-identical: `git diff --stat -- site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` → no output (empty), confirming Phase 5 touched no free source
- Diagnostic (non-`--skip-audit`) `wp i18n make-pot` run re-confirmed the srf-2-2 pro warning: 1 missing-translators-comment on `versionGuardNotice` (same warning as Phase 2, location shifted from `:33` to `:77`). Per the task boundary ("Do NOT add `/* translators: */` comments"), this warning is deliberately left unresolved — it remains open coordination-note debt for Phase 6 polish.

**Rows not closing this phase:** A2, A3, A4, A5 remain at their existing states. A4 ("per-domain grouping resolves collisions") was Confirmed at srf-4-review for the free 108-key reshape; the pro reshape re-exercises the same mechanics cleanly (28 distinct keys, no collision forced), re-validating the convention's applicability without advancing A4's status. A5 ("targeted render coverage proportionate") stays Pending — Phase 6's full-surface audit will handle it.

### Coordination Notes

COORDINATION-NOTE (open): [srf-2-2, re-carried] section-editor-kit-pro Strings.php — 1 make-pot audit warning (pro missing-translators-comment on `versionGuardNotice`) surfaced during Phase 2 diagnostic run; re-confirmed this phase (warning at new location `includes/Strings.php:77`; location relocated from old method `:33` but warning text identical); deferred for Phase 4/5/6 i18n-polish consideration per srf-2-2 scope boundary (Phase 2 edits only make-pot invocation, not registry source; this task is a pure container reshape, not i18n-polish; owner: Phase 6 i18n-polish cleanup or dedicated review)

### Validations

- Type-check: not-applicable (PHP backend only; no type-analysis gate)
- Lint: not-applicable
- Tests: PASS (free: 606/606 tests, 3188 assertions, 1 pre-existing skip, 0 failures; premium: 281/281 tests, 1538 assertions, 0 failures; exit 0)
- Build: not-applicable
- `.pot` msgid-set integrity: PASS (pro set-diff empty; free byte-identical)
- Pro-tree aggregate sweep: PASS (zero `Strings::(?!get\b)\w+\(` call sites post-reshape; 46 `Strings::get(` sites confirmed across 5 consumer/test files; per-key nonzero counts matched expected call-site counts 1-4)
- Global key-uniqueness: PASS (28 distinct keys in pro class; no `uniq -d` duplicates; 28 ledger rows)

### Lessons Applied

**`cross-source-schema-parity`** — The pro `Strings.php` reshape mirrors the free canonical class byte-symmetrically: same `use SEK\Core\Support\ArrayRegistry;` + in-class `use ArrayRegistry;` form, same `protected static function entries(): array` returning a single `array_merge()` of group methods in banner order, same `/** @return array<string, string|\Closure> */` docblock on every group method, same constant-vs-closure storage shape, same flat-camelCase key convention. The generator read the completed free `Strings.php` in full before drafting the pro shape and matched its structure entry-for-entry, not just at the class-declaration level but at the docblock-comment and banner-grouping level (e.g., the srf-4-3 docblock update pattern was mirrored). The pro mirrored the free canonical structure cleanly, with no adaptation forced.

**`refactors-replace`** — All 28 migrated methods were removed outright; no dual path, no shim, no commented-out method left behind. The class body now contains zero `public static function` registry methods (confirmed: the only surviving occurrence of the string "public static function" in the file is inside a docblock sentence describing the *absence* of such methods).

**`handoff-runtime-read`** — Before writing any code, the generator read the completed free `Strings.php` in full (and srf-4-3 generator-result handoff for the shape template and docblock-update pattern), the `ArrayRegistry` trait, the naming-convention doc, `rename-ledger-free.md`, and then read the live pro `Strings.php`, `AdminPages.php`, `DocsHelpTabs.php`, `Bootstrap.php`, `section-editor-kit-pro.php`, and `tests/DocsHelpTabsTest.php` directly rather than trusting the task prompt's advisory line numbers.

**`enumerate-then-reconcile-for-completeness-contracts`** — The 28-row sweep table was built by first enumerating the 28 old method names independently from the live `Strings.php` (grouped by banner comment), cross-checked against the prompt's 8-cluster/28-method breakdown, then running the prescribed pro-tree `rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` sweep independent of any inventory, reconciling to a zero-hit aggregate result. Same discipline confirmed the global-uniqueness `uniq -d` check and the 28-distinct-key count independently of the ledger's row count.

**`sweep-table-in-handoff`** — The 28-row sweep table (generator-result lines 94–125) is the structural, scan-auditable completeness artefact, paired with the aggregate pro-tree zero-hit sweep result and the positive `Strings::get(` confirmation with per-key nonzero counts.

**`test-failures-never-out-of-scope`** — `make test` (both suites, live against the Docker premium-site stack) was run to completion and is green (free: 606 tests / 3188 assertions / 1 pre-existing skip / 0 failures; premium: 281 tests / 1538 assertions / 0 failures); `make make-pot` was run to completion (exit 0) and both the pro msgid-set-identity check and the free byte-identity check passed. No failure was deferred, waived, or classified as baseline-acceptable.

### Next action

Task srf-5-1 is complete. The next pending task is **srf-5-review** (depends on srf-5-1; status: pending). Phase 5 completion depends on srf-5-review passing. All prerequisites for srf-5-review are satisfied (srf-5-1 now passed).
