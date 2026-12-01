## Session 15 - 2026-09-02T00:00:00Z DEVIATION SESSION

### Task: skt-4-1 - Formalize the twelve-section vocabulary + demo content (block 12 reworked, no global-section)
**Status**: passed
**Complexity**: 2hr

### What was done

The documentation step audited the generator's canonical vocabulary deliverable (`fieldwork-vocabulary.md`) and the evaluator's comprehensive verification. The generator authored a complete twelve-section field vocabulary document at `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`, with full data-shape provenance traced to kitchen-sink.blade.php and five live React field-component sources. Each of the twelve blocks (Hero, Feature highlights, Media/showreel, Testimonial, Team, Pricing, Job listing, Event, Tabbed details/FAQ, Related articles, Find us, Reusable callout) carries: section label, `handle`, `templatePath` (Blade dotted form plus classic `.php` mapping), a fields table (handle/type/stored shape/rendered output), and concrete Fieldwork demo content structured to each field's shape. A closing Coverage summary records 35 non-`password`, non-`global-section` field types, and a Data-shape provenance ledger closes the doc, naming the exact source for every field type's stored shape.

The generator reported one pre-approved deviation (block-12 `global-section` removal) and one discovered inconsistency (the 35 vs. 36 field-type count discrepancy in content-hierarchy.md's trailing comment vs. the doc's own enumeration).

The evaluator verified structural correctness (all twelve blocks present with no gaps), data-shape fidelity against kitchen-sink.blade.php and spec.md Data Models (eleven pinned compound shapes verified byte-for-byte), field-to-section mapping against content-hierarchy.md's per-block prose, and qualitative review covering the block-12 rework honesty, the count discrepancy transparency, demo-content grounding, usability for Phase 5/6, and provenance discipline.

No mechanical validation gates (typecheck/lint/test/build) apply to this markdown-only task; evaluator status is `overall: passed`.

### Deviations from Plan

**Expected approach:**
The plan noted that block 12 held four fields (`global-section`, `sections`, `shortcode`, `link`). The task's instruction was to author a canonical vocabulary documenting the twelve-section showcase field set, explicitly excluding `global-section` as premium infrastructure (custom DB table, seven REST routes, repository; the free `ConfigLoader` rejects nested `global-section`). The expected deliverable was documentation with the three-field set (`sections` + `shortcode` + `link`) named transparently.

**Reality required:**
The generator authored block 12 exactly as planned, documenting the three-field rework and flagging the `global-section` exclusion explicitly in the task's Deviations section under "pre-approved (assumption A8)". The deviation was not a runtime change — the generator followed the plan correctly. The documentation step recorded this as an explicit deviation entry with `pre_approved: true` and `budget_counted: false`, per Step 4 of the deviation.md template: the deviation is pre-approved design discipline (A8 is a low-confidence planning assumption tested empirically in Phase 5), documented audit trail, and not a budget-counted runtime divergence.

**Why the deviation:**
The prompt's instruction to the generator explicitly stated "block 12 reworked to drop `global-section` (a design decision advancing spec assumption A8)" as a known plan-time adjustment. Recording this as a deviation entry makes the audit trail explicit: A8 is formalized on paper (block 12 field set documented with three fields), and its empirical test is Phase 5 (browser-built against pinned design). The entry marks the formalization step and defers the empirical validation to Phase 5, per the spec's own Epistemic Humility section ("Whether removing `global-section` forces a redesign of block 12, or the remaining `sections` + `shortcode` + `link` set holds" — answered on paper here, tested live in Phase 5).

**What assumption was wrong:**
No assumption was wrong. A8 is a low-confidence assumption that was confirmed at plan time to be in scope as a "rework to drop `global-section`" (phrased explicitly in the task's own title). The generator implemented it correctly; the documentation step recorded it per template discipline.

**What this teaches us:**
Pre-approved design decisions scoped into task briefs need explicit deviation recording to make the audit trail clear. The deviation entry with `pre_approved: true` and `budget_counted: false` is the canonical shape for plan-time adjustments that ship with clean evidence but deferred empirical validation. Recording it this way preserves the distinction: formalized on paper (Phase 4), tested live (Phase 5), with the transition recorded greppably in the progress session.

**Impact on remaining tasks:**
The vocabulary doc is the shared source of truth that Phase 5 (skt-5-*) and Phase 6 (skt-6-*) section templates consume. The three-field block-12 set is now formally documented, and both template-authoring phases can thread it directly. No plan changes required; Phase 5's browser-test of block 12 against `Callout.astro`'s pinned design is the empirical validation gate for A8.

### Disposition Shifts

**Reinforced patterns:**
- Pre-approved plan-time adjustments are correctly recorded as deviations with `pre_approved: true` and `budget_counted: false`, making the audit trail explicit without inflating the deviation budget.
- Markdown-only deliverables evaluated at the structural and qualitative level (no typecheck/lint/test gates) are verifiable through manual read-through of shape consistency and source provenance.

**Challenged patterns:**
None. The generator followed instructions; the evaluator confirmed fidelity.

**New patterns emerged:**
- Resolved a discovered inconsistency in content-hierarchy.md's trailing "Field-output coverage" HTML comment (internally inconsistent against the file's own per-block prose in multiple places). The vocabulary doc correctly followed the authoritative per-block prose; the trailing comment is stale. This is a pre-existing defect in content-hierarchy.md (not a gap introduced by this task), but it merits a follow-up coordination note for Phase 5/6 readers so they are not misled.

### Validations

- Type-check: not-applicable (markdown-only)
- Lint: not-applicable (markdown-only)
- Tests: not-applicable (markdown-only)
- Build: not-applicable (markdown-only)

### Assumption Log Audit

The spec's Assumption Validation Log contains A8: "Block 12 holds with `global-section` removed (sections + shortcode + link)". Prior status was "Assumed (low)"; no prior validation.

**A8 Status Update**: Recording as **partially advanced** (not Confirmed). The reworked field set is now formally documented in the vocabulary doc with the three-field set (`sections`, `shortcode`, `link`) pinned transparently and the `global-section` exclusion explicitly named and rationed (premium infrastructure, `ConfigLoader` rejection of nested `global-section`). This advances the assumption from "Assumed" to "Pending" with grounded paper evidence. However, A8's true test — whether block 12 renders convincingly against `Callout.astro`'s pinned design without `global-section` — is a live-browser question for Phase 5. Recording the status as **Pending with partial evidence** (rather than jumping to Confirmed) preserves the distinction: the field set is formalized and documented; its visual viability is deferred to Phase 5's browser test.

**Updated Row**:
- **ID**: A8
- **Assumption**: Block 12 holds with `global-section` removed (sections + shortcode + link)
- **Initial Status**: Assumed (low)
- **Current Status**: Pending
- **Validated When**: Phase 4 (skt-4-1) — partial
- **Validation Method**: Canonical vocabulary document (.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md) formally documents block 12 with three-field set (sections + shortcode + link) and explicit `global-section` exclusion; field shapes verified against kitchen-sink.blade.php and live React sources.
- **Outcome**: Block 12's field set is formalized on paper with the three-field configuration; visual rendering viability against `Callout.astro` is tested empirically in Phase 5, not overclaimed on paper evidence.

The AVL row for A8 was edited in spec.md per Step 3a of the deviation.md template.

### Lessons Applied

The task's `lessons` array is empty — no lessons were prescribed for this task. No lesson-specific discipline was load-bearing beyond general good-practice auditing (verifying research outputs against direct source reads before trusting load-bearing shape claims).

### Coordination Notes

The evaluator flagged a non-blocking qualitative observation: content-hierarchy.md's trailing "Field-output coverage" HTML comment (lines 151-159) is stale/internally inconsistent against its own per-block prose in several places (e.g., date/time types attributed to block 5/Team instead of block 8/Event; `children` attributed to block 3 instead of block 5). This is a pre-existing defect in content-hierarchy.md (not introduced by this task's vocabulary doc, which correctly followed the authoritative per-block prose). The evaluator suggested a follow-up task to correct or remove the stale comment now that fieldwork-vocabulary.md supersedes it as the canonical field-to-block reference.

This is a coordination note (out-of-scope for this task, but relevant to Phase 5/6 readers), not a deviation. No `COORDINATION-NOTE (open):` marker is warranted per Step 3b of deviation.md, as this is an existing code-quality observation rather than a deferred out-of-scope finding this task discovered and must carry forward.

### Next action

- Phase 4 proceeds to skt-4-2 (repoint build-icons.mjs to Tabler outline icons).
- The vocabulary doc is now canonical for Phase 5 (Sage/Blade starter kit) and Phase 6 (Classic PHP starter kit) template authoring.
- Phase 5 will be the empirical test of A8 (live browser rendering of block 12 against `Callout.astro`).
