# Task Creation Result — pds-4.5-3

Created by the pds-4.5-re-review review-fix step (Task Creation Path of `templates/review/review-fix.md`) from finding **M1** of `reviews/phase-4.5-re-review.md`, on the maker's decision (`tasks/pds-4.5-re-review/handoffs/human-decision-result-1.md`): REQUEST_CHANGES "code fix all", M1 route **(b)**, fix in code now, both halves, with Phase 5 waiting on it.

## Task overview

A normal (mounted) Save Config corrupts any field whose type has no editor form (`auto-uuid`, `migration-path`, `section-picker`; `global-section` on the free site): the client turns it into a lost-value stub, and the PHP save's flat fallback writes the type name as its `handle` and drops `type`. The same save deletes a children field's handle-reference `sections:` list, because the client's children reconcile matches items by `handle` and a `{_id, sectionHandle}` item has none. pds-4.5-3 fixes both: PHP treats the stub as an entry whose type is its `handle` and whose values are its `lostValues`; the client keeps handle-reference items and keeps other unmatched children items as stubs. Task context: `tasks/pds-4.5-3.md`.

## Why this shape (one task, then a re-review)

- It is task-sized: two production boundaries (PHP transformer, client reconcile), new tests and guard extensions in both languages, two reversion proofs and a live check. That is above the inline-fix threshold.
- It stays in sub-phase 4.5 (the same save path and defect class as pds-4.5-1 and pds-4.5-2), so no new phase number.
- Every sub-phase ends with a review, and pds-4.5-re-review is mid-pipeline (its documentation step runs after this review-fix), so `pds-4.5-re-review-2` closes the sub-phase again after pds-4.5-3. This mirrors the precedent set at pds-4.5-review (pds-4.5-2 then pds-4.5-re-review).
- Dependencies: `pds-4.5-3` ← `pds-4.5-re-review` (the review whose review-fix created it); `pds-4.5-re-review-2` ← `pds-4.5-3`; `pds-5-1` and `pds-review-full` also list `pds-4.5-re-review-2`, so Phase 5 waits transitively on pds-4.5-3.

## Template catalogue patterns referenced

- Base `standard-pipeline.yaml`.
- Generator `generator/general.md`: a PHP transform fix plus a client data-layer fix with PHPUnit and Vitest coverage. Its new zsh-hazard bullet (run `npm run type-check` right after writing a `.ts`/`.tsx` test; pds-4.5-re-review Rec 3, applied in this same review-fix) is cited in the prompt.
- Evaluator `evaluator/prompt.md` (unified), with its fully qualified class and `eval-file` scope note.
- Documentation `documentation/standard.md`, with `deviation.md` if the generator records one. Its new Step 1 rule for nested-repo edits (pds-4.5-re-review Rec 2, applied in this same review-fix) is cited in the prompt.
- **pds-4.5-re-review Rec 1 applied to the task context** (now in `review-fix.md` § Compose Task Folders → "Data-loss tasks"): the probe domain enumerates the client's entry classes (form-less, handle-reference, mixed, form-matched control) as well as depth, payload shape and editor; the mounted payloads come from the real client code via `jiti`; the guards that skip a class are named (the schema guard's `isset($forms[...])`, the PHP mirror's loud failure on a form-less entry and its children drop).

## Authoring-time probe (beyond the review's table)

Applying Rec 1 at task creation, I ran the real `reconcileSections()` via `jiti` (session scratchpad, field-type YAMLs as `sectionLists.fieldTypes`) on three entries as `configToEditor()` delivers them:

- a top-level `auto-uuid` entry became a stub `{handle: 'auto-uuid', lostValues: {label, handle}}` (as the review found);
- a `repeater` entry whose `fields` held a `text` and an `auto-uuid` entry came back with `fields: [text]` only: the nested form-less field is **dropped outright**, not stubbed, because nested field lists are `type: children` form fields with `sections: "fieldTypes"` and go through the same children branch;
- a `children` entry with `childrenSections: [{_id, sectionHandle: 'sek-hero'}]` came back with `childrenSections: []` (as the review found).

The second result is the M1 defect at nested depth, which the review's top-level seeds did not reach. The task context records it as cause 3 and probe C3, reproduce-first, and the generator's children-branch fix covers it (keep unmatched items as stubs, sharing `reconcileSections()`'s code). If it does not reproduce, the generator records that and drops that part.

## Validations rationale

`[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`. The fix touches the PHP save transform and the client reconcile. `browser` maps to the live save check and both Playwright projects, run one after the other. `check-pot` guards any new `__()` string. The docs gates run only if the generator edits `config-editor.mdx`. The packaging gates (`package:free`, `check:package`) run in `pds-4.5-re-review-2`, as pds-4.5-re-review ran them after pds-4.5-2.

## Prompt design choices

- The outcome is the maker's: the PHP stub rule and the client handle-reference rule, both at every depth.
- The flat fallback's fate is the generator's to decide and record (replace if nothing real posts a `type`-keyed entry; otherwise narrow it with the caller named), so lesson `refactors-replace` holds without guessing.
- `preserveLostValues === false` (content editing) behaviour of the children branch is the generator's to decide, state and test, with every caller checked.
- No authoring UI for these items: keeping the data is the requirement; the generator records what the author sees.

Models: generator opus, evaluator sonnet, documentation sonnet (it closes both `[pds-4.5-2 → pds-4.5-3]` notes at every copy).

## Concerns and risks

- **Content editing.** `reconcileFields()` also serves the content editor. A change to the children branch must not keep junk items there; the generator checks every caller and states the `preserveLostValues === false` rule.
- **UI.** Kept handle-reference items and nested stubs have never reached `ChildrenField` after a reconcile; a minimal guard may be needed so the card does not crash.
- **Phase 5 delay.** Accepted by the maker.
