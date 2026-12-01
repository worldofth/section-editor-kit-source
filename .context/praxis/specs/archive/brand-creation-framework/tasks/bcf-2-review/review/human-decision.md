# Human Decision Prompt — bcf-2-review: Phase 2

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 2 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`. Read it before issuing decisions.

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
- Phase 2's two deliverable surfaces (nine framework definitions + nine question corpora) are structurally sound, cross-source coverage-lens parity holds across all nine pairings, and the init registry reverse-references all nine Verbal slugs

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 3 dispatches against this Phase 2 work (Phase 3 authors the Visual equivalents using the same parallel-file authoring pattern; drift here propagates)
- The review identified cross-source coverage-lens parity drift, voice-system five-lens consolidation gaps, or init-registry slug mismatches that would propagate to Phase 5's runner authoring

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task (likely `bcf-2-2` if the cross-source coverage-lens parity is structurally broken, or `bcf-2-1` if a framework definition is missing required sections or the voice-system five-lens consolidation is incomplete) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- One or more of the nine framework definitions is missing required sections (the H1 + four H2 spine is broken)
- One or more of the nine corpora has `coverage_lenses[]` drifting from the corresponding framework definition's Coverage map (the cross-source-schema-parity lesson's load-bearing surface is broken)
- The voice-system framework definition or corpus is missing one or more of the five lenses (the consolidation discipline is broken)
- The init registry (bcf-1-3) references a slug that does not match any Phase 2 deliverable, or a Phase 2 deliverable has a slug not in the registry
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
- The proposed actions reflect genuine learning from Phase 2
- The weight calibrations are appropriate
- A "no new lessons recommended" outcome with rationale is correct (Phase 2's lesson application was clean; the prescribed `cross-source-schema-parity` lesson held across both layers of the audit; no new sub-discipline emerged worth weight adjustment)

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed new lesson is too narrow / too broad / overlaps with an existing lesson
- A proposed weight adjustment is not supported by the evidence
- A proposed sub-discipline addition to `cross-source-schema-parity` does not have N≥2 demonstrations yet (one bcf-2-2 application is insufficient on its own; sub-disciplines warrant promotion after two-or-more demonstrations)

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
- The proposed actions reflect genuine pattern observations from Phase 2
- The proposed catalogue additions (e.g., a hypothetical `parallel-static-content.md` for parallel-file authoring tasks) are well-motivated by the recurring authoring shape across Phases 2–4
- The proposed selection-guidance updates clarify when to use which template

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed template addition does not have enough recurrence evidence (one Phase 2 application is not a pattern; wait for Phase 3 to confirm)
- A proposed modification to `templates/generator/context-references-conventions.md` or `cross-source-schema-parity-briefing.md` (the two templates bcf-1-review codified) needs sharpening before landing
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
