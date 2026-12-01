# Code Review: brand-creation-framework - Phase 4: System frameworks + corpus

## Summary

Phase 4 authored the System half of the brand framework registry across two implementation tasks: six framework definitions under `.frameworks/brand/templates/frameworks/` (bcf-4-1) and six matching question corpora under `.frameworks/brand/templates/questions/{system-slug}/` (bcf-4-2, 6 directories = 6 `index.yaml` + 33 per-question detail markdown files). Total Phase 4 surface: 45 new files across two commits (`f8dbef93` and `2c133db4`) — plus the task-folder scaffolding commit (`b14957b1`).

bcf-4-1 passed at iter-2 after an iter-1 Medium finding (colour-system Coverage map carried three lenses where the Facilitator notes named four decision surfaces) was resolved by splitting `seed-and-roles` into `seed-and-brand-relevance` + `role-override-rationale`. bcf-4-2 passed at iter-1 with zero findings. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all six framework definition ↔ corpus pairs (20 lens ids total — token-architecture 3 + colour-system 4 + typography-system 3 + spacing-shape-motion 3 + imagery-iconography 3 + components-and-rules 3). The spacing-shape-motion three-lens load-bearing pin (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`) holds verbatim with question distribution 2 / 2 / 3 across the three lenses. The init SKILL's framework registry (bcf-1-3 File 1) references all six System slugs at lines 291 / 298 / 305 / 312 / 319 / 326 with `category: system` × 6. All four canonical Phase 4 Gotcha framings (token-architecture runs-first within System with naming-grammar/tier-model/lifecycle substrate, colour-system Material 3 algorithmic role generation + ~4-question corpus, spacing-shape-motion three-lens combined framework, components-and-rules brandWeight + largest-deliverable + session-close-generation framing + ~4-question corpus) landed verbatim in the corresponding Facilitator notes paragraphs. The structured-form-fill bias cue appears in all six Facilitator notes paragraphs. Zero weight-3 placements across the 33 questions (Phase 4 default, per the briefing's depth-anchor surface absence rationale). Zero `framework_category: verbal` or `framework_category: visual` slips. Phase 4 closes the framework-definition AND question-corpus surfaces at the full 24/24 — the headline structural closure of the spec's seed-content surface.

## Changes Overview

| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/token-architecture.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/colour-system.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/typography-system.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/spacing-shape-motion.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/imagery-iconography.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/components-and-rules.md | +23/-0 | PASS |
| .frameworks/brand/templates/questions/{system-slug}/ (× 6) | 6 directories, 6 index.yaml, 33 detail files | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good

The five-section spine (H1 + Purpose + Coverage map + Facilitator notes + Primary sources) imported cleanly from discovery's `ikigai.md` / `storybrand.md` / `three-word-brief.md` reference shape and bcf-2-1 / bcf-3-1's Verbal + Visual precedents. All six framework definitions hit exactly 1 H1 + 4 H2s in canonical order (`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`) with no drift. Line counts (23–24 per file) sit at the discovery framework's tighter end and within bcf-3-1's Visual precedent range (22–25 lines) — appropriate for the more structurally constrained System category where the intellectual substrate is design-system practice with concrete operational disciplines rather than open conceptual exploration.

The load-bearing cross-source coverage-lens parity is byte-perfect across all six framework ↔ corpus pairings (Appendix B). The three-layer defence (generator-prompt directive in Step 4, static-context Surface 2 briefing block with paired-grep self-check, evaluator Phase S6 confirmatory grep) is visible in code at all three layers and held byte-for-byte through iter-1 with zero drift caught at evaluation time. This is the fourth successful application of `cross-source-schema-parity` (weight 5) in this spec after bcf-1-3, bcf-2-2, and bcf-3-2. Most load-bearingly, the spacing-shape-motion three-lens pin (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`) held verbatim across the framework Coverage map and the corpus `coverage_lenses[]` with question distribution across all three lenses (2 + 2 + 3 = 7 questions) — the most structurally consequential parity check for Phase 4 landed cleanly through every layer of the defence.

All four canonical Phase 4 Gotcha framings landed verbatim in the corresponding Facilitator notes paragraphs: `token-architecture` carries the runs-first-within-System framing ("Because the framework runs first within System, the orchestrator's default ordering surfaces it before any other System framework") alongside the naming-grammar + tier-model + lifecycle substrate explicit at multiple paragraphs; `colour-system` carries the Material 3 algorithmic role generation + the four decision surfaces + the ~4-question shorter corpus shape explicit; `spacing-shape-motion` carries the three-lens combined framework with the lens ids verbatim and the independent-surfaces discipline named ("The three lenses are independent surfaces and not every session needs to touch all three with equal depth"); `components-and-rules` carries the brandWeight tagging (substrate / functional / expressive) + largest-deliverable + session-close-generation framing ("the bulk of the per-component metadata is generated at session-close from prior outputs rather than authored question-by-question") + ~3–4-question corpus shape.

The structured-form-fill bias cue appears in all six Facilitator notes paragraphs — verified via sweep returning at least one hit per file across the six framework definitions. The System-category-wide cue lands consistently with phrasings like "the structured-form-fill bias that characterises all System-category workshops" (token-architecture), "the structured-form-fill bias of the System category" (colour-system), "the structured form-fill bias of the System category" (typography-system, spacing-shape-motion, imagery-iconography), and "the structured form-fill bias of the System category, but with a distinctive shape" (components-and-rules — the framework-specific elaboration noting the deliverable is bulk-generated rather than authored question-by-question).

The per-framework visual-artefact embedding affordances are named appropriately in each Facilitator notes paragraph with the System category's heavy table-shape emphasis: naming-grammar / tier-model / lifecycle tables for token-architecture; inline HTML swatches + WCAG pairing matrix + expression-axis swatch sets for colour-system; inline type-sample HTML + modular-scale table + weights-and-constraints table for typography-system; spacing-scale table + radius-scale table with visual swatches + motion duration-and-easing matrix for spacing-shape-motion; image-reference layouts + icon SVG grid for imagery-iconography; brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables for components-and-rules.

Per-framework sibling-Verbal + sibling-Visual recruitment notes are present in each Facilitator notes paragraph per the briefing's Anchor Facts: `colour-system` recruits `aaker-visual-bridge` + `distilled-principles`; `typography-system` recruits `voice-system` + `visual-spectra`; `spacing-shape-motion` recruits `distilled-principles` and cross-checks against `sensorial-coherence`; `imagery-iconography` recruits `reference-gathering` + `aaker-visual-bridge`; `components-and-rules` recruits `do-dont-pairs` + `distilled-principles` + `fixed-vs-variable-decomposition`; `token-architecture` correctly names implicit consumption of discovery's three-words and brand-architecture for the namespace slot (as the substrate-establishing framework, it does not recruit specific upstream sibling frameworks at session-time).

The init SKILL's framework registry (bcf-1-3 File 1) carries `file: <system-slug>.md` and `category: system` for all six System slugs at lines 291–326 (Appendix C). The Phase 4 deliverable slugs match the registry one-for-one — the runner's load step will resolve at workshop runtime without slug drift. Phase 4 closes the full 24-framework registry reverse-reference (9 Verbal from Phase 2 + 9 Visual from Phase 3 + 6 System from Phase 4); the registry's reverse-reference surface is now fully audited across all 24 frameworks.

The weight calibration is exactly zero foundational weight-3 placements across the 33 System questions — the Phase 4 default. The briefing's Anchor Facts explicitly named that depth-anchor candidates are less obvious for System than for Verbal (voice-register) or Visual (semiotic-positioning square-articulation, distilled-principles testability), and the four canonical Gotcha framings do not name depth-anchor lenses for any System framework. Usage signal via Phase 5's category-retrospective is the correct calibration path. The discipline held cleanly across all six corpora.

The smaller-scope corpora hit their targets exactly: colour-system at 4 questions (~4 target, one per canonical decision surface — seed-and-brand-relevance, role-override-rationale, expression-axes, wcag-pairings — respecting the Material 3 algorithmic-derivation discipline); components-and-rules at 4 questions (~3–4 target, anchoring component-inventory-scope-and-tiers, brandweight-assignment-for-representative-component, session-close-generation-carry-over-vs-component-specific, do-dont-pair-authoring-discipline — respecting the bulk-generated-at-session-close-from-prior-outputs discipline). The four standard System corpora carry 6 / 6 / 7 / 6 questions within the 5–8 target range. Total questions across the six System corpora: 33.

The System-category-specific anti-pattern surfaces are clean: zero `framework_category: verbal` or `framework_category: visual` hits across the six System corpora (the double-copy-paste-hazard from two prior categories did not materialise); zero hits for `for each component` / `list every component` / `name each component` in components-and-rules (no per-component authoring assumption); one `each role` hit in colour-system's `expression-axis-settings-per-role.md` Purpose section ("for each role where the brand intends a productive-vs-expressive split") that the bcf-4-2 evaluator correctly assessed as a quantifier over a subset, with the surrounding prose explicitly confirming selective application ("A brand may choose to apply the expression axis to only two or three key roles") — the Material 3 algorithmic-derivation discipline is respected, not violated.

The depth-surface question discipline holds across the 33 questions with the System adaptation cleanly applied. Sampled detail files anchor in specific observable phenomena (sensorial-coherence motion-register cross-check, specific candidate token for deprecation), recent moments, concrete artefacts (Curtis six-slot grammar worked example, brandWeight tag for representative component), or productive constraints (the productive-vs-expressive expression-axis decision), with the answer shape being a token-decision value + rationale rather than open reflection. No surface-level "what's your token system?" patterns observed.

Citation specificity is uniformly high. All Primary sources blocks cite specific named authors with work titles and years or named design-system corpora with URLs: Nathan Curtis EightShapes 2020 + W3C DTCG v1 October 2025 + Atlassian token lifecycle for token-architecture; Material Design 3 + IBM Carbon + WCAG 2.2 W3C 2023 for colour-system; Bringhurst 2012 + Tim Brown 2013 + Ellen Lupton 2010 for typography-system; Atlassian + Shopify Polaris + Material Motion for spacing-shape-motion; Brad Frost subatomic 2024 + Material Symbols + Lucide + Phosphor Icons for imagery-iconography; Brad Frost Atomic Design 2016 + subatomic 2024 + shadcn registry schema + Zeroheight for components-and-rules. Anti-pattern grep for `various authors|the standard literature|various design-system practitioners|various practitioners|various design strategists` returns zero hits across all six framework definitions.

bcf-4-1 took two iterations to land (one Medium finding on colour-system Coverage map → iter-2 surgical fix). bcf-4-2 landed iter-1 pass with zero findings. Process reflections from both generator + evaluator agents report low tool friction with the only friction notes being an `rg` exit-1 misread (anti-pattern grep returning zero hits) and the colour-system `each role` false-positive context-read (resolved with one Read call). The Phase 3 review's four prompt-evolution recommendations (token-limit fallback in briefing Anchor Facts, destination-path-confirmation reminder, parallel framework + corpus batching, lens-id-prose-hit-count note) all surfaced as friction-eliminating in the Phase 4 reflections — particularly the parallel-batching pattern, which the bcf-4-2 evaluator confirmed halved round-trips on the six-framework S6 sweep relative to a sequential pattern.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

None.

### Process Observations

#### Common Friction Points

Both Phase 4 tasks reported low tool friction in their process reflections. The bcf-4-1 generator reflection records all six Write calls succeeding on first attempt with destination-path-confirmation discipline applied before each call (zero path errors); all `rg` verification checks (Checks 2–12) returning results on first attempt; all predecessor reference reads (ikigai.md, storybrand.md, three-word-brief.md, aaker-dimensions.md, aaker-visual-bridge.md, distilled-principles.md, system.md, research-summary.md) succeeding cleanly. One minor friction note: the anti-pattern grep for generic attribution returned exit code 1 (zero matches — the expected success signal) and required confirming by inspection that exit code 1 from rg means no matches found, not a tool failure.

The bcf-4-1 iter-2 evaluator reflection (the load-bearing iteration) records zero tool friction across all phases — verbatim greps for the new colour-system lens ids, paired greps for the four new lens ids in a single chained call, and re-runs of all S-phase / P-phase checks for the unchanged five files all passing identically to iter-1 with no retries.

The bcf-4-2 generator reflection records zero friction — all six index.yaml files, all 33 detail markdown files, all initial parallel reads, all paired greps, and all Step 7 verification checks executing cleanly on first attempt. The predecessor handoff structure scan (Glob for generator-result-*.md) correctly identified generator-result-2.md as the highest-numbered iteration, preventing a colour-system parity error (the bcf-4-1 iter-1 lens-ids would have produced a parity mismatch; the iter-2 lens-ids were the canonical source).

The bcf-4-2 evaluator reflection records one minor friction note: the S13 colour-system role-by-role anti-pattern grep `rg -F 'each role'` returned a hit in `expression-axis-settings-per-role.md` (in legitimate Purpose section prose — "for each role where the brand intends a productive-vs-expressive split" — as a quantifier over a subset, not a prompt to author all 26 derived roles). The evaluator correctly read the full file to confirm not a finding. One additional Read call was consumed. The evaluator's suggestion is to refine the S13 anti-pattern grep pattern from `each role` to a more precise `all \d+ roles` or `each of the \d+ roles` to target the numeric-all-roles pattern specifically.

**Phase 3 review's four prompt-evolution recommendations all reduced friction as expected on their fourth+ application**. The bcf-4-2 evaluator reflection explicitly confirms recommendation 3 (parallel framework + corpus batching): "Parallel framework + corpus batching worked exactly as designed — six paired reads (framework Coverage map + corpus coverage_lenses) batched three per message reduced round-trips by half compared to sequential sweep pattern. No retries needed." The bcf-4-1 generator reflection implicitly confirms recommendation 1 (briefing-as-primary-read): the briefing's Anchor Facts carried the load-bearing System-6 enumeration + four Gotcha framings + sibling recruitment + embedding affordances + citation pins; neither spec.md (which exceeds the 25,000-token Read limit) nor project-plan.md (which also exceeds it) surfaced token-limit friction. The bcf-4-1 generator reflection confirms recommendation 2 (destination-path-confirmation): the discipline was applied before each Write call with zero path errors. Recommendation 4 (lens-id-prose-hit-count) is implicitly confirmed by the bcf-4-2 paired-grep S6 sweep returning the expected 1–3 hits per lens with no zero-hit surprises or false multi-hit findings.

#### Effective Patterns

The four-surface `context-references-conventions.md` static-context shape is now on its sixth application (bcf-1-3, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2, and Phase 4 bcf-4-1 + bcf-4-2 = seven applications counting both Phase 4 tasks). Each Phase 4 application pre-empted friction the same way Phases 2 + 3 did: Surface 1's predecessor-output read list scoped what to load (the six bcf-4-1 framework definitions for bcf-4-2 in particular were essential, with bcf-4-1 iter-2 named as the load-bearing read for colour-system's lens-id update), Surface 2's Anchor Facts pre-loaded the canonical content verbatim (the four Gotcha framings, the per-framework embedding affordances, the per-framework sibling-Verbal+Visual recruitment, the citation pins, the spacing-shape-motion three-lens load-bearing pin), Surface 3's live-files-win override clause stayed declared-but-not-invoked across both Phase 4 tasks (the briefings stayed accurate against the live framework definitions after the bcf-4-1 iter-2 colour-system Coverage map update was registered in the bcf-4-2 briefing), and Surface 4's per-deliverable structural contract gave each generator a complete schema to compose against.

The `cross-source-schema-parity-briefing.md` briefing block is on its fourth clean application (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for Verbal coverage_lenses ↔ Coverage map parity; bcf-3-2 for Visual coverage_lenses ↔ Coverage map parity; bcf-4-2 for System coverage_lenses ↔ Coverage map parity with the spacing-shape-motion three-lens load-bearing sub-pin added as an explicit sub-section). The canonical-schema verbatim quote + pin sentence + paired-grep self-check pattern reliably produced byte-perfect parity across all six corpora. Zero drift caught at evaluator time. The fourth application reinforces the pattern's stability and operational shape; no modification to the briefing-block shape was needed in this fourth instance.

The spacing-shape-motion three-lens pin held cleanly through the briefing → generator → evaluator → reviewer chain. The briefing's Surface 2 named all three lens ids (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) verbatim with an explicit three-lens load-bearing pin sub-section; the generator's Step 4 named the three slugs verbatim; the generator's Step 7 verbatim grep confirmed all three present in the framework Coverage map and the corpus `coverage_lenses[]` plus the question distribution check (2 / 2 / 3); the evaluator's Phase S6 paired grep + Phase S7 distribution sub-check confirmed byte-parity; the reviewer's Appendix B sub-audit (this review) confirmed all six layers held. This is the load-bearing structural pin for Phase 4 and the most consequential parity check across the entire spec; the four-layer defence held without a single drift signal.

The per-deliverable verbatim grep sweep at Step 7 of both generator prompts (bcf-4-1's nine pre-publish greps including the four Gotcha framings + slug match + citation density; bcf-4-2's thirteen including the cross-source paired greps + spacing-shape-motion three-lens sub-grep + framework_category: system check + total_questions consistency + weight calibration + scope containment) caught only the one Medium finding at iter-1 of bcf-4-1 (colour-system Coverage map lens count — and that was caught at the evaluator Phase Q4 qualitative re-read, not at Step 7 because Step 7 verifies presence not count). Once the Coverage map iter-2 fix landed, every subsequent check passed first run. The qualitative re-read in Phase Q remains load-bearing as a backstop to the structural greps.

The two-task chain bcf-4-1 → bcf-4-2 held cleanly across the iter-2 contract update. The bcf-4-2 generator runtime-read each framework definition's live Coverage map (Surface 1 prescribed this; the generator handoff confirms it happened and that the bcf-4-1 generator-result-2.md was the authoritative read for the colour-system lens-id update). The briefing's Anchor Facts and the live framework definitions agreed across all six pairings after the iter-2 colour-system update was registered. The two-task chain is now a verified Phase template across three consecutive successful phases (bcf-2-1 → bcf-2-2; bcf-3-1 → bcf-3-2; bcf-4-1 → bcf-4-2).

#### Prompt Improvement Recommendations

For Phase 5 generator + evaluator prompts (the direct successor) — note that Phase 5 introduces a different deliverable shape (session-skill / skill-implementation generator templates rather than `general.md` for parallel-static-content authoring), so the recommendations below distinguish between parallel-file-authoring-shape improvements (carry forward for future seed-content authoring across the brand spec or comparable specs) and Phase-5-specific concerns (which won't reuse this shape):

1. **Refine the colour-system role-by-role anti-pattern grep pattern (carry forward for any future similar seed-content task)**. Path: any future evaluator prompt with a System-category role-by-role anti-pattern check. Change: refine the grep from `each role` to the more precise `all \d+ roles` or `each of the \d+ roles` to target the numeric-all-roles pattern specifically. Evidence: bcf-4-2 process-reflection-evaluator's suggestion — the `each role` pattern matches legitimate explanatory prose ("for each role where the brand intends a productive-vs-expressive split") as well as the anti-pattern, requiring one additional Read call to disambiguate. Rationale: minor friction surface but the load-bearing pattern is the numeric-all-roles assumption, not the quantifier-over-a-subset prose; the refinement targets the anti-pattern precisely.

2. **Codify the spacing-shape-motion three-lens pin pattern as a sub-discipline addition to `cross-source-schema-parity.md`**. Path: `.context/praxis/lessons/cross-source-schema-parity.md`. Evidence: the four-layer defence (briefing pin sub-section + generator Step 4/Step 7 verbatim + evaluator S6 sub-audit + reviewer Appendix B sub-audit) held cleanly for a multi-lens load-bearing structural pin within an N-source parity check. Rationale: the three-lens pin is a specific instance of "the canonical source carries N sub-pins within a larger parity check, and each sub-pin requires its own verbatim verification across all N source layers"; this is the natural progression from the existing N-source schema-parity discipline. See Section 2 for the detailed action.

3. **Carry forward the briefing-as-primary-read pattern and the parallel framework + corpus batching pattern verbatim**. Both patterns are now firmly settled (fourth and third clean applications respectively in this spec). No modification needed; Phase 5 generator and evaluator prompts should inherit them without change for any future seed-content tasks. Phase 5's session-skill / skill-implementation deliverables will use different templates entirely — these patterns are for the parallel-file authoring shape that ends at Phase 4 close in this spec.

4. **Phase 5 task-creation prompts should treat the parallel-file authoring shape as firmly closed for this spec**. Seven clean applications (bcf-1-2, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2, bcf-4-1, bcf-4-2) reinforce Phase 2 review's no-new-template decision; the four-surface `context-references-conventions.md` checklist on its sixth application is at full stability for any future similar work. Phase 5 introduces session-skill / skill-implementation generator templates with different operational shapes (conversational discipline, session-artefact schema authoring); the parallel-file shape's evolution is effectively complete for this spec.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**bcf-4-1** — empty `lessons` array. The generator-handoffs' "Lessons applied" sections record: `The lessons array in tasks/index.yaml for task bcf-4-1 is empty ([]). No lessons were prescribed for this task.` Both iter-1 and iter-2 handoffs record the empty-array state explicitly per the enumeration discipline. The progress session (session-011.md) reads: `The lessons array in tasks/index.yaml for task bcf-4-1 is empty ([]). No prescribed lessons. Not applicable.` Both the handoffs and the session record the empty-array state explicitly rather than paraphrasing as "no lessons applied". The cross-source-schema-parity discipline was applied instrumentally at lens-id design time (lens ids authored as stable kebab-case slugs capturing genuine method dimensions, designed to give bcf-4-2 clean anchors) — the discipline acted as forward-anchoring without being prescribed for the upstream task. The iter-1 Medium finding on colour-system Coverage map (three lenses where four decision surfaces were named) and its iter-2 surgical fix is an in-spec demonstration of the discipline catching parity drift within a single file (Coverage map ↔ Facilitator notes paragraph naming the same decision surfaces) — a complementary axis to the cross-source parity discipline that bcf-4-2 was prescribed.

**bcf-4-2** — `cross-source-schema-parity` (weight 5). The three-layer defence is visible in code at all three layers:

- **Layer 1 (prompt directive)**: `tasks/bcf-4-2/generator/prompt.md` Step 4 directs the generator to mirror the framework definition's Coverage map lens ids byte-for-byte into `coverage_lenses[]` with the spacing-shape-motion three-lens pin explicit at multiple steps (Step 4, Step 5, Step 7). Confirmed via the generator handoff's "Lessons applied" section, which cites the three layers and the byte-parity verification evidence per framework.

- **Layer 2 (static-context briefing)**: `tasks/bcf-4-2/generator/context-references.md` Surface 2 carries the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentence per corpus, the spacing-shape-motion three-lens load-bearing pin as an explicit sub-section, and the paired-grep self-check pattern. Confirmed via the generator handoff's enumeration of the live-files-win override consultation (no divergence between the briefing's Anchor Facts and the live framework definitions was observed after the bcf-4-1 iter-2 colour-system update was registered in the briefing).

- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-4-2/evaluator/prompt.md` Phase S6 runs paired greps for each lens id across framework definition and corpus index.yaml, with an explicit spacing-shape-motion three-lens sub-audit. Confirmed via the evaluator's Phase S6 result: "All six corpora pass byte-for-byte parity against the corresponding System framework definition's Coverage map. Zero divergence. Spacing-shape-motion three-lens pin confirmed."

The generator-handoff Acceptance Reasoning section enumerates each of the six `coverage_lenses[]` value lists and confirms byte-for-byte matching against the framework definition's Coverage map. The spacing-shape-motion three-lens verification is documented explicitly as the most load-bearing sub-check with the per-lens question distribution (2 / 2 / 3) named. This satisfies the "auditable surface for runtime enforcement" requirement named in the prompt.

The byte-parity audit (Appendix B below) confirms zero drift across all six pairings including the spacing-shape-motion three-lens sub-audit. The lesson held cleanly. This is the fourth successful application in the brand-creation-framework spec after bcf-1-3, bcf-2-2, and bcf-3-2.

### Suggested Actions

**Sharpening recommended**: `cross-source-schema-parity.md` lesson detail's Validation paragraph should be extended to document the four-axis brand-spec pattern across the brand-creation-framework spec (init-template parity at bcf-1-3 + Verbal coverage_lenses parity at bcf-2-2 + Visual coverage_lenses parity at bcf-3-2 + System coverage_lenses parity at bcf-4-2 with the spacing-shape-motion three-lens load-bearing sub-pin). The current Validation paragraph documents the discovery-spec three-axis pattern (sibling-replication at Phase 5, retrospective-and-corpus-work at Phase 6, synthesis at Phase 7) and the discovery-spec brand-spec three-axis demonstration paragraph added in Phase 3 review. Phase 4's clean fourth application provides a four-axis brand-spec pattern that completes the spec's seed-content closure — and the spacing-shape-motion three-lens sub-pin is a new operational refinement (a multi-lens load-bearing structural pin within a larger N-source parity check, requiring its own verbatim verification across all source layers). The four-axis brand-spec pattern + the three-lens sub-pin operational refinement strengthens the discipline's "applies across diverse skill shapes against diverse canonical-source shapes at multi-sub-pin granularity" claim. No weight or scope change recommended — the discipline is already at weight 5 (fundamental).

Specific text to add (suggested location: after the brand-spec three-axis paragraph already added in Phase 3 review, or as a Phase 4 close addendum):

> A fourth clean application across the brand-creation-framework spec demonstrates the pattern's stability at full closure: bcf-4-2 (six System coverage_lenses ↔ Coverage map parity at Phase 4 close, with the spacing-shape-motion three-lens load-bearing sub-pin held byte-for-byte across all four source layers — briefing-block sub-section + generator prompt Step 4/Step 7 verbatim + evaluator Phase S6 sub-audit + reviewer Phase Appendix B sub-audit — and question distribution across the three lenses verified at 2 / 2 / 3). The brand-spec four-axis pattern (init-template parity at bcf-1-3 + Verbal corpus parity at bcf-2-2 + Visual corpus parity at bcf-3-2 + System corpus parity at bcf-4-2) demonstrates the discipline holding across one scaffolding-template axis and three seed-content authoring axes at full 24/24 surface closure. The spacing-shape-motion three-lens sub-pin is a new operational refinement: when an N-source parity check carries M sub-pins (lens-id slugs within a Coverage map), each sub-pin requires verbatim verification across all N source layers, not just the canonical schema enumeration. The four-layer defence (briefing pin sub-section + generator Step verbatim + evaluator sub-audit + reviewer Appendix sub-audit) held without a single drift signal across the spacing-shape-motion three-lens pin, validating the multi-sub-pin extension.

**No new lessons recommended.**

Rationale: Phase 4 surfaced no novel friction patterns that aren't already covered by existing lessons. Both implementation tasks ran cleanly with low tool friction; the friction notes are tool-call ergonomics (rg exit-code-zero-hits parsing in bcf-4-1; rg pattern-precision for anti-pattern greps in bcf-4-2) appropriate for prompt evolution rather than lesson promotion. The cross-source-schema-parity lesson at weight 5 already covers the load-bearing axis Phase 4 demonstrated; the suggested sharpening adds documentation of the fourth successful brand application + the multi-sub-pin operational refinement without reshaping the lesson's substance.

**Sub-discipline addition warranted**: the spacing-shape-motion three-lens pin is the first clean demonstration of a multi-sub-pin extension to the discipline (sub-pins within a larger N-source parity check). The sub-discipline shape: "when an N-source parity check carries M sub-pins (e.g., M lens-id slugs within a Coverage map), each sub-pin requires verbatim verification across all N source layers, not just the canonical schema enumeration; the per-sub-pin verification adds M × N verbatim greps to the existing N greps of the canonical schema." This sub-discipline addition is appropriate as a Validation-paragraph annotation rather than a new lesson because the operational shape is a refinement of the existing discipline's verbatim-greps-at-evaluator-time mechanic, not a new discipline.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**bcf-4-1**: The prompt's effectiveness was high — the generator-handoffs matched the task-creation-result's prompt-design intent across all five named accomplishments (parallel five-section file authoring at six-file System scale, four canonical per-framework Gotcha framings, per-framework sibling Verbal + Visual recruitment, per-framework visual-artefact embedding affordances with table-shape emphasis, citation specificity). The static `context-references.md` file was load-bearing: the Anchor Facts pre-loaded the System-6 enumeration, the four Gotcha framings verbatim, the per-framework visual-artefact-embedding affordances, the per-framework sibling Verbal + Visual recruitment, and the per-framework primary-source citation pins. The briefing-as-primary-read pattern (Phase 2 review rec 1) was effective — spec.md and project-plan.md both exceeded the 25,000-token Read limit but the briefing's Anchor Facts carried the load-bearing extracts verbatim; the generator did not surface token-limit friction. `general.md` was the right generator template (static markdown, no SKILL discipline). `prompt-markdown-only.md` was the right evaluator variant (`validations: []`, markdown-only review). `validations: []` was correct — no `.ts`/`.tsx`/`.php` files were created; no command-set could meaningfully gate the deliverable. The one Medium finding (colour-system Coverage map lens count) was caught by the evaluator's Phase Q4 qualitative re-read (not by the structural greps in Phase S) — confirming that the qualitative re-read backstop is load-bearing for catching parity drift between sections of the same file that share semantic content (Coverage map enumerates lenses; Facilitator notes enumerates decision surfaces; the two must align in count and granularity).

**bcf-4-2**: The prompt's effectiveness was very high. The cross-source-schema-parity-briefing block in `context-references.md` Surface 2 was the load-bearing static-context surface — without it the generator would have keyed lens ids from memory rather than from the live framework definitions, risking drift (particularly for colour-system after the bcf-4-1 iter-2 update changed the lens-id set). The three-layer defence (prompt + briefing + evaluator) held across all six corpora with byte-for-byte parity including the spacing-shape-motion three-lens load-bearing pin. The depth-surface anchoring discipline with System adaptation (briefing's Surface 2 verbatim quote from project-plan.md + four operational surfaces + System-category worked examples) produced 33 questions all sampled-clean for depth-anchoring with token-decision-capture answer shape rather than open reflection. The System-category-specific anti-pattern surfaces (no role-by-role authoring in colour-system, no per-component authoring in components-and-rules, no framework_category: verbal or visual slips) were preserved cleanly. `general.md` combined with `cross-source-schema-parity-briefing.md` was the right generator template combination (fourth application). `prompt-markdown-only.md` was the right evaluator variant. `validations: []` was correct.

**The two-task chain held cleanly across the iter-2 contract update**. bcf-4-1 iter-2 changed the colour-system Coverage map (split `seed-and-roles` into `seed-and-brand-relevance` + `role-override-rationale`). The bcf-4-2 task-creation team registered the iter-2 lens-ids in the briefing's Surface 2 (the bcf-4-2 generator handoff confirms it read generator-result-2.md as the load-bearing predecessor read, identifying it as the authoritative final output via Glob for the highest-numbered iteration). The bcf-4-2 generator runtime-read each framework definition's live Coverage map (Surface 1 prescribed this; the generator-handoff confirms it happened: "Paired greps for all six frameworks' Coverage maps returned clean output matching expected lens ids"). The live-files-win override (Surface 3) was not invoked — the briefing's Anchor Facts and the live framework definitions agreed across all six pairings after the iter-2 colour-system update was registered. The chain demonstrates the four-surface convention's third major successful application across a dependent task pair (after bcf-2-1 → bcf-2-2 and bcf-3-1 → bcf-3-2). The contract-update mechanism (iter-2 generator-handoff named as authoritative + bcf-4-2 briefing pre-emptively updated) worked cleanly without surfacing live-files-win override friction.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-4-1 | templates/base/standard-pipeline.yaml | 11 customisations | Generator `general.md` extended with 6-file parallel verbatim grep sweep adapted from bcf-2-1 + bcf-3-1 + Phase 2 review recs 1 + 2 incorporated explicitly; evaluator `prompt-markdown-only.md` extended with 15 Phase S sub-checks (per-framework S6/S7/S8/S9 Gotcha verbatim, slug match, citation density, visual-artefact embedding mention sweep, scope containment) plus pattern-parity vs three discovery references AND eighteen Verbal+Visual precedents plus intellectual-lineage spot-check per framework |
| bcf-4-2 | templates/base/standard-pipeline.yaml | 13 customisations | Generator `general.md` combined with `cross-source-schema-parity-briefing.md` pattern (fourth application, with the spacing-shape-motion three-lens load-bearing sub-pin added as an explicit sub-section) + Phase 2 review recs 1 + 2 incorporated; evaluator `prompt-markdown-only.md` extended with 15 Phase S sub-checks (load-bearing S6 cross-source coverage_lenses parity batched in pairs per Phase 2 rec 3 with explicit spacing-shape-motion three-lens sub-audit, S7 per-question lens membership with three-lens distribution sub-check, S12 weight calibration with no foundational weight-3 for Phase 4 System, S13 System-category-specific anti-patterns), Phase 2 review recs 3 + 4 incorporated explicitly |
| bcf-4-review | templates/base/review-pipeline.yaml | 9 customisations | Review prompt `phase-review.md` extended with four appendices (A System Framework Definition Structural Conformance / B Coverage-Lens Cross-Source Parity with explicit spacing-shape-motion three-lens load-bearing sub-audit / C Init-Registry Reverse-Reference / D Acceptance Criteria Closure) layered after the three-section spine; human-decision and review-fix prompts adapted standard-unchanged; cross-source-schema-parity now has four brand-spec applications supporting Validation-paragraph update with multi-sub-pin operational refinement |

### Pattern Observations

The **parallel-file authoring shape** has now appeared as a recurring deliverable shape across seven tasks all using `general.md` for parallel-static-content authoring at scale:

- bcf-1-2 (3 category templates, smaller scale)
- bcf-2-1 (9 framework definitions)
- bcf-2-2 (9 corpus directories × 1 index.yaml + N detail files each = 62 files at Phase 2 close)
- bcf-3-1 (9 framework definitions)
- bcf-3-2 (9 corpus directories × 1 index.yaml + N detail files each = 58 files at Phase 3 close)
- bcf-4-1 (6 framework definitions)
- bcf-4-2 (6 corpus directories × 1 index.yaml + N detail files each = 39 files at Phase 4 close)

That is 3 → 9 → 9 → 9 → 9 → 6 → 6 = **seven tasks** all using `general.md` for parallel-static-content authoring at scale. The Phase 4 evidence reinforces that `general.md` + the four-surface `context-references-conventions.md` + the per-deliverable verbatim grep sweep handles parallel-file authoring at every Phase 2 / 3 / 4 scale cleanly. **No new generator template is needed** — `general.md` is the correct base and the four-surface convention is the correct shape. The decision against creating `parallel-static-content.md` is reinforced by seven total clean applications. Phase 5 introduces a different shape (session-skill / skill-implementation generator templates) — the parallel-file authoring shape's evolution is effectively complete for this spec.

The **cross-source-schema-parity-briefing.md** pattern has now been applied four times (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for Verbal coverage_lenses ↔ Coverage map parity; bcf-3-2 for Visual coverage_lenses ↔ Coverage map parity; bcf-4-2 for System coverage_lenses ↔ Coverage map parity with the spacing-shape-motion three-lens load-bearing sub-pin). The pattern's shape is stable across four applications. No modification needed. The fourth application surfaced the multi-sub-pin operational refinement (sub-pins within a larger N-source parity check, each requiring verbatim verification across all N source layers) which is appropriate as a Validation-paragraph annotation to the lesson rather than a new sub-template.

The **four-surface `context-references-conventions.md`** checklist is on its sixth application (bcf-1-3, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2, bcf-4-1; plus bcf-4-2 = seven counting both Phase 4 tasks). Surface 3 (live-files-win) has now been declared but not invoked across seven applications — the briefings have stayed accurate. This is the expected state when the briefings are authored against the same canonical source the live files are authored against, with one notable exception in Phase 4: the bcf-4-1 iter-2 colour-system Coverage map update was registered pre-emptively in the bcf-4-2 briefing's Surface 2, so Surface 3 did not need to be invoked at runtime. The pre-emptive briefing update mechanism (registering an iter-2 contract update before the dependent task's generator runs) is a complementary discipline that prevents Surface 3 invocation in dependent-task chains.

The **briefing-as-primary-read pattern** (Phase 2 review rec 1) is on its fourth clean application (bcf-2-2, bcf-3-1, bcf-3-2, plus both Phase 4 tasks = six counting Phase 4). All applications faced spec.md or project-plan.md token-limit constraints; all pre-empted the friction via the briefing's Anchor Facts. The pattern is now self-evidently load-bearing for parallel-file authoring tasks against large spec / plan files.

The **destination-path-confirmation reminder** (Phase 2 review rec 2) is on its third clean application (bcf-3-1, bcf-3-2, both Phase 4 tasks). All four tasks landed all Write calls on first attempt with no path errors. The reminder is preventing the friction class as designed.

The **parallel framework + corpus batching pattern** (Phase 2 review rec 3) was applied in Phase 4 review (Appendix B's paired-grep sweep was authored to batch each framework + corpus read in pairs). The bcf-4-2 evaluator confirmed the pattern halved round-trips on the six-framework S6 sweep. The pattern is now load-bearing across two consecutive review applications (Phase 3 + Phase 4).

The **lens-id-prose-hit-count note** (Phase 2 review rec 4) was applied in both generator and evaluator prompts. The bcf-4-2 evaluator's paired-grep S6 sweep returned the expected 1–3 hits per lens with no zero-hit surprises or false multi-hit findings — same outcome as bcf-3-1 and bcf-3-2. Pattern is now load-bearing across three consecutive applications.

### Specific Recommendations

1. **Sharpen `cross-source-schema-parity.md` lesson Validation paragraph with brand-spec four-axis demonstration + multi-sub-pin operational refinement**. Path: `.context/praxis/lessons/cross-source-schema-parity.md`. Change: append the brand-spec four-axis paragraph + multi-sub-pin operational refinement annotation (see Section 2 Suggested Actions for verbatim text). Evidence: four clean applications in this spec with four distinct canonical-source axes (init-template parity, Verbal corpus parity, Visual corpus parity, System corpus parity with spacing-shape-motion three-lens load-bearing sub-pin). Rationale: completes the brand-spec four-axis pattern documentation and introduces the multi-sub-pin operational refinement (sub-pins within an N-source parity check) as a Validation-paragraph annotation. No weight change.

2. **Refine the System-category role-by-role anti-pattern grep pattern in any future evaluator prompt**. Path: any future evaluator prompt with a colour-system or similar algorithmic-derivation framework anti-pattern check. Change: refine the grep from `each role` to the more precise `all \d+ roles` or `each of the \d+ roles`. Evidence: bcf-4-2 process-reflection-evaluator's S13 friction note. Rationale: minor friction surface; the load-bearing anti-pattern is the numeric-all-roles assumption, not the quantifier-over-a-subset prose; the refinement targets the anti-pattern precisely. This recommendation is forward-looking — Phase 5+ tasks do not include this check shape; the recommendation applies to any future similar seed-content task in this or comparable specs.

3. **Codify the iter-N contract-update pre-emptive briefing-update mechanism as a sub-discipline of the four-surface convention**. Path: `.context/praxis/templates/generator/context-references-conventions.md`. Change: add a sub-note to Surface 3 (live-files-win override): "When a predecessor task's iter-N contract update changes the canonical source the dependent task's briefing depends on, register the updated contract in the dependent task's briefing Surface 2 at task-creation time. The pre-emptive registration prevents Surface 3 (live-files-win) invocation at dependent-task generator-runtime, which would otherwise add friction. The mechanism was demonstrated in Phase 4 when bcf-4-1's iter-2 colour-system Coverage map update was registered in bcf-4-2's briefing before bcf-4-2's generator ran; the parity contract held cleanly without override invocation." Evidence: Phase 4's clean handling of the colour-system iter-2 contract update across the bcf-4-1 → bcf-4-2 chain. Rationale: codifies an emergent best practice for dependent-task chains where iter-N contract updates are common.

4. **No new templates needed**. The parallel-file authoring shape's seven applications + the four-surface convention's six applications + the cross-source-schema-parity-briefing pattern's four applications all reinforce existing templates. The parallel-static-content.md template decision (Phase 2 review's no-create decision) is reinforced. Phase 5 introduces session-skill / skill-implementation generator templates with different operational shapes; no carry-forward template work from the parallel-file authoring shape is needed.

---

## Phase 4-Specific Analyses

### Appendix A — System Framework Definition Structural Conformance

**A.1 — Six files present**: PASS. All six files exist at their expected paths: `token-architecture.md`, `colour-system.md`, `typography-system.md`, `spacing-shape-motion.md`, `imagery-iconography.md`, `components-and-rules.md` at `.frameworks/brand/templates/frameworks/`.

**A.2 — Five-section spine**: PASS. Each of the six files carries exactly 1 H1 and 4 H2s. Total: 6 H1 + 24 H2 = 30 heading hits across the six files. The H2 order is canonical (`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`) in every file, confirmed via grep with line numbers. H2 line offsets are stable across files (Purpose at line 3 in every file; Coverage map at line 9 in every file; Facilitator notes at line 15 in five files and line 16 in colour-system due to its four-lens Coverage map; Primary sources at lines 19–20 varying with Coverage map size).

**A.3 — Four canonical Gotcha framings verbatim**: PASS for all four.

- `rg -F -e 'naming grammar' -e 'tier model' -e 'lifecycle' token-architecture.md` → multiple hits (lines 5, 7, 13, 17, 21). All three substrate concepts present.
- `rg -F -e 'runs first' -e 'first within' token-architecture.md` → 2 hits (lines 5, 17). The runs-first discipline named explicitly in Purpose ("It runs first within the System category") and Facilitator notes ("Because the framework runs first within System, the orchestrator's default ordering surfaces it before any other System framework").
- `rg -F -e 'Material 3' -e 'algorithmic' -e 'seed' colour-system.md` → multiple hits (lines 5, 7, 11, 12, 18, 22). All three Material 3 framing elements present.
- `rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' spacing-shape-motion.md` → multiple hits including all three lens-id slugs verbatim in Coverage map (lines 11, 12, 13) and Facilitator notes (line 17).
- `rg -F -e 'brandWeight' -e 'substrate' -e 'functional' -e 'expressive' components-and-rules.md` → multiple hits (lines 5, 11, 12, 17). All four brandWeight vocabulary elements present.
- `rg -F -e 'session-close' -e 'session close' -e 'bulk' -e 'from prior' components-and-rules.md` → hits at line 17 confirming the session-close-generation + bulk-from-prior framing.

**A.4 — Structured-form-fill bias mention sweep**: PASS. At least one hit per file across all six framework definitions. The category-wide cue lands consistently:
- token-architecture: "the structured-form-fill bias that characterises all System-category workshops" (line 17)
- colour-system: "the structured-form-fill bias of the System category" (line 18)
- typography-system: "the structured form-fill bias of the System category" (line 17)
- spacing-shape-motion: "the structured form-fill bias of the System category" (line 17)
- imagery-iconography: "the structured form-fill bias of the System category" (line 17)
- components-and-rules: "the structured form-fill bias of the System category, but with a distinctive shape" (line 17)

**A.5 — Visual-artefact embedding affordance mention sweep**: PASS. All six framework definitions name embedding affordance keywords (table, swatch, matrix, inline, sample, SVG) in Facilitator notes with the System category's heavy table-shape emphasis:
- token-architecture: naming-grammar table + tier-model table + lifecycle table
- colour-system: inline HTML swatches + WCAG pairing matrix + expression-axis swatch sets
- typography-system: inline type-sample HTML + modular-scale table + weights-and-constraints table
- spacing-shape-motion: spacing-scale table + radius-scale table with visual swatches + motion duration-and-easing matrix
- imagery-iconography: image-reference layouts + icon SVG grid
- components-and-rules: brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables

All six produced hits. Total absence across all six files would have been a High finding; the discipline holds cleanly.

**A.6 — Citation specificity sweep**: PASS. Anti-pattern grep for `various authors|the standard literature|various design-system practitioners|various practitioners|various design strategists` returns zero hits across all six framework definitions.

**A.7 — Intellectual-lineage spot-check**: PASS. Each Purpose paragraph names the primary authors and key works accurately:
- token-architecture: Nathan Curtis + EightShapes 2020 + W3C DTCG v1 October 2025 + Atlassian token lifecycle — load-bearing intellectual lineage present
- colour-system: Material Design 3 + IBM Carbon expression axes + WCAG 2.2 W3C 2023 — present
- typography-system: Bringhurst 2012 *The Elements of Typographic Style* + Tim Brown 2013 *More Perfect Typography* + Ellen Lupton 2010 *Thinking with Type* — present
- spacing-shape-motion: Atlassian + Shopify Polaris (cluster-vs-layout discipline) + Material Motion (physically-modelled motion curves) — present
- imagery-iconography: Brad Frost subatomic 2024 + Material Symbols + Lucide + Phosphor Icons — present
- components-and-rules: Brad Frost Atomic Design 2016 + Brad Frost subatomic 2024 + shadcn registry schema + Zeroheight do/don't pattern — present

No Purpose paragraph omits intellectual lineage.

**A.8 — Sibling-Verbal + Visual recruitment notes spot-check**: PASS. Each Facilitator notes paragraph (or its Purpose-section adjunct) names the prescribed recruitment per the briefing's Anchor Facts:
- token-architecture: correctly names implicit consumption of discovery's three-words and brand-architecture for the namespace slot (as the substrate-establishing framework, it does not recruit specific upstream sibling frameworks at session-time) — explicit in Purpose line 5
- colour-system: recruits `aaker-visual-bridge` and `distilled-principles` at session-time — explicit in Purpose line 5
- typography-system: recruits `voice-system` and `visual-spectra` at session-time — explicit in Purpose line 5
- spacing-shape-motion: recruits `distilled-principles` and cross-checks against `sensorial-coherence` motion-register — explicit in Purpose line 5
- imagery-iconography: recruits `reference-gathering` and `aaker-visual-bridge` at session-time — explicit in Purpose line 5
- components-and-rules: recruits `do-dont-pairs` + `distilled-principles` + `fixed-vs-variable-decomposition` at session-time — explicit in Purpose line 5

All recruitment notes present.

**Appendix A: PASS, no findings.**

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-4-2. The three-layer defence is visible in code (see Section 2 Prescribed vs Applied Analysis); this appendix is the byte-parity audit on the live deliverables. This is the fourth application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2 + bcf-3-2). The **spacing-shape-motion three-lens sub-audit** is the single most load-bearing parity check for Phase 4 and is verified with extra rigour below.

Paired greps run for each of the six framework ↔ corpus pairs. Lens-id sets verbatim:

**token-architecture** (3 lenses):
- framework Coverage map (lines 11–13): `naming-grammar`, `tier-model`, `lifecycle`
- corpus coverage_lenses (lines 7–9): `naming-grammar`, `tier-model`, `lifecycle`
- **PARITY CONFIRMED**

**colour-system** (4 lenses):
- framework Coverage map (lines 11–14): `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`
- corpus coverage_lenses (lines 7–10): `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`
- **PARITY CONFIRMED** (post-iter-2 update; the iter-1 `seed-and-roles` lens is absent from both sources)

**typography-system** (3 lenses):
- framework Coverage map (lines 11–13): `typeface-pairings`, `modular-scale`, `hierarchy-rules`
- corpus coverage_lenses (lines 7–9): `typeface-pairings`, `modular-scale`, `hierarchy-rules`
- **PARITY CONFIRMED**

**spacing-shape-motion** (3 lenses — the load-bearing pin):
- framework Coverage map (lines 11–13): `spacing-scale`, `shape-radius`, `motion-easing-and-duration`
- corpus coverage_lenses (lines 7–9): `spacing-scale`, `shape-radius`, `motion-easing-and-duration`
- **PARITY CONFIRMED** (three lenses exactly; same order; same spelling)
- **Three-lens load-bearing sub-audit (rigour-extended)**:
  - verbatim grep for `spacing-scale` + `shape-radius` + `motion-easing-and-duration` across both framework definition AND corpus index.yaml returns 10 hits total (3 lens declarations in framework Coverage map + 3 lens declarations in corpus coverage_lenses + 4 lens-field references in corpus questions)
  - `lens: spacing-scale` returns 2 hits (cluster-vs-layout-scale-values, spacing-token-naming-and-base-unit)
  - `lens: shape-radius` returns 2 hits (radius-scale-from-sharp-to-pill, shape-register-and-aaker-bridge)
  - `lens: motion-easing-and-duration` returns 3 hits (easing-curves-and-cubic-bezier-values, duration-scale-by-motion-type, motion-register-sensorial-coherence-check)
  - Each lens carries at least one question; the three-lens distribution discipline holds (2 / 2 / 3 = 7 questions across the three lenses)
  - **THREE-LENS PIN CONFIRMED BYTE-FOR-BYTE; QUESTION DISTRIBUTION CONFIRMED**

**imagery-iconography** (3 lenses):
- framework Coverage map (lines 11–13): `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`
- corpus coverage_lenses (lines 7–9): `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`
- **PARITY CONFIRMED**

**components-and-rules** (3 lenses):
- framework Coverage map (lines 11–13): `component-inventory`, `brandweight-tags`, `do-dont-pairs`
- corpus coverage_lenses (lines 7–9): `component-inventory`, `brandweight-tags`, `do-dont-pairs`
- **PARITY CONFIRMED**

**framework_category correctness**: `framework_category: system` returns 6 hits (one per corpus, all at line 5). `framework_category: verbal` returns zero hits (exit 1) — no copy-paste slip from bcf-2-2's Verbal corpora. `framework_category: visual` returns zero hits (exit 1) — no copy-paste slip from bcf-3-2's Visual corpora. The double-copy-paste-hazard (two prior categories' corpora as potential sources) did not materialise.

**Colour-system smaller-scope verification**: `rg -c '^  - id:' colour-system/index.yaml` returns 4 (target ~4; within the 3 ≤ count ≤ 5 acceptable range). The four questions cover the four canonical decision surfaces: seed-and-brand-relevance, role-override-rationale, expression-axes, wcag-pairings. The Material 3 algorithmic-derivation discipline is respected — no question assumes manual authoring of all ~26 derived roles.

**Components-and-rules smaller-scope verification**: `rg -c '^  - id:' components-and-rules/index.yaml` returns 4 (target ~3–4; within the 3 ≤ count ≤ 5 acceptable range). The four questions cover component-inventory-scope, brandWeight-tagging, session-close-generation carry-over discipline, and do/dont structured-JSON authoring shape. The fourth question (do-dont-pair-authoring-discipline) is included with rationale in the generator handoff's Deviations section — it anchors the deliverable's structured-JSON shape contract, which is the forward-compatibility requirement for downstream Phase 5+ consumers. No question frames the deliverable as authored-by-question rather than bulk-generated-at-session-close.

**Weight calibration verification**: `rg 'weight: 3' {six corpora}/index.yaml` returns zero hits across all six corpora. All 33 questions carry initial weight 2 (the Phase 4 default per the briefing's depth-anchor surface absence rationale). The discipline holds cleanly — no unjustified weight-3 placements.

**System-category specific anti-patterns**:
- `rg -F -e 'each role' -e 'all 26 roles' -e 'list every role' colour-system/`: 1 hit for `each role` in `expression-axis-settings-per-role.md` Purpose section ("for each role where the brand intends a productive-vs-expressive split"). On inspection, the phrase is a quantifier over the subset of roles where the expression axis applies, with surrounding prose explicitly confirming selective application ("A brand may choose to apply the expression axis to only two or three key roles"). This is consistent with the Material 3 algorithmic-derivation discipline, not a violation. Not a finding (confirming bcf-4-2 evaluator's iter-1 assessment).
- `rg -F -e 'for each component' -e 'list every component' -e 'name each component' components-and-rules/`: zero hits (exit 1). No per-component authoring assumption.

**Appendix B: PASS across all 6 of 6 framework ↔ corpus pairings. Zero drift in any framework. The spacing-shape-motion three-lens pin held byte-for-byte across both source files with question distribution 2 / 2 / 3 verified. The three-layer defence held byte-for-byte through iter-1. This is the fourth clean application of `cross-source-schema-parity` in the brand-creation-framework spec.**

### Appendix C — Init-Registry Reverse-Reference Check

Each of the six System slugs is registered in the bcf-1-3 init SKILL's framework registry (File 1) with `file: <slug>.md` and `category: system`.

Verified entries (line numbers in `.frameworks/brand/routes/init/SKILL.md`):

| Slug | `file:` line | `category: system` line |
|------|-------------|------------------------|
| token-architecture | 291 | 287 |
| colour-system | 298 | 294 |
| typography-system | 305 | 301 |
| spacing-shape-motion | 312 | 308 |
| imagery-iconography | 319 | 315 |
| components-and-rules | 326 | 322 |

All six `file: <slug>` greps return exactly one hit in the init SKILL — the registry references all six System framework files. Total `category: system` hits in the registry = 6 — matches the expected System-6 count exactly. Each adjacent `id:` value matches the slug; each adjacent `file: <slug>.md` value matches the deliverable filename at `.frameworks/brand/templates/frameworks/<slug>.md` (verified to exist in Appendix A.1).

The corpus directories at `.frameworks/brand/templates/questions/<slug>/` also align with the registry's id values — since the init SKILL's three recursive copy operations (registry, frameworks, questions) key off the same id set, the runner's load step will resolve `category: system` → `id: <slug>` → `file: <slug>.md` (framework definition) AND `<slug>/index.yaml` + `<slug>/<question-id>.md` (corpus) consistently across all six System frameworks.

**Phase 4 closes the full 24-framework registry reverse-reference** (9 Verbal slugs from Phase 2 + 9 Visual slugs from Phase 3 + 6 System slugs from Phase 4). The registry's reverse-reference surface is now fully audited across all 24 frameworks. The runner's Phase 5 load step will not encounter slug-mismatch issues anywhere across the entire 24-framework surface.

**Appendix C: PASS — all six System slugs resolve cleanly against the init SKILL's framework registry. The full 24-framework registry reverse-reference is now closed.**

### Appendix D — Acceptance Criteria Closure

**AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 4 advances AC9 from 18/24 PARTIAL (Phase 3 close — Verbal + Visual corpora authored) to **24/24 MET** (Verbal + Visual + System corpora all authored — full closure of the question-corpus surface across the entire spec). The structural surface is correct: each System corpus carries an `index.yaml` with the canonical six-key schema (`total_questions`, `weight_scale`, `framework_id`, `framework_category: system`, `coverage_lenses`, `questions[]`), and the `coverage_lenses` array mirrors the framework definition's Coverage map byte-for-byte (Appendix B). All 33 per-question detail files carry the H1 (literal question text) + Purpose + Expectation + Deployment hints + History spine. Status: **MET**. This is Phase 4's headline closure.

**AC10 — Visual + System workshop session artefacts embed mermaid + HTML swatches + SVG + image references**: Phase 4 advances AC10 from PARTIAL (Phase 3 — Visual structural support) to **PARTIAL-extended** — System framework definitions name the embedding affordances in Facilitator notes with the System category's heavier table-shape emphasis:
- token-architecture: naming-grammar table + tier-model table + lifecycle table (three structured tables per the substrate-vocabulary discipline)
- colour-system: inline HTML swatches for the ~26 Material 3 roles in both light and dark schemes + WCAG pairing matrix + expression-axis swatch sets
- typography-system: inline type-sample HTML showing each pairing in worked context + modular-scale table with full ramp + weights-and-constraints table
- spacing-shape-motion: spacing-scale table (cluster + layout tier values) + radius-scale table with visual swatches + motion duration-and-easing matrix
- imagery-iconography: image-reference layouts inline (aspirational + anti + treatment examples) + icon SVG grid showing chosen stroke style
- components-and-rules: brandWeight-tagged component-metadata table + do/don't pairs as inline markdown tables (left column do, right column don't, with rationale row beneath)

The full Visual + System slice (fifteen framework definitions across Phase 3 + Phase 4) now names per-framework embedding affordances in Facilitator notes. The load-bearing behavioural validation of artefact embedding is deferred to Phase 7 (bcf-7-1's Scenario 2 Visual workshop + Scenario 3 System workshop).

**AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 4 continues to contribute structural evidence — the per-framework System corpus structure (one `index.yaml` + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact ≈ 3 reads". Status: PARTIAL — the structure supports lazy context loading; the load-bearing validation is the Phase 5 runner authoring (bcf-5-2) and Phase 7 behavioural validation (bcf-7-1).

**Cross-spec residue check**: `rg -F 'skipped-frameworks' {Phase 4 framework definitions and corpus directories}` returns zero hits (exit 1). The v1 discovery-specific `skipped-frameworks` field does not appear in any Phase 4 deliverable. The brand spec's deliberate exclusion of this field is honoured. Status: clean.

**Assumption Validation Log advance candidates** (flag for human awareness at next pass; do not edit the AVL in this review step):

- **A1** (24 workshop frameworks is the right count) — Phase 4 close demonstrates structural realisation of the full 24/24. **Advance candidate**: from "Pending (structurally realised 18/24)" to "Pending (structurally realised in full at 24/24)". The load-bearing validation remains Phase 7's first real use on WPCE, but the structural evidence base is now complete.

- **A5** (Visual + System workshops can embed mermaid/HTML/SVG/image-refs without friction) — Phase 4 close demonstrates structural realisation across the full Visual + System slice (fifteen framework definitions naming per-framework embedding affordances with table-shape emphasis for System). **Advance candidate**: from "Pending (structurally realised)" to "Pending (structurally realised across full Visual + System slice)". The load-bearing validation remains Phase 7.

- **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out) — Phase 4 close demonstrates **full structural realisation at 24/24**. The four-phase parallel-file authoring pattern landed four times cleanly (bcf-1-3 init-template alignment as the foundational fourth axis + bcf-2-2 Verbal nine + bcf-3-2 Visual nine + bcf-4-2 System six), with all four prescribed cross-source-schema-parity audits landing byte-perfect. **Advance candidate**: from "Pending" to **"Confirmed"** — the assumption is fully validated by the four-phase pattern.

Flag any other AVL row whose disposition changes after Phase 4 close: A1 + A5 + A8 are the only rows with material status-change candidates. Other rows (A2, A3, A4, A6, A7, A9, A10) are considered and not directly affected.

**Appendix D: AC9 MET (24/24 full closure — Phase 4's headline structural closure); AC10 PARTIAL-extended with full Visual + System structural support; AC11 PARTIAL with structural support; A1 + A5 + A8 advance candidates flagged (A8 ready for Pending → Confirmed advance with four-phase parallel-file authoring pattern landing four times cleanly); cross-spec residue check clean.**

---

## Recommendation: APPROVE

Phase 4 deliverables are structurally sound. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all six framework ↔ corpus pairings (Appendix B, the dedicated audit for the `cross-source-schema-parity` lesson at weight 5; fourth application of the three-layer defence in this spec after bcf-1-3, bcf-2-2, and bcf-3-2). The single most load-bearing parity check — the spacing-shape-motion three-lens sub-audit — holds verbatim with question distribution across all three lenses confirmed (2 / 2 / 3 = 7 questions). The init-registry reverse-reference resolves cleanly for all six System slugs at lines 287–326 (Appendix C). The five-section structural spine on the six framework definitions and the canonical six-key index.yaml schema across the six corpora hold (Appendix A and Section 1). All four canonical Phase 4 Gotcha framings (token-architecture runs-first within System with naming-grammar/tier-model/lifecycle substrate, colour-system Material 3 algorithmic role generation + ~4-question corpus, spacing-shape-motion three-lens combined framework, components-and-rules brandWeight + largest-deliverable + session-close-generation framing + ~4-question corpus) landed verbatim in the corresponding Facilitator notes paragraphs. The structured-form-fill bias cue appears in all six Facilitator notes paragraphs. Zero weight-3 placements (Phase 4 default). Zero `framework_category: verbal` or `framework_category: visual` slips across the six System corpora. The System-category-specific anti-pattern surfaces (no role-by-role authoring assumption in colour-system, no per-component authoring assumption in components-and-rules) are clean.

No Critical, High, Medium, or Low findings. Section 2 records one sharpening recommendation for the `cross-source-schema-parity.md` lesson Validation paragraph (the brand-spec four-axis demonstration + multi-sub-pin operational refinement annotation); no new lessons recommended. Section 3 records three prompt-evolution recommendations — the cross-source-schema-parity sharpening, the colour-system role-by-role anti-pattern grep precision refinement, and the iter-N contract-update pre-emptive briefing-update mechanism codification — all non-blocking; they sharpen the friction surface for future similar tasks. No new templates needed; seven clean applications of `general.md` for parallel-file authoring + the four-surface convention's sixth application reinforce existing template surfaces. Phase 5 introduces a different shape (session-skill / skill-implementation generator templates) — the parallel-file authoring shape's evolution is effectively complete for this spec.

Phase 4 closes the framework-definition AND question-corpus surfaces at the full 24/24 — the headline structural closure of the spec's seed-content surface. Phase 5 (workshop machinery — orchestrator + per-framework runner + retrospective + review-questions) can dispatch against this Phase 4 baseline without remediation. The brand-framework runner (bcf-5-2) consumes the seed content authored across Phases 2–4; with all six pairings parity-confirmed and the spacing-shape-motion three-lens load-bearing pin verified byte-for-byte across all source layers, the runner's coverage-tracking and load step at workshop runtime are structurally sound. The Assumption Validation Log advance candidates (A1 + A5 structural-realisation annotation; A8 Pending → Confirmed) are flagged for human awareness at the next pass; the documentation step or the human's next pass can apply them as appropriate.
