# Task Creation Result — pds-4-3a

Written retroactively by pds-4-review's review-fix (finding L4). The orchestrator inserted this task mid-phase and dispatched it without this record; the reasoning below is taken from `index.yaml`'s header comment, the three step prompts and `tasks/pds-4-3/handoffs/visual-approval-result-1.md`.

## Task overview

pds-4-3a makes the demo importer store image fields as the `{id, url, alt, thumbnail}` object the editor itself saves, instead of a bare attachment ID. It unblocks pds-4-3's revise round, which retakes `wporg-assets/screenshot-1.png`.

## Why it was inserted

The pds-4-3 maker visual-approval gate answered `revise` on screenshot-1: the starter demo page in the SEK editor showed the hero's Backdrop Image field empty ("Select Image") while the live preview rendered the image. The cause was a producer/consumer shape mismatch. `DemoImporter::expandLeafValue()` (`case 'image'`) returned a bare ID, and `ImageField.tsx` `toImageData()` reads only the object shape. Every unit test and pds-4-3's first evaluator had passed with the field empty; only the maker's eye caught it.

The fix sits outside pds-4-3's scope (plugin source, tests and docs, not `wporg-assets/`), so the orchestrator inserted a sibling task rather than widening pds-4-3. pds-4-3 stayed `pending` and resumed its revise round after this task passed.

## Maker decision (binding)

The importer changes; the field does not. `{id, url, alt, thumbnail}` is the canonical stored image shape by design, because it keeps theme templates free of ad-hoc attachment lookups. `ImageField.tsx` gains no bare-ID branch. Render logic in the themes and `starter/sections/sek-hero.php` stays tolerant of bare IDs, because existing sites may already store them.

## Template and pipeline choices

- Base: `templates/base/standard-pipeline.yaml` (generator, evaluator, documentation).
- Generator: `generator/general.md`, advisory. The prompt names the shared-helper extraction (reuse the gallery item builder), every import descent path (repeater rows, nested children such as `team-member.headshot`, the starter install), the test assertions to flip, the consumer and comment sweep, and the vocabulary doc.
- Evaluator: `evaluator/prompt.md` with `php-evaluator.md` for the verdict format. It verifies the capture and the free site's restored state; it does not re-run the capture.
- Documentation: `documentation/deviation.md` (the generator recorded three pre-approved deviations). It also registers the task in `tasks/index.yaml`, which the orchestrator had not done at dispatch.
- Models: generator raised to opus; evaluator and documentation sonnet.
- Validations: `[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`, proportionate for a shared-importer change with a live editor check.

## Concerns and risks recorded at insertion

- The fix must reach every descent path, not only the top-level leaf (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`).
- The free site's state must be restored exactly after the live check, because pds-4-3's revise round reuses the same bracket.
- The task's records (this file and `manifest.yaml`) were missing until pds-4-review's L4. Section 3 Rec 7 of that review adds the inserted-task record requirement to the work-next route.
