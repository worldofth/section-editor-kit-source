# Human Decision Result 1: pds-4.5-re-review-2

Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review-2.md` (recommendation APPROVE with one Low docs fix; all prior findings RESOLVED).

Maker's words (verbatim):

> code fix all
> lessons and templates approve

## Decision 1: Code Findings

**Decision: REQUEST_CHANGES — fix all** (L1, the only finding).

- **L1:** add one sentence to `docs-site/src/content/docs/defining-sections/config-editor.mdx` (the form-less paragraph at `:69-75`) stating that the "Unknown section type" card has no body, so a form-less field's label, handle and unknown keys are kept on save but are not shown in the editor (no Inactive Fields panel for that card) — reconciling it with the field-level Inactive Fields promise at `:54-58`. Run the four docs-site gates. No new task is needed.

### Sign-off points

The orchestrator stated it would record all five as accepted unless the maker said otherwise; the maker did not object.

1. **AVL:** accepted — no assumption validates in sub-phase 4.5; no row flipped.
2. **What the author sees** (red collapsed "Unknown section type: <type>" card, no inputs/Inactive Fields/remove; muted read-only "Referenced section: <handle>" card): accepted as is; no follow-up requested.
3. **D1** (pds-4.5-3, `SaveValidator.tsx`, pre-approved under the in-scope blocker override): maker agreement recorded. Flags unchanged (`pre_approved: true`, `budget_counted: false`).
4. **D2** (pds-4.5-3, `ComponentCard.tsx` + `strings/editor.ts` display guard): **confirmed as maker-approved.** `pre_approved: false`, `budget_counted: true` stay.
5. **Content-editor change** (removed-type children items kept as stubs on save, not deleted; no remove action in the editor): accepted; no follow-up requested.

## Decision 2: Lessons

- Add to `lossless-transform-boundaries-pass-unknown-keys-through` that the save path starts at the client's pre-submit guards (e.g. `SaveValidator`), not at reconcile; weight stays 3: **Approve**.

## Decision 3: Template Catalogue

- **Rec 1** (medium, `templates/review/review-fix.md` § Data-loss tasks — name client pre-submit guards; require a live save that confirms success): **Approve**.
- **Rec 2** (low, `templates/generator/general.md` — confirm `notice=saved` (or file mtime) before reading the file back; take the after-save screenshot on the notice page): **Approve**.
- **Rec 3** (low, `templates/documentation/standard.md` and `templates/review/phase-review.md` — the `=====` separator warning): **Approve**.

## Routing

Decision 1 is REQUEST_CHANGES → run the **review-fix** step (L1 inline; lesson edit and three template recommendations applied inline). No Task Creation Path is needed. The documentation step runs afterwards; with this task passed, Phase 4.5 is complete and `next_task` advances to Phase 5.
