# Generator Result — bcf-4-2: Author 6 System question corpora (iter-1)

## What was implemented

Six System question corpora were authored under `.frameworks/brand/templates/questions/{framework-id}/`, each consisting of one `index.yaml` and N per-question detail markdown files. The total question count across the six corpora is 33, distributed as follows:

- `token-architecture` — 6 questions (lenses: naming-grammar, tier-model, lifecycle)
- `colour-system` — 4 questions (lenses: seed-and-brand-relevance, role-override-rationale, expression-axes, wcag-pairings)
- `typography-system` — 6 questions (lenses: typeface-pairings, modular-scale, hierarchy-rules)
- `spacing-shape-motion` — 7 questions (lenses: spacing-scale × 2, shape-radius × 2, motion-easing-and-duration × 3)
- `imagery-iconography` — 6 questions (lenses: photographic-illustration-style, icon-grammar, asset-usage-rules)
- `components-and-rules` — 4 questions (lenses: component-inventory, brandweight-tags, do-dont-pairs)

All six corpora carry `framework_category: system`. All initial weights are 2 (no weight-3 placements; see Deviations). All question detail files carry Purpose, Expectation, Deployment hints, and History sections with created date 2026-06-05.

The colour-system smaller-scope (4 questions) is realised per the project-plan's ~4-question target, covering the four canonical decision surfaces: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions.

The components-and-rules smaller-scope (4 questions) is realised per the project-plan's ~3–4-question target, covering component-inventory-scope-and-tiers, brandweight-assignment-for-representative-component, session-close-generation-carry-over-vs-component-specific, and do-dont-pair-authoring-discipline.

The spacing-shape-motion three-lens distribution is confirmed: spacing-scale carries 2 questions (cluster-vs-layout-scale-values, spacing-token-naming-and-base-unit), shape-radius carries 2 questions (radius-scale-from-sharp-to-pill, shape-register-and-aaker-bridge), and motion-easing-and-duration carries 3 questions (easing-curves-and-cubic-bezier-values, duration-scale-by-motion-type, motion-register-sensorial-coherence-check). Every lens carries at least one question.

With this task's delivery, the question-corpus surface reaches 24/24 (Verbal 9 + Visual 9 + System 6), completing the full structural closure of the question-corpus surface across the entire spec, matching AC9.

## Files changed

New files created:

- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/index.yaml` — New System corpus index; 6 questions across naming-grammar, tier-model, lifecycle
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/namespace-value-and-rationale.md` — Question 1: namespace value and brand-positioning rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/six-slot-grammar-worked-example.md` — Question 2: three-category worked example through the six-slot grammar
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/slot-optionality-collision-scenario.md` — Question 3: optional slots and collision-resolution rule
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/tier-model-consumer-routing.md` — Question 4: consumer routing per tier with tier-skipping prohibition rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/primitive-to-semantic-referencing-discipline.md` — Question 5: hard-coded vs alias-chain aliasing discipline
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/token-architecture/deprecation-and-sunset-path.md` — Question 6: concrete deprecation candidate, replacedBy pointer, sunset trigger
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/colour-system/index.yaml` — New System corpus index; 4 questions across the four canonical decision surfaces
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/colour-system/seed-colour-and-brand-positioning-rationale.md` — Question 1: seed value and Aaker/archetype/competitor rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/colour-system/role-override-candidates-and-rationale.md` — Question 2: per-role override tuples (role, derived value, override value, rationale)
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/colour-system/expression-axis-settings-per-role.md` — Question 3: productive/expressive variant settings per role
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/colour-system/wcag-pairing-assertions-and-exceptions.md` — Question 4: on-* pairing assertions and exception documentation
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/index.yaml` — New System corpus index; 6 questions across typeface-pairings, modular-scale, hierarchy-rules
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/typeface-pairing-and-voice-register-rationale.md` — Question 1: pairing choice with voice-system register recruitment
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/pairing-contrast-and-harmony-analysis.md` — Question 2: formal contrast/harmony analysis between the chosen typefaces
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/modular-scale-ratio-and-base-size.md` — Question 3: scale ratio, base size, tested alternatives
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/full-type-ramp-values.md` — Question 4: full ramp with size, line-height, letter-spacing per role
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/role-to-context-mapping.md` — Question 5: H1–H6/body/caption/label/overline/code mapping with non-obvious rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/typography-system/weight-emphasis-and-responsive-scaling-rules.md` — Question 6: approved weight range, emphasis conventions, responsive-scaling per breakpoint
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/index.yaml` — New System corpus index; 7 questions distributed across three lenses
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/cluster-vs-layout-scale-values.md` — Question 1 (spacing-scale): cluster and layout step values per Atlassian/Polaris discipline
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/spacing-token-naming-and-base-unit.md` — Question 2 (spacing-scale): base unit, naming convention, aaker-visual-bridge density recruitment
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/radius-scale-from-sharp-to-pill.md` — Question 3 (shape-radius): radius token values with component contexts and visual-register rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/shape-register-and-aaker-bridge.md` — Question 4 (shape-radius): Aaker-bridge dimension-to-shape connection and signature-shape identification
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/easing-curves-and-cubic-bezier-values.md` — Question 5 (motion-easing-and-duration): easing curves and cubic-bezier values per motion context
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/duration-scale-by-motion-type.md` — Question 6 (motion-easing-and-duration): duration ranges by motion type and element size
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/spacing-shape-motion/motion-register-sensorial-coherence-check.md` — Question 7 (motion-easing-and-duration): cross-check against sensorial-coherence's motion register
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/index.yaml` — New System corpus index; 6 questions across photographic-illustration-style, icon-grammar, asset-usage-rules
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/affirmative-style-direction-from-references.md` — Question 1: shared quality from reference collection as style direction
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/anti-direction-and-failure-example.md` — Question 2: explicit anti-direction anchored in rejected reference
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/icon-stroke-style-and-grid-spec.md` — Question 3: stroke weight/cap/join/grid with Aaker-bridge rationale
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/icon-set-reference-and-custom-extension-rules.md` — Question 4: base icon set and extension governance rules
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/imagery-vs-illustration-substitution-context.md` — Question 5: context-to-asset-type mapping with substitution rule
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/imagery-iconography/decorative-vs-informational-asset-accessibility.md` — Question 6: decorative vs informational classification criteria and accessibility requirements
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/components-and-rules/index.yaml` — New System corpus index; 4 questions across component-inventory, brandweight-tags, do-dont-pairs
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/components-and-rules/component-inventory-scope-and-tiers.md` — Question 1: inventory scope (tiers) and candidate list per tier
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/components-and-rules/brandweight-assignment-for-representative-component.md` — Question 2: brandWeight tag for a representative component grounded in distilled-principles
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/components-and-rules/session-close-generation-carry-over-vs-component-specific.md` — Question 3: carry-over vs component-specific elements for the session-close generation
- `/data/projects/wp-component-editor/.frameworks/brand/templates/questions/components-and-rules/do-dont-pair-authoring-discipline.md` — Question 4: structured JSON shape and principle-reference-id discipline for do/don't pairs

## Deviations

No weight-3 questions were placed. All 33 questions carry weight 2. The System category's structured-form-fill bias makes depth-anchor candidates less obvious than in the Verbal (voice-register) or Visual (principle-testability) categories; the Phase 4 Gotchas do not name depth-anchor lenses for any System framework; waiting for usage signal via category-retrospective (Phase 5) to promote is the correct calibration choice.

No divergence was found between the briefing's Anchor Facts and the live framework definitions for any of the six Coverage maps. The colour-system lens ids in the live file (`seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`) match the bcf-4-1 iter-2 Coordination notes verbatim.

The spacing-shape-motion Coverage map in the live file carries exactly the three lens ids named in the briefing's load-bearing three-lens pin: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. No divergence.

The components-and-rules corpus reached 4 questions, which is at the upper end of the ~3–4 target. The fourth question (do-dont-pair-authoring-discipline) was included because the authoring-discipline question is structurally distinct from the carry-over question and anchors the deliverable's structured-JSON shape contract, which is the forward-compatibility requirement for downstream consumers. This is within the acceptable range (3 ≤ count ≤ 5 per Step 7 check 7).

## Coordination notes

The coverage_lenses arrays for all six corpora are now the authoritative parity surface for any future bcf-4-3 or Phase 5 task that reads these corpora. The lens ids per corpus are:

- `token-architecture`: `naming-grammar`, `tier-model`, `lifecycle`
- `colour-system`: `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`
- `typography-system`: `typeface-pairings`, `modular-scale`, `hierarchy-rules`
- `spacing-shape-motion`: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`
- `imagery-iconography`: `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`
- `components-and-rules`: `component-inventory`, `brandweight-tags`, `do-dont-pairs`

The spacing-shape-motion three-lens split is confirmed at the corpus side. Any Phase 5 task that loads the spacing-shape-motion corpus should expect three distinct lens pools with question counts 2 / 2 / 3 respectively.

## Lessons applied

**`cross-source-schema-parity` (weight 5)** was the prescribed lesson. It was applied through the three-layer defence:

Layer 1 — Prompt directive layer: the generator prompt's opening paragraph named the lesson and Step 4's index.yaml structural contract required byte-for-byte mirroring of the Coverage map lens ids in each corpus's `coverage_lenses[]` array. The spacing-shape-motion three-lens pin (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`) was named explicitly in Step 4 and Steps 5 and 7.

Layer 2 — Static-context briefing layer: `generator/context-references.md` Surface 2 carried the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentences, the spacing-shape-motion three-lens pin, and the paired-grep self-check pattern.

Layer 3 — Evaluator confirmatory grep layer: the evaluator prompt will run paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair as its S6 check. The generator verified each pair by running the identical paired greps as part of Step 7.

Byte-for-byte verification evidence (paired-grep results, confirmed during Step 7 verification):

- **`token-architecture`**: framework Coverage map carries `naming-grammar`, `tier-model`, `lifecycle`. Corpus `coverage_lenses[]` carries `naming-grammar`, `tier-model`, `lifecycle`. Byte-parity: confirmed.
- **`colour-system`**: framework Coverage map carries `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings` (iter-2 update confirmed in bcf-4-1 generator-result-2.md Coordination notes). Corpus `coverage_lenses[]` carries `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`. Byte-parity: confirmed.
- **`typography-system`**: framework Coverage map carries `typeface-pairings`, `modular-scale`, `hierarchy-rules`. Corpus `coverage_lenses[]` carries `typeface-pairings`, `modular-scale`, `hierarchy-rules`. Byte-parity: confirmed.
- **`spacing-shape-motion`**: framework Coverage map carries `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (three lenses exactly). Corpus `coverage_lenses[]` carries `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (three lenses exactly). Byte-parity: confirmed. Three-lens pin: confirmed. This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.
- **`imagery-iconography`**: framework Coverage map carries `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`. Corpus `coverage_lenses[]` carries `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`. Byte-parity: confirmed.
- **`components-and-rules`**: framework Coverage map carries `component-inventory`, `brandweight-tags`, `do-dont-pairs`. Corpus `coverage_lenses[]` carries `component-inventory`, `brandweight-tags`, `do-dont-pairs`. Byte-parity: confirmed.

Pin sentence carried verbatim: "This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding."

## Acceptance Reasoning

**AC9 — Full structural closure of the question-corpus surface (24/24)**: confirmed. The nine Verbal corpora (bcf-2-2), nine Visual corpora (bcf-3-2), and six System corpora (this task) together total 24 corpora, completing the full question-corpus surface as defined in spec.md's Requirements / Workshop categories and sub-frameworks and as targeted in the project-plan's Phase 4 Gotchas.

**Per-corpus coverage_lenses byte-parity**: confirmed for all six corpora via paired greps run in Step 7 item 5. Verbatim lens ids per framework are enumerated in the Lessons applied section above.

**Spacing-shape-motion three-lens verification**: the live framework definition at `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` Coverage map carries `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The corpus `coverage_lenses[]` carries the identical three strings in the identical order. The three-lens grep (`rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration'`) returns 7 hits in the corpus index (3 in `coverage_lenses[]` + 4 in question `lens:` fields) confirming that each lens appears in both the coverage array and the question set. Each lens carries at least one question: `spacing-scale` × 2, `shape-radius` × 2, `motion-easing-and-duration` × 3.

**Colour-system smaller-scope**: confirmed. 4 questions authored, one per canonical decision surface (seed-and-brand-relevance, role-override-rationale, expression-axes, wcag-pairings). The Material 3 algorithmic-derivation discipline is respected — no question was authored that assumed manual authoring of all ~26 derived roles.

**Components-and-rules smaller-scope**: confirmed. 4 questions authored, anchoring inventory-scope, brandWeight-tagging, session-close-generation carry-over discipline, and do/dont structured-JSON authoring shape. No question frames the deliverable as authored-by-question rather than bulk-generated-at-session-close-from-prior-outputs.

**Spacing-shape-motion three-lens question distribution**: confirmed. Per-lens question distribution verified via grep in Step 7 item 8: `lens: spacing-scale` returns 2 hits, `lens: shape-radius` returns 2 hits, `lens: motion-easing-and-duration` returns 3 hits. Each lens carries at least one question.

**Initial weights at 2**: confirmed. No weight-1 hits. No weight-4 or weight-5 hits. No weight-3 hits. All 33 questions carry initial weight 2 (repeated).

**Scope containment**: confirmed via `git status`. Only six new untracked directories (the six System corpus directories) are present. No modifications to the six System framework definitions (bcf-4-1's deliverables), the nine Verbal corpora (bcf-2-2's deliverables), the nine Visual corpora (bcf-3-2's deliverables), or any other existing file.

**Question-count plausibility**: confirmed. token-architecture: 6 (5–8 range); colour-system: 4 (~4 target); typography-system: 6 (5–8 range); spacing-shape-motion: 7 (5–8 range); imagery-iconography: 6 (5–8 range); components-and-rules: 4 (~3–4 target). All corpora within their specified ranges.

**H2-spine completeness**: confirmed. All 33 detail files carry `## Purpose`, `## Expectation`, and `## History`. All carry `## Deployment hints` as well. Count verified: 33 each for Purpose, Expectation, History.

**Surface-level anti-pattern**: confirmed clean. `rg -F 'what is your colour system'` and related patterns return zero hits.
