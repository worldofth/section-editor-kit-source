# Task Creation Result: dvr-3-2

## Task overview

dvr-3-2 remediates the six `core-concepts/` pages (sections-and-fields, handles-and-blade, global-sections, config-as-source-of-truth, reconciliation, lost-values), removing em dashes construction-aware, applying the heading policy, and cleaning any terminology leak, meaning preserved. It depends only on dvr-1-2 and shares the Phase 3 content-task shape.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines that only apply to net-new authoring), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`). Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; the backstop that no MDX broke. Composed as evaluator Phase 0 (documented override). The per-page `rg -c '\x{2014}'` = 0 and banned-term greps are prompt-level acceptance gates.

## Prompt design choices

Optimised for a construction-aware line-edit under the truthfulness pin. Mode-B runtime-read list (pages + rulebook + voice.yaml + research §3/§4 + base template). The one named special site is `handles-and-blade.mdx`'s `templatePath` heading em dash. Evaluator Phase Q carries the meaning-preservation read; Phase E runs the inventory-independent em-dash sweep.

## Concerns and risks

- `handles-and-blade.mdx` and `global-sections.mdx` are the densest pages in this batch (14 + 14 em dashes per the research audit); expect a few restructure-forced conversions (A1 evidence).
- Generated-fragment boundary stated so the generator does not edit an imported fragment; a live em dash there is routed as a coordination note.
