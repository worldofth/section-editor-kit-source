# Review: pds-4.5-review — Phase 4.5 (Config-editor save preserves unknown top-level keys)

You are conducting the single-phase code review of sub-phase 4.5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `4.5`
- Phase title: Review Fix: Config-editor save preserves unknown top-level keys
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-review.md` (or `phase-4.5-re-review.md` if a prior report exists)

Sub-phase 4.5 was created by the pds-4-review review-fix step, from the maker's second decision (`tasks/pds-4-review/handoffs/human-decision-result-2.md`): fix the config-editor save data loss now, before Phase 5. It has one implementation task:

- **pds-4.5-1**: the config editor's save path preserves every top-level key the editor has no field for, such as the valid `image:` key or any unknown key, instead of `ConfigTransformer::editorToConfig()` receiving `HiddenInput.tsx`'s `$sekWrapper` payload unwrapped and returning `['fields'=>[]]`. It used generator `general.md`, evaluator `prompt.md` and documentation `standard.md`. Task context: `tasks/pds-4.5-1.md`.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. That covers:

- the three-section spine verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`);
- the pre-spine headers and severity-prefixed finding IDs;
- the Context Loading Procedure: the out-of-pipeline-commit sweep with prefix `pds` in **both** repos, the open coordination-note sweep, and the AVL terminal-state checkpoint.

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

## Phase-4.5 focus areas (fold into Section 1)

- **Root cause, fixed at the boundary.** Read the diff. The wrapper shape is decoded in one place, consistent with how `src/main.tsx` decodes it, and no path still drops orphans or writes `fields: []` because an orphan exists. Old behaviour kept as a fallback is a finding (lesson `refactors-replace`).
- **Preservation domain, enumerated (AC Domain Rule).** Payload shape {wrapped, flat} × editor {section, post-type} × key class {schema-valid but fieldless (`image`), unknown, editor-only (`_filePath`, `_id`)}. Probe each cell yourself through the real save path (`wp eval` in the free php-cli container, or PHPUnit), and record the result. Editor-only keys must never reach the YAML. Every other key must survive verbatim, or be handled by the stated write-time-validation rule, which must never be silent deletion.
- **Precedence and validation.** The precedence rule for a key in both `values` and `lostValues`, and the behaviour when a schema rejects an unknown key, are stated, tested and sensible.
- **Test strength.** The new PHPUnit and Vitest cases fail without the fix (the generator's reversion proof). Re-prove one yourself on a scratch copy if cheap. The real-YAML round trip covers a starter section with `image:` and an unknown key added.
- **Live evidence and state.** Verify the generator's live save check rather than re-running it: the seeded and read-back YAML parse equal, the screenshot is viewed, and both dumps are STATE-IDENTICAL. Confirm the free site's state yourself (`starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status -- site/web/app/themes/` empty).
- **Gates.** Run the full regression set and record your own runs in `## Validation Results`:
  - `make test` (both suites), `make check-pot`;
  - `npm run type-check`, `npm run lint`, `npm run test -- --run`;
  - `npm run build:free`, `npm run build:premium`;
  - both Playwright projects one after the other (`spot-check-free`, then `spot-check-premium`, with separate `--output` dirs under `test-results/pds-4.5-review/`);
  - and, because plugin source changed after Phase 4's packaging gates: `npm run package:free`, then `npm run check:package` (expect exit 1 on `SEK_DOCS_BASE_URL` only) and `-- --allow-placeholder-urls` (exit 0).
- **Docs truth.** If `docs-site/src/content/docs/defining-sections/config-editor.mdx` describes the save, it is still true (nested repo; run the four docs gates if it changed).
- **Register.** `[pds-4-review → pds-4.5-1]` is `(closed: pds-4.5-1)` at every copy.

## Coordination notes at authoring time

At scaffold time (the pds-4-review review-fix), the routed note `[pds-4-review → pds-4.5-1]` is due to be emitted by the pds-4-review documentation step. The other open notes are the ones `reviews/phase-4-review.md` re-carries:

- `[pds-4-review → pds-review-full]`, the svgPath note;
- the Phase 5 and Phase 6 notes;
- `[ms-6-2]`.

Run the sweep yourself and record each note's disposition as found.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Under `### Sign-off points for the human-decision gate`, record:

- **AVL:** no assumption validates in sub-phase 4.5. Confirm no row was flipped.
- **The `image` field:** state whether pds-4.5-1 added a section-editor `image` field and whether that was the right call.

Save the report to the output path above.
