# Code Review: brand-creation-framework - Phase 2: Verbal frameworks + corpus

## Summary

Phase 2 authored the Verbal half of the brand framework registry: nine framework definitions under `.frameworks/brand/templates/frameworks/` (bcf-2-1, 9 files) and nine matching question corpora under `.frameworks/brand/templates/questions/{slug}/` (bcf-2-2, 9 directories = 9 `index.yaml` + 53 per-question detail markdown files). Total Phase 2 surface: 71 new files across two commits (`09398f9b`, `023cb666`).

Both implementation tasks passed evaluator iter-1 with verdict `pass` and no deviations recorded. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all nine framework definition ↔ corpus pairs. The init SKILL's framework registry (bcf-1-3 File 1) references all nine Verbal slugs with `category: verbal`. The voice-system five-lens consolidation and ai-voice three-lens output-driven smaller-scope shape both landed as prescribed. No structural drift in the Verbal slot; the Visual and System slots (Phases 3 and 4) can dispatch against this Phase 2 baseline cleanly.

## Changes Overview

| File / Directory | Changes | Assessment |
|------------------|---------|------------|
| .frameworks/brand/templates/frameworks/brand-architecture.md | +26/-0 | PASS |
| .frameworks/brand/templates/frameworks/naming.md | +26/-0 | PASS |
| .frameworks/brand/templates/frameworks/aaker-dimensions.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/archetype-expression.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/voice-system.md | +25/-0 | PASS |
| .frameworks/brand/templates/frameworks/terminology-bank.md | +26/-0 | PASS |
| .frameworks/brand/templates/frameworks/do-dont-pairs.md | +24/-0 | PASS |
| .frameworks/brand/templates/frameworks/messaging-hierarchy.md | +25/-0 | PASS |
| .frameworks/brand/templates/frameworks/ai-voice.md | +24/-0 | PASS |
| .frameworks/brand/templates/questions/{slug}/ (× 9) | 9 directories, 9 index.yaml, 53 detail files | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

## What's Good

The five-section spine (H1 + Purpose + Coverage map + Facilitator notes + Primary sources) imported cleanly from discovery's `ikigai.md` / `storybrand.md` / `three-word-brief.md` reference shape. All nine framework definitions hit one H1 + four H2s in canonical order with no drift.

The load-bearing cross-source coverage-lens parity is byte-perfect across all nine framework ↔ corpus pairings. The three-layer defence (generator-prompt directive, static-context Surface 2 briefing block with paired-grep self-check, evaluator Phase S6 confirmatory grep) is visible in code at all three layers and held byte-for-byte through iter-1 with zero drift caught at evaluation time.

The voice-system five-lens consolidation (Podmajersky Voice Chart + NN/G four-spectrum + per-channel tone-by-context) landed as one framework with the prescribed lens ids verbatim (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`). The corpus's 7 questions cover all five lenses with the two highest-value lenses (concepts-vocabulary, verbosity-rhythm) carrying 2 questions each — this is a real consolidation, not three frameworks renamed under one umbrella.

The ai-voice output-driven smaller-scope shape landed correctly: three lenses (`persona-definition`, `content-type-coverage`, `eval-case-design`) and exactly three questions (the minimum of the 3–4 target), with the Facilitator notes paragraph naming the deliverable-mass-in-Phase-5 framing explicitly. The corpus does not replicate voice-character exploration — it confirms schema inputs and authors the first eval case.

The depth-surface question discipline holds across the 53 questions sampled. Questions anchor in specific observable phenomena (reference collection, customer-crossing scenario), forced constraints (only-one-dimension-survives, 30%-cut, three-message billboard), or concrete artefacts (eval-case authoring, JSON pair structure). No surface-level "what's your voice?" patterns.

Citation specificity is uniformly high. All Primary sources blocks and per-question History `source:` entries cite specific named authors, work titles, publication venues, years, and page or chapter references where applicable. Anti-pattern grep for `various authors|the standard literature|various brand strategists` returns zero hits across both deliverable surfaces.

The foundational weight-3 calibration is exactly two questions: `aaker-dimensions/primary-aaker-dimension-identification` and `archetype-expression/archetype-pair-identification`. No weight 1, 4, or 5 anywhere in the corpus. The structural surface for weighted question deployment at the Phase 5 runner is clean.

The init SKILL's framework registry (bcf-1-3 File 1) carries `file: <slug>.md` and `category: verbal` for all nine Verbal slugs at the expected lines (157–217). The Phase 2 deliverable slugs match the registry one-for-one — the runner's load step will resolve at workshop runtime without slug drift.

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

Both tasks reported the same root friction: `spec.md` and `project-plan.md` exceed the Read tool's 25,000-token limit. bcf-2-1's generator reflection notes the fallback to a 200-line Read for `spec.md` and a Grep-with-context for `project-plan.md`'s Phase 2 section. The fallbacks worked but added friction the prompts could pre-empt. bcf-2-2 did not surface this pattern (its briefing's Surface 2 quoted the canonical spec section verbatim, so the spec.md read became supplementary rather than primary).

bcf-2-2's generator hit one path-error friction: a `proof-point-gap-between-aspiration-and-evidence.md` file was initially written to `.frameworks/brand/tasks/bcf-2-2/handoffs/messaging-hierarchy/` instead of `.frameworks/brand/templates/questions/messaging-hierarchy/`. The stray directory was removed before publish; `git status` was clean at handoff. No residual impact. The generator reflection names this as preventable by a "confirm path is `.frameworks/brand/templates/questions/{framework-id}/{id}.md`" reminder near the deliverables step.

bcf-2-2's evaluator hit two friction patterns: (a) the S6 nine-framework Coverage map ↔ corpus index.yaml sweep required four message-rounds because the natural batching is one framework per call-pair; the reflection suggests the evaluator prompt should explicitly recommend batching framework + corpus reads in the same message to halve round-trips. (b) The S9 H2 count verification needed a piped `rg | rg -v` invocation that only works in the Bash tool, not the Grep tool — Worked on first attempt but bypassed the preferred tool.

bcf-2-1's evaluator surfaced one S6 reading-discipline pattern: `rg -F` on `concepts-vocabulary`, `verbosity-rhythm`, and `context-tone-map` returned two hits each (one Coverage map bullet plus one Facilitator notes prose mention) rather than one. The check is presence (≥ 1), not uniqueness, so the multi-hit return was correct — but the prompt's worked example showed single-hit results, which created momentary disconnect for the evaluator. The reflection suggests noting that lens ids may also appear inline in Facilitator notes prose, so 1–2 hits per lens is expected.

#### Effective Patterns

The four-surface `context-references-conventions.md` static-context shape (now applied across bcf-1-3, bcf-2-1, and bcf-2-2) is consistently pre-empting friction: Surface 1's predecessor-output read list scoped what to load, Surface 2's Anchor Facts pre-loaded the canonical content (spec sections that exceed the Read limit fit comfortably as briefing quotes), Surface 3's live-files-win override clause pre-empted the briefing-vs-live divergence case (neither task invoked the override — the briefings stayed accurate), and Surface 4's per-deliverable structural contract gave the generator a complete schema to compose against. The convention is now self-evidently load-bearing.

The cross-source-schema-parity-briefing.md briefing block (codified in bcf-1-review for Phase 1's File 1 ↔ spec Workshop categories parity, applied here for Phase 2's coverage_lenses ↔ Coverage map parity) is on its second successful application. The canonical-schema verbatim quote + pin sentence + paired-grep self-check pattern reliably produced byte-perfect parity across all nine corpora. Zero drift caught at evaluator time.

The per-deliverable verbatim grep sweep at Step 7 of both generator prompts (bcf-2-1's eight pre-publish greps, bcf-2-2's eleven) caught zero issues — every check passed on first run. This is the desired outcome: the greps are there as the safety net rather than as the catcher; the prompt + briefing structure produced correct output the first time.

Both tasks landed evaluator iter-1 pass with zero findings. The generator-handoff Acceptance Reasoning sections enumerated load-bearing verification evidence (voice-system five-lens grep, ai-voice three-lens count, coverage_lenses parity per-framework, foundational weight-3 placement). The evaluator confirmed each enumerated claim with its own grep. This is the praxis review-handoff loop functioning at its best.

#### Prompt Improvement Recommendations

For Phase 3 and Phase 4 generator prompts (the direct successors with the same parallel-file authoring shape):

1. **Promote the spec.md read fallback to the briefing's Anchor Facts (Surface 2).** bcf-2-1's generator-reflection notes the context-references.md Anchor Facts section was already comprehensive enough that the spec.md read was supplementary. Add an explicit note: "the briefing's Anchor Facts carry the load-bearing spec content; spec.md is a backup read if briefing references it." This eliminates the token-limit fallback entirely. Already applied successfully in bcf-2-2; replicate explicitly for bcf-3-1 and bcf-4-1.

2. **Add a destination-path-confirmation reminder near the per-deliverable Write step.** bcf-2-2's process-reflection-generator names this as the single preventable error class: a Write call to the wrong parent directory (e.g., `tasks/.../handoffs/<slug>/<id>.md` vs `templates/questions/<slug>/<id>.md`). A prompt line like "confirm path is `.frameworks/brand/templates/<X>/{slug}/{id}.md` before each Write" near the deliverables-authoring step catches the error before file creation.

3. **For evaluator prompts: explicitly suggest parallel batching of framework + corpus reads in the same message.** bcf-2-2's process-reflection-evaluator named this as the dominant round-trip-cost pattern. A note like "for the nine-framework Coverage map ↔ corpus index.yaml sweep, batch framework + corpus reads in pairs within the same message" halves the round-trips. Particularly relevant for bcf-3-review and bcf-4-review which will run the same nine-framework / six-framework S6 paired sweep.

4. **For evaluator S6 worked examples: note that lens ids may also appear inline in Facilitator notes prose.** bcf-2-1's evaluator reflection names this momentary disconnect. The S6 check is presence (≥1 hit) not uniqueness; the worked example in `prompt-markdown-only.md` (or its phase-specific adaptation) should note that 1–2 hits per lens are expected.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**bcf-2-1** — empty `lessons` array. The progress session (session-005.md) does NOT explicitly state "no lessons were prescribed" but the generator-handoff's "Lessons applied" section does: `The lessons array in tasks/index.yaml for this task (bcf-2-1) is empty ([]). No lessons were prescribed.` The handoff records the empty-array state explicitly per the enumeration discipline. The progress session paraphrases the same state implicitly ("`lessons_applied: []`" in index.yaml + no `### Lessons Applied` narrative). Acceptable; the canonical empty-array record lives in the generator handoff, which is the authoritative artefact.

**bcf-2-2** — `cross-source-schema-parity` (weight 5). The three-layer defence is visible in code at all three layers:

- **Layer 1 (prompt directive)**: `tasks/bcf-2-2/generator/prompt.md` Step 4 directs the generator to mirror the framework definition's Coverage map lens ids byte-for-byte into `coverage_lenses[]`. Confirmed via grep.
- **Layer 2 (static-context briefing)**: `tasks/bcf-2-2/generator/context-references.md` Surface 2 carries the briefing block at lines 40–95 with the canonical schema verbatim, key enumeration table, pin sentence per corpus, and paired-grep self-check pattern. Confirmed via Read.
- **Layer 3 (evaluator confirmatory grep)**: `tasks/bcf-2-2/evaluator/prompt.md` Phase S6 (lines 102–140) runs paired greps for each lens id across framework definition and corpus index.yaml. Confirmed via grep.

The generator-handoff Acceptance Reasoning section enumerates each of the nine `coverage_lenses[]` value lists and confirms byte-for-byte matching against the framework definition's Coverage map. This satisfies the "auditable surface for runtime enforcement" requirement named in the prompt.

The byte-parity audit (Appendix B below) confirms zero drift across all nine pairings. The lesson held cleanly.

### Suggested Actions

**No new lessons recommended.**

Rationale: Phase 2 surfaced no novel friction patterns that aren't already covered by existing lessons. The two implementation tasks ran cleanly; the friction notes are tool-call ergonomics (token-limit fallback, parallel batching) appropriate for prompt evolution rather than lesson promotion. The cross-source-schema-parity lesson at weight 5 already covers the load-bearing axis Phase 2 demonstrated.

**Sharpening consideration deferred to Phase 3 or 4 close**: the cross-source-schema-parity lesson detail file at `.context/praxis/lessons/cross-source-schema-parity.md` carries a long Validation paragraph that already documents this exact application pattern ("retrospective-and-corpus-work" axis from discovery Phase 6 generalises here). If Phase 3 and Phase 4 land cleanly using the identical three-layer defence, that would be a third and fourth N-source axis applied to the same lesson (n_axes = 2 from discovery + 1 from bcf-1-3 + 1 from bcf-2-2 + future Phases 3/4 = 4 distinct axis applications). At that point, a brief Validation-paragraph update naming the four-axis pattern would be worth doing — but premature now with only two brand applications.

The briefing-block pattern (the embedded `cross-source-schema-parity-briefing.md`-shaped block inside Surface 2) has now been successfully applied twice in this spec (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for coverage_lenses ↔ Coverage map parity). The pattern's operational shape (canonical schema verbatim + key enumeration table + pin sentence + paired-grep self-check) is stable. No sub-discipline addition needed yet — the existing template handles the two demonstrated shapes (schema parity and lens-id parity) without modification.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**bcf-2-1**: The prompt's effectiveness was high — the generator-handoff matched the task-creation-result's prompt-design intent across all four named accomplishments (parallel five-section file authoring, voice-system five-lens consolidation, ai-voice three-lens output-driven shape, citation specificity). The static `context-references.md` file was load-bearing: the Anchor Facts section pre-loaded the Verbal-9 enumeration, the voice-system five-lens ids, the ai-voice three-lens ids, and the per-framework primary-source citation pins. The generator-reflection's friction (spec.md token limit) was a tool-call ergonomic pattern, not a prompt-quality issue — the briefing's Anchor Facts already carried the content the spec.md read would have provided. `general.md` was the right generator template (static markdown, no SKILL discipline). `prompt-markdown-only.md` was the right evaluator variant (`validations: []`, markdown-only review). `validations: []` was correct — no `.ts`/`.tsx`/`.php` files were created; no command-set could meaningfully gate the deliverable.

**bcf-2-2**: The prompt's effectiveness was very high. The cross-source-schema-parity-briefing block in `context-references.md` Surface 2 was the load-bearing static-context surface — without it the generator would have keyed lens ids from memory rather than from the live framework definitions, risking drift. The three-layer defence (prompt + briefing + evaluator) held across all nine corpora with byte-for-byte parity. The generator-reflection's path-error friction is preventable by a single prompt-line addition (named in Process Observations 2 above). The depth-surface anchoring discipline (briefing's Surface 2 verbatim quote from project-plan.md + four operational surfaces + worked examples) produced 53 questions all sampled-clean for depth-anchoring. `general.md` was the right generator template. `prompt-markdown-only.md` was the right evaluator variant. `validations: []` was correct.

**The two-task chain held cleanly**. bcf-2-1 produced the framework definitions; bcf-2-2's generator runtime-read each framework definition's live Coverage map (Surface 1 prescribed this; the generator-handoff confirms it happened: "live framework definitions are the authoritative source and were read directly before authoring each corpus"). The live-files-win override (Surface 3) was not invoked — the briefing's Anchor Facts and the live framework definitions agreed across all nine pairings. The chain demonstrates the four-surface convention's first major successful application across a dependent task pair.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-2-1 | templates/base/standard-pipeline.yaml | 8 customisations | Generator `general.md` extended with 9-file parallel verbatim grep sweep; evaluator `prompt-markdown-only.md` extended with 11 Phase S sub-checks (voice-system five-lens, ai-voice three-lens, framework-id slug match, citation density, scope containment) plus pattern-parity vs three discovery references plus intellectual-lineage spot-check |
| bcf-2-2 | templates/base/standard-pipeline.yaml | 8 customisations | Generator `general.md` combined with `cross-source-schema-parity-briefing.md` pattern; evaluator `prompt-markdown-only.md` extended with 14 Phase S sub-checks (load-bearing S6 cross-source coverage_lenses parity, per-question lens membership, foundational weight-3 calibration, question-count plausibility per framework) plus pattern-parity vs ikigai corpus plus depth-surface anchoring spot-check |
| bcf-2-review | templates/base/review-pipeline.yaml | 7 customisations | Review prompt `phase-review.md` extended with four appendices (A Verbal Framework Definition Structural Conformance / B Coverage-Lens Cross-Source Parity / C Init-Registry Reverse-Reference / D Acceptance Criteria Closure) layered after the three-section spine; human-decision and review-fix prompts adapted standard-unchanged |

### Pattern Observations

The **nine-parallel-file authoring shape** has now appeared as a recurring deliverable shape across:
- bcf-1-2 (3 category templates, smaller scale)
- bcf-2-1 (9 framework definitions)
- bcf-2-2 (9 corpus directories × 1 index.yaml + N detail files each = 71 files)
- Phase 3 will produce 9 Visual framework definitions + 9 Visual corpora (similar shape)
- Phase 4 will produce 6 System framework definitions + 6 System corpora (similar shape)

That is 9 → 9 → 9 → 9 → 6 → 6 = five tasks all using `general.md` for parallel-static-content authoring at scale. The Phase 2 evidence demonstrates `general.md` + the four-surface `context-references-conventions.md` + the per-deliverable verbatim grep sweep handles parallel-file authoring at this scale cleanly. **No new generator template is needed** — `general.md` is the correct base and the four-surface convention is the correct shape. The decision against creating `parallel-static-content.md` is well-supported: introducing a new template would fragment the catalogue without addressing a real gap. The friction patterns named in Process Observations are prompt-evolution candidates (small additions to `general.md` or to `context-references-conventions.md`), not template-creation candidates.

The **cross-source-schema-parity-briefing.md** pattern has now been applied twice (bcf-1-3 for File 1 ↔ spec parity; bcf-2-2 for coverage_lenses ↔ Coverage map parity). The pattern's shape is stable. No modification needed.

The **four-surface `context-references-conventions.md`** checklist is on its third application (bcf-1-3, bcf-2-1, bcf-2-2). Surface 3 (live-files-win) has now been declared but not invoked across three applications — the briefings have stayed accurate. This is the expected state when the briefings are authored against the same canonical source the live files are authored against. Surface 3's value will surface when a future task discovers briefing-vs-live divergence; until then, declaring it preserves the safety net.

### Specific Recommendations

1. **Add `general.md` prompt evolution: token-limit fallback note**. Path: `.context/praxis/templates/generator/general.md` (or `context-references-conventions.md`). Change: add a brief note that when the spec.md or project-plan.md exceed the Read token limit, the static `context-references.md`'s Anchor Facts section should carry the load-bearing extract verbatim. Evidence: bcf-2-1's generator-reflection. Rationale: this is the third consecutive task encountering the pattern; codifying the fallback eliminates the friction entirely.

2. **Add `prompt-markdown-only.md` evaluator-prompt note: parallel framework + corpus batching for multi-framework S6-shaped sweeps**. Path: `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Change: add a Phase S guidance line that when a sweep involves N parallel deliverables ↔ N predecessor artefacts, batch each pair (deliverable + predecessor for the same slug) in the same message to halve round-trips. Evidence: bcf-2-2's process-reflection-evaluator. Rationale: Phase 3 review (9 frameworks) and Phase 4 review (6 frameworks) will run the same sweep shape.

3. **Add `prompt-markdown-only.md` evaluator-prompt note: lens-id verbatim greps may return multi-line hits when the id appears in prose**. Path: same as #2. Change: clarify that S6-shape verbatim greps for kebab-case ids check presence (≥1 hit) not uniqueness — ids may also appear inline in narrative prose (e.g., Facilitator notes paragraphs referencing their own Coverage map ids). Evidence: bcf-2-1's process-reflection-evaluator. Rationale: minor reading-discipline ergonomic; prevents momentary disconnect.

4. **Add a destination-path-confirmation reminder pattern to `context-references-conventions.md` Surface 4**. Path: `.context/praxis/templates/generator/context-references-conventions.md`. Change: in Surface 4's per-deliverable structural contract guidance, add a line: "for each Write call, the prompt should remind the generator to confirm the destination path follows the canonical pattern (e.g., `<expected-root>/<slug>/<id>.<ext>`) before the call." Evidence: bcf-2-2's process-reflection-generator (the proof-point-gap-between-aspiration-and-evidence.md path error). Rationale: prevents the one preventable error class observed in Phase 2.

---

## Phase 2-Specific Analyses

### Appendix A — Verbal Framework Definition Structural Conformance

**A.1 — Nine files present**: PASS. All nine files exist at their expected paths: `brand-architecture.md`, `naming.md`, `aaker-dimensions.md`, `archetype-expression.md`, `voice-system.md`, `terminology-bank.md`, `do-dont-pairs.md`, `messaging-hierarchy.md`, `ai-voice.md`.

**A.2 — Five-section spine**: PASS. Each of the nine files carries exactly 1 H1 and 4 H2s. Total: 9 H1 + 36 H2 = 45 heading hits across the nine files. The H2 order is canonical (`## Purpose` → `## Coverage map` → `## Facilitator notes` → `## Primary sources`) in every file, confirmed via grep with line numbers — H2 line offsets are stable across files (purpose at line 3; coverage map at line 9; facilitator notes at lines 15–17; primary sources at lines 19–21, varying with coverage map size).

**A.3 — Voice-system five-lens consolidation**: PASS. All five prescribed lens ids confirmed verbatim in `voice-system.md`:
- `concepts-vocabulary` (line 11)
- `verbosity-rhythm` (line 12)
- `grammar-punctuation` (line 13)
- `spectra-positions` (line 14)
- `context-tone-map` (line 15)

The Coverage map carries exactly five entries; all five ids are the prescribed strings.

**A.4 — Citation specificity sweep**: PASS. Anti-pattern grep for `various authors|the standard literature|various brand strategists` against `.frameworks/brand/templates/frameworks/` returns zero hits.

**A.5 — Intellectual-lineage spot-check**: PASS. Each Purpose paragraph names the primary authors and works (verified via `## Coverage map` -B grep showing Purpose paragraph contents):
- brand-architecture: Aaker, Olins named with Brand Leadership (2000), Corporate Identity (1989)
- naming: Lexicon Diamond brief, Catchword 6-step, Anthony Shore, Simon Anholt 2003
- aaker-dimensions: David A. Aaker JMR 1997, Jennifer Aaker JMR 1999, Azoulay/Kapferer 2003
- archetype-expression: Mark/Pearson Hero and Outlaw (2001), JBR 2022 pair-allowance, Jung 1969
- voice-system: Podmajersky 2019/2024, NN/G Moran 2016, Richards 2017
- terminology-bank: Colman, Richards, Mailchimp, Yifrah 2017
- do-dont-pairs: Yifrah, IBM Carbon, Mailchimp, Fenton/Lee 2014
- messaging-hierarchy: Sinek 2009, Raskin 2016–2019, Hall 2013, Jiwa 2018
- ai-voice: Howard llms.txt 2024, Branded Agency 2025, Parloa 2025

No Purpose paragraph omits intellectual lineage.

**Appendix A: PASS, no findings.**

### Appendix B — Coverage-Lens Cross-Source Parity (load-bearing)

This is the lesson-load-bearing audit. The `cross-source-schema-parity` lesson (weight 5) was prescribed for bcf-2-2. The three-layer defence is visible in code (see Section 2 Prescribed vs Applied Analysis); this appendix is the byte-parity audit on the live deliverables.

For each of the nine framework ↔ corpus pairs, the `coverage_lenses[]` array in the corpus `index.yaml` mirrors the framework definition's Coverage map lens ids byte-for-byte. Verified by direct comparison of both sources.

**brand-architecture**: 4 lenses
- framework Coverage map: `portfolio-map`, `spectrum-position`, `naming-scope`, `voice-scope`
- corpus coverage_lenses: `portfolio-map`, `spectrum-position`, `naming-scope`, `voice-scope`
- PARITY CONFIRMED

**naming**: 4 lenses
- framework Coverage map: `positioning-brief`, `taxonomy-grid`, `sound-symbolism`, `candidate-evaluation`
- corpus coverage_lenses: `positioning-brief`, `taxonomy-grid`, `sound-symbolism`, `candidate-evaluation`
- PARITY CONFIRMED

**aaker-dimensions**: 3 lenses
- framework Coverage map: `dimension-profile`, `trait-inventory`, `visual-bridge-handoff`
- corpus coverage_lenses: `dimension-profile`, `trait-inventory`, `visual-bridge-handoff`
- PARITY CONFIRMED

**archetype-expression**: 4 lenses
- framework Coverage map: `archetype-pair`, `voice-behaviours`, `interaction-patterns`, `discovery-handoff`
- corpus coverage_lenses: `archetype-pair`, `voice-behaviours`, `interaction-patterns`, `discovery-handoff`
- PARITY CONFIRMED

**voice-system**: 5 lenses (load-bearing consolidation)
- framework Coverage map: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`
- corpus coverage_lenses: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`
- PARITY CONFIRMED
- Paired-grep sweep for all five lens ids returns ≥ 1 hit in BOTH `voice-system.md` and `voice-system/index.yaml`.
- Question distribution across all five lenses: `concepts-vocabulary` (2), `verbosity-rhythm` (2), `grammar-punctuation` (1), `spectra-positions` (1), `context-tone-map` (1). All five lenses covered. Total: 7 questions.

**terminology-bank**: 4 lenses
- framework Coverage map: `preferred-terms`, `banned-terms`, `synonyms-guidance`, `disambiguation-notes`
- corpus coverage_lenses: `preferred-terms`, `banned-terms`, `synonyms-guidance`, `disambiguation-notes`
- PARITY CONFIRMED

**do-dont-pairs**: 3 lenses
- framework Coverage map: `pair-inventory`, `principle-coverage`, `json-structure`
- corpus coverage_lenses: `pair-inventory`, `principle-coverage`, `json-structure`
- PARITY CONFIRMED

**messaging-hierarchy**: 5 lenses
- framework Coverage map: `purpose-values`, `key-messages`, `proof-points`, `ctas-by-audience`, `raskin-arc`
- corpus coverage_lenses: `purpose-values`, `key-messages`, `proof-points`, `ctas-by-audience`, `raskin-arc`
- PARITY CONFIRMED

**ai-voice**: 3 lenses (smaller-scope)
- framework Coverage map: `persona-definition`, `content-type-coverage`, `eval-case-design`
- corpus coverage_lenses: `persona-definition`, `content-type-coverage`, `eval-case-design`
- PARITY CONFIRMED
- Question count: 3 (within 3–4 target, at minimum). Each lens has exactly one question.

**Appendix B: PASS across all 9 of 9 framework ↔ corpus pairings. Zero drift in any framework. The three-layer defence held byte-for-byte through iter-1.**

### Appendix C — Init-Registry Reverse-Reference Check

Each of the nine Verbal slugs is registered in the bcf-1-3 init SKILL's framework registry (File 1) with `file: <slug>.md` and `category: verbal`.

Verified entries (line numbers in `.frameworks/brand/routes/init/SKILL.md`):

| Slug | `file:` line | `category: verbal` line |
|------|-------------|------------------------|
| brand-architecture | 161 | 157 |
| naming | 168 | 164 |
| aaker-dimensions | 175 | 171 |
| archetype-expression | 182 | 178 |
| voice-system | 189 | 185 |
| terminology-bank | 196 | 192 |
| do-dont-pairs | 203 | 199 |
| messaging-hierarchy | 210 | 206 |
| ai-voice | 217 | 213 |

Nine `category: verbal` hits in total — matches the expected Verbal-9 count. Each adjacent `id:` value matches the slug. Each adjacent `file: <slug>.md` value matches the deliverable filename at `.frameworks/brand/templates/frameworks/<slug>.md` (verified to exist in Appendix A.1).

The corpus directories at `.frameworks/brand/templates/questions/<slug>/` also align with the registry's id values — since the init SKILL's three recursive copy operations (registry, frameworks, questions) will keyed off the same id set, the runner's load step will resolve `category: verbal` → `id: <slug>` → `file: <slug>.md` (framework definition) AND `<slug>/index.yaml` + `<slug>/<question-id>.md` (corpus) consistently.

**Appendix C: PASS — all nine Verbal slugs resolve cleanly against the init SKILL's framework registry. The runner's Phase 5 load step will not encounter slug-mismatch issues.**

### Appendix D — Acceptance Criteria Closure

**AC9 — Question corpus seeded for all 24 workshop frameworks at init**: Phase 2 advances AC9 from 0/24 PARTIAL (Phase 1 close — registry exists, no corpora populated) to **9/24 PARTIAL** (Verbal corpora authored; Visual 9 deferred to Phase 3; System 6 deferred to Phase 4). The structural surface is correct: each Verbal corpus carries an `index.yaml` with the canonical six-key schema (`total_questions`, `weight_scale`, `framework_id`, `framework_category: verbal`, `coverage_lenses`, `questions[]`), and the `coverage_lenses` array mirrors the framework definition's Coverage map byte-for-byte (Appendix B). All 53 per-question detail files carry the H1 (literal question text) + Purpose + Expectation + optional Deployment hints + History spine. Status: PARTIAL — Verbal slot fully realised; the remaining 15 corpora are downstream phase scope.

**AC10 — Visual + System workshop session artefacts embed mermaid + HTML swatches + SVG + image references**: Not applicable to Phase 2. Phase 2 is Verbal-only; Visual + System are Phases 3 and 4. AC10 is a Phase 7 behavioural validation criterion. Status: N/A this phase.

**AC11 — Lazy context loading verified: `brand-framework` runner reads ≤ 3 files per session**: Phase 2 contributes structural evidence — the per-framework corpus structure (one `index.yaml` + N detail files per framework) keeps the runner's load scope to "one framework definition + one question index + optional prior artefact ≈ 3 reads". Status: PARTIAL — the structure supports lazy context loading; the load-bearing behavioural validation is deferred to the Phase 5 runner authoring (bcf-5-2) and Phase 7 behavioural validation (bcf-7-1).

**Cross-spec residue check**: `rg -F 'skipped-frameworks' .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/` returns zero hits. The v1 discovery-specific `skipped-frameworks` field does not appear in any Phase 2 deliverable. The brand spec's deliberate exclusion of this field is honoured. Status: clean.

**Appendix D: AC9 advanced from 0/24 to 9/24 PARTIAL (Verbal complete); AC10 N/A this phase; AC11 PARTIAL with structural support in place; cross-spec residue check clean.**

---

## Recommendation: APPROVE

Phase 2 deliverables are structurally sound. The load-bearing cross-source coverage-lens parity holds byte-for-byte across all nine framework ↔ corpus pairings (Appendix B, the dedicated audit for the `cross-source-schema-parity` lesson at weight 5). The init-registry reverse-reference resolves cleanly for all nine Verbal slugs (Appendix C). The five-section structural spine on the nine framework definitions and the canonical six-key index.yaml schema across the nine corpora hold (Appendix A and Section 1). The voice-system five-lens consolidation and ai-voice three-lens output-driven smaller-scope shape both land as prescribed.

No Critical, High, Medium, or Low findings. Section 2 records no new lesson recommendations (`cross-source-schema-parity` continues to perform at weight 5; the briefing-block pattern is on its second clean application). Section 3 records four prompt-evolution recommendations for the `general.md`, `prompt-markdown-only.md`, and `context-references-conventions.md` templates — all are non-blocking; they sharpen the friction surface for Phase 3 and Phase 4 generator/evaluator cycles which will use the same parallel-file authoring shape.

Phase 3 (Visual frameworks + corpora) can dispatch against this Phase 2 baseline without remediation. The two-task chain (definition task → corpus task) demonstrated by bcf-2-1 → bcf-2-2 is now a verified Phase template; Phase 3 will reuse it for the Visual 9 set, Phase 4 for the System 6 set.
