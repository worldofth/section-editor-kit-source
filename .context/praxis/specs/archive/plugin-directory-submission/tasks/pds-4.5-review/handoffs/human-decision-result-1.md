# Human Decision Result 1: pds-4.5-review

Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-review.md` (recommendation APPROVE with 4 review-fix items; M1 a scope decision between (a) document + re-route and (b) a new fix task).

## Decision 1: Code Findings

Maker's words (verbatim): "code fix all"

**Decision: REQUEST_CHANGES — fix all** (M1, L1, L2, L3).

M1 route: the orchestrator asked which route "fix all" means for M1 and stated its reading — **(b), fix in code now** via review-fix's Task Creation Path as `pds-4.5-2` (field-level unknown keys preserved on save, recursively through nested fields; write back only each content entry's `lostValues`, never unconsumed field-form values, so editor-only handles such as `showWhenField`/`showWhenValue`/`minLengthValue`/adornment-tab values do not leak into YAML), with Phase 5 waiting on it — and invited the maker to say "(a)" instead. The maker's next reply ("approve all") did not choose (a), so **M1 = (b)** stands.

- **M1 (b):** create `pds-4.5-2` (Task Creation Path). Register it in `tasks/index.yaml`, add it to `pds-4.5-review`'s dependency chain as the review-fix's task, and make `pds-5-1` wait on it (pds-5-1 already depends on `pds-4.5-review`; ensure the Phase 4.5 boundary is not crossed until pds-4.5-2 passes — a `pds-4.5-2` re-review or the existing phase gate, per the Task Creation Path's precedent). Flip the coordination note `[pds-4.5-1 → pds-4.5-review]` (`session-024.md:53`) to route to `pds-4.5-2`.
- **L1:** fix `docs-site/src/content/docs/defining-sections/config-editor.mdx:46-49` so it no longer overpromises. State the cases that remain dropped (empty list/map values; keys named `content` or `_filePath`). Field-level keys: since M1 goes route (b), word the page so it is true *now* and does not need rewriting when pds-4.5-2 lands (or leave the field-level sentence for pds-4.5-2 to add). Run the four docs-site gates.
- **L2:** correct the comment at `ConfigTransformer.php:182-183` (use the post type's `sections:` as the example) and rename `ConfigTransformerTest::test_configToEditor_passes_a_section_only_key_through_on_a_post_type` (line 1783) to name a post-type schema key, with a matching inline comment. No behaviour change.
- **L3:** `session-024.md:39` → "(nested repo, committed as docs-site `41e9cb4`)".

### Sign-off points

The orchestrator stated it would record both as accepted unless the maker said otherwise; the maker did not object.

- **AVL:** accepted — no assumption validates in sub-phase 4.5; no row flipped.
- **Image field:** accepted — keep the section-editor `Image` text field added by pds-4.5-1.

## Decision 2: Lessons

Maker's words (verbatim): "approve all"

- **New lesson `lossless-transform-boundaries-pass-unknown-keys-through`** (weight 2, category architecture): **Approve** as written in Section 2.

## Decision 3: Template Catalogue

Maker's words (verbatim): "approve all"

- **Rec 1** (`templates/review/review-fix.md` § Task Creation Path → Compose Task Folders — data-loss task contexts must probe load + save, every payload shape, top level and nested): **Approve**. Apply it to the `pds-4.5-2` task context being composed in this same review-fix.
- **Rec 2** (`templates/evaluator/prompt.md` § Error Capture — name the fully qualified PHP class for `wp eval` probes; point at `commands.json` → `wp-eval-bootstrap-globals`; `wp eval-file` scoping note): **Approve**.
- **Rec 3** (`templates/review/phase-review.md` § Context Loading Procedure item 9 — superseded re-carried note copies dispositioned once against the newest copy): **Approve**.

## Routing

Decision 1 is REQUEST_CHANGES → run the **review-fix** step (code fixes L1–L3, Task Creation Path for M1(b), and the approved lesson + three template recommendations applied inline). The documentation step runs afterwards.
