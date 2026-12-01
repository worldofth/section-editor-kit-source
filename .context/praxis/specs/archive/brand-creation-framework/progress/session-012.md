## Session 012 — 2026-06-05

### Task: bcf-4-2 - Author 6 System question corpora (index.yaml + per-question detail files)
**Status**: passed
**Complexity**: 2hr

### What was done

The generator authored six System question corpora under `.frameworks/brand/templates/questions/` with complete index.yaml and per-question detail files for each framework. The deliverables total 33 questions across the six System frameworks: token-architecture (6), colour-system (4), typography-system (6), spacing-shape-motion (7), imagery-iconography (6), and components-and-rules (4). All corpus files carry `framework_category: system` and `coverage_lenses[]` arrays that mirror byte-for-byte the corresponding System framework definitions authored in bcf-4-1.

The evaluator performed comprehensive structural and qualitative verification across fifteen phases (S1–S15, P1–P4, Q1–Q12), confirming all acceptance criteria including cross-source-schema-parity (the load-bearing lesson applied in this task's three-layer defence), spacing-shape-motion three-lens distribution, colour-system and components-and-rules smaller-scope realisation, and consistent question-detail-file authoring with Purpose, Expectation, Deployment hints, and History sections.

With this delivery, the question-corpus surface reaches full structural closure at 24/24 (Verbal 9 + Visual 9 + System 6), completing the entire question-corpus surface defined in the spec's Workshop categories section and matching Acceptance Criteria AC9.

### Decisions Made

**Applied the `cross-source-schema-parity` lesson (weight 5) through the three-layer defence.** Layer 1 (prompt directive): the generator prompt's opening paragraph named the lesson and Step 4's contract required byte-for-byte mirroring of Coverage map lens ids in each corpus's `coverage_lenses[]` array, with the spacing-shape-motion three-lens pin (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`) named explicitly in multiple steps. Layer 2 (static briefing): `generator/context-references.md` Surface 2 carried the cross-source-schema-parity briefing block verbatim with canonical schema, key enumeration, pin sentences, and paired-grep self-check pattern. Layer 3 (evaluator confirmatory): the evaluator ran paired greps for each corpus lens id ↔ framework Coverage map lens id pair as phase S6, mirroring the generator's Step 7 verification. This is the fourth clean application of the lesson in this spec, following bcf-1-3, bcf-2-2, and bcf-3-2. The load-bearing outcome: byte-perfect parity confirmed across all six frameworks; spacing-shape-motion three-lens pin confirmed exactly.

**No weight-3 placements. All 33 questions carry initial weight 2.** The System category's structured-form-fill bias (anchored in concrete token-decision values + rationale) makes depth-anchor candidates less obvious than in the Verbal (voice-register) or Visual (principle-testability) categories. The Phase 4 Gotchas do not name depth-anchor lenses for any System framework. Usage signal via Phase 5's category-retrospective is the correct calibration path for promotion.

**Spacing-shape-motion three-lens split realised exactly as pinned.** Spacing-scale carries 2 questions (cluster-vs-layout-scale-values, spacing-token-naming-and-base-unit), shape-radius carries 2 (radius-scale-from-sharp-to-pill, shape-register-and-aaker-bridge), motion-easing-and-duration carries 3 (easing-curves-and-cubic-bezier-values, duration-scale-by-motion-type, motion-register-sensorial-coherence-check). The framework-definition-side Coverage map in `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` carries the three lens ids in identical order; the corpus mirrors all three byte-for-byte. This three-lens schema mirrors the spec's Data Models / Question corpus section; any drift is a finding. No drift found.

**Colour-system and components-and-rules realised at smaller-scope targets.** Colour-system reached 4 questions (one per canonical decision surface: seed-and-brand-relevance, role-override-rationale, expression-axes, wcag-pairings), respecting the Material 3 algorithmic-derivation discipline that prohibits assuming manual authoring of all ~26 derived roles. Components-and-rules reached 4 questions (inventory-scope, brandweight-tagging, session-close-generation carry-over discipline, do/dont authoring shape), at the upper edge of the ~3–4 target. The fourth question (do-dont-pair-authoring-discipline) anchors the deliverable's structured-JSON shape contract, which is the forward-compatibility requirement for downstream Phase 5+ consumers. Justifiable within acceptable scope range (3 ≤ count ≤ 5).

**System-category structured-form-fill question shape validated across all sampled questions.** All 12 sampled detail files prompt for concrete token-decision values + rationale anchored in specific observable phenomena, recent moments, concrete artefacts, or productive constraints—not surface-level form-fill abstractions ("what is your colour system?"). Answer shape is token-decision + rationale rather than open reflection. Depth-surface anchoring discipline holds cleanly.

### Validations

The evaluator ran no mechanical validations (typecheck, lint, test, build, browser are not applicable for markdown-only deliverables). Structural verification (phases S1–S15, P1–P4) and qualitative review (Q1–Q12) all passed with zero findings.

**Overall mechanical verdict**: not-applicable (markdown-only deliverable)
**Overall structural verdict**: passed (S1–S15, P1–P4, Q1–Q12 all pass)

### Issues encountered and fixed

No issues encountered. The generator's three-layer defence for cross-source-schema-parity held cleanly; byte-for-byte parity confirmed for all six frameworks via paired-grep verification during both generator Step 7 and evaluator phase S6. No deviations from briefing Anchor Facts, no divergence between framework definitions and corpus mirror, no anti-pattern slips.

### Lessons Applied

**`cross-source-schema-parity` (weight 5)** — This lesson was applied through the three-layer defence as prescribed: prompt directive layer named the lesson and pinned the spacing-shape-motion three-lens slug verbatim; static-briefing layer carried the canonical schema and self-check pattern; evaluator confirmatory layer ran paired greps mirroring the generator's verification step. This is the fourth application of the lesson in this spec. Previous applications (bcf-1-3, bcf-2-2, bcf-3-2) all landed cleanly, establishing a proven pattern. The spacing-shape-motion three-lens pin landed as the most load-bearing sub-audit: framework Coverage map and corpus `coverage_lenses[]` both carry `spacing-scale` / `shape-radius` / `motion-easing-and-duration` in identical byte-for-byte order, with question distribution across all three lenses confirmed (2 / 2 / 3 respectively).

### Next action

With bcf-4-2 passed, all Phase 4 implementation tasks (bcf-4-1 + bcf-4-2) are complete. The question-corpus surface is fully realised at 24/24 across all three categories (Verbal, Visual, System). The next eligible task is bcf-4-review, the Phase 4 review gate. At review time, Assumption Validation Log advance candidates (A1 and A8) will be flagged for human awareness, noting full structural closure of the question-corpus surface.

---
