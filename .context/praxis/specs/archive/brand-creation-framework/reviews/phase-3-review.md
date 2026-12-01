# Code Review: brand-creation-framework - Phase 3: Visual frameworks + corpus

## Summary

Phase 3 authored the Visual half of the brand framework registry across two implementation tasks: nine framework definitions under `.frameworks/brand/templates/frameworks/` (bcf-3-1, 9 files) and nine matching question corpora under `.frameworks/brand/templates/questions/{visual-slug}/` (bcf-3-2, 9 directories = 9 `index.yaml` + 49 per-question detail markdown files). Total Phase 3 surface: 67 new files across two commits (`159a1260` and `e61abb13`).

Both implementation tasks passed evaluator iter-1 with verdict `pass` and no deviations recorded. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all nine framework definition ↔ corpus pairs (33 lens ids total — semiotic-positioning 5 + aaker-visual-bridge 4 + visual-spectra 3 + reference-gathering 3 + pattern-surfacing 5 + distilled-principles 3 + fixed-vs-variable-decomposition 3 + sensorial-coherence 3 + inclusive-inputs 3). The init SKILL's framework registry (bcf-1-3 File 1) references all nine Visual slugs at lines 226 / 233 / 240 / 247 / 254 / 261 / 268 / 275 / 282 with `category: visual` ×9. All four canonical Phase 3 Gotcha framings (semiotic-positioning four-corner square, reference-gathering volume-via-references, sensorial-coherence digital-only scope, inclusive-inputs as-constraint-not-QA) landed verbatim in the corresponding Facilitator notes paragraphs. The two foundational weight-3 questions are placed correctly (semiotic-positioning's `four-corner-square-articulation` line 43; distilled-principles' `junior-designer-testability` line 20); zero weight-3 hits in the other seven corpora. No structural drift in the Visual slot; Phase 4 (System 6) can dispatch against this Phase 3 baseline without remediation.

## Changes Overview

| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/semiotic-positioning.md | +25/-0 | PASS |
| .frameworks/brand/templates/frameworks/aaker-visual-bridge.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/visual-spectra.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/reference-gathering.md | +22/-0 | PASS |
| .frameworks/brand/templates/frameworks/pattern-surfacing.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/distilled-principles.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md | +23/-0 | PASS |
| .frameworks/brand/templates/frameworks/sensorial-coherence.md | +22/-0 | PASS |
| .frameworks/brand/templates/frameworks/inclusive-inputs.md | +22/-0 | PASS |
| .frameworks/brand/templates/questions/{visual-slug}/ (× 9) | 9 directories, 9 index.yaml, 49 detail files | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good

The five-section spine (H1 + Purpose + Coverage map + Facilitator notes + Primary sources) imported cleanly from discovery's `ikigai.md` / `storybrand.md` / `three-word-brief.md` reference shape and bcf-2-1's Verbal precedent. All nine framework definitions hit exactly 1 H1 + 4 H2s in canonical order (`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`) with no drift across all nine files. Line counts (22–25 per file) sit at the discovery framework's tighter end, appropriate for the more structurally constrained operating dependencies of the Visual frameworks (reference-gathering and downstream analytical frameworks have narrower scope than upstream discovery exercises).

The load-bearing cross-source coverage-lens parity is byte-perfect across all nine framework ↔ corpus pairings (Appendix B). The three-layer defence (generator-prompt directive in Step 4, static-context Surface 2 briefing block with paired-grep self-check, evaluator Phase S6 confirmatory grep) is visible in code at all three layers and held byte-for-byte through iter-1 with zero drift caught at evaluation time. This is the third successful application of `cross-source-schema-parity` (weight 5) in this spec after bcf-1-3 and bcf-2-2.

All four canonical Phase 3 Gotcha framings landed verbatim in the corresponding Facilitator notes paragraphs: `semiotic-positioning` carries the exact `A / not-A / B / not-B` square framing with mermaid embedding affordance; `reference-gathering` carries the 8 + 5 + 5 volume minimums, the COLLINS non-design adjacency requirement, the `assets/references/{category}/` destination, and the "3–4 questions authored by bcf-3-2" smaller-corpus framing; `sensorial-coherence` carries the v1 digital-only scope with motion in-scope and sonic explicitly deferred to v2 with rationale; `inclusive-inputs` carries the as-constraint-not-as-QA framing with the three IDT principles named verbatim and the distinction from accessibility QA at component implementation made explicit.

The per-framework visual-artefact embedding affordances are named appropriately in each Facilitator notes paragraph: mermaid for semiotic-positioning's square, inline HTML/markdown table + optional SVG sketches for aaker-visual-bridge, inline HTML swatch ranges with percentage markers for visual-spectra, image references (file paths or URLs) inline for reference-gathering, inline tables or bulleted lists with optional reference-image thumbnails for pattern-surfacing, Vignelli-style numbered testable-rule lists for distilled-principles, inline tagging tables for fixed-vs-variable-decomposition, inline cross-modal mapping tables (visual ↔ motion) for sensorial-coherence, inline IDT-derived constraints alongside affected visual-direction decisions for inclusive-inputs. At least four of the nine briefing-prescribed pairings are explicitly present (mermaid + HTML swatches + image references + testable-rule examples), exceeding the appendix's "at least four" target.

Per-framework sibling-Verbal recruitment notes are present in each Facilitator notes paragraph: `aaker-visual-bridge` recruits `aaker-dimensions` (strict upstream dependency); `visual-spectra` recruits aaker-dimensions via the bridge and `archetype-expression`; `reference-gathering` recruits `archetype-expression` and discovery three-words; `sensorial-coherence` recruits `archetype-expression` and cross-checks against System's forthcoming `spacing-shape-motion`; `inclusive-inputs` recruits `aaker-dimensions` and `voice-system`; `semiotic-positioning` names discovery three-words as primary input; `pattern-surfacing`, `distilled-principles`, and `fixed-vs-variable-decomposition` name their operating dependencies on prior Visual outputs in lieu of direct Verbal recruitment.

The init SKILL's framework registry (bcf-1-3 File 1) carries `file: <visual-slug>.md` and `category: visual` for all nine Visual slugs at lines 226–282 (Appendix C). The Phase 3 deliverable slugs match the registry one-for-one — the runner's load step will resolve at workshop runtime without slug drift. Total `category: visual` hits in the registry = 9, matching the expected Visual-9 count exactly.

The foundational weight-3 calibration is exactly two questions: `semiotic-positioning/four-corner-square-articulation` (line 43, lens `square-articulation`) and `distilled-principles/junior-designer-testability` (line 20, lens `principle-set`). No weight 1, 4, or 5 anywhere in the corpus. Zero `weight: 3` hits across the other seven corpora — clean foundational signal.

The reference-gathering smaller-scope discipline held: exactly 3 questions (within the 3–4 target band), one per lens (`aspirational-references` → `aspirational-collection-recurring-quality`, `adjacent-references` → `non-design-adjacent-industry-reasoning` with COLLINS non-design adjacency requirement named explicitly, `anti-references` → `anti-reference-specific-rejection`). The session-artefact volume lives in the reference inventory itself (minimum 8 aspirational + 5 adjacent + 5 anti-references per the framework definition), not in the question corpus — discipline preserved.

The Visual-category-specific anti-pattern surfaces are clean: zero sonic hits in `sensorial-coherence/` question content; zero hits for `accessibility QA` / `axe-core` / `Pa11y` in `inclusive-inputs/`; two hits for `WCAG audit` in `inclusive-inputs/`, both in explicitly negative/distinguishing prose ("rather than discovering it at implementation or at WCAG audit" in `motion-tolerance-boundary.md`; "this is not a WCAG audit" in `colour-contrast-direction-constraint.md`) that reinforces rather than violates the as-constraint framing. Both occurrences were anticipated by the generator and documented in the bcf-3-2 generator handoff Deviations + Acceptance Reasoning sections.

The depth-surface question discipline holds across the 49 questions. Sampled detail files anchor in specific observable phenomena (off-brand visual failure analysis, named competitor placement, recurring quality across reference collection), recent moments, concrete artefacts (Vignelli is-this-testable-rule scenario, axis-position with rationale), or productive constraints (visual-rejection-constraint, contrast minimum as design variable). No surface-level "what's your visual identity?" patterns observed.

Citation specificity is uniformly high. All Primary sources blocks cite specific named authors with work titles and years (Greimas 1966 + Semprini 1992 for semiotic-positioning; Aaker 1997 + IBM Carbon + Material Design 3 for aaker-visual-bridge; Wolff Olins + Vignelli 2010 + Aaker 1997 for visual-spectra; COLLINS + Mark and Pearson 2001 for reference-gathering; Barthes 1957 + Bonsiepe 1965/1999 for pattern-surfacing; Vignelli 2010 + Paula Scher Pentagram + Bonsiepe 1999 for distilled-principles; Hübner ongoing + Pentagram MIT Media Lab 2014 + Sagmeister Walsh Casa da Música 2007 for fixed-vs-variable-decomposition; Spence 2018 + Oxford Crossmodal Research Lab for sensorial-coherence; Microsoft IDT 2016+ + 2022 cognition extension for inclusive-inputs). Anti-pattern grep for `various authors|the standard literature|various visual strategists|various brand strategists` returns zero hits across all nine framework definitions.

Both tasks landed evaluator iter-1 pass with zero findings. Process reflections from both generator + evaluator agents report zero tool friction and clean runs across all checks. The Phase 2 review's four prompt-evolution recommendations (token-limit fallback promoted to briefing Anchor Facts, destination-path-confirmation reminder, parallel framework + corpus batching, lens-id-prose-hit-count note) all surfaced as friction-eliminating in the Phase 3 reflections — particularly the parallel-batching pattern, which the bcf-3-2 evaluator confirmed halved round-trips on the nine-framework S6 sweep relative to bcf-2-review's sweep pattern.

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

Both Phase 3 tasks reported zero tool friction in their process reflections. The bcf-3-1 generator reflection records all nine Write calls succeeding on first attempt, all verification greps returning expected results on first run, and all predecessor file reads (visual.md, aaker-dimensions.md, voice-system.md, ai-voice.md, three discovery templates) resolving cleanly. The bcf-3-2 generator reflection records 58 file write operations (9 index.yaml + 49 detail files) succeeding on first attempt with no YAML quoting issues, no path errors, and no retries.

The bcf-3-1 evaluator reflection notes one minor tool-call pattern observation (`rg -F` with multiple `-e` flags worked correctly first try but the combination is non-obvious) and zero failures. The bcf-3-2 evaluator reflection notes two `rg -c` zero-count exit-1 moments (S4 framework_category: verbal anti-pattern grep and S12 weight-3-in-other-seven-corpora grep) that required inspecting the exit code rather than output to confirm zero hits — anticipated from the evaluator prompt's rg-exit-code warning, but caused a minor output-parsing moment. Suggestion lodged in the reflection.

**Phase 2 review's four prompt-evolution recommendations all reduced friction as expected**. The bcf-3-2 evaluator reflection explicitly confirms recommendation 3 (parallel framework + corpus batching): "All nine paired calls batched as four independent calls in the first message and five in the second. The pattern from Phase 2 review rec 3 worked exactly as described — round-trips halved relative to sequential sweep." The bcf-3-1 evaluator reflection confirms recommendation 4 (lens-id-prose-hit-count): "greps for lens ids in Coverage map bullets returned 1–2 hits per lens (lens ids appear in Coverage map bullets and occasionally inline in Facilitator notes prose as recruitment anchors), consistent with the 1–2 expected range. No zero-hit surprises; no false multi-hit findings." The bcf-3-1 generator reflection confirms recommendation 2 (destination-path-confirmation reminder): "Destination-path-confirmation discipline (canonical pattern `.frameworks/brand/templates/frameworks/{slug}.md`) applied before each Write prevented the path-error friction class observed in Phase 2." Recommendation 1 (token-limit fallback promoted to briefing Anchor Facts) is implicitly confirmed — neither task surfaced spec.md or project-plan.md token-limit friction.

#### Effective Patterns

The four-surface `context-references-conventions.md` static-context shape is now on its fifth application (bcf-1-3, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2). Each Phase 3 application pre-empted friction the same way Phase 2 did: Surface 1's predecessor-output read list scoped what to load (the nine framework definitions for bcf-3-2 in particular were essential), Surface 2's Anchor Facts pre-loaded the canonical content verbatim (the four Gotcha framings, the per-framework embedding affordances, the per-framework sibling-Verbal recruitment, the citation pins), Surface 3's live-files-win override clause stayed declared-but-not-invoked across both tasks (the briefings stayed accurate), and Surface 4's per-deliverable structural contract gave each generator a complete schema to compose against.

The `cross-source-schema-parity-briefing.md` briefing block is on its third successful application (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for coverage_lenses ↔ Coverage map parity; bcf-3-2 for the same coverage_lenses ↔ Coverage map parity at the Visual surface). The canonical-schema verbatim quote + pin sentence + paired-grep self-check pattern reliably produced byte-perfect parity across all nine corpora. Zero drift caught at evaluator time.

The per-deliverable verbatim grep sweep at Step 7 of both generator prompts (bcf-3-1's nine pre-publish greps including the four Gotcha framings + slug match + citation density; bcf-3-2's twelve including the cross-source paired greps + foundational weight-3 + anti-pattern sonic / QA) caught zero issues — every check passed on first run. This is the desired outcome: the greps are there as the safety net rather than as the catcher; the prompt + briefing structure produced correct output the first time.

The two-task chain bcf-3-1 → bcf-3-2 held cleanly with no live-files-win override invocation. The bcf-3-2 generator runtime-read each framework definition's live Coverage map (Surface 1 prescribed this; the generator handoff confirms it happened) and extracted the lens ids from there directly. The briefing's Anchor Facts and the live framework definitions agreed across all nine pairings — the same outcome bcf-2-1 → bcf-2-2 produced. The two-task chain is now a verified Phase template; Phase 4 will reuse it for the System 6 set.

#### Prompt Improvement Recommendations

For Phase 4 generator + evaluator prompts (the direct successor with the same parallel-file authoring shape at 6-framework scale):

1. **Codify the rg-exit-1-equals-zero-hits note in anti-pattern grep steps of the evaluator template.** Path: `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Change: in the anti-pattern grep guidance, add a brief note: "rg exits 1 on zero matches; for anti-pattern greps where zero hits is the passing signal, `exit: 1` in the output IS the pass — not a command failure. The grep's silent output with exit code 1 is the desired outcome." Evidence: bcf-3-2 process-reflection-evaluator (S4 framework_category: verbal grep + S12 weight-3-in-other-seven-corpora grep). Rationale: removes the minor output-parsing moment the bcf-3-2 evaluator surfaced; non-blocking but sharpens the friction surface for Phase 4's six-framework S6 + anti-pattern sweeps.

2. **Carry forward the parallel framework + corpus batching pattern into Phase 4 review's S6-shaped sweep.** Path: `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-review/review/prompt.md` (at task-creation time). Evidence: bcf-3-2 process-reflection-evaluator's explicit confirmation that the pattern halved round-trips on the nine-framework sweep. Rationale: the Phase 3 review's six-framework S6 sweep will benefit from the same batching discipline; the recommendation should be carried forward without modification (the pattern is now self-evidently load-bearing).

3. **Consider documenting the cross-source-schema-parity-briefing pattern's three-axis applicability in the lesson's Validation paragraph.** Path: `.context/praxis/lessons/cross-source-schema-parity.md`. Evidence: three clean applications in this spec (bcf-1-3 init template ↔ spec parity; bcf-2-2 Verbal coverage_lenses ↔ Coverage map parity; bcf-3-2 Visual coverage_lenses ↔ Coverage map parity). Rationale: the lesson detail currently documents discovery's three-axis pattern (sibling-replication, retrospective-and-corpus-work, synthesis); the brand-spec applications provide a parallel three-axis demonstration (init-template parity + Verbal corpus parity + Visual corpus parity) that strengthens the discipline's "applies across diverse skill shapes" claim. This is a sharpening recommendation, not a weight or scope change. See Section 2 for the detailed action.

4. **Phase 4 task-creation prompts should consider that the parallel-file authoring shape is now firmly settled at `general.md` + the four-surface convention.** Path: `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/`, `bcf-4-2/` task-creation handoffs. Evidence: five clean applications under this combination (bcf-1-2, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2). Rationale: no new template is needed; the four-surface convention's fifth application is the strongest precedent that the pattern handles parallel-file authoring at any sub-30-file scale. Phase 2 review's decision against creating `parallel-static-content.md` is reinforced by two more clean Phase 3 applications.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**bcf-3-1** — empty `lessons` array. The generator-handoff's "Lessons applied" section records: `The lessons array in tasks/index.yaml for task bcf-3-1 is empty ([]). No lessons were prescribed for this task.` The handoff records the empty-array state explicitly per the enumeration discipline. The progress session (session-008.md) reads: `Not applicable. The lessons array in tasks/index.yaml for task bcf-3-1 is empty. No lessons were prescribed for this task.` Both the handoff and the session record the empty-array state explicitly rather than paraphrasing as "no lessons applied". The cross-source-schema-parity discipline was applied instrumentally at lens-id design time (lens ids authored as stable kebab-case slugs capturing genuine method dimensions, designed to give bcf-3-2 clean anchors) — the discipline acted as forward-anchoring without being prescribed for the upstream task.

**bcf-3-2** — `cross-source-schema-parity` (weight 5). The three-layer defence is visible in code at all three layers:

- **Layer 1 (prompt directive)**: `tasks/bcf-3-2/generator/prompt.md` Step 4 directs the generator to mirror the framework definition's Coverage map lens ids byte-for-byte into `coverage_lenses[]`. Confirmed via the generator handoff's "Lessons applied" section, which cites Step 4's structural contract and the paired-grep self-check pattern.

- **Layer 2 (static-context briefing)**: `tasks/bcf-3-2/generator/context-references.md` Surface 2 carries the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentence per corpus, and the paired-grep self-check pattern. Confirmed via the generator handoff's enumeration of the live-files-win override consultation (no divergence between the briefing's Anchor Facts and the live framework definitions was observed).

- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-3-2/evaluator/prompt.md` Phase S6 runs paired greps for each lens id across framework definition and corpus index.yaml. Confirmed via the evaluator's Phase S6 result: "All nine corpora pass byte-for-byte parity against the corresponding Visual framework definition's Coverage map. Zero divergence."

The generator-handoff Acceptance Reasoning section enumerates each of the nine `coverage_lenses[]` value lists and confirms byte-for-byte matching against the framework definition's Coverage map. This satisfies the "auditable surface for runtime enforcement" requirement named in the prompt.

The byte-parity audit (Appendix B below) confirms zero drift across all nine pairings. The lesson held cleanly.

### Suggested Actions

**Sharpening recommended**: `cross-source-schema-parity.md` lesson detail's Validation paragraph should be extended to document the three-axis pattern across the brand-creation-framework spec (init-template parity at bcf-1-3 + Verbal coverage_lenses parity at bcf-2-2 + Visual coverage_lenses parity at bcf-3-2). The current Validation paragraph documents discovery's three-axis pattern (sibling-replication, retrospective-and-corpus-work, synthesis) and the automated-e2e-tests N=4 application; adding a brand-spec parallel three-axis demonstration strengthens the discipline's "applies across diverse skill shapes against diverse canonical-source shapes" claim. No weight or scope change recommended — the discipline is already at weight 5 (fundamental) and the brand applications validate the existing weight rather than warranting promotion.

Specific text to add (suggested location: after the "Phase 5 of `automated-e2e-tests`" sentence in the Validation paragraph):

> Three further clean applications across the brand-creation-framework spec demonstrate the pattern's portability to parallel-file authoring at scale: bcf-1-3 (init-template framework registry ↔ spec Workshop categories parity at Phase 1 close), bcf-2-2 (nine Verbal coverage_lenses ↔ Coverage map parity, applied through the briefing-as-primary-read pattern at Phase 2 close), and bcf-3-2 (nine Visual coverage_lenses ↔ Coverage map parity at Phase 3 close, with the briefing-block shape stable and the paired-grep self-check pre-empting drift at generator time). The brand-spec three-axis pattern (init-template parity + Verbal corpus parity + Visual corpus parity) parallels the discovery-spec three-axis pattern (sibling-replication + retrospective + synthesis), reinforcing the discipline's applicability across diverse canonical-source shapes and skill kinds.

**No new lessons recommended.**

Rationale: Phase 3 surfaced no novel friction patterns that aren't already covered by existing lessons. Both implementation tasks ran cleanly; the friction notes are tool-call ergonomics (rg exit-code-zero-hits parsing) appropriate for prompt evolution rather than lesson promotion. The cross-source-schema-parity lesson at weight 5 already covers the load-bearing axis Phase 3 demonstrated; the suggested sharpening adds documentation of the third successful brand application without reshaping the lesson's substance.

**No new sub-discipline addition warranted yet.** The briefing-block pattern (the embedded `cross-source-schema-parity-briefing.md`-shaped block inside Surface 2) has now been successfully applied three times in this spec. The pattern's operational shape (canonical schema verbatim + key enumeration table + pin sentence + paired-grep self-check) is stable. The bcf-3-2 application reused the bcf-2-2 shape without modification; no new sub-discipline emerged. Phase 4's bcf-4-2 application will provide a fourth datapoint; sub-discipline consideration should be deferred to the Phase 4 review.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**bcf-3-1**: The prompt's effectiveness was high — the generator-handoff matched the task-creation-result's prompt-design intent across all five named accomplishments (parallel five-section file authoring at scale, four canonical per-framework Gotcha framings, per-framework sibling-Verbal recruitment, per-framework visual-artefact embedding affordances, citation specificity). The static `context-references.md` file was load-bearing: the Anchor Facts pre-loaded the Visual-9 enumeration, the four Gotcha framings verbatim, the per-framework visual-artefact-embedding affordances, the per-framework sibling-Verbal recruitment, and the per-framework primary-source citation pins. The briefing-as-primary-read pattern (Phase 2 review rec 1) was effective — spec.md and project-plan.md exceeded the 25,000-token Read limit but the briefing's Anchor Facts carried the load-bearing extracts verbatim; neither generator surfaced token-limit friction. `general.md` was the right generator template (static markdown, no SKILL discipline). `prompt-markdown-only.md` was the right evaluator variant (`validations: []`, markdown-only review). `validations: []` was correct — no `.ts`/`.tsx`/`.php` files were created; no command-set could meaningfully gate the deliverable.

**bcf-3-2**: The prompt's effectiveness was very high. The cross-source-schema-parity-briefing block in `context-references.md` Surface 2 was the load-bearing static-context surface — without it the generator would have keyed lens ids from memory rather than from the live framework definitions, risking drift. The three-layer defence (prompt + briefing + evaluator) held across all nine corpora with byte-for-byte parity. The depth-surface anchoring discipline (briefing's Surface 2 verbatim quote from project-plan.md + four operational surfaces + Visual-category worked examples) produced 49 questions all sampled-clean for depth-anchoring. The Visual-category-specific anti-pattern surfaces (sensorial-coherence no sonic, inclusive-inputs no QA framing) were preserved cleanly. `general.md` was the right generator template. `prompt-markdown-only.md` was the right evaluator variant. `validations: []` was correct.

**The two-task chain held cleanly**. bcf-3-1 produced the framework definitions; bcf-3-2's generator runtime-read each framework definition's live Coverage map (Surface 1 prescribed this; the generator-handoff confirms it happened: "the predecessor handoff was load-bearing — confirmed the nine Visual framework definitions landed and extracted the Coverage map lens ids for cross-source parity verification"). The live-files-win override (Surface 3) was not invoked — the briefing's Anchor Facts and the live framework definitions agreed across all nine pairings. The chain demonstrates the four-surface convention's second major successful application across a dependent task pair (after bcf-2-1 → bcf-2-2).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-3-1 | templates/base/standard-pipeline.yaml | 11 customisations | Generator `general.md` extended with 9-file parallel verbatim grep sweep adapted from bcf-2-1 + Phase 2 review recs 1 + 2 incorporated explicitly; evaluator `prompt-markdown-only.md` extended with 14 Phase S sub-checks (per-framework S6/S7/S8/S9 Gotcha verbatim, slug match, citation density, visual-artefact embedding mention sweep, scope containment) plus pattern-parity vs three discovery references AND three Verbal precedents plus intellectual-lineage spot-check per framework |
| bcf-3-2 | templates/base/standard-pipeline.yaml | 11 customisations | Generator `general.md` combined with `cross-source-schema-parity-briefing.md` pattern (third application) + Phase 2 review recs 1 + 2 incorporated; evaluator `prompt-markdown-only.md` extended with 15 Phase S sub-checks (load-bearing S6 cross-source coverage_lenses parity batched in pairs per Phase 2 rec 3, per-question lens membership, foundational weight-3 calibration, Visual-category-specific anti-patterns S13 sonic + QA), Phase 2 review recs 3 + 4 incorporated explicitly |
| bcf-3-review | templates/base/review-pipeline.yaml | 9 customisations | Review prompt `phase-review.md` extended with four appendices (A Visual Framework Definition Structural Conformance / B Coverage-Lens Cross-Source Parity / C Init-Registry Reverse-Reference / D Acceptance Criteria Closure) layered after the three-section spine; human-decision and review-fix prompts adapted standard-unchanged; cross-source-schema-parity now has three brand-spec applications supporting sub-discipline consideration |

### Pattern Observations

The **nine-parallel-file authoring shape** has now appeared as a recurring deliverable shape across:
- bcf-1-2 (3 category templates, smaller scale)
- bcf-2-1 (9 framework definitions)
- bcf-2-2 (9 corpus directories × 1 index.yaml + N detail files each = 62 files at Phase 2 close)
- bcf-3-1 (9 framework definitions)
- bcf-3-2 (9 corpus directories × 1 index.yaml + N detail files each = 58 files at Phase 3 close)
- Phase 4 will produce 6 System framework definitions + 6 System corpora (similar shape at smaller scale)

That is 3 → 9 → 9 → 9 → 9 → 6 → 6 = seven tasks all using `general.md` for parallel-static-content authoring at scale. The Phase 3 evidence demonstrates `general.md` + the four-surface `context-references-conventions.md` + the per-deliverable verbatim grep sweep handles parallel-file authoring at this scale cleanly across two consecutive successful phases. **No new generator template is needed** — `general.md` is the correct base and the four-surface convention is the correct shape. The decision against creating `parallel-static-content.md` is reinforced by five total clean applications.

The **cross-source-schema-parity-briefing.md** pattern has now been applied three times (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for Verbal coverage_lenses ↔ Coverage map parity; bcf-3-2 for Visual coverage_lenses ↔ Coverage map parity). The pattern's shape is stable. No modification needed. A fourth application is on track for bcf-4-2 in Phase 4; at that point an N=4 datapoint may motivate sub-discipline addition (e.g., a "third-and-fourth-application stability proof" note in the lesson detail).

The **four-surface `context-references-conventions.md`** checklist is on its fifth application (bcf-1-3, bcf-2-1, bcf-2-2, bcf-3-1, bcf-3-2). Surface 3 (live-files-win) has now been declared but not invoked across five applications — the briefings have stayed accurate. This is the expected state when the briefings are authored against the same canonical source the live files are authored against. Surface 3's value will surface when a future task discovers briefing-vs-live divergence; until then, declaring it preserves the safety net.

The **briefing-as-primary-read pattern** (Phase 2 review rec 1) is on its third clean application (bcf-2-2, bcf-3-1, bcf-3-2). All three tasks faced spec.md or project-plan.md token-limit constraints; all three pre-empted the friction via the briefing's Anchor Facts. The pattern is now self-evidently load-bearing for parallel-file authoring tasks against large spec / plan files.

The **destination-path-confirmation reminder** (Phase 2 review rec 2) is on its second clean application (bcf-3-1, bcf-3-2 — bcf-2-2 was the originator that hit the path-error; bcf-3-1 + bcf-3-2 inherited the prevention). Both Phase 3 tasks landed all Write calls on first attempt with no path errors. The reminder is preventing the friction class as designed.

The **parallel framework + corpus batching pattern** (Phase 2 review rec 3) was applied in Phase 3 review (Appendix B's paired-grep sweep was authored to batch each framework + corpus read in pairs). The bcf-3-2 evaluator confirmed the pattern halved round-trips on the nine-framework S6 sweep. The pattern is now load-bearing.

The **lens-id-prose-hit-count note** (Phase 2 review rec 4) was applied in both generator and evaluator prompts. The bcf-3-1 evaluator reflection confirmed the 1–2-hits-per-lens range held as expected. Pattern is now load-bearing.

### Specific Recommendations

1. **Add rg-exit-1-equals-zero-hits clarification to anti-pattern grep guidance**. Path: `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Change: in the anti-pattern grep guidance section, add a brief note: "rg exits 1 on zero matches; for anti-pattern greps where zero hits is the passing signal, `exit: 1` IS the pass — not a command failure." Evidence: bcf-3-2 process-reflection-evaluator's suggestion (S4 + S12 zero-count grep moments). Rationale: minor friction surface for evaluators running anti-pattern sweeps; the note removes the output-parsing moment without changing any check's substance. Phase 4 review (6 frameworks) will run the same anti-pattern sweep shape.

2. **Sharpen `cross-source-schema-parity.md` lesson Validation paragraph with brand-spec three-axis demonstration**. Path: `.context/praxis/lessons/cross-source-schema-parity.md`. Change: append the brand-spec three-axis paragraph (see Section 2 Suggested Actions for verbatim text). Evidence: three clean applications in this spec with three distinct canonical-source axes (init-template parity, Verbal corpus parity, Visual corpus parity). Rationale: parallels the discovery-spec three-axis documentation already in the Validation paragraph; reinforces "applies across diverse skill shapes against diverse canonical-source shapes". No weight change.

3. **Carry forward parallel framework + corpus batching guidance into Phase 4 review prompt at task-creation time**. Path: `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-review/review/prompt.md` (forthcoming). Change: include the parallel-batching guidance for the six-framework S6 sweep. Evidence: bcf-3-2 evaluator's confirmation of the pattern's effectiveness at nine-framework scale. Rationale: the pattern is now load-bearing for multi-framework S6 sweeps; carrying it forward preserves the friction-elimination benefit.

4. **Codify the briefing-as-primary-read pattern as a Surface 2 convention sub-note in `context-references-conventions.md`**. Path: `.context/praxis/templates/generator/context-references-conventions.md`. Change: in Surface 2's guidance, add a sub-note: "When the spec.md or project-plan.md exceed the 25,000-token Read limit, the Anchor Facts section should carry the load-bearing extract verbatim, making spec.md and project-plan.md supplementary rather than primary reads. This pattern has been validated across three consecutive applications (bcf-2-2, bcf-3-1, bcf-3-2)." Evidence: three clean applications of the pattern in this spec. Rationale: pre-empts the token-limit fallback friction class entirely for future similar tasks; the bcf-2-1 generator reflection that surfaced the original friction is now four tasks back.

---

## Phase 3-Specific Analyses

### Appendix A — Visual Framework Definition Structural Conformance

**A.1 — Nine files present**: PASS. All nine files exist at their expected paths: `semiotic-positioning.md`, `aaker-visual-bridge.md`, `visual-spectra.md`, `reference-gathering.md`, `pattern-surfacing.md`, `distilled-principles.md`, `fixed-vs-variable-decomposition.md`, `sensorial-coherence.md`, `inclusive-inputs.md`.

**A.2 — Five-section spine**: PASS. Each of the nine files carries exactly 1 H1 and 4 H2s. Total: 9 H1 + 36 H2 = 45 heading hits across the nine files. The H2 order is canonical (`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`) in every file, confirmed via grep with line numbers — H2 line offsets are stable across files (purpose at line 3 in every file; coverage map at line 9 in every file; facilitator notes at line 15 in 6 files, line 16 in 1 file, line 17 in 2 files; primary sources at lines 19–21 varying with coverage map size).

**A.3 — Four canonical Gotcha framings verbatim**: PASS for all four.

- `rg -F 'A / not-A / B / not-B' semiotic-positioning.md` → line 19, 1 hit. The Facilitator notes paragraph contains the verbatim four-corner framing alongside the not-A-as-productive-constraint and the mermaid embedding affordance.

- `rg -F 'motion' sensorial-coherence.md` → multiple hits (line 5 in Purpose, lines 11–13 in Coverage map, line 17 in Facilitator notes, etc.). Motion is named as in-scope throughout the framework definition.

- `rg -F 'sonic' sensorial-coherence.md` → multiple hits (lines 5, 17, 22). Sonic is explicitly named as out-of-scope v1 in Purpose and Facilitator notes, with rationale (dedicated sonic-identity research and production capability required).

- `rg -F 'constraint' inclusive-inputs.md` → multiple hits (lines 5, 7, 12, 13, 17, 21). The as-constraint-not-as-QA framing is named explicitly and repeatedly in Purpose, Coverage map, Facilitator notes, and Primary sources.

- `rg -F -e 'aspirational' -e 'adjacent' -e 'anti' reference-gathering.md` → multiple hits per term (Purpose, Coverage map, Facilitator notes, Primary sources). Three category names present with volume minimums named (minimum 8 aspirational + 5 adjacent + 5 anti). 

- `rg -F 'assets/references' reference-gathering.md` → line 17, 1 hit. The full assets path `.context/brand/subjects/{subject-id}/assets/references/{category}/` is named in Facilitator notes alongside the category enumeration.

**A.4 — Visual-artefact embedding affordance mention sweep**: PASS. At least four briefing-prescribed pairings explicitly present:
- `mermaid` → semiotic-positioning.md (lines 15, 19 — mermaid diagram for the square)
- `HTML swatch` → visual-spectra.md (line 17 — inline HTML swatch ranges with percentage markers)
- `image references` → reference-gathering.md (line 17 — image references inline; file paths or URLs)
- `testable-rule` → distilled-principles.md (line 17 — Vignelli-style testable-rule formulations)
- Additional affordances: `SVG` → aaker-visual-bridge.md (line 18 — optional SVG sketches of representative shape vocabularies)

All nine frameworks name an embedding affordance appropriate to their session-close artefacts. Zero frameworks omit embedding-affordance mention.

**A.5 — Citation specificity sweep**: PASS. Anti-pattern grep for `various authors|the standard literature|various visual strategists|various brand strategists` returns zero hits across all nine framework definitions.

**A.6 — Intellectual-lineage spot-check**: PASS. Each Purpose paragraph names the primary authors and key works accurately:
- semiotic-positioning: Greimas 1966 *Structural Semantics* + Semprini 1992 *Marche e mondi possibili* — load-bearing intellectual lineage present
- aaker-visual-bridge: David A. Aaker 1997 JMR + IBM Carbon Expression Axes + Material Design 3 — present
- visual-spectra: Wolff Olins productive polarity + Vignelli 2010 *The Vignelli Canon* + Aaker 1997 — present
- reference-gathering: COLLINS non-design adjacency + Mark/Pearson 2001 *The Hero and the Outlaw* — present
- pattern-surfacing: Barthes 1957 *Mythologies* three-layer decode + Bonsiepe 1965/1999 visual rhetoric — present
- distilled-principles: Vignelli 2010 *The Vignelli Canon* + Paula Scher Pentagram + Bonsiepe 1999 *Interface* — present
- fixed-vs-variable-decomposition: Hübner computational identity + Pentagram MIT Media Lab 2014 + Sagmeister Walsh Casa da Música 2007 — present
- sensorial-coherence: Charles Spence 2018 *Multisensory Experiences* + Oxford Crossmodal Research Lab — present
- inclusive-inputs: Microsoft IDT 2016+ + 2022 cognition extension; three principles named verbatim — present

No Purpose paragraph omits intellectual lineage.

**A.7 — Sibling-Verbal recruitment notes spot-check**: PASS. Each Facilitator notes paragraph (or its Purpose-section adjunct) names the prescribed recruitment:
- aaker-visual-bridge: names `aaker-dimensions` verbatim as sole upstream dependency (line 18)
- visual-spectra: names aaker-dimensions (via aaker-visual-bridge) + archetype-expression (line 17)
- reference-gathering: names archetype-expression + discovery three-words (line 5, line 17)
- sensorial-coherence: names archetype-expression as Verbal anchor + cross-check against System's spacing-shape-motion (lines 5, 17)
- inclusive-inputs: names aaker-dimensions + voice-system (lines 5, 17)
- semiotic-positioning: names discovery three-words as primary input (line 5)
- pattern-surfacing: names reference-gathering output as operating dependency + archetype-pair + three-words anchoring myth-layer (lines 7, 19)
- distilled-principles: names all prior Visual frameworks as operating dependencies (line 5, line 17)
- fixed-vs-variable-decomposition: names distilled-principles as operating dependency (line 5, line 17)

All recruitment notes present.

**Appendix A: PASS, no findings.**

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-3-2. The three-layer defence is visible in code (see Section 2 Prescribed vs Applied Analysis); this appendix is the byte-parity audit on the live deliverables. This is the third application of the lesson's three-layer defence in this spec (after bcf-1-3 + bcf-2-2).

Paired greps run for each of the nine framework ↔ corpus pairs. Lens-id sets verbatim:

**semiotic-positioning** (5 lenses):
- framework Coverage map (lines 11–15): `a-corner`, `not-a-corner`, `b-corner`, `not-b-corner`, `square-articulation`
- corpus coverage_lenses (lines 7–11): `a-corner`, `not-a-corner`, `b-corner`, `not-b-corner`, `square-articulation`
- **PARITY CONFIRMED**

**aaker-visual-bridge** (4 lenses):
- framework Coverage map (lines 11–14): `dimension-to-colour`, `dimension-to-shape`, `dimension-to-type`, `dimension-to-density`
- corpus coverage_lenses (lines 7–10): `dimension-to-colour`, `dimension-to-shape`, `dimension-to-type`, `dimension-to-density`
- **PARITY CONFIRMED**

**visual-spectra** (3 lenses):
- framework Coverage map (lines 11–13): `axis-positions`, `directional-space`, `tension-notes`
- corpus coverage_lenses (lines 7–9): `axis-positions`, `directional-space`, `tension-notes`
- **PARITY CONFIRMED**

**reference-gathering** (3 lenses):
- framework Coverage map (lines 11–13): `aspirational-references`, `adjacent-references`, `anti-references`
- corpus coverage_lenses (lines 7–9): `aspirational-references`, `adjacent-references`, `anti-references`
- **PARITY CONFIRMED**

**pattern-surfacing** (5 lenses):
- framework Coverage map (lines 11–15): `recurring-qualities`, `connotative-patterns`, `tensions-and-contradictions`, `surprising-connections`, `myth-layer-reading`
- corpus coverage_lenses (lines 7–11): `recurring-qualities`, `connotative-patterns`, `tensions-and-contradictions`, `surprising-connections`, `myth-layer-reading`
- **PARITY CONFIRMED**

**distilled-principles** (3 lenses):
- framework Coverage map (lines 11–13): `principle-set`, `logic-vs-treatment-tags`, `cross-framework-provenance`
- corpus coverage_lenses (lines 7–9): `principle-set`, `logic-vs-treatment-tags`, `cross-framework-provenance`
- **PARITY CONFIRMED**

**fixed-vs-variable-decomposition** (3 lenses):
- framework Coverage map (lines 11–13): `invariant-principles`, `parameterised-principles`, `ai-applicability-map`
- corpus coverage_lenses (lines 7–9): `invariant-principles`, `parameterised-principles`, `ai-applicability-map`
- **PARITY CONFIRMED**

**sensorial-coherence** (3 lenses):
- framework Coverage map (lines 11–13): `visual-to-motion-check`, `motion-register`, `coherence-gaps`
- corpus coverage_lenses (lines 7–9): `visual-to-motion-check`, `motion-register`, `coherence-gaps`
- **PARITY CONFIRMED**

**inclusive-inputs** (3 lenses):
- framework Coverage map (lines 11–13): `exclusion-mapping`, `idt-constraints`, `solve-for-one-extensions`
- corpus coverage_lenses (lines 7–9): `exclusion-mapping`, `idt-constraints`, `solve-for-one-extensions`
- **PARITY CONFIRMED**

**framework_category correctness**: `framework_category: visual` returns 9 hits (one per corpus, all at line 5). `framework_category: verbal` returns zero hits (exit 1) — no copy-paste slip from bcf-2-2's Verbal corpora.

**Reference-gathering smaller-scope verification**: `rg -c '^  - id:' reference-gathering/index.yaml` returns 3 (within the 3–4 target range). Other eight corpora: semiotic-positioning 6, aaker-visual-bridge 6, visual-spectra 6, pattern-surfacing 6, distilled-principles 6, fixed-vs-variable-decomposition 5, sensorial-coherence 5, inclusive-inputs 6. All within the 5–8 target range for standard Visual frameworks. Total questions across all nine corpora: 49.

**Foundational weight-3 placement**: 
- `semiotic-positioning/index.yaml` weight: 3 at line 43 (`four-corner-square-articulation`, lens `square-articulation`). PASS.
- `distilled-principles/index.yaml` weight: 3 at line 20 (`junior-designer-testability`, lens `principle-set`). PASS.
- Other seven corpora: zero `weight: 3` hits (exit 1). PASS.

**Visual-category specific anti-patterns**:
- `rg -F 'sonic' sensorial-coherence/` (question corpus directory): zero hits (exit 1). PASS — no sonic-flavoured questions.
- `rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' -e 'Pa11y' inclusive-inputs/`: two `WCAG audit` hits, both in distinguishing/negation prose:
  - `motion-tolerance-boundary.md`: "rather than discovering it at implementation or at WCAG audit" — positional marker establishing that the brand-direction constraint precedes QA. Reinforces as-constraint framing.
  - `colour-contrast-direction-constraint.md`: "this is not a WCAG audit" — direct negation. Reinforces as-constraint framing.
  - Both occurrences were anticipated by the generator and documented in bcf-3-2's Deviations + Acceptance Reasoning. Neither hit frames a QA question. PASS with documented context.
- Zero hits for `accessibility QA`, `axe-core`, `Pa11y` in inclusive-inputs/.

**Appendix B: PASS across all 9 of 9 framework ↔ corpus pairings. Zero drift in any framework. The three-layer defence held byte-for-byte through iter-1. This is the third clean application of `cross-source-schema-parity` in the brand-creation-framework spec.**

### Appendix C — Init-Registry Reverse-Reference Check

Each of the nine Visual slugs is registered in the bcf-1-3 init SKILL's framework registry (File 1) with `file: <slug>.md` and `category: visual`.

Verified entries (line numbers in `.frameworks/brand/routes/init/SKILL.md`):

| Slug | `file:` line |
|------|-------------|
| semiotic-positioning | 226 |
| aaker-visual-bridge | 233 |
| visual-spectra | 240 |
| reference-gathering | 247 |
| pattern-surfacing | 254 |
| distilled-principles | 261 |
| fixed-vs-variable-decomposition | 268 |
| sensorial-coherence | 275 |
| inclusive-inputs | 282 |

All nine `file: <slug>` greps return exactly one hit in the init SKILL — the registry references all nine Visual framework files. Total `category: visual` hits in the registry = 9 — matches the expected Visual-9 count exactly. Each adjacent `id:` value matches the slug; each adjacent `file: <slug>.md` value matches the deliverable filename at `.frameworks/brand/templates/frameworks/<slug>.md` (verified to exist in Appendix A.1).

The corpus directories at `.frameworks/brand/templates/questions/<slug>/` also align with the registry's id values — since the init SKILL's three recursive copy operations (registry, frameworks, questions) keyed off the same id set, the runner's load step will resolve `category: visual` → `id: <slug>` → `file: <slug>.md` (framework definition) AND `<slug>/index.yaml` + `<slug>/<question-id>.md` (corpus) consistently across all nine Visual frameworks.

**Appendix C: PASS — all nine Visual slugs resolve cleanly against the init SKILL's framework registry. The runner's Phase 5 load step will not encounter slug-mismatch issues.**

### Appendix D — Acceptance Criteria Closure

**AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 3 advances AC9 from 9/24 PARTIAL (Phase 2 close — Verbal corpora authored) to **18/24 PARTIAL** (Verbal + Visual corpora authored; System 6 deferred to Phase 4). The structural surface is correct: each Visual corpus carries an `index.yaml` with the canonical six-key schema (`total_questions`, `weight_scale`, `framework_id`, `framework_category: visual`, `coverage_lenses`, `questions[]`), and the `coverage_lenses` array mirrors the framework definition's Coverage map byte-for-byte (Appendix B). All 49 per-question detail files carry the H1 (literal question text) + Purpose + Expectation + Deployment hints + History spine. Status: PARTIAL — Verbal + Visual slots fully realised; the remaining 6 corpora are downstream phase scope.

**AC10 — Visual + System workshop session artefacts embed mermaid + HTML swatches + SVG + image references**: Phase 3 advances AC10 from N/A (Phase 2 — Verbal had no embedding scope) to **PARTIAL — structural support in place**. The Visual framework definitions name the per-framework embedding affordances in Facilitator notes:
- mermaid diagram for semiotic-positioning's square (with four corners and labelled axes)
- inline HTML or markdown table + optional SVG sketches for aaker-visual-bridge
- inline HTML swatch ranges with percentage markers for visual-spectra
- image references (file paths or URLs) inline with prose for reference-gathering, with `assets/references/{category}/` destination
- inline tables or bulleted lists with optional reference-image thumbnails for pattern-surfacing
- Vignelli-style numbered testable-rule lists for distilled-principles
- inline tagging tables for fixed-vs-variable-decomposition
- inline cross-modal mapping tables (visual ↔ motion) for sensorial-coherence
- inline IDT-derived constraints alongside affected visual-direction decisions for inclusive-inputs

The load-bearing behavioural validation of artefact embedding is deferred to Phase 7 (bcf-7-1's Scenario 2 Visual workshop session).

**AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 3 continues to contribute structural evidence — the per-framework Visual corpus structure (one `index.yaml` + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact ≈ 3 reads". Status: PARTIAL — the structure supports lazy context loading; the load-bearing validation is the Phase 5 runner authoring (bcf-5-2) and Phase 7 behavioural validation (bcf-7-1).

**Cross-spec residue check**: `rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/{nine}.md .frameworks/brand/templates/questions/{nine}/` returns zero hits (exit 1). The v1 discovery-specific `skipped-frameworks` field does not appear in any Phase 3 deliverable. The brand spec's deliberate exclusion of this field is honoured. Status: clean.

**Appendix D: AC9 advanced from 9/24 to 18/24 PARTIAL (Verbal + Visual complete); AC10 advanced from N/A to PARTIAL with structural support in place; AC11 PARTIAL with structural support in place; cross-spec residue check clean.**

---

## Recommendation: APPROVE

Phase 3 deliverables are structurally sound. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all nine framework ↔ corpus pairings (Appendix B, the dedicated audit for the `cross-source-schema-parity` lesson at weight 5; third application of the three-layer defence in this spec after bcf-1-3 and bcf-2-2). The init-registry reverse-reference resolves cleanly for all nine Visual slugs at lines 226–282 (Appendix C). The five-section structural spine on the nine framework definitions and the canonical six-key index.yaml schema across the nine corpora hold (Appendix A and Section 1). All four canonical Phase 3 Gotcha framings (semiotic-positioning four-corner square, reference-gathering volume-via-references + COLLINS non-design adjacency + assets path, sensorial-coherence digital-only scope with motion-yes / sonic-deferred, inclusive-inputs as-constraint-not-QA with three IDT principles) landed verbatim in the corresponding Facilitator notes paragraphs. The two foundational weight-3 questions are placed correctly with zero misplacement. The Visual-category-specific anti-pattern surfaces (no sonic in sensorial-coherence, no QA framing in inclusive-inputs) are clean.

No Critical, High, Medium, or Low findings. Section 2 records one sharpening recommendation for the `cross-source-schema-parity.md` lesson Validation paragraph (the brand-spec three-axis demonstration paragraph); no new lessons recommended. Section 3 records four prompt-evolution recommendations for the `prompt-markdown-only.md`, `cross-source-schema-parity.md`, and `context-references-conventions.md` template surfaces — all are non-blocking; they sharpen the friction surface for Phase 4 generator/evaluator cycles which will use the same parallel-file authoring shape at the 6-framework System scale.

Phase 4 (System frameworks + corpora) can dispatch against this Phase 3 baseline without remediation. The two-task chain (definition task → corpus task) demonstrated by bcf-3-1 → bcf-3-2 is now a verified Phase template across two consecutive successful phases; Phase 4 will reuse it for the System 6 set.
