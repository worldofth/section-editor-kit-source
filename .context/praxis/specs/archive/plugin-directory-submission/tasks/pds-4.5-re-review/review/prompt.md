# Review: pds-4.5-re-review — Phase 4.5 re-review (field-level unknown keys preserved on save)

You are conducting the re-review of sub-phase 4.5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `4.5`
- Phase title: Review Fix: Config-editor save preserves unknown top-level keys (re-review after pds-4.5-review's remediation)
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review.md` (a prior `phase-4.5-review.md` exists, so this is a re-review)

The first Phase 4.5 review (`reviews/phase-4.5-review.md`, task pds-4.5-review) recommended APPROVE with four review-fix items. The maker chose REQUEST_CHANGES, fix all (`tasks/pds-4.5-review/handoffs/human-decision-result-1.md`):

- **M1** (unknown keys inside a field config are deleted on save) went route (b): a new task, **pds-4.5-2**, fixed it in code. Task context `tasks/pds-4.5-2.md`; generator `general.md`, evaluator `prompt.md`, documentation `standard.md`.
- **L1** (the `config-editor.mdx` top-level claim had unstated exceptions), **L2** (a code comment and a test name) and **L3** (a stale session line) were fixed inline by the pds-4.5-review review-fix (`tasks/pds-4.5-review/handoffs/review-fix-result-1.md`), which also applied one new lesson and three template recommendations.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full, in its **re-review** mode, as your methodology and output-format contract:

- the three-section spine verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the pre-spine headers, severity-prefixed finding IDs, and the re-review section that verifies each previous finding;
- the Context Loading Procedure: the out-of-pipeline-commit sweep with prefix `pds` in **both** repos, the open coordination-note sweep (disposition superseded re-carry copies once, item 9), and the AVL terminal-state checkpoint.

**Re-review scoping.** This spec's remediation commits are prefixed by task id, not `[review-fix] Phase 4.5`. Scope the diff to the commits after `302abf75` (pds-4.5-1) in the monorepo and after `41e9cb4` in `docs-site/`: expect `[pds-4.5-review]` commits (the review-fix and the documentation step) and `[pds-4.5-2]` commits. Anything else in that range is an out-of-pipeline commit.

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

## Focus areas (fold into Section 1)

- **Previous findings verified.** M1, L1, L2 and L3 each landed as decided: L1's sentence in `docs-site/src/content/docs/defining-sections/config-editor.mdx` is true (empty list or map values; keys named `content` or `_filePath`); L2's comment names the post type's `sections:` and the test is `test_configToEditor_passes_a_post_type_schema_key_through`; L3's session-024 line names docs-site `41e9cb4`.
- **M1 fixed at the boundary.** Read pds-4.5-2's diff. The field-level write-back lives in one place that the nested recursion reuses. Only each entry's `lostValues` are written back, never unconsumed field-form values. No fallback keeps the dropping behaviour (lesson `refactors-replace`). pds-4.5-1's top-level behaviour is unchanged.
- **Preservation domain, enumerated (AC Domain Rule).** Payload shape {wrapped, flat mounted, flat unmounted} × editor {section, post-type} × depth {top-level field, repeater nested field, tabs → tab → field, children inline-section field} × key class {unknown scalar, unknown map}. Probe each cell yourself through the real save path (`handleSubmission()` → `writeFile()` → `readFile()`, `wp eval-file` in the free php-cli container with the fully qualified `\SEK\` classes, on a throwaway `/tmp` theme you remove), and record the result in an appendix table. Then probe the **leak direction**: no editor-only handle (`showWhenField`, `showWhenValue`, adornment tab handles, `minLengthValue`/`maxLengthValue`, option handles, `childrenSections`, `sectionHandle`), no `_id`, `id`, `__kind`, `lostValues`, `$sekWrapper` or dotted key reaches the YAML at any depth.
- **The form-handle rule.** pds-4.5-2's rule for telling a YAML-origin orphan from an editor form handle orphaned in `lostValues` (dotted tabs keys; option handles after a type change) is stated, tested, and safe for a field-level key a later schema adds.
- **Sub-objects.** Each sub-object (options map, validation rule, showWhen, adornment, children inline-section keys) is either preserved and tested, or a stated limitation in the docs page with a `[pds-4.5-2 → pds-review-full]` note. None is silently undocumented.
- **Corpus no-regression.** The 45-file corpus round trip from the first review's Appendix A still gives `equal=45 differ=0`.
- **Test strength.** pds-4.5-2's new PHPUnit cases fail without the fix (its reversion proof). Re-prove one yourself on a scratch copy of the plugin under `/tmp` in the premium php-cli container, never touching the working tree.
- **Live evidence and state.** Verify pds-4.5-2's live save check rather than re-running it: seeded and read-back YAML parse equal, the screenshot is viewed, both dumps are STATE-IDENTICAL. Confirm the free site's state yourself (`starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status -- site/web/app/themes/` empty).
- **Gates.** Run the full regression set and record your own runs in `## Validation Results`:
  - `make test` (both suites), `make check-pot`;
  - `npm run type-check`, `npm run lint`, `npm run test -- --run`;
  - `npm run build:free`, `npm run build:premium`;
  - both Playwright projects one after the other (`spot-check-free`, then `spot-check-premium`, with separate `--output` dirs under `test-results/pds-4.5-re-review/`);
  - because plugin source changed again after pds-4.5-review's packaging gates: `npm run package:free`, then `npm run check:package` (expect exit 1 on `SEK_DOCS_BASE_URL` only) and `-- --allow-placeholder-urls` (exit 0);
  - the four docs gates from `docs-site/` (`npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`).
- **Lesson and template edits.** The new lesson `lossless-transform-boundaries-pass-unknown-keys-through` (index entry and detail file, `total_lessons` 94) and the three template edits (`review/review-fix.md` § Compose Task Folders data-loss probe rule; `evaluator/prompt.md` fully qualified class and `eval-file` scope note; `review/phase-review.md` item 9 superseded-copy rule; their `composition-diagram.md` history notes) say what the first review's Section 2 and Section 3 approved.
- **Register.** `[pds-4.5-1 → pds-4.5-2]` (`session-024.md:53`, re-addressed by the pds-4.5-review review-fix) is `(closed: pds-4.5-2)` at every copy, and any `[pds-4.5-2 → pds-review-full]` note matches a stated limitation.

## Coordination notes at authoring time

At scaffold time (the pds-4.5-review review-fix), the open notes are:

- `[pds-4.5-1 → pds-4.5-2]` (field-level unknown keys), due to be closed by pds-4.5-2's documentation step;
- the notes `reviews/phase-4.5-review.md` Appendix D re-carries: `[pds-4-review → pds-review-full]` (svgPath), the Phase 5 and Phase 6 notes, and `[ms-6-2]`.

Run the sweep yourself and record each note's disposition as found.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Under `### Sign-off points for the human-decision gate`, record:

- **AVL:** no assumption validates in sub-phase 4.5. Confirm no row was flipped.
- **Field-level orphans in the UI:** state whether, and where, the author sees a field-level orphan after pds-4.5-2 (the top-level ones show under Inactive Fields), and whether the docs say so accurately.

Save the report to the output path above.
