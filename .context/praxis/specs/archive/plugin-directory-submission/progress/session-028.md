# Session 028: pds-4.5-3 (config editor save keeps form-less field types and handle-reference children, at every depth)

## Session 28 - 2026-10-07T00:00:00Z DEVIATION SESSION

### Task: pds-4.5-3 - Fix: config editor save keeps form-less field types and a children field's handle-reference sections, at every depth
**Status**: passed
**Complexity**: 4hr -> actual: 4hr (one extra production file for a blocking latent bug, one display guard)

## Summary

The source is pds-4.5-re-review finding M1: a mounted Save Config corrupted form-less field types (`auto-uuid`, `migration-path`, `section-picker`, and `global-section` without premium: `handle` became the type name and `type:` was deleted) and deleted a children field's handle-reference `sections:` list. The maker's route was (b), fix it in code now, before Phase 5. The task passed on iteration 1. The evaluator verdict is pass with no fixes required. Two deviations are recorded (D1 and D2) and a content-editor behaviour change is flagged for the closure review.

## Root causes

1. **PHP lost-stub fallback.** The client turns a field entry whose type has no form into a lost-value stub `{id, handle: <type>, lostValues}` with no `values`. `transformFieldEntryToConfig()` sent anything without `values` to a flat fallback. The fallback read `type` from the entry (absent, so no `type` was written) and used the stub itself as the values, so the stub's handle (the type name) became the field's handle. A `section-picker`'s `sections` was dropped because no type-specific branch ran.
2. **Client children branch dropped handle references.** `reconcileFields()` matched children items by `handle`. PHP loads a bare `sections: [hero]` entry as `{_id, sectionHandle}`, which has no `handle`, so the item was dropped before the save.
3. **Client nested form-less items dropped outright (C3, reproduced).** A repeater's `fields`, a tab's `fields` and an inline child section's `fields` are all children lists, so the same branch deleted a nested form-less field instead of stubbing it (`fields LEN 9->4` in the repeater, `8->3` in the tab, `9->4` in the inline section). Only the top-level `content` list kept a stub.
4. **Save blocked by `SaveValidator.tsx` (found in the live check, not in the task).** It blocks the submit unless every top-level field entry has `values.label` and `values.handle`. A stub has no `values`, so a section with a top-level form-less field could not be saved at all. The re-review probe called `handleSubmission()` directly and never met this guard. Fixed as D1.

## Fix design

- **Stub rule (PHP).** In `ConfigTransformer::transformFieldEntryToConfig()` the type is always the entry `handle`, and the values are the entry's `values` or `[]` for a stub. The existing `$values += $orphans` merge then makes the stub's `lostValues` its values, so base keys, showWhen, adornment, validation, type options, nested fields and the orphan write-back all run as for a form-matched entry. Nested entries come through `transformFieldsToConfig()`, so one copy covers every depth. An entry with neither `values` nor `lostValues` is skipped.
- **Fate of the flat fallback: replaced, not narrowed.** The only caller of `editorToConfig()` is `ConfigFormHandler`, and the client posts only entries that carry `values` or `lostValues`. The generator made the fallback throw temporarily and ran both PHPUnit suites (free 835, premium 317): no test reached it. The file was restored and verified (`sha256sum -c`, `cmp`). The fallback was then removed (lesson `refactors-replace`).
- **Children-branch rule (client).** `sectionsDataLayer.ts` gains an exported `isHandleReference()` and a shared `lostSectionStub()` (extracted from `reconcileSections()`). In the children branch a handle reference is kept verbatim and in place in every mode; a matched item is reconciled as before; an unmatched item with a handle becomes a stub when `preserveLostValues` is true and is dropped when it is false. Item order is kept. The only production caller passes `true`; `false` is used only in tests.
- **Migration runner:** no change. The probe shows `migrateAfterReconcile()` and `migrateFieldsLevel()` returned their input unchanged in every mounted cell.
- **UI guard (D2).** `ChildrenField` gives a displayed handle reference its `_id` as `id` (a display copy; the stored item is untouched). `ComponentCard`'s no-config branch shows `Referenced section: <handle>` through the new string `editorStrings.sectionReference` instead of "Unknown section type: undefined". No authoring UI was added.
- **Save guard (D1).** `SaveValidator` reads a stub's label and handle from `section.values ?? section.lostValues`. A stub without a handle still blocks the save.

**What the author sees.** A form-less field is a collapsed red "Unknown section type: auto-uuid / migration-path / section-picker" card with no inputs, no Inactive Fields panel and no remove action, at the top level and inside a repeater. A handle-reference child is a muted read-only "Referenced section: sek-hero" card in the Child Sections list, at the top level and nested. Both are saved back unchanged. There is no console or page error. Authors change either in the YAML.

## What was done

Files changed (git status confirms the set; handoffs excluded):

- `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`: stub rule, fallback removed, skip rule.
- `src/lib/sectionsDataLayer.ts`: `lostSectionStub()`, `isHandleReference()`, children rule.
- `src/components/fields/ChildrenField.tsx`, `src/components/ComponentCard.tsx`, `src/strings/editor.ts`: UI guard (D2).
- `src/components/SaveValidator.tsx`: stub label and handle read from `lostValues` (D1).
- `site/web/app/plugins/section-editor-kit/tests/Support/EmulatesFieldEntryReconcile.php`: mirrors `lostSectionStub()` and the children rule, and no longer fails loudly on a form-less entry.
- `site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php`, `tests/ConfigFormHandlerTest.php`: new and extended cases.
- `src/test/testUtils.ts` (children form added to `CONFIG_EDITOR_FIELD_TYPES`), `src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`, `src/components/fields/ChildrenField.test.tsx`, and the new `src/components/SaveValidator.test.tsx`.
- `docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, committed by the orchestrator as `[pds-4.5-3]: docs - State what the config editor shows and keeps for form-less fields and section references`). One paragraph after the field-level paragraph says that a form-less field shows as an Unknown section type card, a children handle entry shows as a Referenced section card, both are saved back unchanged at every depth, and authors change them in the YAML.

## Deviations from Plan

**Expected approach:** fix the PHP stub reconstruction and the client children branch, with the UI guard confined to `ChildrenField`/hook, and no other production file.

**Reality required:**

- **D1:** `SaveValidator.tsx` also needed a change. It is `pre_approved: true`, `budget_counted: false`, under the generator template's in-scope override for primary-deliverable-blocking latent bugs. Evaluator-accepted; this is not a maker approval.
- **D2:** the UI guard also touched `ComponentCard.tsx` and `src/strings/editor.ts`. It is `pre_approved: false`, `budget_counted: true`. Evaluator-accepted; pending maker confirmation at pds-4.5-re-review-2 (this is not a maker approval).

**Why the deviation:**

- D1: without it, the live check's primary target (a mounted Save Config keeps a top-level form-less field) cannot be reached. The change is one expression plus two tests, with a reversion proof.
- D2: a card label could not be fixed from `ChildrenField` alone. Mapping the reference's `handle` to its `sectionHandle` would have made `getSectionConfig()` find the real section and render an editable card bound to the reference item, so the no-config branch labels the reference itself.

**What assumption was wrong:** that the re-review probe, which called `handleSubmission()` directly, covered the whole mounted save path. The client's `SaveValidator` sits in front of it and blocks a stub.

**What this teaches us:** a probe of a save path must include every client guard that runs before the POST, not only the transform on each side. The live Save Config click caught what the probe could not.

**Impact on remaining tasks:** `pds-4.5-re-review-2` is next and should confirm D2 with the maker. The two content-editor and display observations below go to `pds-review-full`.

### Disposition Shifts

**Reinforced patterns:**

- One boundary per side with a shared stub construction (PHP stub rule, client `lostSectionStub()`), proven equal by a probe rather than a fixture pair.
- Replacing a flat fallback once its lack of callers is proven, instead of narrowing it.

**Challenged patterns:**

- A direct-handler probe as proof of a save path, because it skips client guards.

**New patterns emerged:**

- Reversion proof per half (PHP, client data layer, UI guard, SaveValidator separately), so each fix is shown necessary on its own.

## Validations

Gates run by the generator and repeated by the evaluator, one at a time, all exit 0:

- `make isAccessible SITE=free` and `SITE=premium`: PASS.
- `make test`: PASS, free 844 tests (835 baseline plus 9 new), 1 skipped; premium 317.
- `make check-pot`: PASS, both up to date (the new string is a client TypeScript string).
- `npm run type-check`, `npm run lint`: PASS.
- `npm run test -- --run`: PASS, 137 files, 2260 tests (baseline 2250).
- `npm run build:free`, `npm run build:premium`: PASS.
- Playwright `spot-check-free`: 25 passed, 2 skipped; then `spot-check-premium`: 33 passed (run one after the other).
- docs-site `npm test` (101), `type-check`, `check:field-reference` (43 fragments), `build` (34 pages): PASS.

**Test counts.** PHP: `test_a_lost_value_stub_is_written_as_its_field_type_at_every_depth` x {wrapped, flat} x {section, post type}; `test_a_lost_value_stub_writes_the_editor_values_it_carries_in_yaml_shape` x {wrapped, flat}; `test_reconciled_round_trip_keeps_form_less_fields_and_handle_references_at_every_depth`; the schema guard now runs a reconciled round trip for every type and must reach all four form-less types; two `ConfigFormHandlerTest` provider cases. Vitest: 5 in `sectionsDataLayer.test.ts`, 1 in `HiddenInput.test.tsx`, 2 in `ChildrenField.test.tsx` (one is a lock that passes without the fix, and is named as such), and 2 in the new `SaveValidator.test.tsx`.

**Reversion proofs.**

- PHP: `ConfigTransformer.php` at HEAD gave exit 1, `Tests: 14, Failures: 10` (all 10 new cases fail; the 4 passing cases are the pds-4.5-1/-2 round trips). The schema guard fails at `auto-uuid.adornment: reconciled round trip` with `'handle' => 'auto-uuid'` and no `type`, which is M1. After restoring (`sha256sum -c`, `cmp`) the same run gave `OK (14 tests, 2626 assertions)`. The evaluator repeated this on a scratch copy and got `Tests: 14, Assertions: 461, Failures: 10`.
- Client: (a) the four production files at HEAD, `vitest -t 'pds-4.5-3'` exit 1, all 7 fix tests fail; (b) UI guard only at HEAD, exit 1, only the ChildrenField guard test fails; both restored and verified. `SaveValidator.tsx` at HEAD: both its tests fail; restored, both pass. The evaluator read the TypeScript reversion from the generator's evidence and did not repeat it.

**PHP mirror proven equal to the client.** The same rendered input went through the real `reconcileValues()` via jiti and through the PHP trait's `reconcileFieldEntries()`, and the `content` arrays were compared after dropping `id`/`_id`/`order`/`templatePath` and sorting keys: `SEC-flatmount: client==trait True (entries=15, sectionHandle items=12)`; `PT-flatmount: client==trait True (entries=12, sectionHandle items=12)` (`handoffs/probe-mirror.txt`).

**Probe domain.** The generator's class x depth x shape x editor probe (6 cells, 4 depths) reproduced C1 to C4 before the change and was clean in all 6 cells after it, with no handle or marker leak. The 45-file corpus gave `equal=45 differ=0` before and after. The evaluator's own probe, with different seeds (6 cells), gave PARSE-EQUAL and no leaks in all six; it did not probe `global-section` or editor-valued stubs, which rest on the generator's probe and PHPUnit.

**Live check: STATE-IDENTICAL.** Agent-browser on the free site, bracketed by the pds-4-3 state dumps (`live-state-before.txt` and `live-state-after.txt` are `diff`-identical). The throwaway `twentytwentyone` theme was seeded with `sek-hero.yaml` (top-level Uid, Mig, Pick and Kids; a repeater `rows` with a text field, an Item Id and a Related children field). The first Save Config click was blocked by `SaveValidator`, which led to D1; after the rebuild the save redirected to `notice=saved` and the read-back was PARSE-EQUAL to the seed (`live-sek-hero-seeded.yaml` `31799356...`, `live-sek-hero-saved.yaml` `0c1af3dd...`; the bytes differ only in Symfony's list-item layout). The two screenshots, `live-config-editor-loaded.png` and `live-config-editor-after-save.png`, are byte-identical (sha256 `d0300621d107daab...` for both). That is the expected result: the saved YAML parses equal to the seed, so the reload rebuilds the same editor state, and the after-save capture is a fresh one taken by reopening the page by URL. The evaluator read the after-save screenshot and matched the card descriptions. The theme directory, `starterkit-classic`, and the themes porcelain were verified clean afterwards.

## Lessons Applied

- `lossless-transform-boundaries-pass-unknown-keys-through`: the entry-class probe with real client code ran before editing (8 classes, 4 depths, 3 shapes, 2 editors) and reproduced C1 to C4; the fix keeps every class at every depth through one boundary per side; the guards that skipped a class (the schema guard's `isset($forms...)`, the trait's loud failure and children drop) now cover both.
- `refactors-replace`: the flat fallback was removed after instrumenting it across both PHPUnit suites; the stub construction was extracted and shared, not copied.
- `fixture-isolation-for-round-trip-tests`: PHPUnit round trips read the committed starter YAML read-only and capture `writeFile()` through a mock; the live Save Config ran only on the throwaway theme copy.
- `playwright-concurrent-dispatch-shared-docker-race`: no `playwright test` process was running, and the free and premium projects ran strictly one after the other.
- `test-failures-never-out-of-scope`: every gate exits 0; the one TS2322 in the generator's own new test and the blocked save (D1) were fixed in place.
- `capture-evidence-verified-not-re-run-for-asset-gates`: both screenshot hashes were recorded and compared, and the byte-identical pair is explained.
- `handoff-runtime-read` (universal): this step read the generator and evaluator handoffs and the prior registers at runtime.
- `agent-git-discipline` (universal): no `git checkout` or `git stash` was used in the reversion proofs; backups were restored by hash-checked copy.
- `out-of-scope-validation` (universal): D1 is the one place a predecessor-latent blocker was fixed in scope, and it is recorded as a deviation.

## Assumption Log audit

The spec-under-review's own AVL (`plugin-directory-submission/spec.md`, found with `rg -n 'Assumption Validation Log' spec.md`, rows A1 to A7) was read. No row targets Phase 4.5 and this task produced no evidence for any of them, so no row's status changes: A1, A2 and A4 stay Confirmed; A3, A5, A6 and A7 stay Pending. `spec.md` is not edited by this step.

## Coordination Notes

Inbound sweep `rg -n -F '[pds-4.5-2 → pds-4.5-3]' progress/ spec.md` returned 5 lines before the flips: 4 line-start tokens (`session-026.md:75` and `:77`, `session-027.md:78` and `:79`) and 1 narrative mention (`session-027.md:71`, left as written). All 4 tokens were flipped in place to `(closed: pds-4.5-3)`, body verbatim, with a resolution clause appended. The condition of both is met: handle-reference children and form-less field types are kept at every depth on a mounted save (exact `assertSame` tests, the mirror probe, the 45-file corpus and the live read-back). `spec.md` carries no copy.

The two closed notes, recorded here as closed tokens:

COORDINATION-NOTE (closed: pds-4.5-3): [pds-4.5-2 → pds-4.5-3] children handle-reference sections — closed in place at `session-026.md:75` and `session-027.md:78` (resolved: handle references are kept verbatim through the client reconcile and the save writes them back unchanged).
COORDINATION-NOTE (closed: pds-4.5-3): [pds-4.5-2 → pds-4.5-3] form-less field types — closed in place at `session-026.md:77` and `session-027.md:79` (resolved: the PHP stub rule and the client nested-stub rule keep form-less types unchanged at every depth).

Two new notes are emitted for the closure review, which is not yet run (`pds-review-full`, `pending` in `tasks/index.yaml`). The task did not fix them because both are outside its scope.

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4.5-3 → pds-review-full] children form Multiple switch — the children field's editor form shows the Multiple switch off for a field stored with `multiple: true` (seen live on both Kids and Related in `handoffs/live-config-editor-loaded.png`); display only: the save still writes `multiple: true` because the author never changes the switch, and the live read-back was parse-equal (pre-existing; deferred: a display defect in the children form, outside this task's scope; the closure review decides whether it needs a task).
COORDINATION-NOTE (closed: pds-review-full): [pds-4.5-3 → pds-review-full] content-editor behaviour change — the content editor reconciles with `preserveLostValues` true, so a children item whose section type was removed from the config is now kept as a lost-value stub rather than silently deleted on the next post save, matching how a `sections` field already treats a lost section (locked by the Vitest case "content editing: a children item of a known section is reconciled as before; one whose section was removed is now kept as a stub only when lost values are kept"; the evaluator accepted it and recommended listing it for the closure review; deferred: a consequence of the shared reconcile, intended and tested, but a user-visible change outside the config-editor scope for the closure review to weigh).

One code-trace observation needs no token: `review-addressed, no token:` PHP's children shape (b-legacy) writes an unknown item verbatim, so a stub inside a `childrenSections` list with a handle other than `child-section` would be written with its `id`/`lostValues`; nothing produces such an item (PHP delivers only references and `child-section` items there) and the leak scan is clean in every probe cell.

Self-grep: `rg -n 'COORDINATION-NOTE \(open\)' progress/session-028.md` returns 2 lines, matching the 2 notes emitted. Both owners are `pds-review-full`, which is `pending`. No earlier open note is re-carried here: the standing register is `session-027.md`, which now carries 17 open tokens (19 before the two closures).

## Task and index changes

`tasks/index.yaml`: `pds-4.5-3` set to `passed`, `failure_count` 0, `last_failure_reason` empty, `lessons` unchanged, `deviations` carries D1 and D2; `meta.deviation_tracking.current_count` 4 to 5 (D2), `sanctioned_count` 11 to 12 (D1), `tasks_with_deviations` gains `pds-4.5-3`; `next_task` becomes `pds-4.5-re-review-2`. Phase 4.5 is not complete (`pds-4.5-re-review-2` is pending).

## Next action

- Run `pds-4.5-re-review-2`. It should confirm D2 with the maker (D1 and D2 are evaluator-accepted only) and check the two open notes' routing.
- The orchestrator commits the monorepo and the nested docs-site repo with the two messages in the documentation-result handoff.

---
