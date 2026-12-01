# Task Creation Result: dvr-3-5

## Task overview

dvr-3-5 remediates the five `editing/` pages (composing-pages, live-preview, history-and-clipboard, lost-values, editing-values), removing em dashes construction-aware, dispositioning the `composing-pages.mdx:74` borderline `component` React reference (A5), and applying the heading policy (keep the `Inactive Fields` UI label). It depends on dvr-1-2 and shares the Phase 3 content-task shape.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`). Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; composed as evaluator Phase 0 (documented override). Per-page `rg -c '\x{2014}'` = 0 and banned-term greps are prompt-level acceptance gates.

## Prompt design choices

Optimised for a construction-aware line-edit under the truthfulness pin. Two named judgment sites: `composing-pages.mdx:74` (A5 `component` React ref) and `lost-values.mdx`'s `Inactive Fields` UI label (A4). Evaluator Phase Q carries the meaning-preservation read plus both judgment checks; Phase E runs the inventory-independent em-dash sweep.

## Concerns and risks

- **A5 judgment.** `composing-pages.mdx:74`'s `component` is a genuine React reference; reword-if-clean-else-keep, recorded either way.
- **UI-label preservation.** `Inactive Fields` is the real UI label for the lost-values feature; sentence-casing it would be a defect; the prompt and evaluator both guard it.
