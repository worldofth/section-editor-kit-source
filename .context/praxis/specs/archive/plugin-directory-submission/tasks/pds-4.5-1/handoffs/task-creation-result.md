# Task Creation Result — pds-4.5-1

Created by the pds-4-review review-fix step (Task Creation Path of `templates/review/review-fix.md`) from the maker's second decision (`tasks/pds-4-review/handoffs/human-decision-result-2.md`, "yes" to fixing the new defect now, before Phase 5, as fractional Phase 4.5).

## Task overview

The free plugin's config editor loses a config's data on save when the config carries a top-level key the editor has no field for. The editor's hidden input then posts the `$sekWrapper` shape `{ $sekWrapper, values, lostValues }`. `ConfigFormHandler` passes it unwrapped to `ConfigTransformer::editorToConfig()`, which returns `['fields' => []]`. pds-4.5-1 fixes the save path at that boundary, so every orphaned top-level key (the schema-valid `image:`, any unknown key) is written back verbatim and nothing else is lost, for both the section and post-type editors. Task context: `tasks/pds-4.5-1.md`.

## Why a fractional phase

The defect is not a pds-4-review finding. The review-fix found it while fixing M2(d) (the starter `description:` orphan) and reported it as out-of-scope. The maker chose to fix it before Phase 5 rather than route it to the closure review, because it is data loss in the plugin about to be submitted. Phase 5's Plugin Check runs on the packaged artifact, so it must see the fixed code: pds-5-1 depends on `pds-4.5-review`. The shape mirrors sub-phases 1.5 and 2.5 (one implementation task plus its review).

## Template catalogue patterns referenced

- Base `standard-pipeline.yaml`.
- Generator `generator/general.md`: a PHP save-path fix with PHPUnit and Vitest coverage, not React component authoring.
- Evaluator `evaluator/prompt.md`: the review-fix template's unified evaluator.
- Documentation `documentation/standard.md`, with `deviation.md` if the generator records one.
- The live check reuses pds-4-3's state bracket, with the pds-4-review addition: Remove demo install keeps an edited file and leaves the `sek_starter_install` record, so the bracket deletes that option.

## Validations rationale

`[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`. The fix touches the PHP save path and possibly `AdminPages.php` (an optional `image` field), with a Vitest case for the client half. `browser` maps to the live save check and both Playwright projects, run one after the other. `check-pot` guards any new `__()` string.

## Prompt design choices

- The traced chain and the probe are given as facts to reproduce first, not to trust.
- The outcome is fixed: preserve verbatim, never drop fields. The design choices are left to the generator but must be recorded: the unwrap location, the precedence rule, flat-path preservation, write-time validation under `additionalProperties: false`, and the optional `image` field.
- Reversion proofs are required for the new tests.

Models: generator opus (data loss on a shared save path), evaluator sonnet, documentation sonnet (it flips `[pds-4-review → pds-4.5-1]`).

## Concerns and risks

- **Schema conflict.** `SectionConfig` has `additionalProperties: false`, so preserving an unknown key writes a schema-invalid file. The generator must pick and record a behaviour that never silently deletes the author's key: preserve as a hand edit would, or refuse the save with a clear error.
- **Live-check footprint.** The live check edits a throwaway theme file, so its removal path differs from a clean bracket. The prompt spells out the extra restore step.
- **Phase 4 packaging gates.** Plugin source changes after Phase 4's packaging gates; pds-4.5-review re-runs `package:free` and `check:package`.
