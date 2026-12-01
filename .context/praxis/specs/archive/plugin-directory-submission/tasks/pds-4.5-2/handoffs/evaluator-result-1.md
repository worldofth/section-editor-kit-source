# Evaluator Result: pds-4.5-2 (iteration 1)

next_step: none
verdict: pass
iteration: 1

status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed (Playwright spot-checks; live check verified from evidence)
  overall: passed

## Mechanical gates (all run by the evaluator, each on its own)

| Gate | Exit | Counts |
|---|---|---|
| make isAccessible SITE=free | 0 | |
| make isAccessible SITE=premium | 0 | |
| make test | 0 | free 835 tests, 1 skipped (baseline 817 + 18 new); premium 317 OK |
| make check-pot | 0 | |
| npm run type-check | 0 | |
| npm run lint | 0 | |
| npm run test -- --run | 0 | 136 files, 2250 tests (baseline 2247 + 3) |
| npm run build:free / build:premium | 0 / 0 | |
| playwright spot-check-free (then premium, sequential) | 0 / 0 | 25 passed, 2 skipped / 33 passed |
| docs-site npm test / type-check / check:field-reference / build | 0 / 0 / 0 / 0 | 101 tests |

## Bespoke checks

1. **Own probes** (free php-cli, `wp eval-file`, `\SEK\ConfigFormHandler::handleSubmission()` -> writeFile -> readFile on `/tmp/ev452-theme`, removed afterwards: `removed=yes`). Script: scratchpad `ev/evprobe.php`. Seed: top-level field with `x_top`, repeater with nested field carrying `x_nest: {k: [1,2]}`.
   - Unmounted flat (`configToEditor()` output posted as-is): `FLAT_UNMOUNTED equal=yes`, output `{"label":"S","handle":"s","fields":[{"label":"A","handle":"a","type":"text","x_top":"keep"},{"label":"R","handle":"r","type":"repeater","fields":[{"label":"T","handle":"t","type":"text","x_nest":{"k":[1,2]}}]}]}`
   - Wrapped: `WRAPPED equal=yes`.
   - No leak: number entry with `showWhenField:''`, `showWhenValue:''`, adornment `__kind: tabs` value, validation row with `minLengthValue`, option handles, plus a text entry whose lostValues hold `adornment.pre.adornmentPreIcon`, `min`, `placeholder`, `_id`, `id`, `__kind`, `lostValues`, `x_keep`. Written YAML: number field with `validation: [{type: minLength, value: 3}]` and `options: {min: 1}` (legit), text field with only `x_keep: 'yes'`. showWhenField/showWhenValue/minLengthValue/adornmentPre/_id/id:/__kind/lostValues/.pre/placeholder all `absent`. (The `min:` hit is the legitimate `options.min`.)
2. **Root cause:** pass. Write-back is one helper pair (`writeBackEntryOrphans()` called at the end of `transformFieldEntryToConfig()`, which nested fields reuse via `transformFieldsToConfig()`), plus `untransformedEntryKeys()` on load. Only `lostValues` are written back, never unconsumed `values`. The old four-key inline-section special case was replaced, not kept. pds-4.5-1 top-level code (`editorToConfig`/`preserveUntransformedKeys`/`unwrapEditorPayload`) untouched (docblocks only); its tests pass in the 835.
3. **L2 form-handle rule:** an explicit exclusion set (`FIELD_FORM_HANDLES` + nested handles + editor markers + dotted keys). Stated in docblocks and tested: `test_field_form_handles_match_the_field_type_forms` drift test against `configs/field-types/*.yaml` and the schema guard `test_every_schema_valid_field_key_survives_...`. Safe for a later schema key with a new name (kept automatically); a later key reusing a form-handle name is caught by the guard. Acceptable.
4. **Sub-objects:** children inline-section keys are preserved and tested. `options` map, validation rule, `showWhen`, `adornment` unknown keys are limitations, listed in the generator handoff and stated in `config-editor.mdx`; the `[pds-4.5-2 -> pds-review-full]` coordination note is requested in the handoff. Not silently undocumented.
5. **Corpus:** re-ran the 45-file round trip myself: `files=45 equal=45 differ=0`.
6. **Tests prove the fix:** 14 new PHPUnit methods (18 cases) cover wrapped, flat, unmounted, nested depths, no leak, precedence, post-type, real-YAML round trip, plus drift and schema guards. Reversion proof read from the generator handoff (old transformer: 18 new cases fail, exit 2; restored: exit 0); not repeated, evidence is specific (hashes, counts) and consistent with the green current run.
7. **Docs truth:** the new paragraph in `config-editor.mdx` matches probed behaviour (nested keep, Inactive Fields panel, form-handle/dotted exclusion, sub-object limitation) and the review-fix's top-level paragraph is intact (diff is purely additive).
8. **Live check evidence:** seeded and saved YAML parse equal (`yaml equal True`); screenshot `live-config-editor-after-save.png` exists and was read: shows `x_note` in the Eyebrow card's Inactive Fields and `x_inner` in the nested Title card; before/after state dumps `diff` empty (STATE-IDENTICAL). Free site now: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` absent, `git status --porcelain -- site/web/app/themes/` empty.
9. **Scope:** git status shows only the transformer, the new test trait, ConfigTransformerTest, ConfigFormHandlerTest, `src/test/testUtils.ts`, two Vitest files, task handoffs; docs-site shows only `config-editor.mdx`. ConfigFormHandler.php correctly unchanged. In scope.

## Deviation D1 assessment (shortcode `placeholder`, section-picker `sections` carried both ways)

Accepted. Both are schema-valid field keys the transformer never carried (found by the schema guard); `placeholder` is a form handle so it could not ride as an orphan, and leaving it would keep a dropping path (lesson `refactors-replace`). The change is minimal (one case added per direction), is tested (`test_shortcode_placeholder_and_section_picker_sections_round_trip`), and does not alter any other behaviour. It is within the task's root-cause intent (lossless field-level save). Recommend recording it as approved in the task result.

## Notes

- Pre-existing observations the generator flagged (children handle-reference entries dropped by client reconcile; form-less field types mis-written) are out of scope; carry to pds-review-full.
- No source files modified by the evaluator; nothing committed.
