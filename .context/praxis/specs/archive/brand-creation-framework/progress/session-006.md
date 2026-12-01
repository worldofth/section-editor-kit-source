## Session 006 - 2026-06-05T00:00:00Z

### Task: bcf-2-2 - Author 9 Verbal question corpora (index.yaml + per-question detail files)
**Status**: passed
**Complexity**: 4hr

### What was done

The generator authored nine question-corpus directories under `.frameworks/brand/templates/questions/`, one per Verbal framework. Each corpus contains one `index.yaml` and N per-question detail markdown files, totalling 53 questions across nine corpora.

The nine corpora and their question counts:
- `brand-architecture` — 6 questions (4 lenses)
- `naming` — 6 questions (4 lenses)
- `aaker-dimensions` — 6 questions (3 lenses)
- `archetype-expression` — 6 questions (4 lenses)
- `voice-system` — 7 questions (5 lenses)
- `terminology-bank` — 6 questions (4 lenses)
- `do-dont-pairs` — 6 questions (3 lenses)
- `messaging-hierarchy` — 7 questions (5 lenses)
- `ai-voice` — 3 questions (3 lenses)

The eight standard Verbal frameworks delivered 5–8 questions each, within the target range. The ai-voice corpus delivered exactly 3 questions (within the 3–4 target, at the minimum), correctly scoped to output-driven work (persona schema parameters, content-type priority, eval-case authoring) rather than voice-character exploration.

The voice-system framework's five-lens distribution is complete: concepts-vocabulary (2 questions), verbosity-rhythm (2 questions), grammar-punctuation (1 question), spectra-positions (1 question), and context-tone-map (1 question). All five lenses appear in both the framework definition and the corpus.

All 53 question detail files carry the required H1 (literal question text ending with a question mark) + H2 spine (Purpose, Expectation, optional Deployment hints, History). History blocks cite specific named authors and published works with full citations (author, title, publication, year, pages/chapters where applicable). No generic attribution patterns found.

Two questions carry weight 3 (established) per initial calibration: aaker-dimensions' `primary-aaker-dimension-identification` (forced-ranking constraint for primary Aaker dimension identification) and archetype-expression's `archetype-pair-identification` (pair-allowance discipline per JBR 2022). All other 51 questions carry weight 2 (repeated). No weight 1, 4, or 5 found.

All question summaries are concise and descriptive. The evaluator's qualitative P4 depth-surface anchoring audit confirmed nine sampled questions are anchored in specific scenarios, constraints, or artefacts rather than surface-level preference elicitation.

Files changed: 9 directories + 9 index.yaml + 53 detail markdown files = 71 new files total under `.frameworks/brand/templates/questions/`. Framework definitions at `.frameworks/brand/templates/frameworks/` are untouched.

### Decisions Made

- Assigned weight 3 to the two foundational questions (primary Aaker dimension identification, archetype-pair identification) and weight 2 to all others. This reflects established vs repeated calibration and matches the spec's initial-weight guidance. All other questions are not yet validated in real workshop facilitation, so weight 2 is appropriate.

- The voice-system corpus delivered 7 questions rather than 5–8, distributing five lenses across these seven questions. This balances the primary value of concepts-vocabulary and verbosity-rhythm exploration (2 questions each) with the necessary coverage of the three remaining lenses. The tighter count reflects the five-lens consolidation's efficiency.

- The ai-voice corpus is explicitly output-driven and narrower in scope than the other eight. Three questions (persona schema, content-type priority, eval-case design) are sufficient because ai-voice's job is to confirm schema inputs and generate eval fixtures, not to replicate voice-character exploration that belongs in the preceding Verbal frameworks.

- All cross-source schema parity is byte-for-byte: each corpus's `coverage_lenses[]` array mirrors the corresponding framework definition's Coverage map lens ids verbatim, verified by paired greps and confirmed in the evaluator's S6 audit.

### Validations

The evaluator ran Phases S (Structural), P (Pattern-Parity), Q (Qualitative), and Po (Portability). All checks passed. No mechanical validations (typecheck, lint, test, build, browser) are applicable; the deliverable is static markdown + YAML reference content.

- **Phase S (Structural)**: All nine directories present. All nine index.yaml files present. All six required schema keys returned 9 hits per-corpus. All framework_ids match directory names. All total_questions values match the count of questions array entries. Cross-source coverage_lenses parity confirmed for all nine corpora (S6 — load-bearing, cross-source-schema-parity lesson). All per-question lens values are members of the corpus's own coverage_lenses array. All 53 detail-file markdown files present and referenced correctly in index.yaml. All H2 spine sections (Purpose, Expectation, History) present across all 53 files. Scope containment confirmed — only `.frameworks/brand/templates/questions/` appears in git status.

- **Phase P (Pattern-Parity)**: All nine index.yaml files follow the canonical key order and blank-line structure matching the discovery ikigai reference (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`). All detail-file H1 + H2 spines match the discovery reference shape exactly. Deployment hints is optional and correctly absent where not needed. All Purpose, Expectation, and Deployment hints sections are prose paragraphs (no bulleted lists in these sections). History blocks correctly use the three-bullet pattern (created, source, weight history). All question H1s are literal question text ending with a question mark (no topic-label H1s found).

- **Phase Q (Qualitative)**: All nine index.yaml files reviewed in full. No issues found across any Q sub-checks. Representative sample of 18+ detail files read. All Purpose sections name the specific lens and the depth-surface mechanism. All Expectation sections name a specific answer shape and include worked examples or failure modes. All source citations are specific (author + title + publication + year + pages/chapters, or URL for emerging-practice citations). Depth-surface anchoring confirmed for all nine sampled questions. Voice-system five-lens coverage confirmed present and distributed. Ai-voice three-question framing confirmed output-driven and appropriately scoped. Foundational weight-3 placement confirmed for the two correct corpora. Primary sources citation specificity confirmed — all entries cite specific named authors and works, zero generic attribution strings.

### Issues encountered and fixed

One unintended file was created during authoring at `.frameworks/brand/tasks/bcf-2-2/handoffs/messaging-hierarchy/proof-point-gap-between-aspiration-and-evidence.md` due to a path error. The file was removed before the generator handed off; `git status` confirms only the expected `.frameworks/brand/templates/questions/` directory appears as new. This was caught and resolved during the generation process; no residual impact remains.

### Learnings

- **Cross-source schema parity is verifiable at authoring time.** The three-layer defence (prompt directive, static-context briefing, evaluator confirmatory grep) successfully produced byte-for-byte parity across all nine corpora. This validation pattern is solid and generalizable to Phases 3 and 4 (Visual and System corpora).

- **Voice-system consolidation is question-corpus-tractable.** The merging of five lenses (Podmajersky chart + NN/G 4-spectra + tone-by-context) into one framework yields a manageable corpus of 7 questions that covers all five lenses and surfaces the two highest-value lenses (concepts-vocabulary, verbosity-rhythm) with dedicated depth. Structural evidence supports the consolidation assumption holding up. Load-bearing validation remains the first real workshop facilitation (Phase 7).

- **Question-corpus seed is authorable at Phase 1 scale without carve-out.** The Verbal slice (9 of 24 frameworks, 53 questions) demonstrates the seed payload is manageable within 4hr per corpus authoring. Structural evidence supports the broader assumption (A8) that all 24 frameworks are authorable in Phase 1. Overall assumption status remains Pending until Phases 3 and 4 complete.

- **Lazy context loading is sustainable.** Each corpus's authoring required reading one framework definition + authoring the corpus index.yaml + creating N detail markdown files. The per-framework runner will read exactly the framework definition + the corpus's index.yaml + optional prior artefact (~3 reads). No route pre-loads all 24 definitions or the full question corpus. This structure demonstrates scalability at 24 frameworks.

### Lessons Applied

The prescribed lesson is `cross-source-schema-parity` (weight 5). It is realised through three layers:

1. **Prompt directive layer** (generator prompt Step 4): the `coverage_lenses[]` array must mirror the framework definition's Coverage map lens ids byte-for-byte. The structural contract in Step 4 names this explicitly as the load-bearing constraint, and the requirement to read each framework definition before authoring its corpus is named in Step 2.

2. **Static-context briefing layer** (context-references.md Surface 2): the briefing carries the cross-source-schema-parity block with the canonical schema verbatim, the key enumeration table, the pin sentence per corpus, and the paired-grep self-check pattern.

3. **Evaluator confirmatory grep layer** (evaluator prompt S6): the evaluator runs paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair to verify byte-for-byte parity. Byte-for-byte verification evidence for each of the nine corpora:

   - `brand-architecture`: `portfolio-map`, `spectrum-position`, `naming-scope`, `voice-scope` — matches `.frameworks/brand/templates/frameworks/brand-architecture.md` Coverage map verbatim. PARITY CONFIRMED.
   - `naming`: `positioning-brief`, `taxonomy-grid`, `sound-symbolism`, `candidate-evaluation` — matches `.frameworks/brand/templates/frameworks/naming.md` Coverage map verbatim. PARITY CONFIRMED.
   - `aaker-dimensions`: `dimension-profile`, `trait-inventory`, `visual-bridge-handoff` — matches `.frameworks/brand/templates/frameworks/aaker-dimensions.md` Coverage map verbatim. PARITY CONFIRMED.
   - `archetype-expression`: `archetype-pair`, `voice-behaviours`, `interaction-patterns`, `discovery-handoff` — matches `.frameworks/brand/templates/frameworks/archetype-expression.md` Coverage map verbatim. PARITY CONFIRMED.
   - `voice-system`: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map` — matches `.frameworks/brand/templates/frameworks/voice-system.md` Coverage map verbatim. PARITY CONFIRMED.
   - `terminology-bank`: `preferred-terms`, `banned-terms`, `synonyms-guidance`, `disambiguation-notes` — matches `.frameworks/brand/templates/frameworks/terminology-bank.md` Coverage map verbatim. PARITY CONFIRMED.
   - `do-dont-pairs`: `pair-inventory`, `principle-coverage`, `json-structure` — matches `.frameworks/brand/templates/frameworks/do-dont-pairs.md` Coverage map verbatim. PARITY CONFIRMED.
   - `messaging-hierarchy`: `purpose-values`, `key-messages`, `proof-points`, `ctas-by-audience`, `raskin-arc` — matches `.frameworks/brand/templates/frameworks/messaging-hierarchy.md` Coverage map verbatim. PARITY CONFIRMED.
   - `ai-voice`: `persona-definition`, `content-type-coverage`, `eval-case-design` — matches `.frameworks/brand/templates/frameworks/ai-voice.md` Coverage map verbatim. PARITY CONFIRMED.

The three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) successfully eliminated cross-source drift. This lesson is load-bearing for the Phase 3 and Phase 4 corpus authoring and should be applied identically in those phases.

### Next action

With bcf-2-2 passed and bcf-2-1 already passed, the next task is bcf-2-review (Phase 2 review — Verbal frameworks + corpus). The review gate confirms that the Verbal infrastructure (9 framework definitions + 9 question corpora) is complete, solid, and ready for Phase 3 to begin Visual frameworks.

---
