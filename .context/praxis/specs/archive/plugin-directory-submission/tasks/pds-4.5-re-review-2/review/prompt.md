# Review: pds-4.5-re-review-2 — Phase 4.5 second re-review (form-less field types and handle-reference children kept on save)

You are conducting the second re-review of sub-phase 4.5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `4.5`
- Phase title: Review Fix: Config-editor save preserves unknown top-level keys (second re-review, after pds-4.5-re-review's remediation)
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review-2.md` (prior reports `phase-4.5-review.md` and `phase-4.5-re-review.md` exist, so this is a re-review)

The Phase 4.5 re-review (`reviews/phase-4.5-re-review.md`, task pds-4.5-re-review) recommended REQUEST_CHANGES on one Medium and two Low findings. The maker chose REQUEST_CHANGES, fix all (`tasks/pds-4.5-re-review/handoffs/human-decision-result-1.md`):

- **M1** (a mounted Save Config corrupts form-less field types and deletes a children field's handle-reference `sections:`) went route (b): a new task, **pds-4.5-3**, fixes both halves in code. Task context `tasks/pds-4.5-3.md`; generator `general.md`, evaluator `prompt.md`, documentation `standard.md`.
- **L1** (the field-level exception list in `config-editor.mdx` was incomplete) and **L2** (two session-026 statements: the docs edit called "uncommitted"; the byte-identical before/after PNGs unexplained) were fixed inline by the pds-4.5-re-review review-fix (`tasks/pds-4.5-re-review/handoffs/review-fix-result-1.md`), which also re-addressed session-026's notes 3 and 4 to `pds-4.5-3`, applied two lesson edits and three template recommendations.
- **Sign-offs:** AVL accepted; field-level orphans in the UI accepted as described; pds-4.5-2's D1 confirmed as maker-approved (`pre_approved: false`, `budget_counted: true` stay).

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full, in its **re-review** mode, as your methodology and output-format contract:

- the three-section spine verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the pre-spine headers, severity-prefixed finding IDs, and the re-review section that verifies each previous finding;
- the Context Loading Procedure: the out-of-pipeline-commit sweep with prefix `pds` in **both** repos, the open coordination-note sweep (disposition superseded re-carry copies once, item 9), and the AVL terminal-state checkpoint.

**Re-review scoping.** This spec's remediation commits are prefixed by task id. Scope the diff to the commits after `29f6cb94` (pds-4.5-2) in the monorepo and after `07527e1` in `docs-site/`: expect `[pds-4.5-re-review]` commits (the review-fix and the documentation step) and `[pds-4.5-3]` commits. Anything else in that range is an out-of-pipeline commit.

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

## Focus areas (fold into Section 1)

- **Previous findings verified.** M1, L1 and L2 each landed as decided:
  - L1: `docs-site/src/content/docs/defining-sections/config-editor.mdx`'s field-level paragraph names the editor marker names (`id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath`, `$sekWrapper`) and says a field-level `{}` is written back as `[]`; both match `ConfigTransformer::ENTRY_EDITOR_MARKERS` and a probe.
  - L2: `progress/session-026.md`'s Documentation paragraph names docs-site `07527e1`, and its Live check paragraph explains the byte-identical PNGs.
  - Notes 3 and 4 in session-026 are re-addressed to `pds-4.5-3` with the re-review's probe evidence, and pds-4.5-3's documentation step closed them at every copy.
- **M1 fixed at both boundaries.** Read pds-4.5-3's diff:
  - PHP: `transformFieldEntryToConfig()` recognises the client's lost-value stub (type = entry `handle`, values = `lostValues`); nested stubs reach it through the existing recursion; the old flat fallback was replaced or narrowed with its caller named (lesson `refactors-replace`).
  - Client: `reconcileFields()`'s children branch keeps handle-reference items in order and keeps other unmatched items as stubs by sharing `reconcileSections()`'s code; the `preserveLostValues === false` behaviour is stated and tested; content editing does not regress.
  - pds-4.5-1's top-level and pds-4.5-2's field-level behaviour are unchanged.
- **Domain, enumerated with the real client code (AC Domain Rule and template Rec 1).** Entry class {form-less type (`auto-uuid`, `migration-path`, `section-picker` with `sections`, `global-section` on the free site), children handle-reference, mixed children, form-matched control with `x_s`/`x_m`} × depth {top-level field, repeater → field, tabs → tab → field, children inline → field} × shape {wrapped, flat mounted, flat unmounted} × editor {section, post type}. Produce mounted payloads with the real client pre-mount path in node via `jiti` from your scratchpad (`reviews/phase-4.5-re-review.md` Appendix A.1 is the method), save through the real `handleSubmission()` → `writeFile()` → `readFile()` on a throwaway `/tmp` theme you remove, and record the result in an appendix table. Then probe the **leak direction**: no `_id`, `id`, `lostValues`, `__kind`, `_inline`, `$sekWrapper`, editor form handle or dotted key reaches the YAML at any depth.
- **The nested-drop trace.** pds-4.5-3's task context recorded, from a task-creation probe, that a form-less field nested in a repeater/tab/inline-section field list was dropped outright by the client (cause 3, probe C3). Confirm the generator reproduced it (or recorded that it did not) and that the fix covers it.
- **Guards no longer skip a class.** The schema guard runs the reconciled round trip for form-less types and samples children `sections` with handle-reference and mixed lists; `tests/Support/EmulatesFieldEntryReconcile.php` mirrors stubs and handle-reference items and is proven equal to the real client.
- **Corpus no-regression.** The 45-file corpus round trip still gives `equal=45 differ=0`.
- **Test strength.** pds-4.5-3's new tests fail without each half of the fix (its two reversion proofs). Re-prove the PHP half yourself on a scratch copy of the plugin under `/tmp` in the premium php-cli container, never touching the working tree.
- **Live evidence and state.** Verify pds-4.5-3's live save check rather than re-running it: seeded and read-back YAML parse equal, both screenshots viewed and their sha256 compared (identical files must be explained), both dumps STATE-IDENTICAL. Confirm the free site's state yourself (`starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status -- site/web/app/themes/` empty).
- **Gates.** Run the full regression set and record your own runs in `## Validation Results`:
  - `make test` (both suites), `make check-pot`;
  - `npm run type-check`, `npm run lint`, `npm run test -- --run`;
  - `npm run build:free`, `npm run build:premium`;
  - both Playwright projects one after the other (`spot-check-free`, then `spot-check-premium`, with separate `--output` dirs under `test-results/pds-4.5-re-review-2/`);
  - because plugin source changed again: `npm run package:free`, then `npm run check:package` (expect exit 1 on `SEK_DOCS_BASE_URL` only) and `-- --allow-placeholder-urls` (exit 0);
  - the four docs gates from `docs-site/` (`npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`).
- **Lesson and template edits.** They say what the re-review's Section 2 and Section 3 approved:
  - `lossless-transform-boundaries-pass-unknown-keys-through`: entry-class clause, weight 3 (index and detail file);
  - `capture-evidence-verified-not-re-run-for-asset-gates`: hash-compare before/after captures, weight unchanged;
  - `templates/review/review-fix.md` § Compose Task Folders → "Data-loss tasks": entry classes and the real-client probe method;
  - `templates/documentation/standard.md` § Step 1: nested-repo edits recorded by commit, never "uncommitted";
  - `templates/generator/general.md` § Shell (zsh) hazards: `npm run type-check` right after writing a `.ts`/`.tsx` test;
  - their `composition-diagram.md` history notes.
- **Register.** Both `[pds-4.5-2 → pds-4.5-3]` notes are `(closed: pds-4.5-3)` at every copy; any `[pds-4.5-3 → …]` note names a not-yet-run owner.

## Coordination notes at authoring time

At scaffold time (the pds-4.5-re-review review-fix), the open notes are:

- `[pds-4.5-2 → pds-4.5-3]` children handle-reference sections and `[pds-4.5-2 → pds-4.5-3]` form-less field types (`session-026.md`), due to be closed by pds-4.5-3's documentation step;
- `[pds-4.5-2 → pds-review-full]` field-level sub-object keys and form-handle-named or dotted keys (`session-026.md`);
- the notes `reviews/phase-4.5-re-review.md` Appendix D re-carries: `[pds-4-review → pds-review-full]` (svgPath), the Phase 5 and Phase 6 notes, and `[ms-6-2]`.

Run the sweep yourself and record each note's disposition as found.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Under `### Sign-off points for the human-decision gate`, record:

- **AVL:** no assumption validates in sub-phase 4.5. Confirm no row was flipped.
- **Form-less fields and handle-reference children in the UI:** state what the author sees for each after pds-4.5-3 (a card, an Inactive Fields entry, or nothing), and whether the docs say so accurately.

Save the report to the output path above.
