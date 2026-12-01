# Task Creation Result: dvr-3-3

## Task overview

dvr-3-3 is batch A of the two-way `defining-sections/` split: the four densest pages (render-pipeline 26 em dashes, field-types 23, config-and-yaml 19, sek-yml 17 per the research audit). It removes em dashes construction-aware, cleans `field-types.mdx`'s frontmatter description, dispositions the `config-and-yaml.mdx:140` borderline `component` React reference (A5), and applies the heading policy, meaning preserved. It depends on dvr-1-2; batch B (dvr-3-4) depends on this task and mirrors its conversion conventions.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`). Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; composed as evaluator Phase 0 (documented override). Per-page `rg -c '\x{2014}'` = 0 and banned-term greps are prompt-level acceptance gates.

## Prompt design choices

Optimised for a construction-aware line-edit under the truthfulness pin. The generator records the conversion conventions it settles on because dvr-3-4 mirrors them (batch consistency). Two named special sites: `field-types.mdx:3` frontmatter em dash and `config-and-yaml.mdx:140` A5 `component` judgment. The generated-fragment boundary is emphasised because `field-types.mdx` imports one, so a live fragment em dash is routed as a coordination note, never edited.

## Concerns and risks

- **Densest batch in the phase.** render-pipeline (26) is the second-worst offender overall; expect several restructure-forced conversions (A1 evidence).
- **Generated-fragment trap.** `field-types.mdx` imports a `_generated` fragment; editing it fails `check:field-reference`. The prompt and evaluator both guard this; the risk is real enough to be the batch's headline caveat.
- **A5 judgment.** The `config-and-yaml.mdx:140` `component` is a genuine `FieldRenderer` reference; reword-if-clean-else-keep is the sanctioned disposition, recorded either way.
