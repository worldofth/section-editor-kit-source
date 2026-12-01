# Human Decision Prompt — bcf-4-review: Phase 4

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 4 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-4-review.md`. Read it before issuing decisions.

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
- Phase 4's two deliverable surfaces (six System framework definitions + six System question corpora) are structurally sound, cross-source coverage-lens parity holds across all six pairings (with spacing-shape-motion three-lens parity confirmed byte-for-byte and questions distributing across all three lenses), the four canonical Gotcha framings landed in Facilitator notes, the structured-form-fill bias cue appears in all six Facilitator notes, the init registry reverse-references all six System slugs with `category: system`, and weight calibration defaults to 2 across all questions (no unjustified weight-3 placements)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 5 dispatches against this Phase 4 work (Phase 5 authors the brand-framework runner that reads the seed content at workshop runtime; any unresolved structural drift propagates into runner behaviour)
- The review identified cross-source coverage-lens parity drift, one of the four canonical Gotcha framings missing, spacing-shape-motion three-lens flattening or rename or missing question distribution, structured-form-fill bias cue missing from one or more Facilitator notes, foundational weight-3 placed without justification, `framework_category: verbal` or `framework_category: visual` slipping into a System corpus, colour-system corpus assuming role-by-role authoring, components-and-rules corpus assuming per-component authoring, or accessibility-QA-style framing slipping into System corpora — any of which would propagate to Phase 5's runner authoring or Phase 7's behavioural validation

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task (likely `bcf-4-2` if the cross-source coverage-lens parity is structurally broken — especially spacing-shape-motion three-lens flattening — or `framework_category: verbal` or `visual` slipped into System corpora, or `bcf-4-1` if a framework definition is missing required sections or one of the four canonical Gotcha framings is incomplete) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- One or more of the six System framework definitions is missing required sections (the H1 + four H2 spine is broken)
- One or more of the six System corpora has `coverage_lenses[]` drifting from the corresponding framework definition's Coverage map (the cross-source-schema-parity lesson's load-bearing surface is broken)
- The spacing-shape-motion three-lens split is broken at the corpus side (lens-id rename, flattening into one lens, or the corpus's questions failing to distribute across all three lenses — the framework's load-bearing three-lens structural shape collapses)
- One of the four canonical Gotcha framings (token-architecture runs-first within System, colour-system Material 3 algorithmic + ~4 questions, spacing-shape-motion three-lens combined, components-and-rules brandWeight + largest-deliverable + ~3-4 questions) is missing from the corresponding Facilitator notes paragraph
- A `framework_category: verbal` or `framework_category: visual` slip appears in any System corpus (silent runtime mis-routing)
- The init registry (bcf-1-3) references a slug that does not match any Phase 4 deliverable, or a Phase 4 deliverable has a slug not in the registry with `category: system`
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
- The proposed actions reflect genuine learning from Phase 4
- The weight calibrations are appropriate
- A "no new lessons recommended" outcome with rationale is correct (Phase 4's lesson application was clean; the prescribed `cross-source-schema-parity` lesson held across all four layers of the audit in its fourth application; no new sub-discipline emerged worth weight adjustment yet — but with four brand-spec applications now demonstrated, a Validation-paragraph update to cross-source-schema-parity.md naming the four-axis brand-spec pattern (init-template parity + Verbal corpus parity + Visual corpus parity + System corpus parity with spacing-shape-motion three-lens emphasis) becomes a reasonable approval candidate)

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed new lesson is too narrow / too broad / overlaps with an existing lesson
- A proposed weight adjustment is not supported by the evidence
- A proposed sub-discipline addition to `cross-source-schema-parity` is supported by four brand applications (bcf-1-3 + bcf-2-2 + bcf-3-2 + bcf-4-2) but the proposed wording needs sharpening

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
- The proposed actions reflect genuine pattern observations from Phase 4
- A "no template changes recommended" outcome with rationale is correct (with seven clean applications of the parallel-file authoring shape under `general.md` + the four-surface convention — bcf-1-2 + bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 + bcf-4-1 + bcf-4-2 — the no-new-template decision Phase 2 made is reinforced; the four-surface context-references-conventions checklist is on its sixth clean application; the cross-source-schema-parity-briefing pattern is on its fourth clean application; the briefing-as-primary-read pattern from Phase 2 review rec 1 is on its fourth clean application; the parallel framework + corpus batching for evaluator sweeps from Phase 2 review rec 3 is on its third clean application — all are now firmly settled; Phase 5 introduces a different shape (session-skill / skill-implementation generator templates) so further evolution of the parallel-file authoring shape is effectively closed for this spec)
- The proposed selection-guidance updates clarify when to use which template

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed template addition does not have enough recurrence evidence (the seven-application precedent for parallel-file authoring is strong but the next-phase Phase 5 is a different shape; new template additions should wait for similar recurrence)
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
