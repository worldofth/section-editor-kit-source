# Code Review: string-registry-and-php-floor - Phase 4: Strings reshape — free

## Summary

Phase 4 is the spec's largest reshape: it converts the free plugin's `SEK\Strings` registry from
one-`public static function`-per-string to per-domain keyed array methods behind the shared
`ArrayRegistry` strict getter, across three green-throughout vertical slices — srf-4-1 (scaffold + 8
AdminPages chrome clusters, 49 methods), srf-4-2 (config/error-prefix + ConfigFormHandler/AssetLoader/
MetaBox, 11 methods), srf-4-3 (Settings + demo-content `_n()` plurals + DocsHelpTabs + Help hub, 48
methods). 108 methods migrated, ~140 call sites rewritten (88 in `AdminPages.php`), across free
production source and tests.

The terminal state is exactly the pattern Phase 5 (pro) will mirror: `Strings.php`'s class body is
`use ArrayRegistry;` + `entries()` (a flat `array_merge()` of 17 per-group array methods) + the 17
group methods, with **zero** `public static function` registry methods remaining. Every literal moved
byte-identical; the parameterized/plural minority became closures keeping their `sprintf(__())` /
`_n()` calls, placeholders, and `/* translators */` comments inline. The rename ledger is complete at
108 rows with global key uniqueness.

I independently re-ran every certification the phase gates on (aggregate old-form sweep, global
key-uniqueness, memoization anti-grep, `make test` both suites, `.pot` regenerate-and-compare). All
pass. This review certifies assumption **A4** and records **A5** as advancing-but-still-Pending.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/includes/Strings.php` | Full reshape: `use ArrayRegistry` + `entries()` + 17 group methods; 108 static methods removed | PASS |
| `section-editor-kit/includes/AdminPages.php` | 88 call sites → `Strings::get(...)` | PASS |
| `section-editor-kit/includes/ConfigLoader.php` | 4 call sites (error-prefix family) | PASS |
| `section-editor-kit/includes/ConfigFileManager.php` | 3 call sites (shared error-prefix) | PASS |
| `section-editor-kit/includes/ConfigFormHandler.php` | 7 call sites (incl. cross-slice `anErrorOccurred`, `permissionDenied`) | PASS |
| `section-editor-kit/includes/AssetLoader.php` | 1 call site (`yoastVersionNotice`) | PASS |
| `section-editor-kit/includes/MetaBox.php` | 1 call site (`noConfigFoundForPostType`) | PASS |
| `section-editor-kit/includes/Settings.php` | 9 call sites (Google Maps + cross-slice `permissionDeniedForPageAccess`) | PASS |
| `section-editor-kit/includes/DemoContentHandler.php` | 9 call sites (demo-content, `_n()` plurals, cross-slice) | PASS |
| `section-editor-kit/includes/DocsHelpTabs.php` | 13 call sites | PASS |
| `section-editor-kit/tests/AdminPagesTest.php` | Folded capability/security coverage + name-coupled updates | PASS |
| `section-editor-kit/tests/ConfigFormHandlerTest.php` | New/extended composed-output assertions | PASS |
| `section-editor-kit/tests/AssetLoaderTest.php` | `yoastVersionNotice` rendered-text assertion | PASS |
| `section-editor-kit/tests/ConfigLoaderTest.php` | `duplicateSectionHandle` rendered-text assertion | PASS |
| `section-editor-kit/tests/SettingsTest.php` / `DocsHelpTabsTest.php` | Name-coupled getter-form updates | PASS |
| `section-editor-kit/languages/section-editor-kit.pot` | `#:` location relocation only; msgid set invariant | PASS |
| `conventions/rename-ledger-free.md` | 108 rows (49 + 11 + 48) | PASS |
| `spec.md` | A4/A5 rows advanced to partial-Pending | PASS |

Scope containment holds: the pro `Strings` class, `DocsLinks.php`, the `ArrayRegistry` trait, and the
pro `.pot` are all untouched (empty diffs, confirmed independently).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx` touched — PHP-layer refactor |
| Lint | N/A | Same |
| Tests | PASS | `make test` exit 0. Free: 606 tests, 3188 assertions, 1 pre-existing skip. Premium (`WP_TESTS_LOAD_SEK_PRO=1`): 281 tests, 1382 assertions. Both suites green. |
| Build | N/A | No JS build surface |
| Browser | N/A | Server-side render surfaces covered by PHPUnit |
| `.pot` msgid-set integrity | PASS | `make make-pot` regenerated independently; free msgid set diff vs `HEAD` empty; `msgid_plural` count 2; pro `.pot` byte-identical; working tree clean after regen (committed relocated `.pot` == fresh regen). |

## What's Good

- **Terminal-state discipline is exact.** `Strings.php` ends at `use ArrayRegistry;` + `entries()` +
  17 group methods, zero surviving `public static function` registry methods (the only textual match
  for `public static function` is the docblock line documenting that none remain). `entries()` is a
  single flat `array_merge()` of all 17 groups, appended-not-restructured across the three slices.
- **Vertical-slice discipline held across cross-file callers.** The traps the task prompts flagged —
  `anErrorOccurred` (migrated by srf-4-1, also called from `ConfigFormHandler.php`), the shared
  error-prefix `failedToParseSectionConfig`/`failedToParsePostTypeConfig` (called from both
  `ConfigLoader.php` and `ConfigFileManager.php`), the `permissionDenied`/`securityCheckFailed`
  cross-file callers — were all rewritten in the same slice that removed the method. No surviving
  old-form call site fatals.
- **Closures preserve gettext inline.** The 2 `_n()` plural closures (`demoContentImported`,
  `demoContentRemoved`) keep both plural literals AND the `/* translators: %d … */` comment inline
  inside the closure body (verified by direct read of `demoContentMessages()`); the `sprintf(__())`
  family keeps its calls and `%s` placeholders inline; constants are plain `__('literal', self::DOMAIN)`.
- **No memoization anywhere** — `rg -n 'static \$' Strings.php` returns nothing, so `entries()` and
  every group method build fresh on each call (no frozen translated bytes / locale-switch staleness).
- **Folded render coverage is proportionate.** srf-4-1 added composed-output assertions for the
  capability/security family through `Strings::get(...)`; srf-4-2 added 6 more for the error/notice
  family; the message family (not every string) is covered — exactly the A5 targeted shape.
- **The reshape kept the `.pot` honest.** Every literal relocated but none changed, so the extracted
  msgid/msgid_plural set is invariant while the `#:` locations legitimately churned and were committed
  — and the pro `.pot` stayed byte-identical, proving Phase 5's surface was not touched.

---

## Section 1: Code Findings

No defects were found. Every phase-specific focus area was independently verified and holds; the
positive confirmations are recorded under `## What's Good` and the appendices.

### Critical (C)

None.

### High (H)

None. Specifically confirmed absent: no surviving old-form call site (aggregate sweep zero), no
surviving static registry method, no cross-group key collision, no memoization, no dropped translators
comment or wrapped-later literal, no free msgid-set change, no pro `.pot` diff.

### Medium (M)

None. The AVL rows A4/A5 are correctly still `Pending` (they narrate only partial srf-4-1/srf-4-2
evidence and explicitly defer definitive closure to this review) — so there is no narrated-but-absent
AVL edit to flag; the `spec.md` diff (`git diff fbea1774..HEAD -- spec.md`) shows exactly the A4/A5
partial-evidence update landed. Key naming was spot-checked against the convention (see Appendix A) and
no wording-echo key was found.

### Low (L)

None.

### Process Observations

#### Common Friction Points

Aggregating the nine `process-reflection-*.md` files, friction was minimal and non-systemic:
- srf-4-3 noted "stale IDE diagnostics on every `Strings.php`-adjacent edit" — a tool-latency
  observation, not a prompt defect.
- srf-4-1 noted a one-off Bash-tool double-tag harness slip, self-classified as not warranting a
  prompt change.
- All three generators reported `make test` / `make make-pot` / the `.pot` set-diff running clean on
  first invocation with the stack already up — no container-startup friction.

No friction point recurred across ≥2 tasks in a way that traces to an ambiguous or conflicting prompt.

#### Effective Patterns

- `handoff-runtime-read` (weight 5) was load-bearing and worked: srf-4-2 and srf-4-3 each re-read the
  predecessor's generator-result handoff for the current `Strings.php` shape (merge list, already-
  migrated groups) before editing the same file, rather than trusting stale plan line numbers.
- The repo-wide `rg -nP 'Strings::(?!get\b)\w+\('` sweep cleanly separated free hits from pro
  (`SEKPro\Strings`) hits by namespace on first run — the disposition was unambiguous.
- `enumerate-then-reconcile` surfaced the 8 name-coupled `AdminPagesTest.php` references the srf-4-3
  prompt's illustrative test list (`SettingsTest`/`DocsHelpTabsTest`) did not name; because the
  completeness contract is the repo-wide aggregate zero, the generator correctly rewrote them too.

#### Prompt Improvement Recommendations

- The srf-4-3 prompt named `SettingsTest.php` and `DocsHelpTabsTest.php` as the tests to update, but
  the aggregate-zero contract obliged also touching `AdminPagesTest.php` (8 name-coupled references).
  The generator handled it correctly via `enumerate-then-reconcile`, but the prompt could state
  "illustrative, not exhaustive — the repo-wide sweep is the contract" beside any named test list to
  pre-empt a boundary-vs-contract ambiguity. Low priority (no failure resulted). Detail in Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

All three tasks were prescribed the same five lessons in `tasks/index.yaml`:
`refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`,
`sweep-table-in-handoff`, `test-failures-never-out-of-scope`. Each progress session records the same
five as `lessons_applied`. The code evidence confirms every one:

- **`refactors-replace`** — all 108 old methods removed outright; no shim, no dual path, no
  commented-out method. Confirmed by the aggregate-zero sweep and the terminal `Strings.php` body.
- **`handoff-runtime-read`** — confirmed by the clean sequential extension of `entries()` across three
  slices with no half-migrated group and no restructured merge.
- **`enumerate-then-reconcile-for-completeness-contracts`** — each slice's sweep table reconciles every
  migrated method to a zero-hit row; srf-4-3's surfacing of the un-named `AdminPagesTest.php`
  references is the discipline working as intended.
- **`sweep-table-in-handoff`** — 49-, 11-, and 48-row sweep tables present in the three handoffs.
- **`test-failures-never-out-of-scope`** — both suites run to green in every slice; no failure
  deferred or waived.

No discrepancy between prescribed, self-reported, and code-evidenced application. The lessons were
effective in preventing the known failure modes (surviving old-form callers, half-migrated file,
silent key collision).

### Suggested Actions

- **Convention-hygiene amendment (naming-convention doc rule 2).** `string-key-naming-convention.md`
  rule 2 states keys need only be "unique **within** their group — the group itself *is* the
  namespace." This is **mechanically insufficient** under the shipped registry: `entries()` is a flat
  `array_merge()` and `Strings::get('key')` has no group qualifier, so `array_merge` silently keeps the
  last of any colliding keys and a **cross-group** duplicate would make one literal unreachable. The
  reshape got this right in practice (the ledger and every task prompt reaffirmed a global-uniqueness
  override, and the `uniq -d` check is empty at 108 keys), but the convention doc's normative text
  still reads as group-local. Recommend amending rule 2 to require **global uniqueness across the
  merged `entries()` map**, keeping the "don't defensively group-prefix" guidance as the tension it
  balances. This matters before Phase 5 (pro) mirrors the pattern. Routed to Section 3 as a concrete
  doc edit.
- **No new lessons recommended.** The phase exercised the existing catalogue cleanly; nothing observed
  is an un-captured reusable pattern. The five prescribed lessons all earned their keep.
- **No weight adjustments.** The five lessons are already appropriately weighted for this spec;
  Phase 5 will re-exercise the same set, so a mid-spec adjustment is premature.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **srf-4-1** (scaffold + 49 methods): `refactor.md` generator + `deviation.md` documentation. Prompt
  effectiveness high — the generator produced the scaffold shape, the 8 groups, and the folded A5
  coverage exactly as the manifest customisations described. The one judgment call (the defensively-
  unreachable `permissionDeniedForAction` inner check, tested via reflection) was handled honestly and
  recorded. No prompt friction.
- **srf-4-2** (11 methods): same template stack. The generator correctly identified 6 unasserted
  surfaces to fold coverage for (one more than the prompt's illustrative 5) and recounted the 48
  remaining methods from the live file rather than propagating a non-reconciling prose breakdown from
  srf-4-1's handoff — `handoff-runtime-read` working as designed.
- **srf-4-3** (48 methods, incl. the `_n()` plurals): same stack. The `_n()` closure special case
  landed correctly (both plural literals + translators comment inline). The only boundary friction —
  the un-named `AdminPagesTest.php` references — was resolved correctly by treating the aggregate-zero
  sweep as the contract. Evaluator validations were correct and complete: the PHP gate + the
  first-class `.pot` msgid-SET-integrity phase caught exactly the right invariants (set-identity, not
  byte-identity; `msgid_plural` count 2; pro byte-identical).

Validations accuracy across all three: the evaluator prompt's stripping of TypeScript checks to
not-applicable and its addition of the msgid-set-integrity phase matched the task shape precisely. No
validation was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-4-1 | `templates/base/standard-pipeline.yaml` | 6 (refactor.md retune for first slice; Mode-B runtime-read; per-method sweep contract; A5 folded coverage; PHP-only + msgid-set evaluator; deviation.md docs) | None structural — handoffs matched expected format |
| srf-4-2 | `templates/base/standard-pipeline.yaml` | 6 (second-slice retune; runtime-read of srf-4-1 handoff; per-method sweep; error/notice folded coverage; msgid-set evaluator; deviation.md) | None structural |
| srf-4-3 | `templates/base/standard-pipeline.yaml` | 6 (final-slice retune; runtime-read of srf-4-2 handoff; `_n()` plural special case; aggregate-zero contract; msgid-set + plural-count evaluator; deviation.md) | AdminPagesTest.php scope expansion — documented deviation, not a template gap |

### Pattern Observations

- **Customisation candidates**: The three-slice "green-throughout vertical slice of one file behind a
  shared trait" shape recurred identically across srf-4-1/4-2/4-3 (and will recur in Phase 5 pro). All
  three reused `refactor.md` with near-identical customisation prose. This is a candidate for a named
  `refactor.md` variant or a documented recipe — see Specific Recommendation 2.
- **Context removal candidates**: None. All three used Mode-B (empty `context[]` + annotated
  runtime-read list); no unused context files to prune.
- **Optional step candidates**: None skipped across the phase.
- **Handoff format candidates**: The generator-result handoff served as the authoritative
  file-state record for the next slice and was parsed correctly each time — the `sweep-table-in-handoff`
  format worked as the successor's runtime-read anchor. No revision needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` § `### 2. Per-domain group provides the namespace`
- **Change**: Amend rule 2 so it requires **global uniqueness across the merged `entries()` map**, not
  just within-group uniqueness. State the mechanical reason inline: `entries()` is a flat `array_merge()`
  and `Strings::get('key')` is a group-unqualified lookup, so `array_merge` silently drops the earlier
  of any cross-group collision. Keep the existing "do not defensively group-prefix" guidance and frame
  the two as the balance to strike (short role names that are nonetheless globally unique).
- **Evidence**: srf-4-1/4-2/4-3 each had to override rule 2 with a global-uniqueness discipline
  (recorded in every task prompt, the ledger's key-uniqueness notes, and the `uniq -d` checks); the doc's
  normative text still reads group-local, contradicting how the registry actually resolves keys.
- **Rationale**: Phase 5 (pro) mirrors this pattern against `rename-ledger-pro.md`; the convention is
  the pro reshape's normative reference, and shipping it with a mechanically-wrong uniqueness rule
  invites a real cross-group collision (a silently-unreachable literal) in the pro pass.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/refactor.md` § the introduce-new/update-call-sites/delete-old/verify-removal sequence
- **Change**: Add a short "illustrative test lists are not the completeness contract" note: when the
  prompt names specific test files to update AND states a repo-wide aggregate-zero sweep as the gate,
  the sweep is authoritative — rewrite every name-coupled reference the sweep surfaces, not only the
  named files.
- **Evidence**: srf-4-3 found 8 name-coupled `Strings::method()` references in `AdminPagesTest.php`,
  which the prompt's named test list (`SettingsTest`/`DocsHelpTabsTest`) omitted; `enumerate-then-
  reconcile` caught them, but the boundary-vs-contract tension cost a documented deviation.
- **Rationale**: Cheap prophylactic that removes an ambiguity the Phase 5 pro reshape will hit again
  (its own test suite has the same name-coupling shape).

---

## Phase 4-Specific Analyses

### Appendix A — Rename-Ledger Completeness Table (A4 certification record)

`conventions/rename-ledger-free.md` reconciles all 108 free methods:

| Slice | Ledger rows | Groups | Every old method → exactly one role key |
|-------|-------------|--------|------------------------------------------|
| srf-4-1 | 49 | Groups 1–8 | Yes |
| srf-4-2 | 11 | Groups 9–12 | Yes |
| srf-4-3 | 48 | Groups 13–17 | Yes |
| **Total** | **108** | **17** | **Yes — no orphan** |

Global-uniqueness verification (independently re-run, not trusted from handoffs):
- `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php | sort | uniq -d` → **empty** (no cross-group
  duplicate).
- distinct-key count (`sort -u | wc -l`) = **108**; total key lines = **108** → distinct == ledger rows.

Role-not-wording spot-check (rule 1 — "would the name survive the literal being reworded?"), 8 keys:
- `saveButton` (was `saveConfigButton()`) — role; survives "Save Config" → "Save". PASS
- `pageTitle` / `menuTitle` (was `pageEditorTitle()` / `menuEditorTitle()`) — name the `add_menu_page`
  slots, not the current copy. PASS
- `editConfigFileTitle` (was `editConfigurationFileTitle()`) — role, shortened to the codebase's
  `sek-config` abbreviation convention, not tied to exact wording. PASS
- `permissionDeniedForPageAccess` / `permissionDeniedForAction` / `permissionDenied` (was the three
  `insufficientPermissions*()` variants) — name the outcome + qualifier, not the sentence. PASS
- `configSetupHeading` / `configSetupDescription` (was `sekConfigEditorSetupHeading()` /
  `noConfigFileFoundDescription()`) — renamed off the "…Setup" / "not found" wording onto the slot.
  PASS
- `createConfigButton` (was `createConfigurationButton()`) — role, matches `saveButton` brevity. PASS
- `demoContentActionFailed` (closure) — names the failure-notice role independent of the error-prefix
  wording. PASS
- `docsEditorTipUndoRedo` — names the tip's slot (the undo/redo editor tip), stable under a reword.
  PASS

No wording-echo key found. Keys that retained their name (e.g. `noSectionConfigsFound`,
`configFileDeletedSuccessfully`, `anErrorOccurred`) describe the situation/role the string fills, not
the specific phrasing — the ledger's "already role-named / no change needed" disposition is defensible
in each case (`anErrorOccurred` is the generic-fallback-error role; borderline but not a wording echo
that would ripple on a reword).

**A4 verdict: Confirmed.** Per-domain grouping produced globally-unique role keys with no unresolved
collision and no off-convention disambiguation forced. Read against the mechanical reality (flat
`array_merge`, group-unqualified `get()`), A4's premise is more precisely "role-naming produced
globally-unique keys with no unresolved collision" — and that holds at the full 108-key scale, so the
outcome is `Confirmed` (not `Refined` — no collision forced an exception). This review is the
certification boundary the srf-4-3 documentation step deferred to; the AVL A4 row should move
`Pending → Confirmed` in the review-fix/documentation wave for this task.

### Appendix B — Aggregate Completeness-Sweep Result

- `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php' site/web/app/plugins/section-editor-kit/` → **zero
  matches, exit 1**. No old-form `SEK\Strings` call survives in free production or tests.
- Whole-repo `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` → the only matches are in
  `section-editor-kit-pro/**` under `namespace SEKPro;`, resolving to the pro plugin's own separate
  `SEKPro\Strings` class (no `use SEK\Strings;` import anywhere under the pro tree). Correctly out of
  scope — Phase 5's surface.
- Getter-form landed: `rg -c 'Strings::get\(' -g '*.php'` returns nonzero across all 10 free consumer
  files plus 6 test files (AdminPages 88, Settings 9, DemoContentHandler 9, DocsHelpTabs 13,
  ConfigFormHandler 7, ConfigLoader 4, ConfigFileManager 3, AssetLoader 1, MetaBox 1, plus tests).
- Per-slice progression matches the handoffs: non-zero after srf-4-1 and srf-4-2 (un-migrated groups
  still carried old-form calls), reaching aggregate zero only after srf-4-3 — the intended
  green-throughout-but-not-yet-complete shape of a vertical-slice sequence.

### Appendix C — `.pot` msgid-Set Integrity Result

Method: live regenerate-and-compare (Docker stack up; `make make-pot` exit 0), run independently of the
task evaluators.

- **Free domain** (`section-editor-kit.pot`): `diff <(git show HEAD:…pot | rg '^msgid' | sort) <(rg
  '^msgid' …pot | sort)` → **empty** (setdiff-exit 0). The msgid/msgid_plural SET is unchanged vs the
  srf-2-2 baseline, location- and order-insensitive. `#:`/ordering churn is expected and was correctly
  committed (not restored) — not a defect. The 2 `_n()` plural pairs still extract:
  `rg -c '^msgid_plural' …pot` → **2** (`demoContentImported`, `demoContentRemoved`). Notably, a fresh
  regeneration left the committed `.pot` byte-identical (empty working-tree diff), confirming the
  committed relocated baseline equals a deterministic regen.
- **Pro domain** (`section-editor-kit-pro.pot`): `git diff --stat` → **empty**, absent from `git status
  --short`. Byte-identical, untouched by this phase.

### Appendix D — Open Coordination-Note Disposition

One real open note surfaces in the sweep (`rg -n 'COORDINATION-NOTE \(open\)' progress tasks`):

`session-005.md:70` — `COORDINATION-NOTE (open): [srf-2-2 → Phase 4/5 reshape or Phase 6 cleanup]` for
23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro
missing-translators-comment) requiring `Strings.php` source fixes. Phase 4 **faithfully re-carried it,
left `(open)`** (re-emitted at `session-012.md:85` and `session-013.md:99` with origin fidelity) — it
did **not** spuriously flip it closed. Disposition: **(c) re-carry explicitly.**

Whether Phase 4/5 should own the fix: the free portion's source (22 free warnings) now lives in the
reshaped free `Strings.php`, but the fix is only *partially* compatible with the reshape's hard gate.
Adding `/* translators */` comments does not change the msgid and could ride a reshape; converting
`%s %s → %1$s %2$s` positional placeholders **changes the literal text and therefore the msgid set**,
which would have violated Phase 4's msgid-set-invariant gate. The placeholder-conversion fix therefore
cannot be folded into a byte-identical reshape and requires a `.pot`-baseline-updating cleanup. The
note correctly remains owned by a **dedicated Phase 6 i18n-polish task** (or Phase 5 for the single pro
warning once the pro source is reshaped); it must survive to the Phase 5/6 review sweeps. No finding —
the register discipline was honoured.

---

## Recommendation: APPROVE

Phase 4 is sound and complete. The largest reshape in the spec landed with zero code findings across
every phase-specific focus area, all independently re-verified: the aggregate old-form sweep is zero
(exit 1), the terminal `Strings.php` has no surviving static registry method, the 108-row ledger has
global key uniqueness (`uniq -d` empty, distinct count 108), no memoization exists, the `_n()` plural
closures preserve their gettext calls and translators comments inline, the free msgid set is invariant
with both plural pairs intact, and the pro `.pot` is byte-identical. `make test` is green on both
suites (free 606/3188/1-skip, premium 281/1382). Scope containment holds. Assumption **A4** is certified
**Confirmed**; **A5** advances but stays **Pending** for the Phase 6 full-surface coverage audit.

Two non-blocking follow-ups are routed for the review-fix/documentation wave rather than gating
approval:
1. Move the AVL **A4** row `Pending → Confirmed` in `spec.md` (this review is the certification
   boundary; Appendix A is the record).
2. Amend `string-key-naming-convention.md` rule 2 to require global (not group-local) key uniqueness
   before Phase 5 mirrors the pattern (Section 3, Recommendation 1).

The open srf-2-2 coordination note remains legitimately `(open)`, correctly re-carried to Phase 5/6 —
no action required in this phase.
