# Task Creation Result — bcf-5-review

## Task overview

`bcf-5-review` ("Phase 5 review — workshop machinery") is Phase 5's gate task. It reviews the four implementation tasks (bcf-5-1 orchestrator, bcf-5-2 runner, bcf-5-3 retrospective, bcf-5-4 review-questions) and closes Phase 5 with an APPROVE / REQUEST_CHANGES / BLOCK decision. After closure, Phase 6 (synthesis + ad-hoc routes — synthesise-system + check + foundation-impact) becomes the next dispatchable phase.

**Phase 5 close marks the workshop machinery closure** — after Phase 5, `/brand` orchestrator suggests → `/brand brand-framework` runs a workshop → `/brand category-retrospective` aggregates per-category → `/brand review-questions` mutates corpus deliberately. The end-to-end workshop loop is functional structurally; behavioural validation is Phase 7's scope.

The task also marks the **discovery v1→v2 collapse lesson's first brand-spec runtime-asserted enforcement** — the cornerstone NO-category-conditional-branching discipline is audited via three rg commands against the bcf-5-2 SKILL body; all three MUST return 0 hits.

The task uses the review-pipeline shape: a four-step pipeline (review → human-decision → review-fix → documentation) rather than the standard three-step. The review step produces a structured report following the canonical three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus **FIVE** Phase 5-specific appendices (one more than bcf-1/2/3/4-review's four-appendix shape — the cornerstone NO-category-branching audit is structurally too important to bundle).

The five appendices: **A** — Per-SKILL Structural Conformance across the four Phase 5 deliverables; **B** — Cross-Source Schema Parity (load-bearing — three independent parity surfaces audited: bcf-5-2 Element 3 ↔ bcf-1-3 File 2 six YAML appendix keys byte-for-byte; bcf-5-3 Element 3 ↔ bcf-1-3 File 3 five synthesis sections byte-for-byte; bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7 mutation schemas + provenance marker substring); **C** — NO-Category-Conditional-Branching Audit (load-bearing — cornerstone; three rg commands against bcf-5-2 SKILL body MUST all return 0); **D** — Brand-Extension Discipline Verification per SKILL (orchestrator's three extensions + runner's three + Future-direction H2 + retrospective's two + review-questions' NO-subject-scope); **E** — Acceptance Criteria Closure + AVL Advance Candidates (AC1 / AC2 / AC3 / AC4 / AC5 / AC11 advances; A2 / A3 / A10 structurally-realised candidates).

## Template catalogue patterns referenced

The review step adapts `templates/review/phase-review.md` — the canonical phase-review template. The Phase 5 adaptation preserves the spine verbatim and adds **five appendices** (one more than the four-appendix shape bcf-1/2/3/4-review demonstrated). The fifth appendix is the NO-Category-Conditional-Branching Audit — structurally too important to bundle under another appendix because it is the load-bearing runtime-asserted enforcement of the cornerstone discipline.

The TL;DR navigation block names three load-bearing verifications (NO-category-branching audit + cross-source schema parity across three surfaces + brand-extension discipline per SKILL), reflecting Phase 5's load-bearing surfaces. The TL;DR explicitly names category-branching as the highest-priority verification because any hit is Critical and produces BLOCK.

The review prompt also opens its Context Loading Procedure with an **at-a-glance bulleted summary of the 16 reads** (added in bcf-5-review's first iteration on the reviewer's minor finding) — pipeline state (4 reads) / process telemetry (2 reads) / phase precedent (1 read) / git state (2 reads) / lessons + config (2 reads) / deliverables (1 read) / predecessor schema anchors (1 read) / canonical pattern sources (1 read) / spec + plan (2 reads). The summary lets the reviewer survey the load-bearing reads at-a-glance before walking the full 16-step procedure, addressing the prompt-density concern raised at the first review-decision gate.

The human-decision step adapts `templates/review/human-decision.md` — the standard three-decision-gate script. Adaptation: seven Phase 5-specific BLOCK trigger conditions named (category-conditional branching detected; session-artefact schema drift; missing logic-treatment-tags or provenance-citations; bcf-5-3 collapses to discovery's three-section synthesis; bcf-5-4 argument-hint contamination or subject-path positive-scope reference; bcf-5-1 content-surface excerpt collapses to sessions-only; provenance marker substring contamination between bcf-5-3 and bcf-5-4). Decision 2 + 3 guidance: cross-source-schema-parity at six brand-spec applications across four shape axes supports a Validation-paragraph update; conversational-skill-validation-discipline at one brand-spec application (bcf-5-2) is too narrow for codification — wait for Phase 7. Template selection-guidance for skill-implementation.md vs session-skill.md (bcf-5-1's parent-template precedent + discovery's orchestrator) is a two-instance precedent that lands as a reasonable approval candidate.

The review-fix step adapts `templates/review/review-fix.md` — the standard review-fix template. Phase 5-specific touchpoints: four SKILL deliverable surfaces; load-bearing sweep commands per audit; cross-task-scope-back-to-Phase-1 routing rule (do NOT edit bcf-1-3's init SKILL Files 2/3/5/6/7 in this step — Phase 1-touching fixes flow back to bcf-1-review); the bi-directional parity fix rule (drift fixed on consumer side — runner/retrospective/review-questions — unless canonical source itself is the source).

The documentation step adapts `templates/documentation/review.md` — the review-task variant. Phase 5 adaptation adds explicit narrative sections: cross-source parity outcome across three surfaces; **NO-category-branching audit outcome (load-bearing — first brand-spec runtime-asserted enforcement)** as headline; brand-extension discipline outcome per SKILL; workshop-machinery closure narrative; AC1 / AC4 / AC5 / AC11 MET + AC2 / AC3 5/8 advances; AVL A2 / A3 / A10 structurally-realised candidates flagged.

## Validations rationale

The `validations` array is `[]`. Review tasks do not run mechanical validation commands themselves — the validation commands relevant to the deliverables have already been considered at evaluator-step time within each implementation task's pipeline (where they were correctly empty because the deliverables are markdown-only). Phase 5's deliverables are all markdown SKILL.md files; type-check / lint / test / build do not apply. The review report records this as "N/A — markdown-only deliverables" in the Validation Results table.

The review's structural verifications are paired-grep audits across the five appendices, not command runs. The single most load-bearing verification is Appendix C's NO-category-conditional-branching audit (three rg commands against bcf-5-2 SKILL body, all must return 0 hits — any hit is Critical). The second-most load-bearing is Appendix B's cross-source schema parity audit across three independent parity surfaces.

## Prompt design choices

The review prompt is optimised for:

1. **Three load-bearing audits at the top of the TL;DR** — NO-category-branching (Appendix C); cross-source schema parity across three surfaces (Appendix B); brand-extension discipline per SKILL (Appendix D). The TL;DR explicitly names the priority order and the BLOCK-trigger conditions per surface.
2. **The three-section spine preserved verbatim** — Phase 5 has more phase-specific verifications than any prior brand-spec review, but the spine stays the contract. The five appendices layer onto Section 3, not as competing top-level sections.
3. **Cornerstone discipline enforcement (Appendix C)** — explicit verbatim rg commands named; any hit produces Critical → BLOCK at human-decision. The first brand-spec runtime-asserted enforcement of the discovery v1→v2 collapse lesson.
4. **Cross-source schema parity (Appendix B) across three independent surfaces** — each surface audited with paired-grep; underscored-variant absence check; pin sentence audit; cross-deliverable consistency check (bcf-5-3 Element 1 inputs vs bcf-5-2 Element 3 outputs). This is the fifth-through-seventh brand-spec application of the lesson — bcf-5-3's contribution is the bi-directional pinning variant (read-one-source + mirror-another + mutate-three).
5. **Brand-extension discipline per SKILL (Appendix D)** — verbatim greps per documented extension; missing any extension is High; subject-scope contamination in bcf-5-4 (the route's defining-difference discipline) or content-surface collapse in bcf-5-1 are BLOCK triggers.
6. **AC + AVL audit (Appendix E)** — AC1 MET via Appendix C 0-hits; AC2 advances 1/8 → 5/8 routes; AC3 / AC4 / AC5 / AC11 MET; A2 / A3 / A10 structurally-realised candidates flagged with Confirmed verdicts deferred to Phase 7.

The human-decision prompt's three decision gates are tuned to Phase 5's surface:

- Decision 1 (Code Findings): seven BLOCK trigger conditions explicitly named.
- Decision 2 (Lessons): cross-source-schema-parity at six brand-spec applications supports a Validation-paragraph update naming the six-axis brand-spec pattern (with the bi-directional pinning variant from bcf-5-3 called out explicitly); conversational-skill-validation-discipline at one brand-spec application is too narrow for codification.
- Decision 3 (Template Catalogue): the parent-template selection-guidance update for skill-implementation.md vs session-skill.md (bcf-5-1 + discovery orchestrator = two-instance precedent) is a reasonable approval candidate; the cross-source-schema-parity-briefing pattern's bi-directional / multi-source variant (bcf-5-3) is flagged but below the typical three-instance threshold for new pattern files.

The review-fix prompt names the bi-directional parity fix rule, the cross-task-scope-back-to-Phase-1 routing rule (Phase 1 fixes flow back to bcf-1-review; do NOT edit bcf-1-3's init SKILL Files 2/3/5/6/7 in this step), and the per-SKILL extension-discipline fix rules.

The documentation prompt adds the workshop-machinery closure narrative + NO-category-branching audit headline (the first brand-spec runtime-asserted enforcement of the cornerstone discipline) + cross-source parity outcome across three surfaces + brand-extension discipline outcome per SKILL + AC advances + AVL A2 / A3 / A10 structurally-realised advance candidates.

## Concerns and risks

**Risk 1 (cornerstone)**: a malformed review report that flags category-branching incorrectly (false positive) or misses it (false negative). **Mitigation**: the three rg commands are mechanical and reproducible; the evaluator runs them at evaluator-step time AND the reviewer runs them at review-step time AND the review-fix step runs them as self-check. Triple verification at three distinct pipeline surfaces.

**Risk 2 (load-bearing)**: the review report emits only Section 1 (Code Findings) without Section 2 (Lessons) or Section 3 (Template Catalogue). The phase-review template warns against this; the bcf-5-review prompt re-states the warning under "The Three-Section Spine — Non-Negotiable" and "Sub-Header Enforcement Inside Sections 2 and 3". Mitigation: the human-decision step's three decision gates require all three sections to be populated.

**Risk 3 (load-bearing)**: Appendix B's cross-source schema parity audit running incompletely (e.g., audits B1 + B2 but skips B3, or skips the cross-deliverable consistency check between bcf-5-3 Element 1 inputs and bcf-5-2 Element 3 outputs). **Mitigation**: the reviewer prompt names all three parity surfaces explicitly in Appendix B; the cross-deliverable consistency check is a separate named sub-audit; each surface produces independent paired-grep output in the report.

**Risk 4**: Appendix C's NO-category-branching audit running with the wrong rg commands or the wrong file path. **Mitigation**: the rg commands are verbatim in the prompt; the file path is verbatim (`.frameworks/brand/routes/brand-framework/SKILL.md`); the audit produces verbatim output in the report.

**Risk 5**: a Phase 5 finding being misclassified as a Phase 1, Phase 2, Phase 3, or Phase 4 fix surface. **Mitigation**: the review-fix prompt names the cross-task-scope-back-to-Phase-N routing rule explicitly. Phase 1-touching fixes (init SKILL Files 2/3/5/6/7) flow back to bcf-1-review's re-review surface. Phase 2 / 3 / 4 deliverables (framework definitions + question corpora) are not in Phase 5 review-fix's edit scope.

**Risk 6**: the five-appendix shape drifting back to extra top-level sections (a recurring failure mode the phase-review template's Phase-Specific Adaptation section warns against). **Mitigation**: the bcf-5-review prompt names the five-appendix shape under a single `## Phase 5-Specific Analyses` header; the prompt re-states the discipline at the TL;DR + Three-Section Spine sections + Appendices header.

**Risk 7**: the cross-source-schema-parity lesson's three-layer defence claimed in handoffs but not visible in code. **Mitigation**: the reviewer's Appendix B sweeps run paired-grep audits at evaluator time AND review time AND review-fix self-check time — three independent verification surfaces. The pin sentence audit confirms the in-source anchor; the underscored-variant absence check confirms hyphenation discipline.

**Risk 8**: the cornerstone discipline (NO-category-branching) reported as "all clear" without the verbatim rg output in the report (e.g., the reviewer claims "audit passed" without showing the 0-hit result). **Mitigation**: the prompt's Appendix C names the rg commands verbatim and instructs the reviewer to capture verbatim output. The evaluator's audit phase already runs these commands; the reviewer re-runs them at review time and captures the output in the report.

The review pipeline shape is well-codified across the praxis framework and demonstrated cleanly across bcf-1-review / bcf-2-review / bcf-3-review / bcf-4-review (four-appendix shape, three load-bearing verifications). The Phase 5 adaptation is conservative-but-extended (five appendices instead of four, three load-bearing audits instead of one or two, more BLOCK trigger conditions reflecting more SKILL surfaces) and the load-bearing surfaces (NO-category-branching + cross-source parity across three surfaces + brand-extension discipline per SKILL) are explicitly named in the review prompt at multiple positions.
