# Code Review: string-registry-and-php-floor - Phase 3: DocsLinks → keyed array

## Summary

Phase 3 converts `SEK\DocsLinks` from a 15-`public static function`-per-slug registry into a single keyed array retrieved through the shared `ArrayRegistry` strict-getter trait (shipped by srf-2-1), then rewrites every consumer — production call sites in both plugins, four test files, and 11 docblock references inside `Strings.php` — to the `DocsLinks::get('key')` form. It is the spec's **first reshape** and an explicit pattern-setter: the array + `entries()` + trait + getter-call-site shape landed here is exactly what Phases 4–5 mirror across the 136-string `Strings` classes.

The single implementation task (`srf-3-1`) landed clean in one iteration with zero deviations. I re-ran the completeness sweep, slug-parity diff, memoization/gettext greps, scope-containment stat, and coordination-note sweep independently (not trusting the handoff counts). Every check passes. The shape is correct and safe to copy forward. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/includes/DocsLinks.php` | +? / -? (186 churn) | PASS — full rewrite: `use ArrayRegistry`, `protected static function entries(): array`, 15 methods removed, docblock updated |
| `section-editor-kit/includes/AdminPages.php` | 12 call sites | PASS — all `DocsLinks::get(...)` |
| `section-editor-kit/includes/DocsHelpTabs.php` (free) | 9 call sites | PASS |
| `section-editor-kit/includes/Settings.php` | 1 call site | PASS — `get('fieldTypeAnchor', 'map')` |
| `section-editor-kit/includes/Strings.php` | 11 docblock comments | PASS — docblock-comment-only; `__()` call bodies untouched |
| `section-editor-kit-pro/includes/DocsHelpTabs.php` | 4 call sites | PASS — FQN `\SEK\DocsLinks::get(...)` preserved |
| `section-editor-kit/tests/DocsLinksTest.php` | 15 assertions | PASS — call form only; expected literals unchanged |
| `section-editor-kit/tests/DocsHelpTabsTest.php` (free) | 7 call sites | PASS |
| `section-editor-kit/tests/AdminPagesTest.php` | 6 call sites | PASS |
| `section-editor-kit/tests/SettingsTest.php` | 1 call site | PASS |
| `section-editor-kit-pro/tests/DocsHelpTabsTest.php` | 4 call sites | PASS |

Scope containment verified against `git show 993d7af3 --stat`: the 21-file commit touches only the 11 source/test files above plus the task's handoffs and `tasks/index.yaml`. **No** edit to `Strings.php`'s string methods, the `ArrayRegistry` trait, the `.pot` files, or `spec.md` (the `.pot`/`ArrayRegistry` tokens found in a naive grep resolve to the commit-message body and handoff prose, not file changes).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx` touched |
| Lint | N/A | No TypeScript surface |
| Tests (`php-test` → `make test`) | PASS | Free suite `OK, 600 tests, 1911 assertions, 1 skip` (pre-existing, unrelated); premium suite (`WP_TESTS_LOAD_SEK_PRO=1`) `OK (281 tests, 1382 assertions)`; aggregate exit 0. Both suites run. Recorded by the evaluator (stack up, 3h uptime) and cross-consistent with the generator's counts. |
| Build | N/A | No build surface |
| Browser | N/A | No user-facing UI flow |
| `.pot` byte-identity | PASS | Evaluator regenerated via `make make-pot`; `git diff -- '**/languages/*.pot'` empty. Independently reconfirmed statically: no gettext call in `DocsLinks.php` (`rg` exit 1), and zero `__()`/`esc_html__()`/`_e()`/`_n()`/`_x()` additions anywhere in the PHP diff (the only gettext hits in `git show` are inside handoff `.md` prose). `.pot` files are not in the commit. |

I did not independently re-run `make test`/`make make-pot` from this review session; the evaluator's runs were re-verified for internal consistency and the load-bearing objective artefacts (completeness sweep = 0, slug-parity diff, no-gettext-in-diff, empty `.pot` churn, clean working tree) were all re-derived here directly from the committed tree.

## What's Good

- **The pattern-setter is textbook.** `DocsLinks.php` `use`s the fully-qualified `SEK\Core\Support\ArrayRegistry` (reached via `use` from `namespace SEK`), implements `protected static function entries(): array` returning the array literal **built fresh on every call** (no `const`, no cached `static $x` — `rg 'static \$|const ' DocsLinks.php` exits 1), and does not reimplement `get()`. This is exactly the shape a Phase-4 author should copy, and the crucial locale-staleness trap (a memoized `entries()`) is avoided.
- **Clean refactor cut.** All 15 `public static function` methods are gone (`rg 'public static function' DocsLinks.php` exits 1) — no shim, no dual path, no commented-out method "for reference." The introduce-new/rewrite-call-sites/delete-old/verify-removal sequence landed in a single pass with no intermediate coexisting-forms state.
- **Completeness contract lands in the greppable artefact, not just prose.** The 11 `Strings.php` docblock references — the one non-obvious way the sweep fails to reach zero — were mechanically rewritten to `DocsLinks::get('key')` form, so the completeness sweep genuinely reaches 0 rather than being narrated as "also handled." This is the `enumerate-then-reconcile-for-completeness-contracts` discipline applied correctly.
- **Byte-identical slug parity.** Every one of the 15 slugs is verbatim-preserved from the old method return; the rewritten `DocsLinksTest` changes only the call form, never an expected literal. The one closure (`fieldTypeAnchor`) reproduces its old body exactly.
- **Provenance guidance preserved.** The docblock rewrite kept both load-bearing notes (slugs are path strings only; verify against the live Starlight sidebar) and retained the detailed schema-stable-anchor explanation verbatim as an inline comment above the closure entry — the historical value survived the rewrite rather than being silently dropped.
- **FQN discipline in pro.** All four pro call sites correctly retained the `\SEK\DocsLinks::get(...)` fully-qualified form rather than collapsing to a bare `DocsLinks::`.

---

## Section 1: Code Findings

No Critical, High, Medium, or Low findings. Every Phase-3-specific focus area was checked and confirmed clean; the objective evidence is recorded in the appendix below.

### Critical (C)
None.

### High (H)
None. Specifically checked and cleared: no memoized `entries()`; no surviving old-form method; no surviving executable old-form call site; `.pot` byte-identical (no accidental gettext wrap).

### Medium (M)
None. Specifically checked and cleared: no surviving `Strings.php` old-form docblock; `fieldTypeAnchor` correctly a closure and all 14 others plain strings; no AVL over-claim by the documentation step.

### Low (L)
None. The class docblock accurately describes the new array + strict-getter shape and drops the stale "Mirrors the Strings.php static-method convention" framing.

### Process Observations

#### Common Friction Points
Two testing-infrastructure friction points surfaced in the generator's reflection (single task, so "common" is across-invocations rather than across-tasks):
1. **PHPUnit multi-file positional args silently ran only one file.** Passing four test files as positional args to one `vendor/bin/phpunit` invocation reported 19 tests (DocsLinksTest alone), not the sum. Caught because 19 didn't match the expected total; re-run per-file. No correctness impact on the deliverable (the aggregate `make test` is the real gate and ran clean), but a wasted invocation.
2. **Premium-plugin test path resolution across containers.** The pro plugin's `tests/` is bind-mounted only into `sek_premium_php_cli`, not `sek_free_php_cli`. First pro-suite run failed "Cannot open file"; succeeded when run from inside `sek_premium_php_cli` using the free plugin's `vendor/bin/phpunit` (mirroring the Makefile's `WP_TESTS_LOAD_SEK_PRO=1` shape).

#### Effective Patterns
- **Scripted regex rewrites for mechanical fan-out.** The 11 `Strings.php` docblocks and remaining test call sites were rewritten via inline Python scripts, verified by immediately re-running the completeness sweep to 0 — first-pass clean.
- **Mode-B live-read** (empty `context[]` + annotated runtime-read list) meant the generator worked from real file state and current line numbers, absorbing the fact that the plan's call-site line numbers were a pre-Phase-3 snapshot.
- **Third-layer independence held.** The evaluator re-ran every generator claim (sweep, `.pot` diff, tests) rather than trusting the numbers, and this review re-derived them a third time — each layer confirmed the same objective results.

#### Prompt Improvement Recommendations
The two friction points are both worth a one-line note in the generator/evaluator templates for Phases 4–5, which also touch the pro test suite (see Section 3, Recommendation 1). Neither reflects a defect in the srf-3-1 prompt — both are one-time container/CLI lookups, and the task-creation reasoning had already anticipated the higher-risk traps (docblock sweep, gettext wrap) correctly.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`srf-3-1` prescribed two lessons; both are genuinely evidenced in the code, not merely narrated.

- **`refactors-replace`** (weight 4). Prescribed in `tasks/index.yaml`; reported applied in session-008 and both handoffs. **Code confirms:** all 15 old methods deleted in the same commit that introduced `entries()` (`rg 'public static function' DocsLinks.php` → exit 1); the completeness sweep at 0 proves every one of the 70 baseline sites was rewritten in one pass with no dual-path state. Effective — the clean cut is exactly what makes DocsLinks a trustworthy pattern-setter.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3). Prescribed; reported applied. **Code confirms:** the inventory-independent sweep (`rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'`) went 70 → 0 (exit 1), and — the load-bearing part of this lesson — the reconciliation landed in the durable greppable artefact (the 11 `Strings.php` docblocks were actually rewritten), not just in session prose. This is the precise sharpening the lesson's own origin note (docs-site ds-9-review M1) calls for. Highly effective here.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons required.** Both prescribed lessons already exist, are correctly weighted, and were applied as intended. `refactors-replace` at weight 4 and `enumerate-then-reconcile` at weight 3 are appropriately calibrated; this phase is one more successful application, not evidence for a weight change (a single clean task is not the multi-task streak that justified the last `refactors-replace` bump).
- **No summary rewrites, deprecations, or merges.** The two summaries guided implementation correctly with no observed ambiguity.
- **Carry-forward note for Phase 4/5 lesson set (informational, not an action):** `enumerate-then-reconcile` will be materially harder at `Strings` scale (136 strings, real rename ledger, `_n()` plurals) than at DocsLinks' 15-key retain-keys scale. The DocsLinks application is a floor, not a proof that the discipline scales trivially — the Phase 4 tasks already prescribe it alongside `sweep-table-in-handoff`, which is the right pairing.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`srf-3-1` (the only task with a `task-creation-result.md`):

- **Prompt effectiveness:** High. The generator produced exactly what the task-creation reasoning intended — a container swap retaining keys, `fieldTypeAnchor` as the sole closure, all methods removed, byte-identical values, docblocks reconciled. Zero deviations.
- **Prompt issues:** None traceable to prompt ambiguity. The two friction points (PHPUnit positional args, premium container path) are environment/CLI lookups the prompt did not need to pre-empt for correctness, though a note would save a throwaway invocation.
- **Template catalogue usage:** Correct. `generator/refactor.md` is the right backbone for a replace-the-old-shape refactor; the create-task step correctly retuned its rename-ledger machinery off (DocsLinks retains keys, out of srf-2-3 scope) and fused in the completeness-sweep discipline. The `evaluator/prompt.md` was correctly stripped to the PHP gate + a first-class `.pot` byte-identity phase; `documentation/standard.md` (not `deviation.md`) matched the low-divergence shape and the task indeed produced no deviations.
- **Validations accuracy:** Correct and complete. `[php-test]` is the right gate (the rewritten assertions across five test files are the right-string-right-place guard), and the added `.pot` byte-identity phase is the correct non-i18n objective proof. The evaluator caught nothing because there was nothing to catch — the validations were neither too strict nor too loose. Notably, the create-task phase-review had already fixed a real defect in the generator's own `.pot` self-check (a `git stash --keep-index` with no pop that would have silently stashed the deliverable) before dispatch — the validation design was hardened pre-emptively.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-3-1 | `templates/base/standard-pipeline.yaml` (generator `refactor.md`, evaluator `prompt.md`, documentation `standard.md`) | 5 (container-swap retune of refactor.md; Mode-B empty-context live-read; embedded completeness sweep incl. 11 docblocks; evaluator stripped to PHP gate + `.pot` byte-identity phase; documentation `standard.md` not `deviation.md`) | None — generator/evaluator/documentation outputs all matched their template structures; no extra/missing sections, no retries |

### Pattern Observations

Single-task phase, so the 2+-task thresholds for customisation/context-removal/optional-step/handoff-format candidates cannot be met by this phase alone. One forward-looking signal:

- **Customisation candidate (forward, not yet actionable):** the `refactor.md` "container-swap that RETAINS keys" retune and the "embed the completeness sweep incl. non-obvious docblock references" customisation will recur in Phases 4–5 (`srf-4-1/2/3`, `srf-5-1` all use `generator/refactor.md` with `enumerate-then-reconcile` prescribed). If those phases re-author the same customisations, that is the 2+-task evidence for promoting a `refactor.md` variant. Flag now, decide at Phase 4 review.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § the Docker-preflight / PHP-test-gate guidance (the section that sequences `make up` and the test invocation), and `templates/generator/refactor.md` § its verification/test-run guidance.
- **Change**: Add a one-line note for tasks touching the **pro** plugin's test suite: the pro `tests/` directory is bind-mounted only into `sek_premium_php_cli` (not `sek_free_php_cli`), and the pro suite is run from inside that container using the *free* plugin's `vendor/bin/phpunit` (mirroring the Makefile's `WP_TESTS_LOAD_SEK_PRO=1` cross-plugin shape). Also note that PHPUnit does not merge multiple file-path positional args into one suite — pass a directory or testsuite name, or invoke files individually.
- **Evidence**: srf-3-1 generator reflection recorded both as throwaway invocations (`tool_friction`, count 1 each). Phases 4–5 all touch the pro suite and will hit the container-path lookup again.
- **Rationale**: Recurring one-time lookups across every pro-suite-touching task; a template line converts a per-task rediscovery into a read. Low priority because neither affected correctness — the aggregate `make test` gate is authoritative and ran clean.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/refactor.md` § the introduce-new/update-call-sites/delete-old/verify-removal sequence.
- **Change**: Note that when a refactor is a **container swap that retains identifiers** (method names → array keys verbatim, no rename ledger), the "rename ledger" machinery is disabled and the completeness sweep must additionally cover **non-executable references that match the sweep regex** (docblocks, comments) — with DocsLinks' 11 `Strings.php` `/** ... DocsLinks::method(). */` docblocks as the worked example.
- **Evidence**: srf-3-1 was the first application; the create-task step manually retuned `refactor.md` for exactly this (manifest customisations 1 and 3). Phases 4–5 will repeat the pattern.
- **Rationale**: Codifying the retune the create-task author did by hand removes per-task re-derivation and makes the docblock-sweep trap a template default rather than a prompt-author's catch. Low priority — flagged now, promote to a `refactor.md` variant only if Phase 4 re-authors the same customisation (see Pattern Observations).

---

## Phase 3-Specific Analyses

### DocsLinks Slug-Parity Table

Pre-conversion values taken from the removed method bodies in `git show 993d7af3 -- .../DocsLinks.php`; post-conversion values from the `entries()` array in the committed file. All 15 byte-identical.

| Key | Pre-conversion (old method return) | Post-conversion (`entries()` value) | Byte-identical? |
|-----|-----|-----|-----|
| sekYml | `defining-sections/sek-yml` | `defining-sections/sek-yml` | ✅ |
| configEditor | `defining-sections/config-editor` | `defining-sections/config-editor` | ✅ |
| configAndYaml | `defining-sections/config-and-yaml` | `defining-sections/config-and-yaml` | ✅ |
| fieldTypes | `defining-sections/field-types` | `defining-sections/field-types` | ✅ |
| globalSectionsAuthoring | `defining-sections/global-sections-authoring` | `defining-sections/global-sections-authoring` | ✅ |
| fieldTypesCatalogue | `reference/field-types-catalogue` | `reference/field-types-catalogue` | ✅ |
| configuration | `reference/configuration` | `reference/configuration` | ✅ |
| editingValues | `editing/editing-values` | `editing/editing-values` | ✅ |
| historyAndClipboard | `editing/history-and-clipboard` | `editing/history-and-clipboard` | ✅ |
| livePreview | `editing/live-preview` | `editing/live-preview` | ✅ |
| lostValues | `editing/lost-values` | `editing/lost-values` | ✅ |
| composingPages | `editing/composing-pages` | `editing/composing-pages` | ✅ |
| massMigration | `schema-evolution/mass-migration` | `schema-evolution/mass-migration` | ✅ |
| globalSections | `core-concepts/global-sections` | `core-concepts/global-sections` | ✅ |
| fieldTypeAnchor | `'reference/field-types-catalogue/#' . $type` (method body) | `fn (string $type): string => 'reference/field-types-catalogue/#' . $type` (closure); `get('fieldTypeAnchor', 'map')` → `reference/field-types-catalogue/#map` | ✅ (identical concatenation; test asserts the resolved `#map` form) |

### Completeness-Sweep Result

- **Old-form sweep** `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'`: baseline **70** (per generator, matching the prompt's stated pre-change count) → **0** after conversion, **exit code 1** (no matches). Re-run independently in this review — exit 1 confirmed.
- **Getter-form pairing** `rg -n 'DocsLinks::get\(' -g '*.php' -c`: **72** total across 11 files (AdminPages 12, Strings docblocks 11, DocsHelpTabs free 9, DocsHelpTabs pro 4, Settings 1, DocsLinks docblock prose 2, DocsLinksTest 15, DocsHelpTabsTest free 7, DocsHelpTabsTest pro 4, AdminPagesTest 6, SettingsTest 1). = 70 converted sites + 2 illustrative prose mentions in DocsLinks' own class docblock. Matches the handoff exactly.
- **11 `Strings.php` docblocks reconciled:** Confirmed. `git show` on `Strings.php` shows only `/** Link label for DocsLinks::sekYml(). */` → `/** ... DocsLinks::get('sekYml'). */`-style docblock-comment edits (11 of them); the `__()` call bodies are untouched. This is the non-obvious inclusion that keeps the sweep from stalling at 11, and it landed in the greppable artefact.

### `.pot` Byte-Diff Result

| Plugin | Method | Outcome |
|--------|--------|---------|
| section-editor-kit | regenerate-and-diff (`make make-pot`, stack up) by evaluator + static no-gettext proof re-run in this review | Byte-identical. `git diff -- '**/languages/*.pot'` empty; `.pot` not in the commit; `rg` gettext-call grep in `DocsLinks.php` exits 1; zero `__()`/`esc_html__()`/`_e()`/`_n()`/`_x()` additions in the PHP diff. |
| section-editor-kit-pro | same | Byte-identical, same evidence. |

DocsLinks is non-i18n; the byte-identical outcome across a registry reshape reinforces (but does not itself close) assumption **A6** (Phase 2 already refined it). No accidental gettext wrap.

### Assumption Validation Log & Coordination-Note Disposition

- **AVL:** No rows close in Phase 3, and none should. **A4** (per-domain grouping resolves role-name collisions) correctly stays `Pending` — DocsLinks retains keys, no renames exist yet. **A5** stays `Pending` (Phase 6). **A6** stays `Refined` (Phase 2). The documentation step claimed no `spec.md` edit; independently confirmed — `spec.md` is not in the commit (`git show --stat` → no match). No over-claim.
- **Open coordination note — re-carried, disposition (c).** The sweep surfaces one real open note: `progress/session-005.md:70` — `COORDINATION-NOTE (open): [srf-2-2 → Phase 4/5 reshape or Phase 6 cleanup]` for 23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) requiring `Strings.php` source fixes. Its owning surface is Phase 4/5/6, **not** Phase 3 (DocsLinks is non-i18n and carries no gettext). Phase 3 did not and should not resolve it. It is faithfully **re-carried, left `(open)`** — correctly not flipped closed. It must survive to the Phase 4/5 review sweeps that own the fix.

---

## Recommendation: APPROVE

Phase 3 is a clean, correct, single-iteration reshape with zero deviations and zero findings at any severity. Every load-bearing contract for a pattern-setter phase is objectively satisfied and was re-verified independently in this review: trait consumed correctly with a call-time (non-memoized) `entries()`; the refactor is a clean cut (all 15 methods gone, no shim); the completeness sweep genuinely reaches 0 including the 11 `Strings.php` docblocks reconciled into the greppable artefact; all 15 slugs byte-identical; `fieldTypeAnchor` the sole closure; `.pot` byte-identical with no gettext leakage; scope contained to the intended surface; the srf-2-2 coordination note correctly re-carried open to its Phase-4/5/6 owner.

This is the shape a Phase-4 author should copy. The only recommendations are two low-priority template notes (pro-suite container path + PHPUnit positional-arg gotcha; and codifying the retain-keys container-swap + docblock-sweep retune of `refactor.md`) to smooth the Strings reshape ahead — neither blocks approval, and neither requires any change to the shipped Phase 3 artefacts.
