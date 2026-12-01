# Code Review: plugin-directory-submission - Phase 4.5: Review Fix: Config-editor save preserves unknown top-level keys (re-review after pds-4.5-review's remediation)

## Summary

This is the re-review of sub-phase 4.5. It covers the remediation of the first Phase 4.5 review (`reviews/phase-4.5-review.md`), where the maker chose REQUEST_CHANGES, fix all:

- **M1** (unknown keys inside a field config deleted on save) took route (b): the new task **pds-4.5-2** fixed it in code. That is monorepo `29f6cb94` and docs-site `07527e1`.
- **L1, L2 and L3** were fixed inline by the pds-4.5-review review-fix. That is monorepo `bc1c3e04` and docs-site `c5ec576`. The same commit also adds one lesson and three template edits.

**pds-4.5-2 is sound.** The field-level write-back lives in one place, `transformFieldEntryToConfig()`, and every nesting depth reuses it through `transformFieldsToConfig()`:

- Only an entry's `lostValues` are written back, never its unconsumed form values.
- The load side delivers a field config's untransformed keys in that entry's `lostValues`, so they reach the save whether or not the editor mounted.
- A stated exclusion set covers the editor's own names: field-form handles, editor markers and dotted keys.
- The old four-key inline-section special case was replaced, not kept beside the new code.
- pds-4.5-1's top-level code is untouched apart from its docblocks.

**How this review checked it.** I probed the full preservation domain through the real save path. The client half was not emulated: I ran the editor's real `reconcileValues()` and migration pre-mount code in node, from the session scratchpad, against the forms that `AdminPages::renderEditPage()` really renders. The results:

- All 48 domain cells are parse-equal: 3 payload shapes × 2 editors × 4 depths × 2 key classes.
- Nothing leaked at any depth.
- The 45-file corpus still round-trips `equal=45 differ=0`.
- A reversion on a scratch copy of the plugin failed 18 of the 20 selected tests.
- Every gate is green.

**The new finding is pre-existing.** It came from pds-4.5-2's own coordination notes, which the generator recorded as "code trace, not run". I ran both cases through the real client, and both are real:

- A mounted Save Config corrupts any field whose type has no editor form: `auto-uuid`, `migration-path` and `section-picker`, all three listed as public types in the field-types catalogue. The field's `handle` becomes the type name and its `type:` key is deleted.
- A mounted Save Config deletes a children field's handle-reference `sections:` list.

The pre-fix transformer was worse: it also lost the `label`. So this is not a regression, but it is a save path that silently deletes keys the author wrote. That is the bar the human-decision prompt sets for REQUEST_CHANGES. This review routes it as **M1**.

There are two Low findings:

- **L1:** a docs exception list that is incomplete.
- **L2:** two record-truth issues in session-026.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: unknown keys inside a field config are silently deleted on save | Medium | RESOLVED | pds-4.5-2 (`29f6cb94`). Fixed at the boundary: `transformFieldEntryToConfig()` reads the entry's `lostValues` once (`ConfigTransformer.php:417-418`) and writes the orphans the transform did not read back verbatim (`:480`, `writeBackEntryOrphans()`). Nested entries reach the same method through `transformFieldsToConfig()`, and the children inline-section branch uses the same two helpers. Load-side delivery is in the entry's `lostValues` (`transformFieldsToEditor()`, `untransformedEntryKeys()`). Unconsumed form values are never written. No fallback keeps the dropping path. Probed across the whole domain (Appendix A). |
| L1: `config-editor.mdx` top-level claim had unstated exceptions | Low | RESOLVED | docs-site `c5ec576`. `config-editor.mdx:49-53` now says that a top-level key whose value is an empty list or map, and a key named `content` or `_filePath`, are not carried through. Both claims are true: empty arrays are skipped by `reconcileFields()` Step 3 (`sectionsDataLayer.ts:405-408`), and the two names are `EDITOR_RESERVED_KEYS`. The paragraph was written so that it stays true after pds-4.5-2, and it does. |
| L2: code comment and test name used the wrong example | Low | RESOLVED | `ConfigTransformer.php:182-184` names "the post type's schema-valid `sections:` list". The test is renamed `test_configToEditor_passes_a_post_type_schema_key_through`, and its inline comment describes the fixture. It is in the green 835-test run. |
| L3: session-024 said the docs edit was uncommitted | Low | RESOLVED | `session-024.md:39` reads "(nested repo, committed as docs-site `41e9cb4`)". The same mistake recurred in session-026 (this review's L2). |

### New Issues from Remediation

- **L1 (new):** pds-4.5-2's docs paragraph lists the field-level keys that are not kept, but the list is incomplete. Keys named like an editor marker are also dropped (probe: `id: my-id`). A field-level empty map `{}` comes back as `[]`.
- **L2 (new):** session-026 calls the docs edit "uncommitted at this step", which is the L3 pattern again. The two live screenshots are byte-identical but are described as separate before and after captures.
- **M1 is not introduced by the remediation.** It is pre-existing, and pds-4.5-2 partly mitigates it: `label` now survives. It is raised here because pds-4.5-2's coordination notes 3 and 4 named it, and this review confirmed both with the real client code. Disposition (b) under item 9.

## Changes Overview

The scope is the commits after `302abf75` in the monorepo and after `41e9cb4` in docs-site.

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php` (`29f6cb94`; L2 comment in `bc1c3e04`) | +241/-21 | PASS. One write-back helper pair used at every depth; stated precedence; exclusion set pinned to the field-type YAMLs. D1: shortcode `placeholder` and section-picker `sections` are now carried both ways. The form-less fallback at `:399-403` is the pre-existing defect in M1, not new. |
| `site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php` | +588/-3 | PASS. 14 new methods (18 cases), plus a drift guard and a schema guard. The schema guard skips the reconciled round trip for types with no form (`:2366`), which is why it could not see M1. |
| `site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php` | +52/-2 | PASS. The real-YAML round trip now reconciles field entries against the rendered `data-field-types` forms; 2 new provider cases. |
| `site/web/app/plugins/section-editor-kit/tests/Support/EmulatesFieldEntryReconcile.php` (new) | +161 | PASS. A PHP mirror of `reconcileSection()`/`reconcileFields()` for field entries. This review's real-client probe agrees with it on every class it covers. |
| `src/test/testUtils.ts`, `src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx` | +104, +63/-1, +53/-1 | PASS. Three Vitest cases lock the existing client behaviour; they pass without the PHP fix by nature, and the test comments say so. |
| `docs-site/src/content/docs/defining-sections/config-editor.mdx` (`c5ec576`, `07527e1`) | +16/-1 | WARN. The top-level sentence (L1 fix) is true. The field-level paragraph is true for what it lists, but its exception list is incomplete (this review's L1). |
| `.context/praxis/lessons/index.yaml`, `lessons/lossless-transform-boundaries-pass-unknown-keys-through.md` | +7/-1, +18 | PASS. The text approved in the first review's Section 2; `total_lessons: 94` matches 94 entries and 94 detail files. |
| `.context/praxis/templates/review/review-fix.md`, `evaluator/prompt.md`, `review/phase-review.md`, `composition-diagram.md` | +4, +2, +1, +3/-2 | PASS. Rec 1 (`#### Data-loss tasks: …` under Compose Task Folders), Rec 2 (the fully qualified class and `eval-file` scope paragraph), Rec 3 (superseded re-carry copies dispositioned once, item 9), and three "as of the pds-4.5-review update" history notes. Each matches what the first review's Section 3 proposed. |
| `progress/session-024.md`, `session-025.md`, `session-026.md`, `progress/index.yaml`, `tasks/index.yaml` | various | PASS, with L2. The register flips are correct (Appendix D). The D1 entry in `tasks/index.yaml` correctly does not claim maker approval. |
| `tasks/pds-4.5-2/**`, `tasks/pds-4.5-re-review/**`, `tasks/pds-4.5-review/handoffs/**`, `reviews/phase-4.5-review.md` | +1243 in 26 handoff files; folders | PASS. The two live PNGs are byte-identical (L2). |

**Out-of-pipeline-commit sweep (prefix `pds`):**

- Monorepo: `git log --oneline 302abf75..HEAD | rg -v '\[pds-'` printed nothing (rg exit 1). The range holds `bc1c3e04 [pds-4.5-review]` and `29f6cb94 [pds-4.5-2]`.
- docs-site: `git -C docs-site log --oneline 41e9cb4..HEAD | rg -v '\[pds-'` printed nothing. The range holds `c5ec576 [pds-4.5-review]` and `07527e1 [pds-4.5-2]`.
- marketing-site: no commits after `1c50813 [ms-review-full]`.

No unreviewed phase material.

## Validation Results

All runs below are my own. They ran one at a time from one script (`pds45rr/gates.sh` in the session scratchpad), each redirected to a log with `$?` read directly. The Playwright projects ran one after the other.

| Check | Status | Notes |
|-------|--------|-------|
| `make test` (free suite) | PASS | 835 tests, 6260 assertions, 1 skipped (baseline 817 + 18 new) |
| `make test` (premium suite) | PASS | 317 tests, 1659 assertions |
| `make check-pot` | PASS | Both `.pot` files up to date |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 136 files, 2250 tests (baseline 2247 + 3) |
| Build (`npm run build:free`) | PASS | exit 0 |
| Build (`npm run build:premium`) | PASS | exit 0 |
| Playwright `spot-check-free` (`--output test-results/pds-4.5-re-review/free`) | PASS | 25 passed, 2 skipped (baseline) |
| Playwright `spot-check-premium` (`--output test-results/pds-4.5-re-review/premium`), after free exited | PASS | 33 passed, first run |
| `npm run package:free` | PASS | exit 0. 410 files, 473 ZIP entries, sha256 `bfa50ec9…`. Release-input git status unchanged; `php -l` clean on 31/31 files. |
| `npm run check:package` | PASS (expected exit 1) | exit 1. The only FAIL rule is `placeholder-urls`, with its only hit at `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`). source-parity and freshness PASS, so the artifact carries the pds-4.5-2 transformer. |
| `npm run check:package -- --allow-placeholder-urls` | PASS | exit 0, `OK (placeholder-urls BYPASSED, not releasable)`; the BYPASSED list is exactly `:31`. |
| docs-site `npm test` | PASS | 3 files, 101 tests (includes the voice and em-dash gates) |
| docs-site `npm run type-check` | PASS | 0 errors, 0 warnings, 0 hints |
| docs-site `npm run check:field-reference` | PASS | 43 fragments up to date |
| docs-site `npm run build` | PASS | 34 pages built |
| Reviewer domain probe (real save path, real client reconcile) | PASS for the domain; see M1 | Appendix A |
| Reviewer reversion re-proof (scratch copy) | PASS | Appendix B |
| Corpus round trip | PASS | `equal=45 differ=0` (Appendix A.4) |

**Free site state (my own check, before and after the gates):**

- The active template and stylesheet are `starterkit-classic`.
- `wp_get_theme('twentytwentyone')->exists()` is false, and the directory is absent.
- `sek_starter_install` is ABSENT.
- `git status --porcelain -- site/web/app/themes/` is empty.
- `git status` is clean in both repos after all runs.

## What's Good

- **The boundary was fixed with one mechanism and nothing parallel.** One read of `lostValues`, one merge (`$values += $orphans`, so values win) and one write-back cover every depth. The children inline branch's four-key `?? $lostVals[...]` special case was replaced by the same helpers, so lesson `refactors-replace` holds.
- **The leak direction is closed by construction.** The save writes orphans, never form values. A form handle that reconcile moves into `lostValues` (a type change, dotted tabs keys) is excluded by name. My type-change probe changed a `number` field to `text` with the real `reconcileSections()`: `min`, `max` and `step` landed in `lostValues` and none of them reached the YAML. My injection probe put 15 editor names into an entry's `lostValues`; only the one author key was written.
- **Guards that enumerate, not examples.** The schema guard round-trips every property of every `SectionConfigField` variant: more than 200 cases, read from `schemas/section.schema.json` itself. It found D1. The drift guard pins `FIELD_FORM_HANDLES` to the field-type YAMLs, so the exclusion set cannot go stale silently.
- **The generator probed past the task table again.** X1 (shortcode `placeholder` never saved) and X2 (known keys a type's form cannot show, such as a tabs field's `description` or a hidden field's `showWhen`, deleted on a mounted save) are both real gaps outside the brief. Both are fixed and tested.
- **The pre-existing defects were recorded, not ignored.** The children handle-reference and form-less cases were outside the task and were written up as open notes with code traces. That is why this review could confirm them.
- **The live evidence holds.** Seeded and saved YAML parse equal, and the state dumps are STATE-IDENTICAL. The screenshot shows both field-level Inactive Fields panels at their depth.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None. In the probed domain no cell drops a field-level key the editor received, and nothing leaks an editor-only name.

### High (H)

None.

### Medium (M)

**M1: A mounted Save Config corrupts any field whose type has no editor form, and deletes a children field's handle-reference `sections:` list. This is pre-existing, confirmed with the real client code, and routed from pds-4.5-2's coordination notes 3 and 4.**

- **Probe evidence.** Each probe used the real `AdminPages::renderEditPage()` output, then the real client pre-mount path in node (`reconcileValues()`, `migrateAfterReconcile()`, `migrateFieldsLevel()`, and HiddenInput's shape rule), then the real `handleSubmission()`, `writeFile()` and `readFile()` (Appendix A.3):

  | Seed field (added to starter `sek-hero.yaml`) | Mounted save (normal Save Config) | Unmounted save |
  |---|---|---|
  | `{label: Uid, handle: uid, type: auto-uuid}` | written as `{label: Uid, handle: auto-uuid}`: `handle` replaced by the type name, `type` deleted | parse-equal |
  | `{label: Mig, handle: mig, type: migration-path}` | `{label: Mig, handle: migration-path}`, same corruption | not run (same path as auto-uuid) |
  | `{label: Pick, handle: pick, type: section-picker, sections: [sek-hero]}` | `handle` replaced by `section-picker`; `type` and `sections` deleted | parse-equal |
  | `{label: Kids, handle: kids, type: children, multiple: true, sections: [sek-hero]}` | `sections` deleted | parse-equal |

- **Cause, form-less types.** None of these types has a form in `configs/field-types/` (free or premium). So the client's `reconcileSections()` turns the entry into a lost-value stub `{id, handle: <type>, lostValues: {label, handle, …}}` with no `values`. `transformFieldEntryToConfig()` then takes its "flat structure" fallback (`ConfigTransformer.php:399-403`): `$type = $entry['type'] ?? ''` is empty and `$values = $entry`. Because `$values` already has the stub's own `handle` (the type name), the `$values += $orphans` merge (`:418`) cannot restore the author's `handle`, and no `type` is written.
- **Cause, handle-reference children.** `reconcileFields()`'s children branch matches items by `handle` (`sectionsDataLayer.ts:270`). A handle-reference item `{_id, sectionHandle}` has no `handle`, so it is dropped before the save.
- **Not a regression.** Against the pre-fix transformer (`git show bc1c3e04:…`, sha256 `348d3ecb…`) in the scratch copy, the same mounted payloads wrote `{"handle":"auto-uuid"}`: the `label` was lost too. pds-4.5-2's orphan merge brought `label` back.
- **Why it matters here.**
  - `auto-uuid`, `migration-path` and `section-picker` are public types in the docs field-types catalogue (`field-types.mdx:49`, `reference/field-types-catalogue.mdx`).
  - Opening such a section in the config editor and pressing Save Config corrupts the field. Without `type`, the field fails the schema.
  - The author gets no message, and there is no Inactive Fields entry, because a lost stub has no field card.
  - The human-decision prompt's bar is "a save path that still silently deletes a key the author wrote, at any depth … is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low". This case meets it, although it is outside pds-4.5-2's "unknown key" scope.
- **Why the tests did not see it.** The schema guard runs the reconciled round trip only `if (isset($forms[$formType]))` (`ConfigTransformerTest.php:2366`). The three form-less types therefore get only the unmounted round trip, which passes. D1's `section-picker` half is effective only on that unmounted path. The guard samples children `sections` with an inline section, as the generator recorded.
- **Recommended review-fix action (the maker decides):**
  - **(a) Smallest:** add a sentence to `config-editor.mdx` naming both cases, and add this probe evidence to session-026's notes 3 and 4, which still say "code trace not run". Keep them routed to `pds-review-full`. This makes the behaviour stated rather than silent, but it defers a known deletion past the maker's own bar.
  - **(b) Fix in code now:** a new task `pds-4.5-3` through the Task Creation Path, with `pds-4.5-re-review` re-run or extended. Two parts:
    - **PHP** (same boundary, small): treat an entry with no `values` and a `lostValues` map as a lost stub. Its type is the entry `handle`, and its values are its `lostValues`. Extend the schema guard to run the real lost-stub shape for types with no form.
    - **Client** (production TS): keep handle-reference children items in `reconcileFields()` instead of dropping them.
    - Phase 5 would wait again.
  - **The reviewer leans to (b)**, given the maker's stated bar and the M1 precedent of this sub-phase. If time matters more, the PHP half alone is small and covers three of the four rows.

### Low (L)

**L1: The field-level paragraph in `config-editor.mdx` lists the keys that are not kept, but the list is incomplete.**

- **Where:** `docs-site/src/content/docs/defining-sections/config-editor.mdx:59-62`. It says a field-level key is not kept "when its name is one of the editor's field-form inputs … or contains a dot".
- **What the code also does** (probe EDGE, Appendix A.3):
  - Field-level keys named like an editor marker are dropped too: `ENTRY_EDITOR_MARKERS` (`ConfigTransformer.php:106`) is `id`, `_id`, `__kind`, `_inline`, `lostValues`, `_filePath` and `$sekWrapper`. The probe's `id: my-id` was not delivered on load and is gone from the saved file. `id` is the one an author might plausibly write.
  - A field-level empty map `x_empty_map: {}` is written back as `[]`. PHP decodes both as `[]`, and the save dumps `[]`. A field-level empty list is kept. The paragraph says field keys are kept "the same way" as top-level ones, and the top-level paragraph says empty values are removed, so a reader cannot tell what happens at field level.
- **Fix:** extend the exception sentence, for example: "…or contains a dot, or is one of the names the editor uses for its own markers (`id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath`). An empty map is written back as an empty list." Then run the four docs-site gates.

**L2: Two session-026 statements do not match the record.**

- **Where, part 1:** `progress/session-026.md:38` says `config-editor.mdx` is "(nested repo, uncommitted at this step)". It is docs-site `07527e1 [pds-4.5-2]`. This is the same mistake as the first review's L3. A later sweep reading the session would look for an uncommitted change that does not exist.
- **Where, part 2:** the generator result describes `live-config-editor-before-save.png` (taken at load) and `live-config-editor-after-save.png` (taken after the reload) as two captures. The files are byte-identical: sha256 `67bbaffb…` for both, 179735 bytes, 1440×3590. The evidence still holds, because the YAML read-back and the state dumps establish the save independently, and the shown state is the expected state both before and after. But one file is either a copy or a capture of an identical render, and neither the handoff nor the session says so.
- **Fix:**
  - Change line 38 to "(nested repo, committed as docs-site `07527e1`)".
  - Add one sentence to the session's Live check paragraph: the two PNGs are byte-identical, and say why, or drop the duplicate reference. The generator handoff is frozen, so the correction belongs in the session.

### Observations (no action)

- **D1 is sound (it needs maker sign-off; see below).** The shortcode `placeholder` round-trips on both the mounted and unmounted paths (probe D1-mounted: the shortcode field came back parse-equal). The section-picker `sections` change is correct but takes effect only unmounted, for the M1 reason. Both are schema-valid keys the transformer never carried.
- **The form-handle rule is stated, tested and safe for a later key.** `isPreservableEntryKey()` (`:569`) keeps every key that is not a form handle, an editor marker or a dotted key. A key a later schema adds under a new name passes through with no transformer change. A later key that reuses a form-handle name is dropped, and the schema guard fails until the transform is taught it. The drift guard keeps `FIELD_FORM_HANDLES` equal to the YAML forms.
- **Sub-object keys are documented limitations, none silent.** Unknown keys inside `options`, a validation rule, `showWhen` and `adornment` are dropped (probe SUB-mounted: exactly those four). They are stated in `config-editor.mdx:62-64` and carried as session-026 note 1. The inline section's own keys are preserved (`x_sect`, every main cell).
- **pds-4.5-1's top-level behaviour is unchanged.** `editorToConfig()`, `preserveUntransformedKeys()` and `unwrapEditorPayload()` differ only in their docblocks. Every wrapped and unmounted cell carried a top-level orphan (`x_top`, or the post type's `sections`) and stayed parse-equal.
- **Inline child sections show the editor's `_inline` marker under Inactive Fields.** It is pre-existing: `configToEditor()` sets `values._inline`, reconcile moves it to `lostValues`, and `ChildrenField.tsx:156-160` relies on it there. Now that the docs send authors to that panel for an inline section's own keys, they will also see `_inline: true`. Removing it changes how ChildrenField classifies the item, but not how the save writes it, because the save's shape (b) test is `handle === 'child-section'`. This is a labelling matter for the maker (sign-off point 2).
- **session-025's self-grep count is stale but explained.** `session-025.md:92` says 16 open tokens; after pds-4.5-2's flip there are 15. session-026:65 records the change, and session-025 is a historical record.
- **The `$values += $orphans` merge does not resurrect form handles.** Orphans only fill handles the type's transform reads. In the type-change probe, `min`/`max`/`step` merged into a `text` entry's values were not read, and `options` was correctly not written.

### Process Observations

#### Common Friction Points

- **Type errors in new test files surface late.** The pds-4.5-2 generator's new Vitest passed under Vitest, which does not type-check, then broke `build:free` (`TS2322`) inside the live state bracket. This has one source (the generator reflection) but a clear cause, and it becomes Section 3 Rec 3.
- **The nested-repo "uncommitted" line is now a pattern.** session-024 (the first review's L3) and session-026 (this review's L2) both describe a docs-site edit as uncommitted. The documentation step runs before the orchestrator commits both repos, and nothing updates the line. This becomes Section 3 Rec 2.
- **zsh `=====` separators.** The pds-4.5-review documentation reflection hit the hazard, and so did this reviewer, despite the bullet in `generator/general.md`. The bullet exists; this is recorded only.
- **The documentation step's expected-copies hint was off by one.** The prompt said the inbound note had one copy. The sweep found two line-start tokens, because the review-fix re-carry is a token too. Recorded; the step handled it correctly.

#### Effective Patterns

- **Probe tables built from Rec 1 work.** The pds-4.5-2 task context listed load and save, every payload shape and every depth. The generator reproduced it and found X1 and X2 beyond it.
- **Schema-enumerated guards over example lists.** The guard found D1 on its own.
- **Running the real client transform in node, from the scratchpad.** `jiti` with `alias: {'@': '<repo>/src'}` imports `sectionsDataLayer.ts` and the migration runner with no file in the working tree. That gave this review the client half of the save path without emulation, and it is how M1 was confirmed.
- **Evaluator wrote its own probe** rather than reusing the generator's, through the real handler (evaluator reflection).

#### Prompt Improvement Recommendations

- Data-loss task contexts should enumerate the client's entry classes, not only depths and shapes, and should produce the mounted payload with the real client code. Evidence: notes 3 and 4 stayed "code trace not run", and the schema guard skips form-less types. This becomes Section 3 Rec 1.
- The documentation template should not record a nested-repo edit as "uncommitted". Evidence: session-024 and session-026. This becomes Section 3 Rec 2.
- The generator template should say to run `npm run type-check` right after writing a `.ts` test. Evidence: the pds-4.5-2 generator reflection. This becomes Section 3 Rec 3.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**pds-4.5-2** was prescribed `[lossless-transform-boundaries-pass-unknown-keys-through, refactors-replace, fixture-isolation-for-round-trip-tests, playwright-concurrent-dispatch-shared-docker-race, test-failures-never-out-of-scope]`. session-026 lists the same five, plus `handoff-runtime-read` (universal), and narrates each.

- **`lossless-transform-boundaries-pass-unknown-keys-through`: confirmed and effective, on its first prescription.** Both directions, every shape and every depth were probed before any edit. Unknown keys now pass through by default under a stated precedence rule, and the editor-only set is explicit. The lesson's "nested structures recur at each depth" clause is exactly what the fix covers. It did not reach the form-less entry class (M1); see the sharpening below.
- **`refactors-replace`: confirmed by the diff.** One helper pair is used at every depth and by the inline branch. The four-key inline special case is gone, and no fallback keeps the drop. The one remaining fallback (`:399-403`) predates the task and is M1's subject.
- **`fixture-isolation-for-round-trip-tests`: confirmed.** The PHPUnit round trips read the committed starter YAML read-only and capture `writeFile()` through a mock. The probes wrote to `/tmp/pds452-theme` and the evaluator's to `/tmp/ev452-theme`, both removed. The live save used only the throwaway `twentytwentyone` copy, and the themes git status is empty now (checked).
- **`playwright-concurrent-dispatch-shared-docker-race`: confirmed by records.** The generator, the evaluator and this review all ran the two projects one after the other, and all passed on the first run.
- **`test-failures-never-out-of-scope`: confirmed.** The one red (`TS2322` in the generator's own test) was fixed in place, and every gate ran.

**pds-4.5-review** (the review-fix commit) had no prescribed lessons, and none was violated.

### Suggested Actions

- **Sharpen `lossless-transform-boundaries-pass-unknown-keys-through`, and raise its weight from 2 to 3.**
  - It was applied in pds-4.5-2 with a demonstrable effect: X1, X2 and D1 were found by following it.
  - Add to "When it applies": "Enumerate the client's entry classes as well as depths and shapes. That means entries the client matches to a form, entries it cannot match (which it turns into lost-value stubs), and reference-shaped items. Produce the mounted payload with the real client code (or an emulation proven equal to it for each class). A round-trip guard that skips a class, for example `if (isset($forms[$type]))`, is blind exactly where that class's loss lives."
  - Origin: pds-4.5-re-review M1. The children handle-reference and form-less cases were recorded as code traces, the schema guard skipped them, and the real-client probe confirmed both.
- **Sharpen `capture-evidence-verified-not-re-run-for-asset-gates`, with no weight change.**
  - Add to its verification list: "When the evidence names two captures of different states (before and after), compare their hashes. Byte-identical files must be explained in the record or reduced to one."
  - Origin: pds-4.5-2. The before and after PNGs are byte-identical, and neither the evaluator nor the session noticed (this review's L2).
- No deprecations or merges.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**pds-4.5-2** (task-creation-result by the pds-4.5-review review-fix, Task Creation Path):

- **Prompt effectiveness: high.**
  - The maker's outcome (write back only entry `lostValues`, never unconsumed form values) was carried verbatim. The generator followed it exactly.
  - The named L2 risk (form handles orphaned into `lostValues`) was decided, tested and recorded, as the creation handoff asked.
  - The "probe-and-decide" framing for sub-objects produced a clean split: one preserved, four documented.
- **Prompt issues: one gap, inherited from the template.**
  - The probe table enumerated depths (repeater, tabs/tab, children inline) and shapes, but not the client's entry classes.
  - Entries with no form, and handle-reference children items, are the classes where the mounted save still deletes keys (M1).
  - The generator noticed both by code trace but, scoped to "unknown keys", did not run them.
- **Template catalogue usage: matched.**
  - `generator/general.md`, `evaluator/prompt.md` and `documentation/standard.md` fit a PHP transform fix with PHPUnit and Vitest coverage.
  - The new evaluator note on fully qualified classes worked: no namespace friction this time.
  - Raising the documentation model to sonnet for register work paid off: both copies of the inbound note were flipped correctly.
- **Validations accuracy: correct and complete for the task's scope.**
  - The evaluator ran every gate, its own probes and the corpus. It read rather than repeated the reversion; this review re-proved it.
  - The evaluator read only the after-save PNG, so the identical before-save file went unnoticed (L2).

**pds-4.5-review review-fix** (review pipeline): it applied L1, L2 and L3 and the three recommendations exactly as approved, and its scaffold for this re-review was precise, including the 4-dimension domain. No issues.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-4.5-2 | templates/base/standard-pipeline.yaml | 10 customisations: review-fix origin; generator scope; Rec 1 probe table; sub-object probe-and-decide; live check folded into the generator; docs edit; evaluator gate set; documentation model raised; models; Mode B context | None structural. The generator added X-probe and sub-object tables beyond the template's Output Format, and they were useful. |
| pds-4.5-review (review-fix commit) | templates/base/review-pipeline.yaml | 5 customisations | None. |

### Pattern Observations

- **Customisation candidates:** "live check folded into the generator under the pds-4-3 state bracket" recurs: pds-4-3, pds-4-3a, pds-4-review, pds-4.5-1 and now pds-4.5-2. It is still handled by citing the predecessor's evidence files, so no new template change is proposed.
- **Context removal candidates:** none.
- **Optional step candidates:** none. Every step ran.
- **Handoff format candidates:** the documentation session for a nested-repo edit records a commit state the orchestrator changes later (Rec 2). This happened in two of the sub-phase's three implementation and remediation sessions.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/review/review-fix.md` § `### Compose Task Folders` → `#### Data-loss tasks: probe both transform directions and every payload shape`
- **Change**: Add two sentences.
  - The probe domain also enumerates the client's **entry classes** for each nested list: entries with a matching form, entries with no form (the client turns them into lost-value stubs), and reference-shaped items (for example a children field's `{_id, sectionHandle}`).
  - The mounted ("flat mounted" and "wrapped") payloads are produced by the **real client code**, not by hand-written splits. For this codebase, that means importing `src/lib/sectionsDataLayer.ts` and the migration runner with `jiti` (`alias: {'@': '<repo>/src'}`) from the session scratchpad, fed with `AdminPages::renderEditPage()`'s `data-config` and `data-field-types` output. Alternatively, use an emulation that a test proves equal to the client for each class.
- **Evidence**: pds-4.5-2's probe table covered depths and shapes; the form-less and handle-reference classes stayed "code trace not run" (session-026 notes 3 and 4). The schema guard skipped form-less types (`ConfigTransformerTest.php:2366`). This review's real-client probe confirmed both as live deletions (M1).
- **Rationale**: The defect class is "the client turns some entries into a different shape before the save". A probe or guard that only exercises entries the client understands cannot see it.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/documentation/standard.md` § `### Step 1: Write the Progress Session File`
- **Change**: Add one rule. When the task edits a file in a nested repo (`docs-site/`, `marketing-site/`), do not record it as "uncommitted". Record it as "(nested repo, committed by the orchestrator as `[<task-id>]: docs - <subject>`)", using the subject of the commit message this step crafts in Step 5, so the line stays true after the commit.
- **Evidence**: session-024:39 (the first review's L3) and session-026:38 (this review's L2) both said "uncommitted". Both edits were committed right after the step, as docs-site `41e9cb4` and `07527e1`.
- **Rationale**: The session is the durable record. A state the step knows will change within the same pipeline should not be recorded as final.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md` § `### Shell (zsh) hazards` (or the gate guidance in § `## How to Work`)
- **Change**: Add a bullet: "After writing or editing a `.ts`/`.tsx` test, run `npm run type-check` before any build or live step. Vitest does not type-check, and `build:free` runs `tsc -b` over test files, so a type error in a new test surfaces only at the build, possibly inside a live state bracket."
- **Evidence**: The pds-4.5-2 generator's `maxEntries: 6` Vitest passed under Vitest, then failed `build:free` with `TS2322` after the throwaway theme was installed (process-reflection-generator § Friction and § Suggestions).
- **Rationale**: Moves a predictable failure to the cheapest point.

---

## Phase 4.5-Specific Analyses

### Appendix A — Preservation-Domain Probe (real save path, real client reconcile)

**A.1 Method.** The scripts are in the session scratchpad under `pds45rr/probe/`: `common.php`, `stageA.php`, `stageA2.php`, `reconcile.mjs`, `stageB.php` and `analyse.py`. Each cell went through these steps:

1. **Render (free php-cli, `wp eval-file`, fully qualified `\SEK\` classes).** Write the seed YAML to a throwaway theme (`/tmp/pds45rr/theme`, with its own `.sek.yml`). Run the real `\SEK\AdminPages::renderEditPage()` over a real `\SEK\ConfigFileManager`, and extract `data-config`, the `sek_config_data` initial value and `data-field-types` (38 field-type forms).
2. **Client (host node, from the scratchpad).** Import the real `reconcileValues()`, `migrateAfterReconcile()`, `migrateFieldsLevel()` and `GLOBAL_SECTION_WRAPPER_CONFIG` through `jiti`, and run main.tsx's pre-mount sequence. Serialise with HiddenInput's rule: the wrapper when top-level `lostValues` exist, flat values otherwise. For "unmounted", PHP's initial value is posted as-is.
3. **Save (free php-cli).** Re-seed the file, then post through the real `\SEK\ConfigFormHandler::handleSubmission()` (valid nonce, admin user, `terminate()` overridden). It writes through `ConfigFileManager::writeFile()`.
4. **Compare (host).** `yaml.safe_load(seed) == yaml.safe_load(saved)`, with a per-path diff, and a recursive leak scan of the saved YAML for `showWhenField`, `showWhenValue`, the four `adornment*` handles, `minLengthValue`, `maxLengthValue`, `childrenSections`, `sectionHandle`, `_id`, `id`, `__kind`, `lostValues`, `$sekWrapper`, `_inline`, `_filePath` and any dotted key.

Afterwards, `/tmp/pds45rr` was removed from the container (verified absent). The working tree was never touched.

**Seeds:**

- **Section:** starter `sek-feature-highlights.yaml`. The top-level `eyebrow` field gains `showWhen`, a pre and post `adornment`, a `minLength` validation rule and `triggersPreviewRefresh`, so its form values carry every editor handle. Added fields: a `number` with `options {min, max, step}`, a `tabs → tab one (+x_tab) → text d` and a `children` with an inline section `member (+x_sect) → text name`. Every field at each probed depth carries `x_s: keep` (unknown scalar) and `x_m: {owner: tom, tags: [a, b]}` (unknown map). The wrapped cells add `x_top: keep`.
- **Post type:** starter `page.yaml` plus a `text intro` (showWhen, validation), a `repeater rows → text cell`, and the same number, tabs and children fields, with `x_s`/`x_m` at each depth. The wrapped cells add the schema-valid fieldless `sections: [sek-hero]`.

**A.2 Domain cells.** Each "PASS" means both `x_s` and `x_m` were present at that depth after the save, with the whole file parse-equal to the seed and no leak. The client column shows where reconcile placed the orphans (the author's Inactive Fields).

| Cell | Shape × editor | Top-level field | Repeater → field | Tabs → tab → field | Children inline → field | Whole file | Leaks |
|---|---|---|---|---|---|---|---|
| SEC-wrapped | wrapped × section | PASS | PASS | PASS (+ tab's `x_tab`) | PASS (+ section's `x_sect`) | PARSE-EQUAL | none |
| SEC-flatmount | flat mounted × section | PASS | PASS | PASS | PASS | PARSE-EQUAL | none |
| SEC-unmounted | flat unmounted × section | PASS | PASS | PASS | PASS | PARSE-EQUAL | none |
| PT-wrapped | wrapped × post-type | PASS | PASS | PASS | PASS | PARSE-EQUAL | none |
| PT-flatmount | flat mounted × post-type | PASS | PASS | PASS | PASS | PARSE-EQUAL | none |
| PT-unmounted | flat unmounted × post-type | PASS | PASS | PASS | PASS | PARSE-EQUAL | none |

That is 6 cells × 4 depths × 2 key classes = 48 of 48. In every mounted cell the client placed `x_s,x_m` in the matching entry's `lostValues` at each depth, `x_tab` on the tab entry and `x_sect` on the child-section entry. Every wrapped and unmounted cell also preserved its top-level orphan (pds-4.5-1 behaviour unchanged). The flat-mounted cells have no top-level orphan by construction: that is what makes HiddenInput post the flat shape.

**A.3 Leak, edge, sub-object, D1 and pre-existing cells.**

| Cell | What was posted | Result |
|---|---|---|
| LEAK-typechange | The real `reconcileSections()` re-aligns `price` from `number` to the `text` form (the author changes the type); `min`, `max` and `step` land in its `lostValues` | `type: text` written, `options` dropped, no `min`/`max`/`step` at field level; leaks none |
| LEAK-inject | Entry `lostValues` given `adornment.pre.adornmentPreIcon`, `_id`, `id`, `__kind`, `lostValues`, `_inline`, `_filePath`, `$sekWrapper`, `showWhenField`, `min`, `childrenSections`, `sectionHandle`, `minLengthValue` and `x_ok` | only `x_ok: kept` written; leaks none |
| EDGE-names-empties | field keys `x_empty_list: []`, `x_empty_map: {}`, `id: my-id`, `content: c`, `x.dotted: d` (mounted, flat) | `x_empty_list` kept; `x_empty_map` comes back as `[]`; `id` and `x.dotted` dropped (not delivered on load); `content` kept. The `id` and `{}` outcomes are L1. |
| SUB-mounted | `options.x_opt`, `validation[0].x_rule`, `showWhen.x_sw`, `adornment.pre.x_adorn` | exactly these four dropped; documented limitation (note 1) |
| D1-mounted | shortcode `placeholder: Pick one`; section-picker `sections: [sek-hero]` | shortcode parse-equal; section-picker corrupted (M1) |
| D1-unmounted | same | PARSE-EQUAL |
| PRE-autouuid / migpath (mounted) | form-less `auto-uuid`, `migration-path` | `handle` becomes the type name, `type` dropped (M1); the unmounted auto-uuid cell is parse-equal |
| PRE-children-handleref | children `sections: [sek-hero]` | mounted: `sections` dropped (M1); unmounted: parse-equal |

**A.4 Corpus no-regression.** The first review's script and file list (45 files: plugin `starter/`, `starterkit-classic/blocks`, `starterkit/…/blocks`, `sage/…/blocks`, `*/config/post-types`) were re-run with `configToEditor()` then `editorToConfig()`. The list was regenerated from the tree and is identical to the first review's (`diff` of the sorted lists: same). The result was `equal=45 differ=0`.

### Appendix B — Test Strength and Reversion Re-proof

- **Copy:** the whole free plugin was copied to `/tmp/pds45rr-sek` in the premium php-cli container, with the `vendor/section-editor-kit/sek-core` symlink re-pointed to `/var/www/packages/sek-core`. Its `ConfigTransformer.php` has sha256 `bf7f40d1…f059`, the generator's recorded fixed hash.
- **Control:** `vendor/bin/phpunit --filter 'lost_values_are_written|nested_field_entries|configToEditor_delivers|unmounted_flat_round_trip|reconciled_round_trip|editor_only_values_and_orphaned|transformed_key_wins|known_key_the_types_form|wrapped_post_type_payload_writes_field_level|shortcode_placeholder|field_form_handles_match|every_schema_valid_field_key|editor_round_trip'` gave exit 0, `OK (20 tests, 1525 assertions)`. The filter is the generator's, narrowed to exclude the unrelated `DocsLinksTest::test_lost_values`.
- **Reverted:** only the copy's transformer was replaced with `git show bc1c3e04:…/ConfigTransformer.php`. Its sha256 is `348d3ecb…7a87`, equal to the generator's pre-fix hash. The result was exit 2, `Tests: 20, Assertions: 365, Errors: 3, Failures: 15`, so all 18 new cases fail. The 2 that pass are pds-4.5-1's original round-trip cases (`sek-hero`, `page`), as expected.
- **Pre-existence of M1:** the same copy with the pre-fix transformer wrote the mounted form-less payloads as `{"handle":"auto-uuid"}` and the children handle-ref as `{label, handle, type, multiple}`.
- **Cleanup:** the copy and its temp files were deleted (verified absent). The working tree was never touched.
- **Vitest:** the 3 cases lock the client half. That half was already correct, so they pass without the fix, as stated. They would catch a regression in entry-level `lostValues` handling or in HiddenInput's emit at depth.

### Appendix C — Live Evidence Verification (not re-run)

- **Seeded vs saved YAML:** `yaml.safe_load` of `live-sek-feature-highlights-seeded.yaml` equals `live-sek-feature-highlights-saved.yaml`: `True`, 7 top-level keys each. `fields[0].x_note: keep me` and `fields[2].fields[0].x_inner: {owner: tom}` are intact.
- **State dumps:** `diff live-state-before.txt live-state-after.txt` exits 0, so the dumps are STATE-IDENTICAL. Both are also identical to pds-4.5-1's `live-state-before.txt`.
- **Screenshot (viewed):** `live-config-editor-after-save.png` shows Edit Section with:
  - the Eyebrow card's Inactive Fields (1) listing `x_note` "keep me";
  - inside the Features repeater, the Title card's Inactive Fields (1) listing `x_inner` `{"owner":"tom"}`;
  - copy and remove controls on each, and no error.

  The second Text card is collapsed and shows no indicator. `live-config-editor-before-save.png` is byte-identical (L2).
- **Free site now:** the reviewer's own checks are under Validation Results.

### Appendix D — Coordination-Note Disposition and AVL

The sweep was `rg -n 'COORDINATION-NOTE \(open\)' progress spec.md`. The live ledger is `session-025.md:75-89` (15 re-carried notes) plus `session-026.md:71-77` (4 new notes). Older `(open)` copies are superseded duplicates, dispositioned once against their newest re-carry (item 9): sessions 004, 005, 007, 009, 012, 015, 016, 017, 018, 020 and 023, and `spec.md:171`'s mirror line.

| Note | Disposition |
|------|-------------|
| `[pds-4.5-1 → pds-4.5-2]` field-level unknown keys | Closed, verified. `(closed: pds-4.5-2)` at both token copies, `session-024.md:53` and `session-025.md:90`, with the body kept verbatim and a resolution clause added. No `(open)` copy remains in `progress/` or `spec.md`. The condition is met (Appendix A). |
| `[pds-4.5-2 → pds-review-full]` sub-object keys (`session-026.md:71`) | (c) Re-carried. It matches the stated limitation at `config-editor.mdx:62-64`, and the probe confirms exactly those four. |
| `[pds-4.5-2 → pds-review-full]` form-handle-named and dotted keys (`:73`) | (c) Re-carried. It matches `config-editor.mdx:59-62`. The marker-named keys belong to the same class and are added to the docs by L1. |
| `[pds-4.5-2 → pds-review-full]` children handle-reference sections (`:75`) | (b) Routed as **M1** and confirmed by probe. The review-fix that lands M1's chosen route updates or flips it. |
| `[pds-4.5-2 → pds-review-full]` form-less field types (`:77`) | (b) Routed as **M1** and confirmed by probe. The corruption also deletes `type`, which the note does not say. |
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
| `[ms-6-2, re-carried → plugin-directory-submission]` starter-kit README URL swap (`spec.md:171`, `session-025.md:83`) | (c) Re-carried to Phase 6. |

This review flipped no token. Notes 3 and 4 are flipped or updated by the review-fix that lands M1's route.

**AVL terminal-state checkpoint.** No Assumption Validation Log row (A1–A7, `spec.md:56-64`) names Phase 4.5 as its `Validated When` target. `git diff 302abf75..HEAD -- spec.md` is empty, so no row was flipped. That is correct.

---

## Recommendation: REQUEST_CHANGES (review-fix: 3 items, ~medium with M1 route (b) as a new task pds-4.5-3, ~small with route (a); L1 one docs sentence, L2 two session-026 edits)

pds-4.5-2 does what the maker asked:

- Field-level unknown keys survive Save Config verbatim at every depth, in both editors and all three payload shapes: 48 of 48 cells, with the real client code in the loop.
- Only entry `lostValues` are written back, and no editor-only name reaches the YAML.
- The form-handle rule is stated, guarded and safe for a later key.
- The corpus does not regress, and the new tests are load-bearing (18 of 18 fail on the pre-fix transformer).
- The first review's L1 to L3 landed as decided, and the lesson and template edits say what was approved.
- Every gate is green and the free site is at baseline.

On pds-4.5-2's own deliverable, this would be APPROVE with two small truth fixes.

The REQUEST_CHANGES rests on M1 alone. M1 is pre-existing, outside pds-4.5-2's scope, and was recorded by pds-4.5-2 itself. This review confirmed it with the real client code: a normal, mounted Save Config replaces the `handle` and deletes the `type:` of any `auto-uuid`, `migration-path` or `section-picker` field, all of them documented public types, and deletes a children field's handle-reference list. That is a save path that silently deletes keys the author wrote, which the decision prompt puts above "deferrable Low". If the maker accepts deferring it as a stated limitation (route (a)), the recommendation becomes APPROVE with a small review-fix.

### Sign-off points for the human-decision gate

- **AVL:** no assumption validates in sub-phase 4.5. No AVL row names Phase 4.5, and `spec.md` is unchanged across `302abf75..HEAD`, so no row was flipped. Accept.
- **Field-level orphans in the UI:**
  - **Where they show.** After pds-4.5-2 the author sees a field-level orphan in an **Inactive Fields (n)** accordion inside that field's own card. It sits below the card's Content and Options tabs, so it is visible on either tab, and it is collapsed by default (`ComponentBody.tsx:139-173`).
  - **Nested orphans.** They show in the nested card: a repeater's sub-field card (live screenshot), a tab card (`x_tab`, by the probe's client placement) and an inline child section's card (`x_sect`).
  - **Collapsed cards.** A collapsed card shows no indicator, so an orphan is visible only once the card is expanded.
  - **Does the docs page say so accurately?** Yes for the cases it lists ("shows in the Inactive Fields panel inside that field's card; removing it there before you save deletes it"). Three caveats for the maker:
    - The exception list is incomplete: marker names and the `{}` to `[]` change (L1).
    - An inline child-section card also lists the editor's own `_inline: true` marker. This is pre-existing, and ChildrenField depends on it (Observation).
    - A field whose type has no editor form gets no card and no Inactive Fields at all; it is the M1 corruption.
  - The panel copy ("Lost values from fields that aren't in the current config…") is the existing labelling observation.
- **D1 (pds-4.5-2: shortcode `placeholder` and section-picker `sections` carried both ways; evaluator-accepted, pending maker confirmation).**
  - The reviewer recommends **confirming D1 as approved.** Both are schema-valid field keys (`ShortcodeField.placeholder`, `SectionPickerField.sections`) that no direction carried. The schema guard found them. The change is one case per direction, tested by `test_shortcode_placeholder_and_section_picker_sections_round_trip`, and inside the task's root-cause intent.
  - Without D1, the shortcode editor's Placeholder input would never save. Being a form handle, `placeholder` cannot ride as an orphan.
  - **Caveat:** the shortcode half works mounted and unmounted (probe D1-mounted). The section-picker half only takes effect when the editor never mounted. On a normal save, a section-picker field is still corrupted by M1, whose route (b) would make that half fully effective.
  - Record D1 as maker-approved (`pre_approved: false` stays; `budget_counted: true` stays) or ask for a change.
