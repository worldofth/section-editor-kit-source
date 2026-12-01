# Task Creation Result: dvr-3-7

## Task overview

dvr-3-7 remediates the five `reference/` pages (cli, configuration, json-schema, sek-yml, field-types-catalogue) plus `changelog.mdx`, the last content batch of Phase 3. It removes em dashes construction-aware, rewords the `changelog.mdx:21` retired-term prose (`component-based section editor`, which reconstructs the old name), and fixes the `## 1.0.0` version heading (whose "current" suffix is em-dash-joined) to `## 1.0.0 (current)`, meaning preserved. It depends on dvr-1-2.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`). Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; composed as evaluator Phase 0 (documented override). Per-page `rg -c '\x{2014}'` = 0 and banned-term greps are prompt-level acceptance gates.

## Prompt design choices

Optimised for a construction-aware line-edit under a heightened truthfulness pin: `reference/` is the most fact-dense tree, so the evaluator's Phase Q scrutinises documented config keys, CLI flags, and schema fields more closely. Two named required fixes: the `changelog.mdx:21` retired-term reword and the `## 1.0.0 (current)` heading. The same-basename hazard (`reference/cli.mdx` vs `defining-sections/cli.mdx`) is flagged so the generator edits only the `reference/` copies. `field-types-catalogue.mdx`'s imported generated fragments are out of scope (Phase 2's).

## Concerns and risks

- **Fact density.** `reference/` pages document exact config keys, CLI flags, and JSON-schema fields; a careless punctuation conversion could alter a documented value. The evaluator's truthfulness check is heightened for this batch.
- **Same-basename edit hazard.** `cli.mdx` and `sek-yml.mdx` exist in both `reference/` and `defining-sections/`; the prompt and evaluator both scope edits to the `reference/` copies.
- **Generated-fragment trap.** `field-types-catalogue.mdx` imports `_generated` fragments; editing them fails `check:field-reference`. Guarded in both prompt and evaluator.
- **Last content batch.** Whole-phase closure of A1/A4/A5 is deferred to dvr-3-review, not flipped here.
