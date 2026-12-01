# Code Review: plugin-directory-submission - Phase 4.5: Review Fix: Config-editor save preserves unknown top-level keys (second re-review, after pds-4.5-re-review's remediation)

## Summary

This is the second re-review of sub-phase 4.5. It covers the remediation of `reviews/phase-4.5-re-review.md`, where the maker chose REQUEST_CHANGES, fix all:

- **M1** (a mounted Save Config corrupted form-less field types and deleted a children field's handle-reference `sections:`) took route (b). The new task **pds-4.5-3** fixed it in code: monorepo `cd6d29d5` and docs-site `5e6a2ef`.
- **L1** and **L2** were fixed inline by the pds-4.5-re-review review-fix. That is monorepo `19cb12a7` and docs-site `3b88bd5`. The same commit holds the two lesson edits, the three template edits and the re-addressing of session-026's notes 3 and 4.

**pds-4.5-3 is sound.** It fixes one boundary on each side, and the fix holds at every depth.

- **PHP.** `transformFieldEntryToConfig()` now has one rule: the type is the entry `handle`, and the values are `values`, or `[]` for a stub (`ConfigTransformer.php:413-414`). The existing `$values += $orphans` merge then turns a stub's `lostValues` into its values. Nested entries reach the same method through `transformFieldsToConfig()`. The flat `type`-keyed fallback was instrumented across both PHPUnit suites, found to have no callers, and removed (lesson `refactors-replace`).
- **Client.** `reconcileFields()`'s children branch keeps a handle reference verbatim and in place (`sectionsDataLayer.ts:308`). It keeps any other unmatched item as a lost-value stub through `lostSectionStub()`, which is now shared with `reconcileSections()` (`:132`, `:317`). With `preserveLostValues === false`, unmatched items are still dropped, and handle references are still kept.

**How this review checked it.** I wrote my own probe with different seeds. It used the real client code and the real save path, on both sites:

- 8 entry classes × 5 depths × 3 payload shapes × 2 editors. The fifth depth is new: children inline section → repeater → field.
- Every cell is parse-equal, `readFile()` equals the seed, and nothing leaks, on the free site and on the premium site.
- The same seeds through the pre-fix client (`cd6d29d5~1`) reproduce the nested drop (cause 3), down to depth 3.
- The 45-file corpus gives `equal=45 differ=0`, both unmounted and through the reconcile mirror.
- The PHP reversion on a scratch copy fails all 10 new cases.
- Every gate is green, and the free site is at baseline.

**Findings: one Low (L1), no code findings.** The docs paragraph pds-4.5-3 added is true, but it leaves one thing out. The paragraph above it says a field-level unknown key "shows in the Inactive Fields panel inside that field's card". That is not true for a form-less field: its card has no body, so its label, handle and unknown keys are kept but shown nowhere.

**One correction to the predecessor record.** The pds-4.5-re-review M1 table called the top-level form-less case a silent corruption on a "normal Save Config". In the real UI, `SaveValidator` blocked that save before the POST, so the config could not be saved at all. That is pds-4.5-3's D1. The nested form-less and handle-reference cases were silent deletions as stated. This changes no outcome, but it feeds the Section 2 lesson edit and Section 3 Rec 1.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: a mounted Save Config corrupts form-less field types and deletes a children field's handle-reference `sections:` | Medium | RESOLVED | pds-4.5-3 (`cd6d29d5`). **PHP:** a single stub rule at `ConfigTransformer.php:413-414` replaces the flat fallback; the skip rule is at `:381`, for an entry with neither `values` nor `lostValues`. **Client:** handle references are kept at `sectionsDataLayer.ts:308`, and unmatched items become shared-code stubs at `:317`. **Proof:** my probe is parse-equal in 6/6 cells on each site, across 8 classes × 5 depths (Appendix A). The nested drop (cause 3) reproduces with the pre-fix client and is gone at HEAD (A.3). PHP reversion: 10/10 new cases fail (Appendix B). The mirror equals the real client (A.4). |
| L1: field-level exception list in `config-editor.mdx` incomplete | Low | RESOLVED | docs-site `3b88bd5`. `config-editor.mdx:59-66` names `id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath` and `$sekWrapper`. That is exactly `ConfigTransformer::ENTRY_EDITOR_MARKERS` (`:106-108`; `WRAPPER_SENTINEL` is `$sekWrapper`). It also says a field-level `{}` is written back as `[]`, matching the predecessor's EDGE probe. |
| L2: two session-026 statements did not match the record | Low | RESOLVED | `session-026.md:38` reads "(nested repo, committed as docs-site `07527e1`)". The Live check paragraph (`:34`) records that the two PNGs are byte-identical (`67bbaffb…`, 179735 bytes, 1440×3590) and says how to read the pair. |
| session-026 notes 3 and 4 (register) | — | RESOLVED | The review-fix re-addressed them to `[pds-4.5-2 → pds-4.5-3]` with the probe evidence. pds-4.5-3's documentation step flipped all four token copies (`session-026.md:75,77`, `session-027.md:78,79`) to `(closed: pds-4.5-3)`, keeping the body verbatim and adding a resolution clause. No `(open)` copy remains in `progress/` or `spec.md` (`rg -F '[pds-4.5-2 → pds-4.5-3]'`: four closed tokens, one narrative mention, two closed restatements in session-028). |

### New Issues from Remediation

- **L1 (new, docs):** the new paragraph (`config-editor.mdx:69-75`) does not say that a form-less field's keys are shown nowhere. The preceding paragraph (`:54-58`) promises an Inactive Fields panel "inside that field's card" for field-level unknown keys, and a form-less card has no such panel. Details are under Section 1.
- **No code regression.** pds-4.5-1's top-level behaviour and pds-4.5-2's field-level behaviour are unchanged. In every probe cell, class K (form-matched with `x_s`/`x_m`) and the top-level orphan (`x_top`, or the post type's `sections`) came back parse-equal (Appendix A).
- **One user-visible behaviour change, intended and tested: the content editor.** Its reconcile runs with `preserveLostValues` true (`main.tsx:204-209`), so a children item whose section type was removed is now kept as a stub instead of deleted on the next post save. This is how a `sections` field already behaved. It is a sign-off point below, not a finding.

## Changes Overview

The scope is the commits after `29f6cb94` in the monorepo and after `07527e1` in docs-site.

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php` (`cd6d29d5`) | +24/-14 | PASS. One stub rule replaces the fallback. The why-comment names the only caller (`ConfigFormHandler`) and the pds-4.5-re-review M1 origin. The skip rule at `:381` mirrors the client, which keeps a stub only when it has lost values. |
| `src/lib/sectionsDataLayer.ts` | +58/-11 | PASS. `lostSectionStub()` is extracted, not copied (`reconcileSections()` now calls it). `isHandleReference()` is exported for the UI. The `preserveLostValues` rule is stated in the comment at `:295-305`. |
| `src/components/SaveValidator.tsx` (D1) | +7/-2 | PASS. It reads `section.values ?? section.lostValues` (`:46`), and a stub with no handle still blocks the save. |
| `src/components/ComponentCard.tsx`, `src/strings/editor.ts` (D2) | +12/-3, +1 | PASS. The no-config branch shows a muted "Referenced section: <handle>" instead of "Unknown section type: undefined". The string sits in the module's flat-object convention. |
| `src/components/fields/ChildrenField.tsx` | +17/-2 | PASS. A display copy gives a reference its `_id` as `id` for React keys and drag ids (`:130-137`). The stored item is untouched, and the save's shape (a) writes the `sectionHandle` string either way. |
| `tests/ConfigTransformerTest.php`, `tests/ConfigFormHandlerTest.php`, `tests/Support/EmulatesFieldEntryReconcile.php` | +254/-24, +51/-2, +49/-4 | PASS. The schema guard now runs the reconciled round trip for every type. It asserts that the four form-less types reconcile into stubs (`:2396`, `:2411`) and samples children `sections` as inline, handle reference and mixed. The trait mirrors stubs and references, and is proven equal to the client (A.4). |
| `src/lib/sectionsDataLayer.test.ts`, `HiddenInput.test.tsx`, `ChildrenField.test.tsx`, `SaveValidator.test.tsx` (new), `src/test/testUtils.ts` | +93, +53, +100/-2, +65, +52/-4 | PASS. 10 new Vitest cases. One `ChildrenField` lock passes without the fix and is named as a lock. |
| `docs-site/src/content/docs/defining-sections/config-editor.mdx` (`3b88bd5`, `5e6a2ef`) | +7/-4, +8 | WARN. L1's exception list is true. The new paragraph is true, but it is silent on where a form-less field's keys show (this review's L1). |
| `.context/praxis/lessons/index.yaml` and two lesson detail files (`19cb12a7`) | +3/-3, +5/-1 | PASS. They match the approved text (Section 2 below). `total_lessons: 94` equals 94 entries and 94 detail files. |
| `.context/praxis/templates/review/review-fix.md`, `documentation/standard.md`, `generator/general.md`, `composition-diagram.md` | +2, +2, +1, +3/-3 (net) | PASS. They match approved Recs 1 to 3, and the three history notes are present (Section 2 below). |
| `progress/session-026/027/028.md`, `progress/index.yaml`, `tasks/index.yaml` | various | PASS. The register flips are correct (Appendix D). The D1/D2 entries on pds-4.5-3 do not claim maker approval. pds-4.5-2's D1 records the maker confirmation with its flags unchanged. |
| `tasks/pds-4.5-3/**`, `tasks/pds-4.5-re-review/**`, `tasks/pds-4.5-re-review-2/**`, `reviews/phase-4.5-re-review.md` | handoffs and folders | PASS. The two live PNGs are byte-identical, and the record explains why (Appendix C). |

**Out-of-pipeline-commit sweep (prefix `pds`):**

- Monorepo: `git log --oneline 29f6cb94..HEAD | rg -v '\[pds-'` printed nothing (rg exit 1). The range holds `19cb12a7 [pds-4.5-re-review]` and `cd6d29d5 [pds-4.5-3]`.
- docs-site: `git -C docs-site log --oneline 07527e1..HEAD | rg -v '\[pds-'` printed nothing (rg exit 1). The range holds `3b88bd5 [pds-4.5-re-review]` and `5e6a2ef [pds-4.5-3]`.
- marketing-site: no commits after `1c50813 [ms-review-full]`.

No unreviewed phase material.

## Validation Results

All runs below are my own. They ran one at a time from one script (`gates.sh` in the session scratchpad), each redirected to a log with `$?` read directly. The two Playwright projects ran one after the other.

| Check | Status | Notes |
|-------|--------|-------|
| `make test` (free suite) | PASS | 844 tests, 8191 assertions, 1 skipped (835 + 9 new) |
| `make test` (premium suite) | PASS | 317 tests, 1659 assertions |
| `make check-pot` | PASS | Both `.pot` files up to date |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 137 files, 2260 tests (2250 + 10) |
| Build (`npm run build:free`) | PASS | exit 0 |
| Build (`npm run build:premium`) | PASS | exit 0 |
| Playwright `spot-check-free` (`--output test-results/pds-4.5-re-review-2/free`) | PASS | 25 passed, 2 skipped (baseline) |
| Playwright `spot-check-premium` (`--output test-results/pds-4.5-re-review-2/premium`), after free exited | PASS | 33 passed |
| `npm run package:free` | PASS | exit 0. 410 files, 473 ZIP entries, sha256 `62d071d2…`; `php -l` 31/31 clean; release-input git status unchanged |
| `npm run check:package` | PASS (expected exit 1) | exit 1. The only FAIL rule is `placeholder-urls`, at `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`). `source-parity` and `freshness` PASS, so the artifact carries the pds-4.5-3 transformer. |
| `npm run check:package -- --allow-placeholder-urls` | PASS | exit 0, `OK (placeholder-urls BYPASSED, not releasable)`; the only BYPASSED hit is `:31`. |
| docs-site `npm test` | PASS | 101 tests (voice and em-dash gates included) |
| docs-site `npm run type-check` | PASS | 0 errors, 0 warnings, 0 hints |
| docs-site `npm run check:field-reference` | PASS | 43 fragments up to date |
| docs-site `npm run build` | PASS | 34 pages |
| Reviewer domain probe, free and premium (real client reconcile, real save path) | PASS | 6/6 cells on each site; Appendix A |
| Reviewer PHP reversion re-proof (scratch copy, premium php-cli) | PASS | 10/10 new cases fail on the pre-fix transformer; Appendix B |
| Corpus round trip | PASS | `equal=45 differ=0` unmounted, and `equal=45 differ=0` through the proven-equal reconcile mirror |

**Free site state (my own check, before the gates and again after every gate and probe):**

- The active template and stylesheet are `starterkit-classic`.
- `wp_get_theme('twentytwentyone')->exists()` is false, and the directory is absent.
- `sek_starter_install` is ABSENT.
- `git status --porcelain -- site/web/app/themes/` is empty.
- `git status` is clean in the monorepo and in docs-site. No `/tmp/rr2*` path is left in either php-cli container.

## What's Good

- **One boundary per side, and nothing runs alongside it.** The PHP stub rule reuses pds-4.5-2's orphan merge rather than adding a second reader, so a stub's showWhen, adornment, validation, type options, nested fields and unknown keys all take the form entry's path. My L2 cells (`pathx_*`: a form-less field carrying showWhen, a pre/post adornment, a validation rule and an unknown map) came back parse-equal at all five depths. The client stub is one function that both reconcile paths call.
- **The fallback was proven dead, then removed.** The generator made the flat branch throw and ran both PHPUnit suites (free 835, premium 317) before deleting it. That is `refactors-replace` done with evidence, not by assumption.
- **The guards now see the classes they were blind to.** The schema guard asserts that the four form-less types really reconciled into stubs (`assertArrayNotHasKey('values', …)`, then `assertEqualsCanonicalizing` on the set). It cannot silently skip a class again. The children `sections` sample has three variants.
- **The generator found a blocker the review missed.** Its live Save Config click found `SaveValidator`, which the predecessor's direct-handler probe could not reach (D1). It also noticed that a blocked submit leaves the file byte-identical to the seed, which reads as a pass, and asserted `notice=saved` and the file mtime instead.
- **Each half has its own reversion proof.** PHP, the client data layer, the UI guard and SaveValidator were each reverted on their own, so each change is shown to be needed.
- **The record is honest.** session-028 explains the second byte-identical screenshot pair, notes that the evaluator did not probe `global-section` or editor-valued stubs, and puts the content-editor change in front of the closure review instead of burying it.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None. No probed cell deletes or corrupts a field or key at any depth, in either editor or any payload shape, on either site. Nothing editor-only reaches the YAML.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1: `config-editor.mdx` does not say that a form-less field's label, handle and unknown keys are not shown anywhere in the editor.**

- **Where:** `docs-site/src/content/docs/defining-sections/config-editor.mdx`. The paragraph at `:54-58` says a field-level key the form has no input for "shows in the **Inactive Fields** panel inside that field's card, and removing it there before you save deletes it from the file". The new paragraph at `:69-75` says a form-less field "shows as an **Unknown section type** card with no inputs".
- **What the code does:** `ComponentCard`'s no-config branch (`ComponentCard.tsx:97-115`) renders only an accordion header with no `AccordionContent`, so expanding the card shows nothing. The stub's `label`, `handle` and every unknown key (`x_s` in my probe) are therefore kept on save but are visible nowhere. That includes the Inactive Fields panel the paragraph above promises. The card's title names only the type, so two `auto-uuid` fields look the same (live screenshot, Appendix C).
- **Why it matters:** a reader who follows the earlier paragraph looks for the form-less field's unknown key under Inactive Fields and does not find it. The save is correct; only the statement is incomplete.
- **Fix:** extend the new paragraph's first sentence, for example: "…shows as an **Unknown section type** card that names only the field type: it has no inputs and no Inactive Fields panel, so its label, handle and other keys are not shown, but saving keeps them." Then run the four docs-site gates. This is one sentence and changes no behaviour. Whether the card should name the field's label or handle is a UI question for the maker (sign-off point below), not part of this fix.

### Observations (no action)

- **D1 (`SaveValidator.tsx`) is a genuine blocker fix, correctly pre-approved.** Before it, a stub had no `values.label`, so `SaveValidator` blocked every Save Config of a section or post type holding a top-level form-less field, with an alert. The fix is one expression (`:46`). A stub with no handle still blocks, and two tests with a reversion proof cover it. `pre_approved: true` and `budget_counted: false` match the generator template's override for a latent bug that blocks the primary deliverable. Sign-off point below.
- **D2 (`ComponentCard.tsx`, `strings/editor.ts`) is minimal and needed.** Without it, a reference rendered as "Unknown section type: undefined" in red. Mapping the reference's `handle` to its `sectionHandle` in `ChildrenField` would have made `getSectionConfig()` find the real section and render an editable card bound to a reference item, which is worse. It adds one string and one branch, is read-only and is test-covered. Sign-off point below.
- **The predecessor's M1 table overstated the top-level case.** It said a normal mounted Save Config writes `{label, handle: auto-uuid}`. In the real UI, `SaveValidator` blocked that submit before the POST. The pre-fix author therefore saw an unexplained "field N is missing a label and handle" alert and could not save the config at all. The nested cases (form-less fields inside a repeater, tab or inline section; handle references at every depth) passed the validator, which checks top-level entries only, and were silently deleted as stated. The fix covers both. This is recorded in session-028's root cause 4 and feeds the Section 2 lesson edit.
- **Children shape (b-legacy) could write a stub verbatim, but nothing produces one.** `buildNestedFieldsForConfig()` writes an unmatched `childrenSections` item as is (`ConfigTransformer.php:1113-1116`). A stub there with a handle other than `child-section` would carry `id` and `lostValues` into the YAML. PHP only delivers references and `child-section` items in that list, and `child-section` always has a form. My leak scan is clean in every cell, including mixed lists at five depths on both sites. session-028 records this as `review-addressed, no token`. I agree.
- **The content-editor change is safe downstream.** I checked it with the real client (A.5). Pre-fix, a `kids` item of a removed type was dropped with `preserveLostValues` true or false. At HEAD it is kept as a stub when true and dropped when false, exactly as a `sections` field already behaved. The render walker skips an instance with no matching config (`SectionRenderService.php:440-442`), and the sanitizer leaves it untouched (`SectionDataSanitizer.php` orphan-skip), so a stub is stored but never rendered. Sign-off point below.
- **The Multiple switch display defect is real and pre-existing.** In the live screenshot both children fields (Kids, Related) are stored `multiple: true` and show the switch off. Saves are not affected (the read-back is parse-equal). It is carried as `[pds-4.5-3 → pds-review-full]`, which is correct routing for a display-only defect outside this task.
- **pds-4.5-2's `D1` (section-picker `sections`) is now effective on a mounted save.** The predecessor recorded that half as working only unmounted. The `chooser_*` cells (two sections, five depths) are parse-equal in every shape.

### Process Observations

#### Common Friction Points

- **The zsh `=====` separator recurred in the documentation step and the generator.** The pds-4.5-3 documentation and generator reflections both hit it, and so did this reviewer. The bullet exists only in `generator/general.md`, and the documentation and review templates do not carry it. This becomes Section 3 Rec 3.
- **A direct-handler probe is not the whole mounted save path.** The predecessor review and the pds-4.5-3 task context both treated "real client reconcile, then real `handleSubmission()`" as the mounted path. The client's submit guard sits between the two, and only the generator's live click found it (generator reflection, suggestion 2). This becomes the Section 2 lesson edit and Section 3 Rec 1.
- **A blocked live save reads as a pass.** The generator's first Save Config click returned "Done". agent-browser dismissed the validator's `window.alert`, and the YAML read back byte-identical to the seed. Only the missing `notice=saved` and the unchanged mtime showed that nothing was saved, which cost 4 calls (generator reflection, friction 1 and suggestion 1). This becomes Section 3 Rec 2.
- **The plugin copy for a PHP reversion proof needs its `sek-core` symlink repointed.** The evaluator reflection recorded this, and the predecessor review's Appendix B used the same step. It is recorded here only, because the method is now cited in two reviews.

#### Effective Patterns

- **The real-client `jiti` probe carried over between runs.** The generator adapted the predecessor's scripts instead of rewriting them, the evaluator wrote its own, and this review wrote a third with new seeds and a fifth depth. All three agree.
- **A reversion proof for each half.** Each half of the fix is shown to be needed on its own.
- **Reproduce first.** C3 (the nested form-less drop), found at task creation, was reproduced before any edit (`probe-before.txt`: `fields LEN 9->4`). This review reproduced it again with the pre-fix client on different seeds.
- **The documentation step used the nested-repo commit wording** that template Rec 2 had just added.

#### Prompt Improvement Recommendations

- Data-loss task contexts for a client-mounted editor should treat the client's pre-submit guards as part of the mounted path, and require a live save that asserts the success signal. Evidence: pds-4.5-3 D1 and the generator reflection. This becomes Section 3 Rec 1.
- The generator's live-check guidance should say: assert the save's success signal (the redirect's `notice=saved`, the notice, or the file mtime) before reading the file back. Evidence: generator reflection, friction 1. This becomes Section 3 Rec 2.
- The documentation and phase-review templates should carry the `=====` separator bullet. Evidence: the pds-4.5-3 documentation reflection, the pds-4.5-review documentation reflection (recorded in the predecessor review) and this reviewer. This becomes Section 3 Rec 3.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**pds-4.5-3** was prescribed `[lossless-transform-boundaries-pass-unknown-keys-through, refactors-replace, fixture-isolation-for-round-trip-tests, playwright-concurrent-dispatch-shared-docker-race, test-failures-never-out-of-scope, capture-evidence-verified-not-re-run-for-asset-gates]`. session-028 lists all six, plus three universal lessons (`handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`), and narrates each.

- **`lossless-transform-boundaries-pass-unknown-keys-through` (weight 3, entry-class clause): confirmed, and effective on its first use with the clause.** The probe enumerated entry classes as well as depths and shapes, and produced the mounted payloads with the real client code, as the clause says. That is how C3 was reproduced and fixed at every depth. The two guards that skipped a class now cover it: the schema guard's `isset($forms…)` and the trait's loud failure and children drop. The lesson still assumes the mounted path starts at the reconcile. The client's submit guard sat in front of the POST and was found only by a live click (see the sharpening below).
- **`refactors-replace`: confirmed by the diff.** The flat fallback was removed after being instrumented across both PHPUnit suites, and `lostSectionStub()` is shared, not copied. No fallback keeps the old path.
- **`fixture-isolation-for-round-trip-tests`: confirmed.** The PHPUnit round trips read the committed starter YAML read-only. The probes wrote to `/tmp/pds453`, `/tmp/evp` and (this review) `/tmp/rr2`, all removed. The live save used only the throwaway `twentytwentyone` copy, and the themes git status is empty now (checked).
- **`playwright-concurrent-dispatch-shared-docker-race`: confirmed.** The generator, the evaluator and this review all ran the two projects one after the other, and all passed on the first run.
- **`test-failures-never-out-of-scope`: confirmed.** The `TS2322` in the generator's own new test was caught by the new type-check bullet (template Rec 3, working as intended) and fixed before any build. D1 was fixed in place.
- **`capture-evidence-verified-not-re-run-for-asset-gates` (with the hash-compare clause): confirmed.** Both screenshot hashes were recorded and compared. The byte-identical pair (`d0300621…`, 1440×4459) is explained in session-028: the after-save capture is a fresh load of the same state. That is plausible, because the page holds no time-varying content and the nonce is stable within its tick. The evaluator read the after-save image, and so did I (Appendix C).

**pds-4.5-re-review review-fix** (`19cb12a7`) had no prescribed lessons and violated none. The lesson and template edits it applied say what the predecessor's Sections 2 and 3 approved:

- `lossless-transform-boundaries-pass-unknown-keys-through`: weight 2 → 3. The detail file's "When it applies" gains the entry-class bullet, Validation becomes "four layers … weight 3", and the index summary carries the clause.
- `capture-evidence-verified-not-re-run-for-asset-gates`: weight unchanged at 3. The detail file gains the hash-compare bullet and a third origin, and the index summary carries the clause.
- `review/review-fix.md` § Compose Task Folders → Data-loss tasks: a second paragraph on entry classes and the real-client `jiti` method.
- `documentation/standard.md` § Step 1: "Record a nested-repo edit by its commit, not as 'uncommitted'".
- `generator/general.md` § Shell (zsh) hazards: the `npm run type-check` bullet.
- `composition-diagram.md`: three "As of the pds-4.5-re-review update" notes (general.md entry, standard.md entry, Review Fix item).

### Suggested Actions

- **Sharpen `lossless-transform-boundaries-pass-unknown-keys-through`, with no weight change (stays 3).**
  - Add to "When it applies": "For a client-mounted editor, the mounted save path starts at the client's submit handler, not at the reconcile. A probe that posts the reconciled payload straight to the server handler skips any pre-submit validator, which can block, or rewrite, exactly the entry class under test. Exercise those guards in the probe, or run a live save that asserts the success signal (redirect notice, file mtime) before reading the file back."
  - Origin: plugin-directory-submission pds-4.5-3 D1. The pds-4.5-re-review probe called `handleSubmission()` directly and reported top-level form-less fields as silently corrupted. In the real UI, `SaveValidator` blocked that save outright. The generator's live click found it.
  - Append the layer to Validation: "five layers (… pds-4.5-3 client submit guard)".
- No new lessons. The live-save success-signal point fits the generator template (Section 3 Rec 2) better than a lesson.
- No deprecations or merges.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**pds-4.5-3** (task-creation-result by the pds-4.5-re-review review-fix, Task Creation Path):

- **Prompt effectiveness: high.**
  - The maker's two halves were carried verbatim, and the generator delivered both.
  - The task-creation probe's cause 3 (nested drop) was correctly scoped as "reproduce first, in scope if it holds". It held, and it was fixed.
  - The required outcome's seven points each have evidence in the handoff: the stub rule, the fallback's fate decided with evidence, the children rule including `preserveLostValues === false`, the migration runner confirmed unchanged, the UI guarded, no leak, and precedence unchanged.
- **Prompt issues: one gap, inherited from the approved Rec 1 and the predecessor review's framing.**
  - The probe domain defined "mounted" as reconcile, then handler. `SaveValidator` lies outside that definition, so D1 was found only at the live click.
  - The prompt confined the UI guard to `ChildrenField`/hook. A correct label needed the `ComponentCard` no-config branch (D2).
  - Both were handled as recorded deviations, which is the right outcome. Rec 1 closes the first gap for future tasks.
- **Template catalogue usage: matched.**
  - `generator/general.md`, `evaluator/prompt.md` and `documentation/standard.md` fit a cross-language data-loss fix.
  - Raising the documentation model to sonnet for the four-copy register flip paid off again: all four were flipped correctly.
- **Validations accuracy: correct and complete.**
  - `[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]` covered the change.
  - The evaluator ran every gate, wrote its own probe and repeated the PHP reversion.
  - It did not probe `global-section` or editor-valued stubs, and said so. This review's probe covers both, on both sites.

**pds-4.5-re-review review-fix** (review pipeline, `19cb12a7`):

- It applied L1 and L2, the two lessons and the three templates exactly as approved.
- It also found cause 3 at task creation with a real-client trace, which widened M1 within its approved scope.
- Its scaffold for this re-review was precise.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-4.5-3 | templates/base/standard-pipeline.yaml | 12 customisations: review-fix origin; generator scope; Rec 1 entry-class probe domain; cause 3 reproduce-first; guard extension; reversion both halves; live check folded into the generator; conditional docs; evaluator gate set; documentation model raised; models; Mode B context | None structural. The generator added a mirror-equality probe and per-half reversion proofs beyond the Output Format, and both were useful. |
| pds-4.5-re-review (review-fix commit) | templates/base/review-pipeline.yaml | 6 customisations (from the pds-4.5-re-review manifest) | None. |

### Pattern Observations

- **Customisation candidates:** "live check folded into the generator under the pds-4-3 state bracket" recurs again: pds-4-3, pds-4-3a, pds-4-review, pds-4.5-1, pds-4.5-2 and now pds-4.5-3. Its weak point this time was the success signal, not the bracket (Rec 2).
- **Context removal candidates:** none.
- **Optional step candidates:** none. Every step ran.
- **Handoff format candidates:** none new. The nested-repo commit wording (the predecessor's Rec 2) was used correctly the first time it applied.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/review/review-fix.md` § `### Compose Task Folders` → `#### Data-loss tasks: probe both transform directions and every payload shape` (the entry-class paragraph added at pds-4.5-re-review)
- **Change**: Add one sentence after the real-client sentence: "For a client-mounted editor the mounted path also includes the client's pre-submit guards (for this codebase, `src/components/SaveValidator.tsx`): name them in the probe domain, and require a live save whose success signal (the redirect's `notice=saved`, or the file's mtime) is asserted before the read-back, because a probe that posts straight to `ConfigFormHandler::handleSubmission()` never meets them."
- **Evidence**:
  - The pds-4.5-re-review probe and the pds-4.5-3 task context both defined the mounted path as reconcile, then handler.
  - The pds-4.5-3 live click found `SaveValidator` blocking every top-level stub (D1), which the direct-handler probe could not reach.
  - The generator reflection's suggestion 2 asks for this.
- **Rationale**: The defect class is "the client changes or blocks a class of entry before the POST". A validator is the same kind of boundary as the reconcile.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md` § `## How to Work` (the "**`agent-browser` is the browser gate**" paragraph, `:257`)
- **Change**: Add: "After a save click, assert the save's success signal (the redirect URL's `notice=saved` or the success notice, and for a file write the file's mtime) before reading the result back. A blocked submit (a client validator, a dismissed `window.alert`) leaves the file byte-identical to its seed, which reads as a passing round trip. Take the after-save capture on the post-save page that shows the notice, so the before and after captures differ."
- **Evidence**:
  - pds-4.5-3 generator reflection, friction 1: the first click returned "Done", the read-back equalled the seed, and only the missing notice and the unchanged mtime revealed that the save never happened (4 extra calls).
  - The before and after screenshot pairs of pds-4.5-2 (`67bbaffb…`) and pds-4.5-3 (`d0300621…`) were each byte-identical.
  - `evaluator/prompt.md` § Form-Rendering Tasks already has step 4 ("Verify the expected success notice appears"). The generator template has no counterpart.
- **Rationale**: This moves an evaluator-side check to the step that runs the live save, and makes the after-save capture carry information.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/documentation/standard.md` § `## How to Work` (before `### Step 1`), and `.context/praxis/templates/review/phase-review.md` § `### Search-Tool Discipline`
- **Change**: Add the separator bullet that `generator/general.md:111` carries: "Label output sections with `echo '--- <name>'`, never a `=====` separator: zsh reads a word that starts with `=` as `=cmd` path expansion, and the whole command exits 1."
- **Evidence**:
  - The pds-4.5-3 documentation reflection (friction 1: a `=====` separator aborted a multi-command read).
  - The pds-4.5-review documentation reflection (recorded in the predecessor review).
  - This reviewer's first read of the human-decision handoff.
  - The bullet lives only in the generator template.
- **Rationale**: The hazard recurs in exactly the steps whose templates do not mention it.

---

## Phase 4.5-Specific Analyses

### Appendix A — Entry-Class Domain Probe (real client reconcile, real save path)

**A.1 Method.** The scripts are in the session scratchpad under `rr2probe/`: `common.php`, `stageA.php`, `stageB.php`, `client.mjs`, `analyse.py` and `run.sh`, plus `run-premium.sh` for the premium site. They are modelled on the predecessor's Appendix A.1, with new seeds. Each cell went through these steps:

1. **Render (php-cli, `wp eval-file`, fully qualified `\SEK\` classes).** Write the seed to a throwaway theme (`/tmp/rr2/theme`, with its own `.sek.yml`). Run the real `\SEK\AdminPages::renderEditPage()` and extract `data-config`, the `sek_config_data` initial value and `data-field-types` (38 forms free, 39 premium).
2. **Client (host node, from the scratchpad).** Import the real `reconcileValues()`, `migrateAfterReconcile()`, `migrateFieldsLevel()` and `GLOBAL_SECTION_WRAPPER_CONFIG` with `jiti`, and run `main.tsx`'s pre-mount sequence. Serialise with HiddenInput's rule. For "unmounted", PHP's initial value is posted as is.
3. **Save.** Re-seed the file, post through the real `\SEK\ConfigFormHandler::handleSubmission()` (valid nonce, admin user, `terminate()` overridden), and read back with `ConfigFileManager::readFile()`.
4. **Compare.** `yaml.safe_load(seed) == yaml.safe_load(saved)` and `readFile() == seed`, with a per-handle diff. Then a recursive leak scan of the saved YAML for `showWhenField`, `showWhenValue`, the four `adornment*` handles, `minLengthValue`, `maxLengthValue`, `childrenSections`, `sectionHandle`, `_id`, `id`, `__kind`, `lostValues`, `$sekWrapper`, `_inline`, `_filePath`, `values` and any dotted key.

`/tmp/rr2` was removed from both containers (verified absent). The working tree was never touched.

**Seeds (different from the generator's and the evaluator's).** The section editor uses starter `sek-hero.yaml`, with the class entries placed before the hero's own fields. The post-type editor uses starter `page.yaml`. Every depth gets the same eight entry classes, with handles suffixed by depth:

| Class | Seed entry |
|---|---|
| K | `textarea` with `x_s: keep`, `x_m: {owner: rev, n: 3}` |
| F | `auto-uuid` (+ `x_s`); `migration-path` (+ `description`); `section-picker` with `sections: [sek-feature-highlights, sek-hero]`; `global-section` (+ `triggersPreviewRefresh`) |
| L2 | `migration-path` with `showWhen`, a pre/post `adornment`, a `maxLength` validation rule and `x_m` |
| R | `children`, `multiple: true`, `sections: [sek-feature-highlights, sek-hero]` |
| M | `children`, `multiple: false`, `sections: [inline Quote, sek-hero, inline Note (holding an auto-uuid), sek-feature-highlights]` |

**Depths:**

- top-level;
- repeater `items` (classes, then a trailing `text`);
- tabs `groups` → second tab;
- children `parts` (`[sek-hero, inline Part]`) → Part's fields;
- **new depth 3:** Part → repeater `deep` → field.

The wrapped cells add `x_top: {wrapped: true}` for the section editor and `sections: [sek-feature-highlights]` for the post type.

**A.2 Result: every cell, both sites.**

| Cell | Shape × editor | K | F auto-uuid | F migration-path | F section-picker | F global-section | L2 | R | M | Whole file | `readFile()` = seed | Leaks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SEC-wrapped | wrapped × section | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |
| SEC-flatmount | flat mounted × section | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |
| SEC-unmounted | flat unmounted × section | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |
| PT-wrapped | wrapped × post type | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |
| PT-flatmount | flat mounted × post type | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |
| PT-unmounted | flat unmounted × post type | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | PARSE-EQUAL | yes | none |

"5/5" means the class came back identical to the seed at all five depths. That is 6 cells × 8 classes × 5 depths = 240 of 240 on the **free** site, where `global-section` has no form and is a stub. The identical run on the **premium** site (`run-premium.sh`, where `global-section` is form-matched) is also 240 of 240, PARSE-EQUAL, `readFile()` equal and leak-free in all six cells.

- **Client stages:** `migrateAfterReconcile()` and `migrateFieldsLevel()` returned their input unchanged in every mounted cell on both sites (task-context point 4).
- **pds-4.5-1/-2 behaviour:** HiddenInput posted the wrapper exactly when a top-level orphan existed (`topLost=[x_top]` or `[sections]`). Every wrapped and unmounted cell kept it, and class K kept `x_s`/`x_m` at every depth.

**A.3 The nested-drop trace (cause 3), reproduced independently.** I extracted `src/` at `cd6d29d5~1` into the scratchpad and ran the same rendered input through it and through HEAD. The table shows the client `content` for SEC-flatmount; PT-flatmount matches.

| List | Pre-fix client | HEAD client |
|---|---|---|
| top level | `ctl, STUB×5 (ident, path, chooser, shared, pathx), refs, blend, …` | same (the top level already stubbed) |
| `refs_top.childrenSections` | `[]` | `[ref:sek-feature-highlights, ref:sek-hero]` |
| `blend_top.childrenSections` | `[inline:quote, inline:note]` | `[inline:quote, ref:sek-hero, inline:note, ref:sek-feature-highlights]` (order kept) |
| `items.fields` (repeater) | `ctl, refs, blend, tail` (5 form-less dropped) | `ctl, STUB×5, refs, blend, tail` |
| `groups.second.fields` (tab) | `ctl, refs, blend` (5 dropped) | `ctl, STUB×5, refs, blend` |
| `parts.childrenSections` | `[inline:part]` (`sek-hero` ref dropped) | `[ref:sek-hero, inline:part]` |
| `parts.part.fields` (inline section) | `ctl, refs, blend, deep` (5 dropped) | `ctl, STUB×5, refs, blend, deep` |
| `parts.part.deep.fields` (depth 3) | `ctl, refs, blend` (5 dropped) | `ctl, STUB×5, refs, blend` |

The generator also reproduced C3 before its edit (`handoffs/probe-before.txt`: `fields LEN 9->4`, `8->3`, `9->4`), and the fix covers it at every depth, including one level deeper than the task asked.

**A.4 PHP mirror equals the real client.** The `content` arrays came from `tests/Support/EmulatesFieldEntryReconcile.php` (run in the free php-cli) and from the real `reconcileValues()` (jiti), on the same render. They were compared after dropping `id`/`_id`/`order`/`templatePath` and sorting keys. The result was `client==trait True` for SEC-flatmount and SEC-wrapped (18 entries each) and for PT-flatmount and PT-wrapped (12 entries each), with 21 handle references per payload and every stub included. The trait is proven equal on seeds it was not written against.

**A.5 Content editing (no regression beyond the intended change).** The real `reconcileValues()` ran over a content `children` field `kids` (`[hero:x, gone:y, hero:z]`, where `gone` was removed from the config) and a `sections` field `blocks` (`[gone:w]`):

| Client | `preserveLostValues` | `kids` | `blocks` |
|---|---|---|---|
| pre-fix | true | `[hero:x, hero:z]` (deleted) | `[STUB:gone]` |
| pre-fix | false | `[hero:x, hero:z]` | `[]` |
| HEAD | true | `[hero:x, STUB:gone, hero:z]` (kept, in place) | `[STUB:gone]` |
| HEAD | false | `[hero:x, hero:z]` | `[]` |

The only change is the intended one: the children list now behaves as the `sections` list did. Content items always carry a `handle`, so the handle-reference rule never fires in the content editor.

**A.6 Corpus no-regression (R1).**

- The list is regenerated from the tree: `rg --files -g '*.yaml' -g '*.yml'` over the plugin's `starter/` and `themes/`, excluding field-types and `.sek.yml`. That gives 46 candidates; `starter/sek.yml` has no `fields` and is skipped.
- `configToEditor()` then `editorToConfig()` (unmounted) gives `equal=45 differ=0`.
- The same 45 through `configToEditor()`, then the proven-equal reconcile mirror with the rendered forms, then `editorToConfig()` (mounted) also gives `equal=45 differ=0`.

### Appendix B — Test Strength and PHP Reversion Re-proof

- **Copy:** the whole free plugin was copied to `/tmp/rr2-sek` in the premium php-cli container, with `vendor/section-editor-kit/sek-core` re-pointed to `/var/www/packages/sek-core`. Its `ConfigTransformer.php` has sha256 `7bbd8748…7c37e`, equal to the working tree.
- **Control:** the filter `lost_value_stub|reconciled_round_trip|every_schema_valid_field_key|form_less|lost_values_are_written|nested_field_entries|configToEditor_delivers|unmounted_flat_round_trip|editor_only_values_and_orphaned|transformed_key_wins|known_key_the_types_form|wrapped_post_type_payload_writes_field_level|shortcode_placeholder|field_form_handles_match|editor_round_trip` gave `OK (29 tests, 3456 assertions)`. It is wider than the generator's 14 and also takes in pds-4.5-1 and pds-4.5-2's cases.
- **Reverted:** only the copy's transformer was replaced with `git show cd6d29d5~1:…`, sha256 `bf7f40d1…f059`. That equals the fixed hash pds-4.5-2 recorded, so the base is exactly pds-4.5-2's transformer. The result was exit 1, `Tests: 29, Assertions: 1291, Failures: 10`.
  - **All 10 new cases fail:** 2 `ConfigFormHandlerTest` provider cases (form-less fields and handle references in `sek-feature-highlights` and `page`), the schema guard, 4 `a_lost_value_stub_is_written_as_its_field_type_at_every_depth` cases, 2 `…writes_the_editor_values_it_carries_in_yaml_shape` cases, and `reconciled_round_trip_keeps_form_less_fields_and_handle_references_at_every_depth`.
  - **The schema guard fails exactly at M1:** `auto-uuid.adornment: reconciled round trip`, `'handle' => 'auto-uuid'`, no `type`.
  - **The other 19 pass:** they are pds-4.5-1's and pds-4.5-2's cases, so the fix did not change them.
- **Cleanup:** `/tmp/rr2-sek` was removed (verified absent). The working tree was never touched.
- **Client half:** I did not re-run the TypeScript reversion; the generator recorded it per half. A.3 is the behavioural equivalent: the pre-fix client drops what the HEAD client keeps.

### Appendix C — Live Evidence Verification (not re-run)

- **Seeded vs saved YAML:** `yaml.safe_load(live-sek-hero-seeded.yaml) == yaml.safe_load(live-sek-hero-saved.yaml)` is True, with 7 top-level keys each. The saved file holds `uid: auto-uuid`, `mig: migration-path`, `pick: section-picker [sek-hero]`, `kids: children [sek-hero]`, and inside the repeater `itemId: auto-uuid` and `related: children`. The byte difference (`31799356…` vs `0c1af3dd…`) is Symfony's list-item layout only.
- **State dumps:** `diff live-state-before.txt live-state-after.txt` exits 0 (STATE-IDENTICAL). Both show `starterkit-classic`, no `twentytwentyone`, and `sek_starter_install` ABSENT.
- **Screenshots, viewed and hashed:** `live-config-editor-loaded.png` and `live-config-editor-after-save.png` are both sha256 `d0300621…f31a`, 210733 bytes, 1440×4459. They are byte-identical, and session-028 explains it: the after-save capture is a fresh load by URL of a state that parses equal to the seed. Rec 2 asks that future after-save captures be taken on the notice page so the pair differs. The capture shows:
  - Seven form cards.
  - Red, collapsed, action-less "Unknown section type: auto-uuid / migration-path / section-picker" cards at the top level.
  - A muted "Referenced section: sek-hero" card in the Kids field's Child Sections.
  - Inside the Rows repeater, a red "Unknown section type: auto-uuid" card and a "Referenced section: sek-hero" card under Related.
  - No error.
  - The Multiple switch off on both children fields, which is the open display note.
  - The stitched full-page capture shows the admin bar mid-image; that is a capture artifact, not a product defect.
- **Free site now:** my own checks are under Validation Results.

### Appendix D — Coordination-Note Disposition and AVL

The sweep was `rg -n 'COORDINATION-NOTE \(open\)' progress spec.md`. The live ledger is `session-027.md:80-96` (17 re-carried notes) plus `session-028.md:132-133` (2 new notes). Older `(open)` copies are superseded duplicates, dispositioned once against their newest re-carry (item 9): sessions 004, 005, 007, 009, 011, 012, 015, 016, 017, 018, 020, 023 and 025, `session-026.md:71,73` (re-carried at `session-027.md:80,81`), and `spec.md`'s mirror line.

| Note | Disposition |
|------|-------------|
| `[pds-4.5-2 → pds-4.5-3]` children handle-reference sections | Closed, verified. `(closed: pds-4.5-3)` at both copies (`session-026.md:75`, `session-027.md:78`), with the body verbatim and a resolution clause. The condition is met (Appendix A). |
| `[pds-4.5-2 → pds-4.5-3]` form-less field types | Closed, verified. `(closed: pds-4.5-3)` at `session-026.md:77` and `session-027.md:79`. The condition is met at five depths on both sites. |
| `[pds-4.5-3 → pds-review-full]` children form Multiple switch (`session-028.md:132`) | (c) Re-carried. It is display only (saves are parse-equal), its owner `pds-review-full` is `pending`, and the screenshot confirms it. |
| `[pds-4.5-3 → pds-review-full]` content-editor behaviour change (`:133`) | (c) Re-carried for the closure review, and also presented as a sign-off point below. If the maker accepts it here, the closure review only needs to confirm that the note is closed. Its owner is `pending`. |
| `[pds-4.5-2 → pds-review-full]` field-level sub-object keys (`session-027.md:80`) | (c) Re-carried. This is still the stated limitation at `config-editor.mdx:66-68`, and pds-4.5-3 did not change it. |
| `[pds-4.5-2 → pds-review-full]` form-handle-named and dotted keys (`:81`) | (c) Re-carried. It matches `config-editor.mdx:59-65`, now with the marker names (L1 of the predecessor). |
| `[pds-4-review → pds-review-full]` relative `svgPath` | (c) Re-carried: its owner is the closure review. |
| `[pds-4-review → pds-5-2]` WordPress currency | (c) Re-carried to Phase 5. |
| `[pds-3-1 → pds-5-2]` vendor file-type checks | (c) Re-carried to Phase 5. |
| `[pds-1-4 → pds-5-2 / A6]` Plugin Check honours `phpcs:ignore` | (c) Re-carried to Phase 5. |
| `[pds-3-review → pds-5-2]` check-package token | (c) Re-carried to Phase 5. This review's `check:package` result (`:31` only) is under Validation Results. |
| `[pds-3-2 → pds-6-1]` placeholder-urls exit 0 after the domain swap | (c) Re-carried to Phase 6. Still true. |
| `[pds-4-2 → pds-6-1]` readme docs and marketing links | (c) Re-carried to Phase 6. |
| `[pds-3-review → pds-6-1]` `release:free` script | (c) Re-carried to Phase 6. |
| `[pds-4-2 → pds-6-2]` readme Contributors | (c) Re-carried to Phase 6. |
| `[pds-2-2 → pds-6-2]` prefix inventory `sek_render_sections()` | (c) Re-carried to Phase 6. |
| `[pds-1-review → pds-6-2]` `sek_` prefix rationale | (c) Re-carried to Phase 6. |
| `[pds-3-review → pds-6-2]` re-derive pro-minus-free identifiers | (c) Re-carried to Phase 6. |
| `[pds-2-5 → pds-6-3]` A3 guarded page.php edit | (c) Re-carried to Phase 6 (A3 stays Pending). |
| `[pds-2-2 → pds-6-4]` starter-kit ZIP integrity | (c) Re-carried to Phase 6. |
| `[ms-6-2, re-carried → plugin-directory-submission]` starter-kit README URL swap | (c) Re-carried to Phase 6. |

This review flipped no token. Both `[pds-4.5-3 → …]` notes name `pds-review-full`, which is `pending` in `tasks/index.yaml`, so neither names a task that has already run.

**AVL terminal-state checkpoint.** No Assumption Validation Log row (A1–A7, `spec.md:56-64`) names Phase 4.5 as its `Validated When` target. `git diff 29f6cb94..HEAD -- spec.md` is empty, so no row was flipped. That is correct.

---

## Recommendation: APPROVE (review-fix: 1 item, ~small: L1 one docs-site sentence; plus 1 lesson sharpening and 3 template edits if approved)

pds-4.5-3 does what the maker asked, and the predecessor's remediation landed as decided:

- **M1 is resolved at both boundaries.**
  - A field of a type with no editor form, and a children field's handle references, now survive a mounted Save Config verbatim.
  - That holds at every depth I could build (five, one deeper than asked), in both editors and all three payload shapes, on the free and the premium site: 480 of 480 class × depth checks, every file parse-equal, nothing editor-only in the YAML.
  - The nested drop found at task creation is fixed, and I reproduced it with the pre-fix client.
- **The tests are load-bearing.** All 10 new PHP cases fail on the pre-fix transformer, and the guards can no longer skip a class. The PHP mirror equals the client on independent seeds.
- **Nothing regressed.** pds-4.5-1's and pds-4.5-2's behaviour is unchanged, the corpus is 45/45 unmounted and mounted, and every gate is green.
- **The remediation is clean.** L1, L2, the note re-addressing, the two lessons and the three templates say what was approved.
- **The site is at baseline.**

L1 is a one-sentence docs completion. It does not touch the save path, so APPROVE stands whether or not it is fixed now.

### Sign-off points for the human-decision gate

- **AVL:** no assumption validates in sub-phase 4.5. No row names Phase 4.5, and `spec.md` is unchanged across `29f6cb94..HEAD`, so no row was flipped. Accept.
- **Form-less fields and handle-reference children in the UI.**
  - **Form-less field** (`auto-uuid`, `migration-path`, `section-picker`, and `global-section` on the free plugin): a **card** with a red title "Unknown section type: <type>", at every depth. The card has no body, no inputs, no Inactive Fields panel, no copy or remove action and no drag handle. It names only the type, so the field's label and handle are not shown, and two fields of the same type look the same. It is saved back unchanged.
  - **Handle-reference child:** a muted, read-only "Referenced section: <handle>" **card** in the Child Sections list, at every depth. It has no edit or remove action and is saved back unchanged, in order.
  - **Do the docs say so accurately?** Mostly. `config-editor.mdx:69-75` is true for both cards and for the save behaviour. It does not say that a form-less field's keys are shown nowhere, while the paragraph above promises an Inactive Fields panel for field-level keys (L1).
  - **Maker choice, outside L1:** the red "Unknown section type" styling makes a supported, safely-kept field look like an error, and the title hides which field it is. Accept as is (the docs then say so, per L1), or open a follow-up to show the stub's label and handle in a neutral style. The second is small, but it is UI design, not a data fix, so it is not raised as a finding here.
- **D1 (pds-4.5-3: `SaveValidator.tsx` reads a stub's label and handle from `lostValues`):** `pre_approved: true` and `budget_counted: false`, under the generator template's override for a latent bug that blocks the primary deliverable. Evaluator-accepted.
  - **Sound and necessary.** Before it, any section or post type with a top-level form-less field could not be saved at all.
  - **A stub with no handle still blocks the save.**
  - **The reviewer recommends recording the maker's agreement** that the override applied. The flags stay as they are.
- **D2 (pds-4.5-3: `ComponentCard.tsx` and `src/strings/editor.ts` display guard):** `pre_approved: false` and `budget_counted: true`. Evaluator-accepted, pending maker confirmation.
  - **The reviewer recommends confirming D2 as approved.** Without it, a kept reference rendered as "Unknown section type: undefined". The alternative, mapping the reference to its section in `ChildrenField`, would have rendered an editable card bound to a reference item.
  - **It is small:** one branch, one string, read-only and test-covered. It is inside the task's "must not crash or blank the field cards" outcome.
  - **Record the outcome:** confirm D2 as maker-approved (`pre_approved: false` and `budget_counted: true` stay), or ask for a change.
- **Content-editor behaviour change.** On a post's content editor, a children item whose section type was removed from the config is now **kept as a lost-value stub** instead of being silently deleted on the next post save.
  - **This matches how a `sections` field already treated a lost section** (A.5). It follows from sharing `lostSectionStub()`, and the Vitest case "content editing: … kept as a stub only when lost values are kept" locks it.
  - **Front end:** the stub is never rendered, because the render walker and the sanitizer both skip an instance with no config.
  - **The author sees** a red "Unknown section type: <handle>" card in that children list, with **no remove action**, as for a lost `sections` item. The data comes back if the section type is restored to the config.
  - **The cost:** a content author cannot delete such an item from the editor.
  - **Choose one:** accept, which lets the closure review close `[pds-4.5-3 → pds-review-full]` content-editor behaviour change, or ask for a follow-up. One option is a remove action on the no-config card, for both lists.
