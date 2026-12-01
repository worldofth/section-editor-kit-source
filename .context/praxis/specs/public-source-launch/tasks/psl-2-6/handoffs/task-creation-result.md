# Task Creation Result: psl-2-6

## Task overview

psl-2-6 is the last rename slice. After psl-2-2 to psl-2-5 renamed every identifier class across the sweep domain, prose included, three things remain. First, the prose-only mapping rows. Second, the live praxis files outside the domain: the diagrams under `.context/praxis/diagrams/` and the prose values in `commands.json`. Third, the committed artefacts the rename makes stale: both `.pot` files and the starter-kit ZIP in marketing-site. Its whole-domain `check:prefix` is the phase's first exit 0.

## Template catalogue patterns referenced

The generator adapts `generator/mechanical-sweep.md`. Its catalogue is the frozen mapping. Its inventory is frozen by the generator as its first step, because the slices before it change the tree; this departs from the template's task-folder `sweep-targets.md`. The evaluator uses `evaluator/php-evaluator.md` as its backbone, per the selection rule, with its PHP and browser phases dropped. `evaluator/sweep-verification.md` Phase Sw is the load-bearing phase. Documentation uses `documentation/standard.md` on sonnet, because diagrams are updated through `/mermaid-diagram`.

## Validations rationale

`[check-prefix, check-pot, check-schema, marketing-test]`, as planned. `check-prefix` must exit 0 on the whole domain here. `check-pot` proves the regenerated `.pot` files are fresh. `check-schema` proves no schema embeds a renamed name. `marketing-test` runs marketing-site's suite after the ZIP rebuild.

## Prompt design choices

`commands.json` key names that spell old forms (`sek-preview-payload-capture`, `sek-data-manual-seed`) are confounders. Prompts, templates and lessons cite them by key, so renaming them would break every citation. Only the prose values are rewritten. Templates and `.frameworks/` name project identifiers as examples. Template changes go through a review's Section 3, so the generator counts them and the documentation step routes a note to psl-2-review rather than editing them. The ZIP build needs clean, committed theme trees, a fact read from the builder's source. That is why psl-2-1's prompt was amended so no psl-2-6 row lives in a theme file.

## Concerns and risks

The ZIP proof greps an archive that holds images, so it uses `rg -a`. It also names an expected renamed helper as a positive control. Diagram edits are identifier-only, and the documentation step validates each one with `/mermaid-diagram update`, since `mermaid-cli` is not run in dispatched steps.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) made three changes here.

- **H12.** Five diagrams still name pre-brand `wce` identifiers, which the `sek` token file cannot reach. They are now counted as report-only residue for psl-2-review, and the residue note covers them.
- **M2.** Token files are built from literal rows only; regex rows run separately with `rg -P`.
- **L5.** `handoff-runtime-read` was added to the lessons.

Round 2 (`task-creation-review-2.md`) fixed a broken sentence in the frozen-inventory paragraph (R2-L1).
