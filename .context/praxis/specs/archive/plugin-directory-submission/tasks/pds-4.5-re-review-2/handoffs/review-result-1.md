# Review Result: pds-4.5-re-review-2 (iteration 1)

```yaml
agent_step: review
task_id: pds-4.5-re-review-2
review_type: phase-review
phase: 4.5
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review-2.md
re_review: true
scope: "monorepo 29f6cb94..HEAD (19cb12a7 [pds-4.5-re-review], cd6d29d5 [pds-4.5-3]); docs-site 07527e1..HEAD (3b88bd5 [pds-4.5-re-review], 5e6a2ef [pds-4.5-3])"
out_of_pipeline_sweep: "empty in both repos (rg exit 1); marketing-site has no commits after 1c50813"
recommendation: APPROVE
recommendation_basis: >-
  M1 is resolved at both boundaries.
  PHP: one stub rule in transformFieldEntryToConfig() (ConfigTransformer.php:413-414); the flat fallback was proven dead and removed.
  Client: the reconcileFields() children branch keeps handle references in place and unmatched items as shared lostSectionStub() stubs (sectionsDataLayer.ts:308, :317).
  Reviewer probe with new seeds, real client (jiti) and real handleSubmission()/readFile():
  8 classes x 5 depths (depth 3 is new) x 3 shapes x 2 editors, 240/240 on the free site and 240/240 on the premium site, all parse-equal, no leaks.
  Cause 3 (the nested drop) was reproduced with the pre-fix client and is fixed down to depth 3.
  PHP reversion on a scratch copy: 10/10 new cases fail.
  The mirror trait equals the client on independent seeds.
  Corpus 45/45 unmounted and 45/45 mounted (mirror).
  All gates green; the free site is at baseline.
review_fix_load: >-
  1 item, ~small.
  L1: config-editor.mdx:69-75 should say that a form-less field's card has no inputs and no Inactive Fields panel, so its label, handle and unknown keys are kept but shown nowhere.
  The paragraph at :54-58 promises an Inactive Fields panel for field-level keys.
  Plus, if approved: 1 lesson sharpening and 3 template edits.
findings:
  critical: 0
  high: 0
  medium: 0
  low: 1
previous_findings:
  M1: RESOLVED   # pds-4.5-3 cd6d29d5; both halves; Appendix A/B
  L1: RESOLVED   # docs-site 3b88bd5; marker list == ENTRY_EDITOR_MARKERS; {} -> []
  L2: RESOLVED   # session-026:38 names 07527e1; :34 explains the byte-identical PNGs
  notes_3_4: RESOLVED   # all 4 token copies (closed: pds-4.5-3)
lesson_recommendations:
  - "Sharpen lossless-transform-boundaries-pass-unknown-keys-through (weight stays 3): the mounted save path starts at the client's submit handler; exercise pre-submit validators (SaveValidator), or run a live save that asserts the success signal. Origin: pds-4.5-3 D1."
template_recommendations:
  - "Rec 1 (medium): review/review-fix.md § Compose Task Folders -> Data-loss tasks: name the client pre-submit guards in the probe domain, and require a live save that asserts notice=saved or the file mtime."
  - "Rec 2 (low): generator/general.md § How to Work (agent-browser paragraph, :257): assert the save success signal before the read-back; take the after-save capture on the notice page."
  - "Rec 3 (low): documentation/standard.md § How to Work and review/phase-review.md § Search-Tool Discipline: add the '=====' separator bullet."
signoff_points:
  avl: "no row targets 4.5; spec.md unchanged in range; accept"
  ui_formless_and_refs: >-
    Form-less field: a red, collapsed 'Unknown section type: <type>' card at every depth, with no body, inputs, Inactive Fields or remove action, naming only the type.
    Handle reference: a muted, read-only 'Referenced section: <handle>' card at every depth.
    Both are saved unchanged.
    The docs are accurate except L1.
    Maker choice: accept the red type-only label, or a follow-up to show the label and handle in a neutral style.
  d1_pds_4_5_3: "SaveValidator; pre_approved true / budget_counted false (blocker override); sound and necessary; record the maker's agreement"
  d2_pds_4_5_3: "ComponentCard + strings/editor.ts; pre_approved false / budget_counted true; reviewer recommends confirming as maker-approved"
  content_editor_change: >-
    A removed-type children item is now kept as a stub, not deleted on save.
    This matches the sections field, and the stub is never rendered.
    It shows as a red card with no remove action.
    Accept (the closure review can then close the [pds-4.5-3 -> pds-review-full] note), or ask for a follow-up (for example a remove action on the no-config card).
coordination_notes: "No flips by this review. [pds-4.5-2 -> pds-4.5-3] closed at all 4 copies (verified). The 2 new [pds-4.5-3 -> pds-review-full] notes and the 17 standing notes are re-carried (c)."
validation: all-green   # make test 844/317, check-pot, type-check, lint, vitest 2260, build free/premium, PW free 25+2skip then premium 33, package:free, check:package exit 1 (placeholder-urls :31 only), --allow-placeholder-urls exit 0, docs 101/0err/43/34
git_commits: none
working_tree: clean (both repos); /tmp/rr2* removed from both containers
```

## Notes for the human-decision step

- APPROVE is recommended. L1 is a one-sentence docs completion that does not touch the save path.
- Present the five sign-off points from the report's `### Sign-off points for the human-decision gate`, in this order:
  1. AVL.
  2. What the author sees for form-less fields and handle references.
  3. pds-4.5-3 D1.
  4. pds-4.5-3 D2.
  5. The content-editor behaviour change.
- Record the record correction: the predecessor's M1 top-level "silent corruption" was in fact a blocked save in the real UI (SaveValidator). The nested and handle-reference cases were silent deletions as stated. It changes no outcome.
