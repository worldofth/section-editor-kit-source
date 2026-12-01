# Generator Result — bcf-3-2: Author 9 Visual question corpora

## What was implemented

Nine Visual question corpora were authored under `.frameworks/brand/templates/questions/{framework-id}/`, completing the Visual-9 question corpus set for Phase 3. Each corpus is a directory containing one `index.yaml` and N per-question detail markdown files. The total question count across the nine corpora is 49 questions (6 + 6 + 6 + 3 + 6 + 6 + 5 + 5 + 6).

Per-corpus question counts:

- `semiotic-positioning`: 6 questions (within 5–8 target range)
- `aaker-visual-bridge`: 6 questions (within 5–8 target range)
- `visual-spectra`: 6 questions (within 5–8 target range)
- `reference-gathering`: 3 questions (within 3–4 target range — smaller scope realised)
- `pattern-surfacing`: 6 questions (within 5–8 target range)
- `distilled-principles`: 6 questions (within 5–8 target range)
- `fixed-vs-variable-decomposition`: 5 questions (within 5–8 target range)
- `sensorial-coherence`: 5 questions (within 5–8 target range)
- `inclusive-inputs`: 6 questions (within 5–8 target range)

**Foundational weight-3 placement.** Two foundational questions carry weight 3 as specified:

- `semiotic-positioning`: `four-corner-square-articulation` (weight 3) — the question that prompts the full four-corner square articulation with named axis labels. This is the depth-anchor of the semiotic-positioning framework; without articulating all four corners with labelled axes, the framework's semiotic rigour collapses to a single-axis positioning exercise.
- `distilled-principles`: `junior-designer-testability` (weight 3) — the question that tests each candidate principle against the Vignelli is-this-testable-rule discipline. This is the depth-anchor of the distilled-principles framework's testability requirement.

All other 47 questions across all nine corpora start at weight 2.

**Reference-gathering smaller-scope realised.** The `reference-gathering` corpus holds 3 questions — one per lens (aspirational-references, adjacent-references, anti-references) — matching the 3–4 target. The three questions focus on categorisation discipline, the COLLINS non-design adjacency requirement, and the per-category reasoning prompt. The session-artefact volume lives in the reference inventory itself, not in the question count.

**Sensorial-coherence digital-only-scope adherence.** All five questions in the `sensorial-coherence` corpus are scoped to visual and motion exclusively. No sonic-flavoured questions were authored. The anti-pattern grep `rg -F 'sonic' .frameworks/brand/templates/questions/sensorial-coherence/` returned zero hits.

**Inclusive-inputs as-constraint framing adherence.** All six questions in the `inclusive-inputs` corpus frame IDT constraints as visual-direction inputs, not as accessibility QA checks. The questions cover the three IDT principles (Recognise Exclusion, Learn from Diversity, Solve for One Extend to Many) as constraints that shape visual direction at the brand-direction stage. The anti-pattern grep for `accessibility QA` and `axe-core` returned zero hits. Two mentions of `WCAG audit` appear in negative/distinguishing context only (explicitly stating "this is not a WCAG audit" and "before... at WCAG audit").

**Depth-surface anchoring.** Every question in all nine corpora anchors in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint. Surface-level questions ("what's your visual identity?", "describe your visual style") were avoided throughout. The anti-pattern grep for generic surface-level question patterns returned zero hits.

## Files changed

All files are new. No existing files were modified.

**Directories created (9):**
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/reference-gathering/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/`

**index.yaml files (9):**
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/index.yaml` — 6 questions; coverage_lenses: a-corner, not-a-corner, b-corner, not-b-corner, square-articulation
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml` — 6 questions; coverage_lenses: dimension-to-colour, dimension-to-shape, dimension-to-type, dimension-to-density
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/index.yaml` — 6 questions; coverage_lenses: axis-positions, directional-space, tension-notes
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/reference-gathering/index.yaml` — 3 questions; coverage_lenses: aspirational-references, adjacent-references, anti-references
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/index.yaml` — 6 questions; coverage_lenses: recurring-qualities, connotative-patterns, tensions-and-contradictions, surprising-connections, myth-layer-reading
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/index.yaml` — 6 questions; coverage_lenses: principle-set, logic-vs-treatment-tags, cross-framework-provenance
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml` — 5 questions; coverage_lenses: invariant-principles, parameterised-principles, ai-applicability-map
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/index.yaml` — 5 questions; coverage_lenses: visual-to-motion-check, motion-register, coherence-gaps
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/index.yaml` — 6 questions; coverage_lenses: exclusion-mapping, idt-constraints, solve-for-one-extensions

**Per-question detail files (49):**

semiotic-positioning (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/primary-visual-claim.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/visual-rejection-constraint.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/constructive-tension-territory.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/b-corner-exclusion.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/four-corner-square-articulation.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/semiotic-positioning/semiotic-square-competitor-placement.md`

aaker-visual-bridge (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/primary-dimension-colour-translation.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/off-brand-visual-failure-analysis.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/dimension-shape-vocabulary.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/typographic-register-from-dimension.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/layout-density-from-dimension.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/aaker-visual-bridge/secondary-dimension-visual-tension.md`

visual-spectra (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/warm-cool-axis-position.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/geometric-organic-axis-position.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/restrained-expressive-axis-position.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/dense-open-axis-position.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/axis-set-as-coordinate-reading.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/visual-spectra/opposing-dimension-tension-mapping.md`

reference-gathering (3):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/reference-gathering/aspirational-collection-recurring-quality.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/reference-gathering/non-design-adjacent-industry-reasoning.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/reference-gathering/anti-reference-specific-rejection.md`

pattern-surfacing (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/denotative-property-inventory.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/connotative-meaning-across-set.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/productive-tension-within-set.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/anti-reference-rejection-quality-contrast.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/rhetorical-figure-across-unlike-references.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/pattern-surfacing/myth-layer-worldview-reading.md`

distilled-principles (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/non-negotiable-across-all-outputs.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/junior-designer-testability.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/principle-pass-fail-example.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/logic-vs-treatment-classification.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/spectra-bridge-identification.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/distilled-principles/principle-quantity-ceiling.md`

fixed-vs-variable-decomposition (5):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/invariant-identification.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/parameterised-range-specification.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/over-invariant-challenge.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ai-system-prompt-rule-derivation.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/fixed-vs-variable-decomposition/parameter-space-ai-constraint.md`

sensorial-coherence (5):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/visual-principle-motion-analogue.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/motion-character-from-spectra.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/restraint-expressiveness-in-motion.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/coherence-gap-identification.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/sensorial-coherence/incoherence-signal-check.md`

inclusive-inputs (6):
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/visual-decision-exclusion-mapping.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/colour-contrast-direction-constraint.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/motion-tolerance-boundary.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/cognitive-load-discipline-as-constraint.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/exclusion-source-for-extension.md`
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/inclusive-inputs/solve-for-one-principle-candidate.md`

## Deviations

None. All nine framework ids match the Visual category enumeration byte-for-byte. All nine `coverage_lenses[]` arrays matched the live framework definitions exactly — no divergence between the briefing's Anchor Facts and the live framework files was observed. All corpus question counts are within the specified target ranges (5–8 for eight frameworks; 3–4 for reference-gathering). The two WCAG audit mentions in `inclusive-inputs` detail files are in explicitly negative/distinguishing context (one sentence says "before...at WCAG audit" and another says "this is not a WCAG audit") — both correctly reinforce the as-constraint framing rather than framing QA questions.

## Coordination notes

The 49 Visual question corpora authored here complete Phase 3's corpus deliverables alongside bcf-2-2's 27 Verbal question corpora (6+6+6+3+3+3+3+6+3 = 39 questions across the nine Verbal corpora per the bcf-2-2 handoff). The total corpus count at Phase 3 close is 18 of 24 question corpora seeded (9 Verbal + 9 Visual); the remaining 6 are Phase 4's System corpora.

The `coverage_lenses[]` arrays in all nine Visual corpora are the source-of-truth linkage to the nine Visual framework definitions authored by bcf-3-1. The lens ids are stable kebab-case strings; any future revision to a framework definition's Coverage map must be reflected in the corresponding corpus's `coverage_lenses[]` array (cross-source-schema-parity, weight 5).

## Lessons applied

The prescribed lesson for this task is **`cross-source-schema-parity`** (weight 5).

The lesson was realised through the three prescribed layers:

**Layer 1 — Prompt directive layer (this prompt's Step 4):** The cross-source-schema-parity discipline was named in the prompt's opening paragraph and reinforced in Step 4's `index.yaml` structural contract. The `coverage_lenses[]` array rule ("mirrors the framework definition's Coverage map lens ids byte-for-byte") was stated explicitly in the structural contract and in the verification procedure (Step 7, item 5).

**Layer 2 — Static-context briefing layer (`generator/context-references.md`, Surface 2):** The briefing carried the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentences, and the paired-grep self-check pattern. The live-files-win override clause (Surface 3) was consulted; no divergence between the briefing's Anchor Facts and the live framework definitions was observed.

**Layer 3 — Evaluator confirmatory grep layer:** The evaluator's S6 check will run paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair. The generator verified these ahead of evaluator time in Step 7 item 5.

**Byte-for-byte verification evidence (per corpus):**

1. `semiotic-positioning`: `coverage_lenses`: a-corner, not-a-corner, b-corner, not-b-corner, square-articulation — matches `.frameworks/brand/templates/frameworks/semiotic-positioning.md` Coverage map exactly. Five lens ids; same order.

2. `aaker-visual-bridge`: `coverage_lenses`: dimension-to-colour, dimension-to-shape, dimension-to-type, dimension-to-density — matches `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md` Coverage map exactly. Four lens ids; same order.

3. `visual-spectra`: `coverage_lenses`: axis-positions, directional-space, tension-notes — matches `.frameworks/brand/templates/frameworks/visual-spectra.md` Coverage map exactly. Three lens ids; same order.

4. `reference-gathering`: `coverage_lenses`: aspirational-references, adjacent-references, anti-references — matches `.frameworks/brand/templates/frameworks/reference-gathering.md` Coverage map exactly. Three lens ids; same order.

5. `pattern-surfacing`: `coverage_lenses`: recurring-qualities, connotative-patterns, tensions-and-contradictions, surprising-connections, myth-layer-reading — matches `.frameworks/brand/templates/frameworks/pattern-surfacing.md` Coverage map exactly. Five lens ids; same order.

6. `distilled-principles`: `coverage_lenses`: principle-set, logic-vs-treatment-tags, cross-framework-provenance — matches `.frameworks/brand/templates/frameworks/distilled-principles.md` Coverage map exactly. Three lens ids; same order.

7. `fixed-vs-variable-decomposition`: `coverage_lenses`: invariant-principles, parameterised-principles, ai-applicability-map — matches `.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md` Coverage map exactly. Three lens ids; same order.

8. `sensorial-coherence`: `coverage_lenses`: visual-to-motion-check, motion-register, coherence-gaps — matches `.frameworks/brand/templates/frameworks/sensorial-coherence.md` Coverage map exactly. Three lens ids; same order.

9. `inclusive-inputs`: `coverage_lenses`: exclusion-mapping, idt-constraints, solve-for-one-extensions — matches `.frameworks/brand/templates/frameworks/inclusive-inputs.md` Coverage map exactly. Three lens ids; same order.

Pin sentence (verbatim from briefing Surface 2): This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

## Acceptance Reasoning

**AC9 partial closure (18/24 question corpora seeded).** bcf-3-2 authors the nine Visual question corpora, adding to bcf-2-2's nine Verbal corpora. Total question corpora at Phase 3 close: 18 of 24. The remaining 6 are Phase 4's System corpora (spacing-shape-motion, colour-system, typography-system, token-architecture, components-and-rules, plus the sixth System framework). The 18 corpus directories are confirmed by `ls .frameworks/brand/templates/questions/ | wc -l` = 18.

**Per-corpus coverage_lenses byte-parity (verified for all nine corpora).** Paired greps run for each corpus against its framework definition's Coverage map. Results documented in the Lessons applied section above. Every lens id in every `coverage_lenses[]` array appears verbatim in the corresponding framework definition's Coverage map. No divergence observed. The live-files-win override was consulted; no divergence between the briefing Anchor Facts and the live framework files was found.

**Reference-gathering smaller-scope realised.** The `reference-gathering` corpus contains exactly 3 questions — one per lens (aspirational-references, adjacent-references, anti-references). Total questions = 3 matches `total_questions: 3`. The smaller scope is intentional: the session-artefact volume lives in the reference inventory itself (minimum 8 aspirational + 5 adjacent + 5 anti-references per the framework definition), not in the question corpus. The three questions focus on categorisation discipline, COLLINS non-design adjacency, and per-category reasoning.

**Semiotic-positioning foundational weight-3 placement.** `four-corner-square-articulation` in `semiotic-positioning/index.yaml` carries `weight: 3`. This is the question that prompts the full four-corner square articulation with named axis labels (A / not-A / B / not-B as labelled dimensions). Grep verification: `rg -n 'weight: 3' semiotic-positioning/index.yaml` returns line 43. The question's History block confirms: "foundational weight 3 assigned per bcf-3-2 prompt directive (this question is the depth-anchor of the framework)."

**Distilled-principles foundational weight-3 placement.** `junior-designer-testability` in `distilled-principles/index.yaml` carries `weight: 3`. This is the question that tests each candidate principle against the Vignelli is-this-testable-rule discipline. Grep verification: `rg -n 'weight: 3' distilled-principles/index.yaml` returns line 20. The question's History block confirms: "foundational weight 3 assigned per bcf-3-2 prompt directive (this question is the depth-anchor of the distilled-principles framework)."

**Sensorial-coherence digital-only-scope.** All five `sensorial-coherence` questions are scoped to visual and motion only. Anti-pattern grep for 'sonic' in the sensorial-coherence corpus returned zero hits. The framework's v1 digital-only scope is respected throughout.

**Inclusive-inputs as-constraint framing.** All six `inclusive-inputs` questions frame IDT constraints as visual-direction inputs operating at the brand-direction stage — not as accessibility QA checks run after design decisions are fixed. Anti-pattern grep for 'accessibility QA' and 'axe-core' returned zero hits. Two contextual mentions of 'WCAG audit' appear only in negative/distinguishing prose that reinforces the as-constraint framing.

**Structural verification summary:**
- Nine directories: all present ✓
- Nine index.yaml files: all present ✓
- `framework_category: visual` in all nine: 9 hits ✓
- `framework_category: verbal` in nine Visual corpora: 0 hits ✓
- Per-corpus `total_questions` matches `^  - id:` count: all match ✓ (semiotic-positioning:6, aaker-visual-bridge:6, visual-spectra:6, reference-gathering:3, pattern-surfacing:6, distilled-principles:6, fixed-vs-variable-decomposition:5, sensorial-coherence:5, inclusive-inputs:6)
- `weight: 3` in semiotic-positioning and distilled-principles: 1 hit each ✓
- `weight: 3` in other seven corpora: 0 hits ✓
- `weight: 1` across all nine: 0 hits ✓
- `weight: [45]` across all nine: 0 hits ✓
- `## Purpose` sections: 49 (= total questions) ✓
- `## Expectation` sections: 49 ✓
- `## History` sections: 49 ✓
- Surface-level question anti-patterns: 0 hits ✓
- Sonic content in sensorial-coherence: 0 hits ✓
- Accessibility QA / axe-core in inclusive-inputs: 0 hits ✓
- Scope containment: only 9 new Visual corpus directories in `git status`; no modifications to existing files ✓
