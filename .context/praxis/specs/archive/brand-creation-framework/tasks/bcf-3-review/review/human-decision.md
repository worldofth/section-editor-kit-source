# Human Decision Prompt — bcf-3-review: Phase 3

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 3 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-3-review.md`. Read it before issuing decisions.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. The orchestrator presents them below.

**Findings from the review report:**

- **Critical** — [orchestrator: list critical findings from the review report, or "None"]
- **High** — [orchestrator: list high findings, or "None"]
- **Medium** — [orchestrator: list medium findings, or "None"]
- **Low** — [orchestrator: list low findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- Phase 3's two deliverable surfaces (nine Visual framework definitions + nine Visual question corpora) are structurally sound, cross-source coverage-lens parity holds across all nine pairings, the four canonical Gotcha framings landed in Facilitator notes, and the init registry reverse-references all nine Visual slugs with `category: visual`

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 4 dispatches against this Phase 3 work (Phase 4 authors the System equivalents using the same parallel-file authoring pattern; drift here propagates)
- The review identified cross-source coverage-lens parity drift, one of the four canonical Gotcha framings missing, foundational weight-3 misplaced, `framework_category: verbal` slipping into a Visual corpus, sonic content in `sensorial-coherence`, or accessibility-QA framing in `inclusive-inputs` that would propagate to Phase 5's runner authoring or Phase 7's behavioural validation

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task (likely `bcf-3-2` if the cross-source coverage-lens parity is structurally broken or `framework_category: verbal` slipped into Visual corpora, or `bcf-3-1` if a framework definition is missing required sections or one of the four canonical Gotcha framings is incomplete) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- One or more of the nine Visual framework definitions is missing required sections (the H1 + four H2 spine is broken)
- One or more of the nine Visual corpora has `coverage_lenses[]` drifting from the corresponding framework definition's Coverage map (the cross-source-schema-parity lesson's load-bearing surface is broken)
- One of the four canonical Gotcha framings (semiotic-positioning four-corner square, sensorial-coherence digital-only scope, inclusive-inputs as-constraint, reference-gathering volume-via-references) is missing from the corresponding Facilitator notes paragraph
- A `framework_category: verbal` slip appears in any Visual corpus (silent runtime mis-routing)
- Sonic-flavoured questions appear in `sensorial-coherence/` (digital-only-v1 scope broken)
- Accessibility-QA-framed questions appear in `inclusive-inputs/` (as-constraint framing broken)
- The init registry (bcf-1-3) references a slug that does not match any Phase 3 deliverable, or a Phase 3 deliverable has a slug not in the registry with `category: visual`
- Multiple cross-source parity failures suggest the discipline failed systematically rather than at a single point

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1 + H1 + all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Section 2 of the report covers this.

**Lesson recommendations from the review report:**

[orchestrator: list lesson recommendations from Section 2 of the review report, or "No new lessons recommended"]

### Options

**APPROVE** — All proposed lesson actions are correct. The review-fix step applies them.

Use when:
- The proposed actions reflect genuine learning from Phase 3
- The weight calibrations are appropriate
- A "no new lessons recommended" outcome with rationale is correct (Phase 3's lesson application was clean; the prescribed `cross-source-schema-parity` lesson held across both layers of the audit in its third application; no new sub-discipline emerged worth weight adjustment yet — but with three brand-spec applications now demonstrated, a Validation-paragraph update to cross-source-schema-parity.md naming the three-axis brand-spec pattern (init-template parity + Verbal corpus parity + Visual corpus parity) becomes a reasonable approval candidate)

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed new lesson is too narrow / too broad / overlaps with an existing lesson
- A proposed weight adjustment is not supported by the evidence
- A proposed sub-discipline addition to `cross-source-schema-parity` is supported by three brand applications (bcf-1-3 + bcf-2-2 + bcf-3-2) but the proposed wording needs sharpening

**SKIP** — Take no action on lesson recommendations. The review-fix step does not touch the lessons index.

Use when:
- The proposed actions are speculative
- More applications are needed before codifying

### Response Format (Decision 2)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES: {specifics}` — naming which lesson actions to keep or modify
- `SKIP` — optionally with rationale

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new templates, modifications to existing templates, selection-guidance updates. Section 3 of the report covers this.

**Template catalogue recommendations from the review report:**

[orchestrator: list template recommendations from Section 3 of the review report, or "No template changes recommended"]

### Options

**APPROVE** — All proposed template actions are correct. The review-fix step applies them.

Use when:
- The proposed actions reflect genuine pattern observations from Phase 3
- A "no template changes recommended" outcome with rationale is correct (with five clean applications of the parallel-file authoring shape under `general.md` + the four-surface convention — bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 — the no-new-template decision Phase 2 made is reinforced; the four-surface context-references-conventions checklist is on its fifth clean application; the cross-source-schema-parity-briefing pattern is on its third clean application; the briefing-as-primary-read pattern from Phase 2 review rec 1 is on its third clean application)
- The proposed selection-guidance updates clarify when to use which template

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed template addition does not have enough recurrence evidence (one Phase 3 application is not a pattern; wait for Phase 4 to confirm)
- A proposed modification to `templates/generator/context-references-conventions.md` or `cross-source-schema-parity-briefing.md` needs sharpening before landing
- The recommendations are premature

**SKIP** — Take no action on template catalogue recommendations. The review-fix step does not modify the template catalogue.

Use when:
- The proposed actions are speculative
- More phases are needed before codifying

### Response Format (Decision 3)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES: {specifics}` — naming which template actions to keep or modify
- `SKIP` — optionally with rationale

---

## Composite Decision

After all three decisions are recorded, the orchestrator writes the human-decision handoff with the three verdicts and routes accordingly:

- All three `APPROVE` and Decision 1 is `APPROVE` → skip review-fix step; documentation step records the clean closure.
- Decision 1 is `REQUEST_CHANGES` → review-fix step runs with the human's specified scope for code findings, plus any APPROVED lesson and template actions from Decisions 2 and 3.
- Decision 1 is `BLOCK` → review-fix step does not run; documentation step marks the relevant implementation task as `status: failed`; pipeline halts.

The composite decision is recorded in `handoffs/human-decision-result.md` per the human-decision-result schema. The orchestrator dispatches review-fix or documentation accordingly.
