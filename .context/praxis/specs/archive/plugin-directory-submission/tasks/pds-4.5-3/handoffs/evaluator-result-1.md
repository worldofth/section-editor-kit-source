# pds-4.5-3 Evaluator Result (iteration 1)

next_step: none
verdict: pass

## Phase 1 gates (all run by me, one at a time)
| Gate | Exit | Counts |
|---|---|---|
| make isAccessible SITE=free / premium | 0 / 0 | |
| make test | 0 | free 844 tests, 1 skipped (835 baseline + 9); premium 317 OK |
| make check-pot | 0 | both up to date |
| npm run type-check / lint | 0 / 0 | |
| npm run test -- --run | 0 | 137 files, 2260 tests (baseline 2250) |
| npm run build:free / build:premium | 0 / 0 | |
| playwright spot-check-free (output test-results/pds-4.5-3-eval/free) | 0 | 25 passed, 2 skipped |
| then spot-check-premium (…/premium), strictly after | 0 | 33 passed |
| docs-site npm test / type-check / check:field-reference / build | 0/0/0/0 | 101 tests |

## Phase 2 bespoke checks
1. **Own real-client probe** (own harness in scratchpad `ev/`: A.php renders via `AdminPages::renderEditPage()`, client.mjs runs real `reconcileValues`/`migrateAfterReconcile`/`migrateFieldsLevel` via jiti, B.php saves via real `ConfigFormHandler::handleSubmission()` on throwaway `/tmp/evp`, removed afterwards). Different seeds from the generator's: sek-hero and page starters; classes keep(x_s/x_m), auto-uuid, migration-path, section-picker (2 refs), children `[sek-hero]`, mixed ref/inline/ref, inline-first mixed; at top level, repeater, children inline section, and repeater-in-repeater.
   Verbatim output:
   ```
   SECw mounted wrapped | SECf mounted flat | SECu unmounted flat
   PTw mounted wrapped  | PTf mounted flat  | PTu unmounted flat
   (all six: redirect=saved)
   SECw PARSE-EQUAL leaks= [] editor_handle_in_text= False
   SECf PARSE-EQUAL leaks= [] editor_handle_in_text= False
   SECu PARSE-EQUAL leaks= [] editor_handle_in_text= False
   PTw PARSE-EQUAL leaks= [] editor_handle_in_text= False
   PTf PARSE-EQUAL leaks= [] editor_handle_in_text= False
   PTu PARSE-EQUAL leaks= [] editor_handle_in_text= False
   ```
   Form-less types, handle-reference and mixed children (order kept), nested depths, x_s/x_m orphans, and no leak (no _id/id/lostValues/__kind/_inline/$sekWrapper/form handles/dotted keys) all hold. Not probed by me: global-section, L2 editor-valued stubs (relied on generator probe and PHPUnit).
2. **Root cause**: PASS. Stub rule is in `transformFieldEntryToConfig()` (type = entry handle, values = `values` or `[]`, existing orphan merge does the rest, so nested depths reuse it). Flat fallback removed, not narrowed. Client children branch shares `lostSectionStub()` with `reconcileSections()` and keeps references in order via `isHandleReference()`. No corrupting fallback remains.
3. **Guards**: PASS. Schema guard runs the reconciled round trip for form-less types and samples handle-reference and mixed lists; the trait mirrors stubs and references, proven equal to the client by probe-mirror.txt (read; client==trait True).
4. **Content editing**: PASS. `preserveLostValues === false` rule (references kept, unmatched dropped) is stated and tested; all existing Vitest suites pass (2260).
5. **Corpus**: own script over the same 45-file set: `files=45 equal=45 differ=0`.
6. **Reversion**: I repeated the PHP proof on a scratch copy at `/tmp/evplug` in the free php-cli container (sek-core symlink repointed), HEAD ConfigTransformer: `Tests: 14, Assertions: 461, Failures: 10`, matching the generator's. Copy removed; working tree untouched. TS reversion read from the generator evidence only.
7. **UI**: after-save screenshot read: editor loads without error; red "Unknown section type: auto-uuid/migration-path/section-picker" cards (top level and inside repeater), muted "Referenced section: sek-hero" cards in both Child Sections lists, no remove action on them. Matches the claim. Pre-existing display-only oddity: the Multiple switch shows off for stored `multiple: true` (generator already flagged it; candidate pds-review-full note).
8. **Live evidence**: seeded vs saved YAML parse-equal (true). The two screenshots have identical sha256 (d0300621…), explained and consistent with a parse-equal reload. State dumps diff-identical (STATE-IDENTICAL). My own check of the free site: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` absent, `git status --porcelain -- site/web/app/themes/` empty.
9. **Docs truth**: the added paragraph (Unknown section type card, Referenced section card, saved back unchanged at every depth, not editable/removable) matches probe and screenshot. The `global-section` without premium claim rests on the generator's probe (my probe omitted it). No em dash. docs-site change is uncommitted in the nested repo (orchestrator commits).
10. **Scope**: root status shows only the transformer, tests/support, sectionsDataLayer.ts, ChildrenField.tsx, ComponentCard.tsx, SaveValidator.tsx (+ new SaveValidator.test.tsx), strings/editor.ts, testUtils.ts, handoffs; docs-site shows only config-editor.mdx.

## Deviations assessed
- **D1 (SaveValidator.tsx)**: accepted. It is a genuine primary-deliverable blocker (a stub has no `values`, so any top-level form-less field made the config unsaveable); one small change reading `values ?? lostValues`, two tests, reversion proven. Within the in-scope blocker override.
- **D2 (ComponentCard.tsx + strings/editor.ts)**: accepted, not pre-approved but justified. Labelling the reference needed the no-config branch; mapping handle to sectionHandle would have rendered an editable card bound to a reference. Minimal, one string, read-only, test-covered. Budget counted.
- **Content editor behaviour change** (a content children item whose section type was removed is kept as a stub rather than deleted on save): accepted. It matches how `sections` fields already treat lost sections, is locked by a named Vitest case, and downstream walkers skip instances with no config. Recommend the orchestrator mention it in the review-full coordination notes.

No fixes required.
