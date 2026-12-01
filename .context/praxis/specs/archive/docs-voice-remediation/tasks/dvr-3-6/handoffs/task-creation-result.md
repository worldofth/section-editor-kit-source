# Task Creation Result: dvr-3-6

## Task overview

dvr-3-6 remediates the four `schema-evolution/` pages (changing-config-safely, mass-migration, migration-rules, reconciliation-in-depth), removing em dashes construction-aware, applying the A4 heading policy across a concentration of genuine feature/button labels (`Mass Migration`, `Apply All`, `Rebuild Index`), and fixing the `Scope: section or content type` heading to `post type`, meaning preserved. It depends on dvr-1-2.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`). Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; composed as evaluator Phase 0 (documented override). This task adds a `rg -c 'content type'` = 0 completeness gate alongside the per-page em-dash sweep; both are prompt-level acceptance gates.

## Prompt design choices

Optimised for a construction-aware line-edit plus a terminology fix, under the truthfulness pin. The A4 heading policy is concentrated here (mass-migration's feature/button labels), so the evaluator's Phase Q carries an explicit feature-label check. Phase E runs both the em-dash and `content type` sweeps.

## Concerns and risks

- **Feature-label heading policy.** `Mass Migration`, `Apply All`, `Rebuild Index` are real product features/buttons; sentence-casing them would be a defect; the prompt and evaluator both guard this.
- **Heading terminology fix.** The `content type` fix lands in a heading (`Scope: section or content type`), so the em-dash and terminology edits can co-occur on the same line; the generator must not corrupt the heading structure.
