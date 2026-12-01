# Human Decision Result: disc-2-review

- **Spec**: discovery-framework
- **Phase**: 2
- **Decided**: 2026-04-23
- **Source**: live dialogue between orchestrator and human in the main conversation thread
- **Review input**: `handoffs/review-result-1.md` + full report at `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md`

## Decisions

### Gate 1 — Code findings

**APPROVE**

No code findings at any severity. F1 and F2 are decision gates, resolved below.

### Gate 2 — Lessons

**ACCEPT_ALL**

Changes to apply in review-fix:

- Add new lesson (weight 2): `cross-category-schema-parity-via-predecessor-read`
  - Category: process
  - Summary: When sibling tasks produce artefacts that must share a schema across a span of phases, have each successor task's generator runtime-read the immediate predecessor's output (handoff + at least one deliverable file) before drafting. Pattern demonstrated across four sequential Phase 2 tasks with zero schema drift.
- Weight observations (spec-assumption-verification w3, three-layered-portability-discipline w3, two-pass-acceptance-audit w2) — no immediate weight changes; flag two-pass-acceptance-audit for w2→w3 promotion consideration after Phases 3/4 also exercise it.

### Gate 3 — Template catalogue

**ACCEPT_ALL**

Changes to apply in review-fix:

1. Absorb the Acceptance Reasoning enumeration requirement into `.frameworks/praxis/templates/generator/skill-implementation.md` as a first-class subsection, replacing the per-task identical customisation pattern surfaced across disc-2-1/2/3/4.
2. Absorb the Predecessor Output runtime-read pattern into `.frameworks/praxis/templates/generator/skill-implementation.md` as a "when the task depends on a sibling task's output" subsection.

### Gate 4 — Framework count (the 12-vs-13 gate)

**OPTION_A — Keep 13 frameworks. `three-word-brief` and `three-word-brief-voice` remain distinct.**

#### Rationale

Human chose Option A on the grounds of **deliberate contrast and tension**. Keeping positioning-three-words (Category 2: what we stand for) and voice-three-words (Category 4: how we sound) as separate frameworks forces a brand to answer each with its own clarity. A brand whose positioning words are "bold, direct, uncompromising" but whose voice words drift toward "friendly, warm, approachable" has a real inconsistency — the split surface catches it; a merged surface smooths it over. The human accepts the category-straddle cost in exchange for this diagnostic value.

#### F2 resolution — ACCEPT multi-source synthesis

Three-word-brief's Neumeier/Luntz/Handley synthesis is accepted. The documented research steps that ruled out Luhn (scope mismatch, narrative storytelling not brand positioning) and Ze Frank (no retrievable written primary source) stand as the justification. No consolidation demanded.

#### Thin-scaffold acknowledgement for `three-word-brief-voice`

The generator and reviewer both noted that `three-word-brief-voice`'s source base is thinner than the other 12 frameworks: Moran/NN/g is a four-dimensions tone taxonomy bolted onto a three-word shape, and Handley is already cited in Category 2. Under Option A this scaffold is kept as-is. Review-fix adds a note to `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` acknowledging the thin scaffold and recording the deliberate-tension rationale so future retrospectives have the context. Strengthening the voice framework's source base (finding a stronger primary source or reframing around Moran's four-dimensions directly with three-word-synthesis as output rather than frame) is explicitly deferred to a later retrospective round, not blocking Phase 3.

#### Assumption Validation Log A5

Documentation step applies the **Refined** status update to `spec.md`'s Assumption Validation Log entry A5 ("Web-researched seed questions usable with light adaptation"), with the qualification that the assumption holds strongly for frameworks with canonical authors (11 of 13) and more weakly for composite or voice-adjacent frameworks (2 of 13, namely three-word-brief and three-word-brief-voice).

## Review-fix scope summary

Review-fix should apply, in this order:

1. Update `spec.md`: framework count 12 → 13; apply A5 Refined status update with the qualification text.
2. Add a "Deliberate contrast with three-word-brief-voice" note to `.frameworks/discovery/templates/frameworks/three-word-brief.md` (Facilitator notes or new section) explaining why the two frameworks are sibling-distinct rather than merged, pointing at the split-surface diagnostic value.
3. Add a mirrored "Deliberate contrast with three-word-brief" note to `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` AND a "Thin-scaffold acknowledgement" paragraph noting Moran-as-three-words is a bolted frame, Handley already cited in Category 2, and that a future retrospective may strengthen the source base or reframe around Moran's four-dimensions.
4. Author the new lesson file `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` and append its index entry at weight 2, category `process`, incrementing `total_lessons`.
5. Absorb the two template-catalogue promotions into `.frameworks/praxis/templates/generator/skill-implementation.md`:
   a. Acceptance Reasoning enumeration requirement
   b. Predecessor Output runtime-read pattern

No corpus migrations, no deletions, no framework count reduction. All 13 framework directories and framework-definition files remain.

## Next steps

1. Review-fix consumes this handoff as its scope authority and applies the five-item changeset above.
2. Documentation step records outcomes, applies A5 update to spec.md if review-fix didn't (it will), writes progress session, marks disc-2-review `passed` in `tasks/index.yaml`, removes the deviation flags on disc-2-2 and disc-2-4 in the task index or leaves them as historical record per documentation-prompt's convention.
3. Phase 2 boundary crosses once disc-2-review reaches `passed`. Phase 3 (init route and context scaffold) becomes eligible.
