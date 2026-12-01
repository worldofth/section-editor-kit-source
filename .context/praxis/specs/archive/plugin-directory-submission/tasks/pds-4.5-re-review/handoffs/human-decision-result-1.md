# Human Decision Result 1: pds-4.5-re-review

Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review.md` (recommendation REQUEST_CHANGES; previous M1/L1/L2/L3 all RESOLVED; new M1 Medium pre-existing, L1, L2).

Maker's words (verbatim):

> code fix all
> lessons and templates approve

## Decision 1: Code Findings

**Decision: REQUEST_CHANGES — fix all** (M1, L1, L2).

M1 route: the maker did not name a route. The orchestrator records **route (b), fix in code now** via the Task Creation Path as `pds-4.5-3`, on these grounds: "fix all" means fixing, not documenting; the reviewer leans (b); and it matches the maker's ruling on the identical question at pds-4.5-review (where "code fix all" was read as (b) and stated back without objection). Both halves are in scope:

- **PHP:** `ConfigTransformer::transformFieldEntryToConfig()` treats an entry with no `values` and a `lostValues` map (the client's lost-value stub for a form-less field type: `auto-uuid`, `migration-path`, `section-picker`, and any other type with no editor form) as a stub — its type is the entry `handle`, its values are its `lostValues` — so `handle`, `type`, `label` and every key survive a mounted save. Extend the schema guard (`ConfigTransformerTest.php:2366` `if (isset($forms[$formType]))`) so form-less types also run the real lost-stub round trip.
- **Client:** `reconcileFields()`'s children branch (`src/lib/sectionsDataLayer.ts:270`) keeps handle-reference items (`{_id, sectionHandle}`) instead of dropping them, so a children field's `sections: [hero]` list survives a mounted save.
- Apply the approved template Rec 1 (entry-class enumeration + real-client probe method) to the pds-4.5-3 task context. Phase 5 waits on pds-4.5-3 and a further re-review (or extension of this one, per the Task Creation Path precedent set at pds-4.5-review).

Fix inline:

- **L1:** extend the field-level exception sentence in `docs-site/src/content/docs/defining-sections/config-editor.mdx:59-62` with the editor marker names (`id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath`) and the `{}` → `[]` empty-map behaviour. Word it so it stays true after pds-4.5-3 (or leave form-less/handle-reference wording to pds-4.5-3). Run the four docs-site gates.
- **L2:** `session-026.md:38` → "(nested repo, committed as docs-site `07527e1`)"; add one sentence to session-026's Live check paragraph recording that the before/after PNGs are byte-identical (sha256 `67bbaffb…`) and why, or that one reference is a duplicate.
- Update session-026's coordination notes 3 and 4 (`[pds-4.5-2 → pds-review-full]` form-less types / children handle-reference) to route to `pds-4.5-3`, with the re-review's probe evidence replacing "code trace not run".

### Sign-off points

The orchestrator stated it would record these as accepted/confirmed unless the maker said otherwise; the maker did not object.

- **AVL:** accepted — no assumption validates in sub-phase 4.5; no row flipped.
- **Field-level orphans in the UI:** accepted as described (Inactive Fields accordion inside each field card; no collapsed-card indicator).
- **D1 (pds-4.5-2: shortcode `placeholder` and section-picker `sections` carried both ways):** **confirmed as maker-approved.** `pre_approved: false` and `budget_counted: true` stay.

## Decision 2: Lessons

- Sharpen `lossless-transform-boundaries-pass-unknown-keys-through` (entry-class enumeration, real-client mounted payloads, guard blind spots) and raise weight 2 → 3: **Approve**.
- Sharpen `capture-evidence-verified-not-re-run-for-asset-gates` (hash-compare before/after captures; explain or reduce byte-identical files), no weight change: **Approve**.

## Decision 3: Template Catalogue

- **Rec 1** (`templates/review/review-fix.md` § Data-loss tasks — entry classes + real-client probe method): **Approve**.
- **Rec 2** (`templates/documentation/standard.md` § Step 1 — never record a nested-repo edit as "uncommitted"): **Approve**.
- **Rec 3** (`templates/generator/general.md` § Shell (zsh) hazards — run `npm run type-check` right after writing a `.ts`/`.tsx` test): **Approve**.

## Routing

Decision 1 is REQUEST_CHANGES → run the **review-fix** step (L1, L2 inline; Task Creation Path for M1(b) as `pds-4.5-3` plus its re-review; approved lessons and templates applied inline). The documentation step runs afterwards.
