# Code Review: string-registry-and-php-floor - Phase 5: Strings reshape — pro

## Summary

Phase 5 is a single implementation task (`srf-5-1`) that reshapes the entire pro `SEKPro\Strings` class — 28 methods across 8 banner groups (27 constant strings + 1 `versionGuardNotice` closure, no `_n()` plurals) — from `public static function`-per-string into per-domain keyed array methods behind the shared `ArrayRegistry` strict getter, mirroring the completed free `SEK\Strings` canonical shape byte-symmetrically. All 28 old methods were removed outright (no shim, no dual path); every call site across the pro tree (46 production + test sites across 5 files) was rewritten to `Strings::get('key')`, including the load-bearing deactivation-guard caller at `section-editor-kit-pro.php:95`. The relocated pro `.pot` was regenerated and committed (msgid set invariant, only `#:` location churn); the free `.pot` is byte-identical (no free source touched). A new 28-row `rename-ledger-pro.md` reconciles every migrated method.

This is the closing reshape of the spec's ~136-method container migration (108 free in Phase 4 + 28 pro here). Its defining correctness surface — new for this spec — is **cross-source schema parity**: the pro class must read as a structural mirror of the free canonical class so the two registries present as one system. I re-ran every mechanical check independently of the generator/evaluator handoffs; all passed. Both PHPUnit suites are green against the live Docker stack. No code findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit-pro/includes/Strings.php` | +/-294 (full reshape) | PASS — `use ArrayRegistry;` + 8 group methods + `entries()`; zero surviving registry methods; mirrors free shape |
| `section-editor-kit-pro/includes/AdminPages.php` | ~30 call sites | PASS — all rewritten to `Strings::get('key')` |
| `section-editor-kit-pro/includes/DocsHelpTabs.php` | 6 call sites | PASS — getter form; `DocsLinks::get()` untouched (Phase 3 scope) |
| `section-editor-kit-pro/includes/Bootstrap.php` | 2 call sites | PASS — global.yaml guard notice rewritten |
| `section-editor-kit-pro/section-editor-kit-pro.php` | 1 call site (line 95) | PASS — deactivation-guard caller → `get('versionGuardNotice', $required)` |
| `section-editor-kit-pro/tests/DocsHelpTabsTest.php` | 7 references | PASS — assertion + domain-spy block to getter form |
| `section-editor-kit-pro/languages/section-editor-kit-pro.pot` | 28+/28- | PASS — 100% `#:` location churn, msgid set invariant, committed per instruction |
| `conventions/rename-ledger-pro.md` | +89 (new) | PASS — 28 rows, all "No change needed", global-uniqueness note |
| progress/tasks indexes + session-016 + handoffs | docs | PASS — status flip, AVL audit, coordination-note re-carry |

Free tree: **zero modifications** (independently confirmed `git diff --stat -- site/web/app/plugins/section-editor-kit/` empty).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | PHP backend only; no TypeScript touched |
| Lint | N/A | No `.ts`/`.tsx` in diff |
| Tests | PASS | `make test` exit 0. Free: 606 tests / 3188 assertions / 1 pre-existing skip. **Premium** (`WP_TESTS_LOAD_SEK_PRO=1`): `OK (281 tests, 1538 assertions)` — the suite that exercises this reshape, incl. rewritten `DocsHelpTabsTest` |
| Build | N/A | No bundle surface |
| Browser | N/A | Server-side render surfaces covered by PHPUnit |
| `.pot` msgid-set integrity | PASS | Pro set-diff empty; pro diff 100% location lines (non-location count = 0); free `.pot` byte-identical |
| Pro-tree completeness sweep | PASS | `rg -nP 'Strings::(?!get\b)\w+\('` → zero hits, **exit 1** |
| Global key uniqueness | PASS | `uniq -d` empty; 28 distinct keys == 28 ledger rows |
| No memoization | PASS | `rg -n 'static \$'` → no output, exit 1 |
| Docker preflight | PASS | Both stacks up; `make isAccessible` → HTTP 200 |

Ran validation live against the running Docker premium stack (both stacks up, `sek.dev.tom-hopkins.com` returned HTTP 200). Full test log: `/tmp/srf-5-review-test.log`.

## What's Good

- **Byte-symmetric mirror of the free canonical shape.** The pro class reads as a structural twin of `SEK\Strings`: identical trait-import form, `entries()` as a flat `array_merge()` of grouped `protected static function <group>(): array` methods, the `/** @return array<string, string|\Closure> */` docblock on every group method, banner-comment preservation per group, constant vs closure storage discipline. The two registries genuinely read as one system.
- **Clean whole-class replacement.** All 28 methods gone in one pass — the only surviving occurrence of "public static function" in the file is inside a docblock sentence describing its own absence. `refactors-replace` applied without residue.
- **The hard-to-see caller was handled.** The deactivation-guard call at `section-editor-kit-pro.php:95` (fires only when the free plugin is missing/old, escapes normal testing) was correctly rewritten to `\SEKPro\Strings::get('versionGuardNotice', $required)` and independently verified.
- **Literals preserved verbatim.** The two multi-line concatenated descriptions, the trailing-colon-space `globalSectionsDisabledNotice`, and the apostrophe/em-dash-bearing DocsHelpTabs literals all survived byte-identical — proven by the empty pro msgid-set diff, not just asserted.
- **Discipline against scope creep.** No i18n polish smuggled in (no added `/* translators: */` comments, no placeholder reordering); the srf-2-2 pro warning re-carried faithfully rather than resolved. Free source untouched.
- **Handoffs are exemplary.** The generator's 28-row sweep table, the evaluator's independent re-run of every check (including reconciling the 48-vs-46 `Strings::get(` count as 2 docblock references), and the honest coordination-note carry-forward make this phase fully auditable.

---

## Section 1: Code Findings

Issues found in the code changes, categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. Every High trap the phase carried was checked and cleared: no surviving old-form method call (pro-tree sweep exit 1, incl. the deactivation-guard caller); no cross-group key collision (`uniq -d` empty); the one closure keeps `sprintf(__('…%s…', self::DOMAIN), $required)` inline (extraction-safe); no memoization; no manufactured plural; pro msgid set unchanged and free `.pot` byte-identical; scope confined to the pro tree.

### Medium (M)

None. Cross-source parity holds (no divergent shape invented — see the parity appendix); the rename ledger's "No change needed" rows are legitimate (pro methods were already role-named), not wording-echoes; no out-of-scope i18n polish; no narrated-but-absent AVL edit (session-016 narrated A1/A6 as *reinforced without status change* and made no `spec.md` row-edit claim — `git diff -- spec.md` is correctly empty, so there is nothing to reconcile).

### Low (L)

None.

### Process Observations

#### Common Friction Points

- **Stale predecessor-handoff path in the task prompt** (generator reflection). The prompt cited `tasks/srf-4-3/handoffs/generator-result.md` (no iteration suffix); the real path is `generator-result-1.md`. The generator recovered via `find`. This is a distinct failure mode from the `handoff-runtime-read` lesson's usual target (stale *line numbers*): here the *literal file path* was wrong even though the referenced task had only one iteration, suggesting path citations drift independent of iteration count.
- **`Strings::get(` raw count runs ahead of the call-site count** (evaluator reflection). The positive-confirmation grep returned 48 vs the handoff's 46 because the class's own docblock demonstrates `Strings::get('key')` usage twice in prose. I hit and reconciled the same 48/46 gap. It is not a defect, but it recurs whenever a registry class documents its own getter in its docblock.

#### Effective Patterns

- Bulk call-site rewrites via a single scripted regex substitution (30 AdminPages sites in one pass) with zero manual correction, then a single completeness sweep that returned exit 1 first try — no sweep-and-fix cycle.
- `make test` and `make make-pot` both ran green/exit-0 on first invocation once the stack was up; every prescribed `rg` check returned unambiguous exit-code signals first try.
- Documentation step reported zero friction — the deviation template's Step 3a (AVL audit) and Step 3b (coordination-note carry-forward) were walked mechanically with origin-fidelity verification.

#### Prompt Improvement Recommendations

- The predecessor-handoff wrong-path friction (generator reflection) supports the Section 3 recommendation to cite handoffs by an `index.yaml` lookup pattern rather than a literal path. See Section 3, Recommendation 1.
- The 48-vs-46 count reconciliation (evaluator reflection) supports adding a one-line note to the reshape evaluator guidance that a registry class's own docblock getter examples inflate the raw `Strings::get(` count above the call-site count. See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`srf-5-1` prescribed lessons (`tasks/index.yaml`): **`cross-source-schema-parity` (w5), `refactors-replace` (w4), `handoff-runtime-read` (w5)**. The generator self-reported applying six (`session-016.md` `lessons_applied`): the three prescribed plus `enumerate-then-reconcile-for-completeness-contracts` (w3), `sweep-table-in-handoff` (w3), and `test-failures-never-out-of-scope` (w5). The three extras are carried by the `generator/refactor.md` Registry-Reshape Sub-Variant and were legitimately applied — this is over-application, not a prescription gap.

- **`cross-source-schema-parity` (w5) — CONFIRMED by code.** The pro class mirrors the free shape entry-for-entry down to the docblock convention and banner grouping. The parity appendix table records the match per structural point. This is the phase's headline lesson and it demonstrably guided the work.
- **`refactors-replace` (w4) — CONFIRMED by code.** Zero surviving `public static function` registry methods; no shim/dual path. Pro-tree sweep exit 1 corroborates.
- **`handoff-runtime-read` (w5) — CONFIRMED by code + reflection.** The generator read the live free `Strings.php` and the srf-4-3 closing handoff before drafting, and recovered from the prompt's wrong predecessor path via `find`. Advisory line numbers were re-derived from live reads (the "~382-383" ternary confirmed at exactly 382-383).
- **`enumerate-then-reconcile-for-completeness-contracts` (w3) — CONFIRMED.** 28 old names enumerated independently from the live file, cross-checked against the prompt's 8-cluster breakdown, reconciled to a zero-hit aggregate sweep.
- **`sweep-table-in-handoff` (w3) — CONFIRMED.** The 28-row sweep table is present and scan-auditable in the generator handoff.
- **`test-failures-never-out-of-scope` (w5) — CONFIRMED.** Both suites run to green live; no failure deferred or waived.

No discrepancies: no lesson claimed-but-contradicted, no non-prescribed lesson violated.

### Suggested Actions

- **No new lessons recommended.** The phase re-exercised an already-captured pattern set cleanly; nothing surfaced that the current corpus does not already name.
- **Weight adjustments — none.** `cross-source-schema-parity` (w5) had its first at-scale exercise here and worked exactly as intended; w5 is appropriate, no change. `refactors-replace` (w4) applied cleanly for the fourth reshape task in this spec but a bump to 5 is not warranted on this evidence alone.
- **Summary rewrites — none.** All prescribed-lesson one-liners guided implementation without ambiguity.
- **Deprecation / merge — none.** `sequential-single-file-reshape` (w2, applied at srf-4-review) was not prescribed here and is not implicated; the single-task whole-class shape it names was re-used successfully, so it remains live.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**`srf-5-1`** (`task-creation-result.md` present):

- **Prompt effectiveness.** High. The task author made cross-source parity the defining constraint, spelled out the `.pot` flip (pro relocates + committed / free byte-identical — the reverse of Phase 4), fenced off i18n polish, and explicitly called out the deactivation-guard caller trap in both generator and evaluator prompts. The generator produced exactly the intended byte-symmetric mirror with no deviations; the evaluator independently cleared all eight dimensions. The intent-to-execution match is essentially complete.
- **Prompt issues.** One traceable friction: the predecessor-handoff path citation (`generator-result.md`) was wrong. Low-impact (the generator recovered via `find`) but it cost a wrong-path Read and is a recurring citation drift.
- **Template catalogue usage.** The `generator/refactor.md` Registry-Reshape Sub-Variant (promoted into `refactor.md` by srf-4-review) was retuned from Phase 4's three vertical slices to a single whole-class pass — no slice machinery, aggregate-zero sweep as the whole-task contract, closure guidance narrowed to the one pro closure, `_n()` plural guidance dropped. The fit was excellent; the sub-variant scaled down cleanly.
- **Validations accuracy.** The `[php-test]` validation plus the evaluator-folded `.pot` msgid-set-integrity phase and cross-source parity dimension caught exactly the right surface. The premium suite is correctly identified as the reshape-exercising one. Nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-5-1 | `templates/base/standard-pipeline.yaml` | 6 customisations (refactor.md Registry-Reshape Sub-Variant retuned to single-task; cross-source-parity headline; pro-tree-scoped sweep; global-uniqueness rule 2; PHP-only evaluator with flipped `.pot` phase; deviation.md documentation) | None structural — generator/evaluator/documentation handoffs all matched expected format; every prescribed check ran |

### Pattern Observations

Phase 5 is a single implementation task, so the "2+ tasks" thresholds for cross-task pattern extraction do not trigger within the phase.

- **Customisation candidates:** None new. The Registry-Reshape Sub-Variant customisation recurred across Phases 3–5 and is already promoted into `refactor.md`; this phase confirms the promotion was correct.
- **Context removal candidates:** None. The task ran Mode-B (empty static `context[]` + annotated runtime-read list) deliberately, so cross-source parity reads the live free shape rather than a stale snapshot — the right call; no unused context to prune.
- **Optional step candidates:** None.
- **Handoff format candidates:** The `Strings::get(` raw-count-vs-call-site-count gap (docblock examples inflate the count) is a small handoff-reconciliation wrinkle, not a format failure — addressed as an evaluator-guidance note below rather than a format change.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/refactor.md` § the Registry-Reshape Sub-Variant's predecessor-handoff / runtime-read guidance (the paragraph that cites the prior slice's closing handoff).
- **Change**: When referencing a predecessor task's handoff, cite it by an `handoffs/index.yaml` lookup pattern ("the latest `generator-result` entry for task `srf-4-3`") rather than a literal file path. Literal paths embed the iteration suffix (`-1`) and drift stale even when the referenced task had a single iteration.
- **Evidence**: `srf-5-1` generator reflection — the prompt cited `tasks/srf-4-3/handoffs/generator-result.md`; the real path was `generator-result-1.md`; recovery required a `find`. The generator explicitly flagged this as a level below what `handoff-runtime-read` currently names (wrong literal path, not stale line numbers).
- **Rationale**: Removes a recurring wrong-path Read and makes the citation robust to the multi-iteration naming convention.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § the reshape completeness-sweep / positive-confirmation step (where the `rg -n "Strings::get\(" … | wc -l` count-confirmation lives).
- **Change**: Add a one-line note that a registry class whose own docblock demonstrates `Strings::get('key')` usage will inflate the raw `Strings::get(` count above the handoff's call-site-only count by the number of docblock examples, so evaluators expect a small positive delta rather than re-deriving the reconciliation.
- **Evidence**: `srf-5-1` evaluator reflection — raw count 48 vs handoff's 46, reconciled as 2 docblock prose references. I reproduced the identical 48/46 gap during this review.
- **Rationale**: Saves the evaluator (and reviewer) a re-derivation each time a Strings class documents its own getter.

---

## Phase 5-Specific Analyses

### Free↔Pro Cross-Source Parity Table

Comparing the completed free `SEK\Strings` (canonical) against the reshaped pro `SEKPro\Strings`. Byte-symmetry of the **structure** is what is certified; keys and literals are pro-specific and legitimately differ.

| Structural parity point | Free (canonical) | Pro (reshaped) | Verdict |
|---|---|---|---|
| Trait import (file-level) | `use SEK\Core\Support\ArrayRegistry;` | `use SEK\Core\Support\ArrayRegistry;` | MATCH |
| Trait use (in-class) | `use ArrayRegistry;` | `use ArrayRegistry;` | MATCH |
| Domain constant | `private const DOMAIN = 'section-editor-kit';` | `private const DOMAIN = 'section-editor-kit-pro';` | MATCH (value legitimately differs) |
| `entries()` shape | flat `array_merge()` of 17 group methods in banner order | flat `array_merge()` of 8 group methods in banner order | MATCH |
| Group method signature | `protected static function <group>(): array` | `protected static function <group>Messages(): array` | MATCH |
| Group `@return` docblock | `/** @return array<string, string|\Closure> */` on each | `/** @return array<string, string|\Closure> */` on each | MATCH |
| Banner comment per group | present, by consuming class/surface | present, by consuming class/surface | MATCH |
| Constant storage | `'key' => __('literal', self::DOMAIN)` | `'key' => __('literal', self::DOMAIN)` | MATCH |
| Closure storage | `fn (Type $arg): string => sprintf(__('…', self::DOMAIN), $arg)` | `fn (string $required): string => sprintf(__('…%s…', self::DOMAIN), $required)` | MATCH |
| Memoization | none (`entries()` builds fresh) | none (`entries()` builds fresh) | MATCH |
| Namespace | `namespace SEK;` | `namespace SEKPro;` (reaches trait via `use`) | MATCH (namespace legitimately differs) |
| `declare(strict_types=1)` | absent | present | DOCUMENTED DIVERGENCE — pre-existing, out of scope |

The single divergence (`declare(strict_types=1)` present in pro, absent in free) is **pre-existing** — it predates the reshape (outside the changed hunk per `git diff`), is a file-level declaration rather than a class-body/`entries()`-shape property, and the phase prompt explicitly instructs the pro class to *keep* strict types. Harmonising it would require editing free source, which is out of Phase 5 scope (and would be a High finding). Not a defect; recorded here for the audit trail. **Certification: cross-source schema parity holds — no divergent shape was invented.**

### Rename-Ledger Completeness Table

`conventions/rename-ledger-pro.md` reconciles all 28 pro methods across 8 groups.

- **Row count**: 28 (independently confirmed `rg -c '^\| \`' rename-ledger-pro.md` → 28).
- **Every old method → exactly one role key**: yes; no orphan method, no orphan key.
- **Global uniqueness**: `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" .../Strings.php | sort | uniq -d` → **empty**; distinct-key count = **28** == 28 ledger rows.
- **Convention spot-check (rule 1 — role not wording)**: `versionGuardNotice` (role: the version-compat deactivation notice, not its sentence), `insufficientPermissions` (role: shared denial across all four `render*Page()` guards), `nameColumnHeader` / `actionsColumnHeader` (roles: list-table column slots), `saveGlobalSectionButton` (role: the submit-button action), `docsHelpTabTitle` (role: shared tab title). All name the slot/intent; none echoes a specific wording. All 28 rows read "No change needed" — legitimate, because the pro methods were already role-named going in (the prompt and generator both note this). No wording-echo key slipped through.
- Cross-plugin note honoured: pro keys that share a bare name with free keys (`addNewLabel`, `categoryColumnHeader`, `editLabel`) are not collisions — `SEKPro\Strings::get()` and `SEK\Strings::get()` are separate classes/namespaces with independent `entries()` maps, stated explicitly in the ledger's opening note.

### Aggregate Completeness-Sweep Result

- `rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` → **zero matches, exit 1** (independently re-run). No surviving old-form call anywhere in the pro tree (production or test).
- `rg -n 'Strings::get\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` → 48 hits = 46 call sites + 2 class-docblock prose references (reconciled). Getter form landed across all 5 consumer/test files.
- **Deactivation-guard caller**: `section-editor-kit-pro.php:95` reads `echo esc_html(\SEKPro\Strings::get('versionGuardNotice', $required));` — confirmed rewritten from the old `versionGuardNotice(...)` static form. This is the caller that fires only when the free plugin is missing/old and escapes normal testing; it was specifically verified.

### `.pot` msgid-Set Integrity Result

- **Method**: regenerate-and-compare (Docker stack up; `make make-pot` ran live).
- **Pro domain**: `diff <(git show HEAD:…pro.pot | rg '^msgid' | sort) <(rg '^msgid' …pro.pot | sort)` → **empty** (msgid set unchanged). Pro `.pot` diff is 28+/28-, **100% `#:` location lines** (independently: non-location changed-line count = 0). `msgid_plural` count = 0 (no `_n()` plurals in the pro class, as expected). The relocated pro `.pot` is committed with the task, per instruction — the location/order churn is expected and correct, not a defect.
- **Free domain**: `git diff --stat -- …section-editor-kit.pot` → **empty** (byte-identical). Phase 5 touched no free source.

### Coordination-Note Disposition

The sweep surfaces one live open note, re-carried through the phase chain (origin `session-005.md:70`, re-carried in sessions 012/013 and now `session-016.md:40`):

> `COORDINATION-NOTE (open): [srf-2-2, re-carried]` — the pro `versionGuardNotice` missing-translators-comment make-pot warning (now at `includes/Strings.php:77`, relocated from the old method's `:33`; warning text identical), deferred for i18n-polish.

**Disposition (c) — re-carry explicitly.** Phase 5 is a pure container reshape; folding in a `/* translators: */` comment would change `.pot` bytes and violate the msgid-set-invariance guard this phase certifies. The note is correctly left `(open)` — **not** spuriously flipped closed — and its owner is a dedicated Phase 6 i18n-polish task. session-016 re-carried it verbatim with origin fidelity. It must survive to the Phase 6 review sweep. No token flip is warranted or performed by this review.

### Assumption Validation Log Reinforcement

Consistent with the prompt's expectation, no AVL row closes this phase:
- **A1** (array+closure make-pot extraction-safe) and **A6** (real-codebase make-pot run) — reinforced by the invariant pro msgid set across the full-class reshape and the byte-identical free `.pot`. session-016 narrated both as reinforced *without status change*; no `spec.md` edit was claimed and `git diff -- spec.md` is empty — no overclaim.
- **A4** (per-domain grouping resolves role-name collisions) — Confirmed at srf-4-review; re-exercised cleanly here at pro scale (28 distinct keys, `uniq -d` empty, no collision forced). No status advance needed.
- **A5** (targeted render coverage proportionate) — stays Pending for the Phase 6 coverage build; Phase 5 adds no new folded coverage requirement.

---

## Recommendation: APPROVE

Phase 5 is sound with zero findings at any severity. The pro `SEKPro\Strings` reshape is a clean, complete, byte-symmetric mirror of the free canonical shape: every one of the 28 methods migrated to keyed array/closure entries behind the strict getter with no surviving old-form call (pro-tree sweep exit 1, incl. the escapes-normal-testing deactivation-guard caller), no cross-group key collision, no memoization, the one closure keeping its `sprintf(__())` inline, the pro msgid set invariant with the free `.pot` untouched, and the rename ledger complete at 28 globally-unique rows. Both PHPUnit suites are green live against the Docker stack. The cross-source parity certification — the phase's defining new surface — holds in full (one documented, pre-existing, out-of-scope `declare(strict_types=1)` divergence aside). The single open coordination note is correctly re-carried to its Phase 6 owner. The two process/template recommendations (predecessor-handoff path citation; docblock-inflated getter count) are efficiency improvements for the pipeline, not blockers.

- **APPROVE**: Changes are sound; the two Section 3 recommendations can be folded into the templates at leisure and do not gate Phase 6.
