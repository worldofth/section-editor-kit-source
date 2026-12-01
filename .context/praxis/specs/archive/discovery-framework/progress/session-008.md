## Session 8 - 2026-04-23T21:00:00Z

### Task: disc-2-review - Phase 2 review
**Status**: passed
**Complexity**: 1hr
**Type**: review-fix

### Summary

Phase 2 of discovery-framework successfully completed with an **APPROVE + OPTION_A** verdict. The review confirmed that the 13-framework seed question corpus (85 question files across four categories) is structurally sound, disciplined in source citation, and ready for Phase 3. No code-level findings were raised. Two decision gates (framework-count and multi-source synthesis acceptance) were resolved by the human-decision step, requiring minimal review-fix remediation limited to spec.md updates, two framework-definition notes, one new lesson, and two template-catalogue promotions. Phase 2 boundary has now crossed — Phase 3 (init route and context scaffold) is eligible.

### Review findings

| Severity | Count | Status | Details |
|---|---|---|---|
| Critical | 0 | — | None |
| High | 0 | — | None |
| Medium | 0 | — | None |
| Low | 2 | Resolved | **F1 (decision-gate)**: Framework-count decision pending. Resolved OPTION_A (keep 13 frameworks; `three-word-brief` and `three-word-brief-voice` remain distinct). **F2 (decision-gate)**: Multi-source synthesis acceptance for `three-word-brief` (Neumeier/Luntz/Handley). Resolved ACCEPT with documented research ruling out Matthew Luhn (scope mismatch) and Ze Frank (no retrievable primary source). |
| Observation | 1 | Confirmed | Phase 2 review's portability grep confirmed zero project-identifier leakage across ~98 files and 13 framework definitions. Four matches all "Peter Docker" (co-author surname on Sinek/Mead/Docker's "Find Your Why"), same false positive documented in disc-2-1 Deviations. |

**Severity tally**: 0 Critical, 0 High, 0 Medium, 2 Low (both decision gates, no correctness defects).

### Human decisions

The human-decision step resolved four gates in sequence:

**Gate 1 — Code findings**: **APPROVE**. No code-level findings at any severity. F1 and F2 are decision gates, not correctness defects, resolved below.

**Gate 2 — Lessons**: **ACCEPT_ALL**. Changes applied in review-fix:
- Add new lesson (weight 2, category process): `cross-category-schema-parity-via-predecessor-read` — when sibling tasks produce artefacts that must share a schema across phases, each successor task's generator runtime-reads the immediate predecessor's output (handoff + at least one deliverable file) before drafting. Pattern demonstrated across four sequential Phase 2 tasks (disc-2-1 through disc-2-4) with zero schema drift.
- Weight observations (no immediate changes): `spec-assumption-verification` (w3, held at corpus scale), `three-layered-portability-discipline` (w3, held at corpus scale with zero violations), `two-pass-acceptance-audit` (w2, earned its weight by catching "Peter Docker" false positive and "JTBD community" phrase).

**Gate 3 — Template catalogue**: **ACCEPT_ALL**. Changes applied in review-fix:
1. **Acceptance Reasoning enumeration** — promote per-task identical customisation into `.context/praxis/templates/generator/skill-implementation.md` as a first-class subsection describing the two-pass audit structure and the three-part claim shape (criterion + location + exact-state-on-disk).
2. **Predecessor Output runtime-read pattern** — promote per-task identical customisation into `.context/praxis/templates/generator/skill-implementation.md` as a broader first-class subsection covering both schema-mirroring and consumer-of-predecessor relationships, with three-step runtime-read protocol and conflict-resolution rules.

**Gate 4 — Framework count (phase-2-specific)**: **OPTION_A**. Keep 13 frameworks; `three-word-brief` (Category 2: what we stand for) and `three-word-brief-voice` (Category 4: how we sound) remain distinct for deliberate contrast and diagnostic value. A brand with inconsistent positioning-voice (e.g., "bold, direct, uncompromising" positioning but "friendly, warm, approachable" voice) has a real tension the split surface catches; a merged surface smooths it over. Review-fix adds a "Deliberate contrast" note to both framework definitions explaining this rationale so future retrospectives have the context. The thin-scaffold acknowledgement added to `three-word-brief-voice.md` records that Moran's four-dimensions taxonomy is bolted onto a three-word shape (not a canonical three-word practice), Handley is already cited in Category 2, and strengthening the source base is deferred to a later retrospective round per the Thin-scaffold acknowledgement subsection.

**Assumption A5 status update**: **Refined**. The review's validation audit across 13 frameworks and ~85 question files confirmed that web-researched seed questions are usable with light adaptation for frameworks with strong canonical authors (11 of 13), but thinner for composite or voice-adjacent frameworks (2 of 13). This qualification was applied to `spec.md`'s Assumption Validation Log with the refined status, today's date (2026-04-23), Phase 2 corpus authoring as the validation method, and the outcome text captured directly from the human-decision handoff.

### Remediation applied

Review-fix executed five-item changeset per human-decision scope authority:

**1. spec.md — framework count 12 → 13 and A5 Refined status**

Five "12 frameworks" references updated to "13 frameworks" (lines 15, 60, 61, 70, 76, 108 in spec.md). A5 row in Assumption Validation Log (line 39) updated from initial "Assumed (medium confidence) | Pending | - | - | -" to Refined status with 2026-04-23 validation date, Phase 2 corpus authoring validation method, and the qualification outcome text. Verification: `rg "12 frameworks" .context/praxis/specs/discovery-framework/spec.md` returned zero matches after remediation.

**2. three-word-brief.md — Deliberate contrast note**

New subsection `### Deliberate contrast with three-word-brief-voice` added at the end of `## Facilitator notes` (after the existing dunford-positioning distinction paragraph). Explains why `three-word-brief` is sibling-distinct from `three-word-brief-voice` rather than merged: the split-surface diagnostic value — positioning words (what the brand IS) and voice words (how the brand SOUNDS) answered on separate surfaces so inconsistencies become visible. Instructs facilitators to preserve the separation and treat consistency-or-tension between the two answers as its own discovery output.

**3. three-word-brief-voice.md — Mirrored contrast note + Thin-scaffold acknowledgement**

Two new subsections added at the end of `## Facilitator notes`:
- `### Deliberate contrast with three-word-brief` — mirrors the rationale added to three-word-brief.md with the split-surface diagnostic framing.
- `### Thin-scaffold acknowledgement` — records three points of scaffold honesty: (a) Moran's "Four Dimensions of Tone of Voice" is a four-dimensions taxonomy bolted onto a three-word shape, not a canonical three-word practice; (b) Ann Handley's voice-adjective method is already cited for `three-word-brief` in Category 2, so re-citation here is legitimate but not unique; (c) a future retrospective may strengthen the source base by finding a canonical three-voice-words author or reframing around Moran's four-dimensions directly with three-word synthesis as output. Under v1, the three-word shape is preserved for parity with three-word-brief and for split-surface diagnostic value; strengthening is explicitly deferred, not blocking.

**4. New lesson file + index entry**

New file `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` (follows lesson-detail template):
- **What we learned**: Runtime-read the predecessor's handoff and at least one representative deliverable file before drafting sibling-shape output. Anchors schema to predecessor reality, not specification.
- **Origin story**: Phase 2 of discovery-framework (disc-2-1 through disc-2-4) — four sequential category tasks produced 13 framework-definition files and ~85 question detail files with zero schema drift; phase-2 review confirmed four-way parity by spot-comparing one `index.yaml` per category.
- **When it applies**: sequential parallel-shape tasks in a phase, multi-phase extension of an artefact set, corpus-authoring where schema is the contract, audit-for-parity contexts.
- **Counter-examples**: first-of-its-kind tasks, genuinely divergent artefacts, specification-as-ground-truth contracts, very small phases where static context suffices.
- **Validation**: earned weight 2 in Phase 2 across four sequential tasks; complementary to `handoff-runtime-read` lesson and paired with it under discipline "predecessor's handoff is authoritative over the task prompt's description; read it at runtime."

`.context/praxis/lessons/index.yaml`: `total_lessons: 25` → `total_lessons: 26`. New entry appended:
```yaml
  - id: cross-category-schema-parity-via-predecessor-read
    weight: 2
    category: process
    summary: "When sibling tasks produce artefacts that must share a schema across a span of phases, have each successor task's generator runtime-read the immediate predecessor's output (handoff + at least one deliverable file) before drafting."
    file: cross-category-schema-parity-via-predecessor-read.md
```

**5. skill-implementation.md — Acceptance Reasoning + Predecessor Output promotions**

`.context/praxis/templates/generator/skill-implementation.md` received two new first-class subsections appended after "How to Work" section, before "Boundaries" section:

- **`### Acceptance Reasoning Enumeration`**: Promotes per-task customisation surfaced identically across disc-2-1/2/3/4. Describes when the pattern applies (acceptance-criteria and/or two-pass-acceptance-audit lessons, or any acceptance-driven evaluator audit), the two-pass audit structure, and the three-part claim shape (criterion + location + exact-state-on-disk). Provides workable bullet-cluster shape for corpus-authoring tasks: `total_<thing>` field vs on-disk file count, every coverage lens appears as a `lens:` field with question IDs cited, every index entry has corresponding detail file, every detail file carries cross-cutting required fields as enumerable claims.

- **`### Predecessor Output Runtime-Read Pattern`**: Promotes per-task customisation surfaced identically across disc-2-2/3/4. Describes when the pattern applies (task depends on sibling task's output), the three-step runtime-read protocol (read latest passed `generator-result-N.md`, `ls` the output directory, read at least one representative deliverable file), conflict-resolution rules (latest predecessor wins when multiple predecessors diverge; predecessor's actual output wins over specification's ideal shape), fail-closed behaviour (stop and flag if predecessor handoff is missing), and relationship to sibling lessons (`handoff-runtime-read` and the new `cross-category-schema-parity-via-predecessor-read`).

Note on template path: the human-decision handoff referenced `.frameworks/praxis/templates/generator/skill-implementation.md`; the actual canonical location is `.context/praxis/templates/generator/` (the `.frameworks/praxis/templates/` path does not exist in this repo — `.frameworks/praxis/` holds routes, references, diagrams, docs, scripts only). Applied at the correct location loaded by `create-next-task`, `create-plan`, and `create-tasks` skills.

Pre-existing "Pre-authoring Checks > Predecessor-output runtime-read" subsection left intact as a secondary signpost for task authors; the two do not conflict. Future cleanup may consolidate if desired.

### Phase 2 corpus summary

**Total frameworks authored**: 13 across four categories (Identity & Direction: 4; Positioning & Differentiation: 3; Audience & Customer: 3; Messaging & Communication: 3). Option A chosen, so no framework count reduction from the planned 13.

**Total question files authored**: 85 across four categories (26 + 19 + 20 + 20 in Categories 1/2/3/4). All files follow identical section structure (Purpose, Expectation, optional Deployment hints, History, no YAML frontmatter). All `total_questions` values in per-framework `index.yaml` files match on-disk file counts.

**Per-framework under-delivery**: None. Review's spot-check and generation logs confirm all 13 frameworks have sufficient questions within the 4–7 per-lens target range. The two frameworks flagged in the plan as thin-source-base risks (`three-word-brief` and `three-word-brief-voice`) were evaluated in detail:
- **three-word-brief**: 5 questions authored (within range). Multi-source synthesis (Neumeier/Luntz/Handley) documented with research steps ruling out Matthew Luhn (scope mismatch) and Ze Frank (no retrievable primary source). Synthesis accepted by human-decision.
- **three-word-brief-voice**: 4 questions authored (within range). Source base thinner: Moran's four-dimensions taxonomy bolted onto three-word shape, Handley already cited in Category 2. Thin-scaffold acknowledgement added to framework definition; strengthening deferred to future retrospective.

**Coverage parity**: All 52 lenses across 13 frameworks have at least one question (zero empty lenses). Four-way schema parity confirmed by reviewer spot-comparing one `index.yaml` per category (ikigai, dunford-positioning, empathy-map, storybrand) — identical top-level fields, identical weight_scale literal, correct framework_category per category.

### Portability discipline signal

**Phase 2 layer-3 grep result**: Four matches across the entire corpus, all "Peter Docker" (co-author surname on Sinek/Mead/Docker's "Find Your Why"). Zero true project-identifier leakage across ~98 files (13 framework definitions, 85 question files, 13 per-framework `index.yaml` files). The "Peter Docker" matches were documented as a false positive in disc-2-1's Deviations section and confirmed again by the phase-2 reviewer.

**Portability track record**: Phase 1 (disc-1-1, disc-1-2) + Phase 2 (disc-2-1 through disc-2-4) demonstrates clean application of three-layered-portability-discipline across two framework types with zero violations. The lesson's weight 3 status (established) reflects this dual-phase validation. Weight 4 (core) requires application in a fundamentally different framework type (not "same framework, larger surface"), so no further promotion expected from Phase 2 alone. The evidence is strong but still spans the same framework genus; Phase 3+ will provide validation across architecture-layer tasks (routes, skills, orchestrator) which operate at a different granularity than scaffold/corpus tasks.

### Source-citation discipline signal

**Generic-attribution grep**: Zero matches across the entire Phase 2 corpus. One historical violation ("JTBD community" in `jtbd-statement-draft.md`'s Purpose section) was caught by disc-2-2's evaluator iteration 1 and fixed cleanly in iteration 2 (file also renamed to `draft-the-jtbd-statement.md`).

**Spot-check sweep**: 32 aggregated source-citation spot-checks across four evaluator handoffs (8 + 6 + 9 + 9), zero implausible citations. Reviewers confirmed specific authors (Neumeier, Luntz, Handley, Moran, Dunford, Brown, Osterwalder, Adler-Bell, Cialdini, Ariely, Pink, Grant, McGonigal, and others) all traced to specific published works with page or section references where applicable.

**Acceptance Reasoning quality**: Evaluators provided substantive two-pass audit Acceptance Reasoning sections across all four implementation tasks, demonstrating that the per-task customisation (and now promoted template section) for enumerable-claims discipline is working. The "two-pass-acceptance-audit" lesson earned its weight in Phase 2 — Pass 2 reading caught the "Peter Docker" false positive and the "JTBD community" phrase that Pass 1 alone would have accepted. Flag for weight 2 → 3 promotion consideration after Phases 3/4 also exercise it.

**Assumption A5 (source-citation)**: The refinement that web research produces usable seeds with light adaptation for canonical-author frameworks but thinner for composite frameworks reflects this discipline signal. `spec-assumption-verification` (weight 3) held at corpus scale across 12 implementation tasks and ~85 question files with zero fabrication or generic attribution. No further weight signal expected from Phase 2 alone; consistent multi-source discipline across 12-13 frameworks suggests weight 4 (core) eligibility, but that is a full-spec-review decision spanning both Phase 2 and other phases.

### Framework-Count decision record

**Decision**: OPTION_A (keep 13 frameworks). Voted by human per rationale of deliberate contrast and diagnostic value.

**Remediation applied**: No corpus migrations, no deletions, no framework-count reduction. All 13 framework directories and framework-definition files remain intact. Review-fix added contextual notes to three-word-brief.md and three-word-brief-voice.md explaining the deliberate-tension rationale and the thin-scaffold acknowledgement; these notes do not alter the corpus schema or question count.

**Current framework count**: 13 frameworks across four categories, unchanged from Phase 2 plan.

**Decision rationale summary**: Positioning-three-words (Category 2: what we stand for) and voice-three-words (Category 4: how we sound) answer on separate surfaces, forcing a brand to declare clarity on each. A brand whose positioning words are "bold, direct, uncompromising" but whose voice drifts toward "friendly, warm, approachable" has a real inconsistency — the split surface catches it; a merged surface smooths it over. The human accepts the category-straddle cost (that the two frameworks are siblings rather than siblings-within-a-supercategory) in exchange for this diagnostic value. The reviewer endorsed Option B (merge) on source-fidelity grounds (Handley treats three-word practice as one unified exercise), but the human's deliberate-contrast rationale is equally valid and was chosen.

**Evidence source**: disc-2-4's Framework-Count Recommendation (generator step output) noted this tension and recommended Option B; the review step's second-opinion endorsed Option B; the human-decision step chose Option A with explicit deliberate-contrast rationale.

### Assumption Validation Log update

**A5 ("Web-researched seed questions usable with light adaptation") status update**: **Refined**

- **Validated When**: 2026-04-23
- **Validation Method**: Phase 2 corpus authoring across 13 frameworks (disc-2-1/2/3/4) with reviewer audit of source citations, coverage parity, and adaptation depth
- **Outcome**: Held with qualification: usable for frameworks with strong canonical authors (11 of 13), thinner for composite or voice-adjacent frameworks (2 of 13, namely three-word-brief and three-word-brief-voice). 11 of 13 frameworks drew seed questions from a canonical primary source with light adaptation; 2 of 13 required multi-source synthesis (Neumeier/Luntz/Handley) or a thinner scaffold (Moran/NN/g four-dimensions bolted onto a three-word shape) with documented research steps ruling out alternatives.

**A5 update applied to spec.md** at line 39 by review-fix step with exact text as specified above. All other assumptions (A1, A2, A3, A4, A6) remain unchanged — Pending status with no validation evidence yet. A5's Refined status will be carried forward to Phase 3 and beyond as context for future implementation.

### Deferred findings

None. Both decision gates (F1 and F2) were resolved by human-decision. No findings were deferred to later phases or marked as acceptable technical debt.

### Follow-on tasks

No explicit follow-on tasks were suggested by review or review-fix steps. However, the Thin-scaffold acknowledgement in three-word-brief-voice.md notes that strengthening the source base (finding a canonical three-voice-words author or reframing around Moran's four-dimensions directly with three-word synthesis as output rather than frame) is deferred to a later retrospective round — this is a **not-blocking** future enhancement, suitable for a maintenance pass or Phase 999 full-spec review, not a blocking item for Phase 3 commencement.

### Lessons applied

**Review-fix step cited the following as applied**:

- **`cross-category-schema-parity-via-predecessor-read`** (new): Influenced the decision to promote the predecessor-output runtime-read pattern from per-task identical customisation into the canonical generator template. The pattern, named as a lesson, provides schema-anchoring discipline for future phases.
- **`two-pass-acceptance-audit`** (existing, weight 2): The review-fix step's validation sections reference this lesson when confirming that the new template subsections embed the two-pass audit structure (Pass 1 → handoff Acceptance Reasoning, Pass 2 → re-read deliverable files).
- **`spec-assumption-verification`** (existing, weight 3): Referenced in the decision to refine A5 — the assumption refinement reflects the source-citation discipline demonstrated across Phase 2 tasks.

No lesson weight changes were applied by review-fix (weight observations recorded for future review, but no promotions executed). The lessons list on the disc-2-review task entry is updated to include `cross-category-schema-parity-via-predecessor-read` reflecting the new lesson authored during review-fix.

### Validation

No runtime validations apply — Phase 2 has no `.ts`/`.tsx`/`.php` code. Verification performed by review-fix step:

- **spec.md updates**: `rg "12 frameworks"` returned zero matches; A5 row read and confirmed to contain Refined status, 2026-04-23 date, and qualification outcome text.
- **three-word-brief.md and three-word-brief-voice.md**: Both files read and confirmed to contain new subsections with deliberate-contrast and thin-scaffold-acknowledgement content as specified.
- **Lesson file and index**: `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` exists and contains full lesson-detail sections; `.context/praxis/lessons/index.yaml` contains entry at weight 2, category process, with correct summary and file reference; `total_lessons: 26` confirmed.
- **Template updates**: `.context/praxis/templates/generator/skill-implementation.md` confirmed to contain new `### Acceptance Reasoning Enumeration` and `### Predecessor Output Runtime-Read Pattern` subsections appended after "How to Work"; pre-existing "Pre-authoring Checks" section left intact.
- **Portability re-grep**: `cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/` returned four matches (all "Peter Docker", same false positive), zero new leaks.

### Next action

Phase 2 is now complete. All Phase 2 tasks (disc-2-1, disc-2-2, disc-2-3, disc-2-4, disc-2-review) have passed. Phase 2 boundary has crossed — current_phase advances to 3. Phase 3 (Init route and context scaffold) may begin. The next pending task is disc-3-1 (Author .frameworks/discovery/routes/init/SKILL.md with 5-step scaffold pattern).
