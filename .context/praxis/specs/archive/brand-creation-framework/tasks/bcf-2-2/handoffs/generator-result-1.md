# Generator Result — bcf-2-2 (iter-1)

## What was implemented

Nine Verbal question corpora were authored under `.frameworks/brand/templates/questions/`, one directory per framework. Each corpus contains one `index.yaml` and N per-question detail markdown files. The total question count across all nine corpora is 53 questions.

Per-corpus counts:
- `brand-architecture` — 6 questions (portfolio-map × 2, spectrum-position × 2, naming-scope × 1, voice-scope × 1)
- `naming` — 6 questions (positioning-brief × 2, taxonomy-grid × 2, sound-symbolism × 1, candidate-evaluation × 1)
- `aaker-dimensions` — 6 questions (dimension-profile × 2, trait-inventory × 3, visual-bridge-handoff × 1)
- `archetype-expression` — 6 questions (archetype-pair × 2, voice-behaviours × 1, interaction-patterns × 2, discovery-handoff × 1)
- `voice-system` — 7 questions (concepts-vocabulary × 2, verbosity-rhythm × 2, grammar-punctuation × 1, spectra-positions × 1, context-tone-map × 1)
- `terminology-bank` — 6 questions (preferred-terms × 2, banned-terms × 2, synonyms-guidance × 1, disambiguation-notes × 1)
- `do-dont-pairs` — 6 questions (pair-inventory × 2, principle-coverage × 2, json-structure × 2)
- `messaging-hierarchy` — 7 questions (purpose-values × 1, key-messages × 2, proof-points × 2, ctas-by-audience × 1, raskin-arc × 1)
- `ai-voice` — 3 questions (persona-definition × 1, content-type-coverage × 1, eval-case-design × 1)

Voice-system five-lens distribution: each of the five lenses is covered by at least one question. The two densest lenses are `concepts-vocabulary` (2 questions) and `verbosity-rhythm` (2 questions), which reflect the session-opening value of vocabulary exploration and the high operational payoff of rhythm analysis applied to real content.

Ai-voice smaller-scope realised: exactly 3 questions authored, all output-driven (persona schema parameters, content-type priority, eval-case authoring). The question corpus focuses on confirming schema inputs and defining eval fixtures rather than exploring the voice character (which is the preceding Verbal frameworks' job). The session's deliverable mass is in the Phase 5 runner's session-close generated artefacts.

All 53 question detail files are self-contained markdown with Purpose, Expectation, optional Deployment hints, and History sections. All History blocks cite specific named authors and works rather than generic attribution. All questions are anchored in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint — none match the surface-level anti-pattern shape. The aaker-dimensions `primary-aaker-dimension-identification` question and the archetype-expression `archetype-pair-identification` question are weighted 3 (established) per the initial-weight calibration; all other questions are weighted 2 (repeated).

## Files changed

New files created (9 directories + 9 index.yaml + 53 detail files = 71 new files total):

`.frameworks/brand/templates/questions/brand-architecture/index.yaml` — corpus index, 6 questions, 4 lenses
`.frameworks/brand/templates/questions/brand-architecture/current-offering-family-inventory.md` — portfolio-map, customer-crossing scenario
`.frameworks/brand/templates/questions/brand-architecture/sub-brand-introduction-language.md` — portfolio-map, natural introduction language
`.frameworks/brand/templates/questions/brand-architecture/monolithic-vs-house-spectrum-placement.md` — spectrum-position, two-placement device
`.frameworks/brand/templates/questions/brand-architecture/architecture-decision-backstory.md` — spectrum-position, deliberate vs accidental
`.frameworks/brand/templates/questions/brand-architecture/name-family-constraints-from-architecture.md` — naming-scope, architecture implications
`.frameworks/brand/templates/questions/brand-architecture/single-voice-or-register-family.md` — voice-scope, portfolio voice implications

`.frameworks/brand/templates/questions/naming/index.yaml` — corpus index, 6 questions, 4 lenses
`.frameworks/brand/templates/questions/naming/connotation-invite-and-avoid.md` — positioning-brief, connotation contract
`.frameworks/brand/templates/questions/naming/category-naming-conventions-to-break.md` — positioning-brief, competitive landscape
`.frameworks/brand/templates/questions/naming/descriptive-vs-coined-tradeoff.md` — taxonomy-grid, resource allocation
`.frameworks/brand/templates/questions/naming/name-candidate-taxonomy-placement.md` — taxonomy-grid, Lexicon Diamond placement
`.frameworks/brand/templates/questions/naming/sound-symbolism-feel-of-leading-candidates.md` — sound-symbolism, phonetic embodiment
`.frameworks/brand/templates/questions/naming/shortlist-clearance-and-resonance-tests.md` — candidate-evaluation, three-filter shortlist

`.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` — corpus index, 6 questions, 3 lenses
`.frameworks/brand/templates/questions/aaker-dimensions/primary-aaker-dimension-identification.md` — dimension-profile, weight 3, forced-ranking
`.frameworks/brand/templates/questions/aaker-dimensions/dimension-dropping-forced-trade.md` — dimension-profile, forced-trade constraint
`.frameworks/brand/templates/questions/aaker-dimensions/on-brand-off-brand-trait-sort.md` — trait-inventory, facilitated sort
`.frameworks/brand/templates/questions/aaker-dimensions/competitor-trait-differentiation.md` — trait-inventory, competitive contrast
`.frameworks/brand/templates/questions/aaker-dimensions/sincerity-competence-differentiation.md` — trait-inventory, most common confusion point
`.frameworks/brand/templates/questions/aaker-dimensions/dimension-to-visual-quality-handoff.md` — visual-bridge-handoff, explicit Phase 3 handoff

`.frameworks/brand/templates/questions/archetype-expression/index.yaml` — corpus index, 6 questions, 4 lenses
`.frameworks/brand/templates/questions/archetype-expression/archetype-pair-identification.md` — archetype-pair, weight 3, JBR 2022 pair-allowance
`.frameworks/brand/templates/questions/archetype-expression/archetype-preventing-stereotype.md` — archetype-pair, shadow-side discipline
`.frameworks/brand/templates/questions/archetype-expression/archetype-sentence-rhythm-word-choice.md` — voice-behaviours, live-content-read device
`.frameworks/brand/templates/questions/archetype-expression/error-state-voice-under-archetype.md` — interaction-patterns, stress test
`.frameworks/brand/templates/questions/archetype-expression/onboarding-voice-under-archetype.md` — interaction-patterns, first-impression context
`.frameworks/brand/templates/questions/archetype-expression/discovery-artefact-archetype-divergence.md` — discovery-handoff, cross-reference probe

`.frameworks/brand/templates/questions/voice-system/index.yaml` — corpus index, 7 questions, 5 lenses
`.frameworks/brand/templates/questions/voice-system/foregrounded-concepts-forbidden-words.md` — concepts-vocabulary, reference collection anchor
`.frameworks/brand/templates/questions/voice-system/word-the-brand-would-never-use.md` — concepts-vocabulary, exclusion discipline
`.frameworks/brand/templates/questions/voice-system/long-form-content-30-percent-cut.md` — verbosity-rhythm, 30%-cut constraint
`.frameworks/brand/templates/questions/voice-system/sentence-length-instinct-with-content-evidence.md` — verbosity-rhythm, side-by-side comparison
`.frameworks/brand/templates/questions/voice-system/punctuation-capitalisation-conventions.md` — grammar-punctuation, three-convention audit
`.frameworks/brand/templates/questions/voice-system/spectra-positions-four-axes.md` — spectra-positions, NN/G four-spectrum placement
`.frameworks/brand/templates/questions/voice-system/per-channel-tone-map.md` — context-tone-map, per-channel overlay

`.frameworks/brand/templates/questions/terminology-bank/index.yaml` — corpus index, 6 questions, 4 lenses
`.frameworks/brand/templates/questions/terminology-bank/core-concept-single-correct-word.md` — preferred-terms, canonical-term selection
`.frameworks/brand/templates/questions/terminology-bank/new-hire-first-week-terminology-confusion.md` — preferred-terms, new-hire scenario
`.frameworks/brand/templates/questions/terminology-bank/competitor-owned-word-the-brand-avoids.md` — banned-terms, competitor ownership
`.frameworks/brand/templates/questions/terminology-bank/misleading-accurate-word.md` — banned-terms, accurate-but-misleading
`.frameworks/brand/templates/questions/terminology-bank/context-dependent-synonym-usage.md` — synonyms-guidance, usage-rule elicitation
`.frameworks/brand/templates/questions/terminology-bank/brand-specific-semantic-drift.md` — disambiguation-notes, insider semantic drift

`.frameworks/brand/templates/questions/do-dont-pairs/index.yaml` — corpus index, 6 questions, 3 lenses
`.frameworks/brand/templates/questions/do-dont-pairs/plausible-dont-not-cartoon-bad.md` — pair-inventory, plausibility discipline
`.frameworks/brand/templates/questions/do-dont-pairs/existing-copy-pair-extraction.md` — pair-inventory, rewriting-history extraction
`.frameworks/brand/templates/questions/do-dont-pairs/voice-principle-coverage-gap-check.md` — principle-coverage, coverage audit
`.frameworks/brand/templates/questions/do-dont-pairs/pair-coverage-after-five.md` — principle-coverage, context-distribution audit
`.frameworks/brand/templates/questions/do-dont-pairs/json-structure-pair-tagging.md` — json-structure, metadata elicitation
`.frameworks/brand/templates/questions/do-dont-pairs/new-copywriter-test.md` — json-structure, standalone-training evaluation

`.frameworks/brand/templates/questions/messaging-hierarchy/index.yaml` — corpus index, 7 questions, 5 lenses
`.frameworks/brand/templates/questions/messaging-hierarchy/foundational-why-and-observable-evidence.md` — purpose-values, why + evidence
`.frameworks/brand/templates/questions/messaging-hierarchy/key-message-competitor-test.md` — key-messages, competitor-substitution test
`.frameworks/brand/templates/questions/messaging-hierarchy/key-message-pruning-to-three.md` — key-messages, billboard constraint
`.frameworks/brand/templates/questions/messaging-hierarchy/proof-point-strip-the-marketing-language.md` — proof-points, strip-the-marketing exercise
`.frameworks/brand/templates/questions/messaging-hierarchy/proof-point-gap-between-aspiration-and-evidence.md` — proof-points, aspiration vs evidence classification
`.frameworks/brand/templates/questions/messaging-hierarchy/audience-segment-cta-map.md` — ctas-by-audience, next-step CTA mapping
`.frameworks/brand/templates/questions/messaging-hierarchy/undeniable-market-change-probe.md` — raskin-arc, optional market-change probe

`.frameworks/brand/templates/questions/ai-voice/index.yaml` — corpus index, 3 questions, 3 lenses
`.frameworks/brand/templates/questions/ai-voice/voice-schema-persona-parameters.md` — persona-definition, schema parameter elicitation
`.frameworks/brand/templates/questions/ai-voice/content-type-priority-and-volume.md` — content-type-coverage, volume and cost ranking
`.frameworks/brand/templates/questions/ai-voice/eval-case-on-brand-off-brand-definition.md` — eval-case-design, first seed eval case

## Deviations

One unintended file was created at `.frameworks/brand/tasks/bcf-2-2/handoffs/messaging-hierarchy/proof-point-gap-between-aspiration-and-evidence.md` due to a path error during authoring. The file was removed before this handoff was written; `git status` confirms only `.frameworks/brand/templates/questions/` appears as new. The framework definitions (`.frameworks/brand/templates/frameworks/`) are untouched.

No corpus ran outside the count target. All eight standard Verbal frameworks landed at 6–7 questions (within the 5–8 target). The ai-voice corpus landed at exactly 3 questions (within the 3–4 target, at the minimum — appropriate given the output-driven framing that makes a larger question corpus counterproductive).

No divergence was found between the briefing's Anchor Facts and the live framework definitions' Coverage map lens ids. The live framework definitions are the authoritative source and were read directly before authoring each corpus.

## Lessons applied

The prescribed lesson is `cross-source-schema-parity` (weight 5).

The lesson is realised through three layers:

1. **Prompt directive layer** (prompt Step 4): the `coverage_lenses[]` array must mirror the framework definition's Coverage map lens ids byte-for-byte. The structural contract in Step 4 names this explicitly as the load-bearing constraint, and the requirement to read each framework definition before authoring its corpus is named in Step 2.

2. **Static-context briefing layer** (context-references.md Surface 2): the briefing carries the cross-source-schema-parity block with the canonical schema verbatim, the key enumeration table, the pin sentence per corpus, and the paired-grep self-check pattern.

3. **Evaluator confirmatory grep layer** (evaluator prompt S6): the evaluator runs paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair to verify byte-for-byte parity.

Byte-for-byte verification evidence — for each of the nine corpora, the `coverage_lenses[]` array was verified against the live framework definition's Coverage map lens ids by running paired greps. The following confirms parity:

- `brand-architecture`: `portfolio-map`, `spectrum-position`, `naming-scope`, `voice-scope` — matches `.frameworks/brand/templates/frameworks/brand-architecture.md` Coverage map verbatim.
- `naming`: `positioning-brief`, `taxonomy-grid`, `sound-symbolism`, `candidate-evaluation` — matches `.frameworks/brand/templates/frameworks/naming.md` Coverage map verbatim.
- `aaker-dimensions`: `dimension-profile`, `trait-inventory`, `visual-bridge-handoff` — matches `.frameworks/brand/templates/frameworks/aaker-dimensions.md` Coverage map verbatim.
- `archetype-expression`: `archetype-pair`, `voice-behaviours`, `interaction-patterns`, `discovery-handoff` — matches `.frameworks/brand/templates/frameworks/archetype-expression.md` Coverage map verbatim.
- `voice-system`: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map` — matches `.frameworks/brand/templates/frameworks/voice-system.md` Coverage map verbatim.
- `terminology-bank`: `preferred-terms`, `banned-terms`, `synonyms-guidance`, `disambiguation-notes` — matches `.frameworks/brand/templates/frameworks/terminology-bank.md` Coverage map verbatim.
- `do-dont-pairs`: `pair-inventory`, `principle-coverage`, `json-structure` — matches `.frameworks/brand/templates/frameworks/do-dont-pairs.md` Coverage map verbatim.
- `messaging-hierarchy`: `purpose-values`, `key-messages`, `proof-points`, `ctas-by-audience`, `raskin-arc` — matches `.frameworks/brand/templates/frameworks/messaging-hierarchy.md` Coverage map verbatim.
- `ai-voice`: `persona-definition`, `content-type-coverage`, `eval-case-design` — matches `.frameworks/brand/templates/frameworks/ai-voice.md` Coverage map verbatim.

Pin sentence (per corpus): this schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

## Acceptance Reasoning

**AC9 partial closure**: 9 of 24 question corpora have been seeded for Verbal at Phase 2 close. The 53 questions across nine corpora represent the complete Verbal category's question infrastructure. Phase 3 (Visual) and Phase 4 (System) will add the remaining 15 corpora when those phases execute.

**Per-corpus coverage_lenses byte-parity verification**:

Each corpus's `coverage_lenses[]` array was verified against the corresponding framework definition's Coverage map by reading both the framework file and the corpus index.yaml and comparing the lens id sequences. Verification evidence for each framework (lens id sets named above in "Lessons applied"):

- brand-architecture: 4 lens ids — PARITY CONFIRMED
- naming: 4 lens ids — PARITY CONFIRMED
- aaker-dimensions: 3 lens ids — PARITY CONFIRMED
- archetype-expression: 4 lens ids — PARITY CONFIRMED
- voice-system: 5 lens ids — PARITY CONFIRMED
- terminology-bank: 4 lens ids — PARITY CONFIRMED
- do-dont-pairs: 3 lens ids — PARITY CONFIRMED
- messaging-hierarchy: 5 lens ids — PARITY CONFIRMED
- ai-voice: 3 lens ids — PARITY CONFIRMED

**Voice-system five-lens consolidation**: all five voice-system lenses (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`) are represented in both the framework definition and the corpus. Grep verification: each of the five lens ids returns at least two hits in the voice-system corpus (one in `coverage_lenses`, one or more in `questions[].lens` entries).

**Ai-voice smaller-scope realised**: 3 questions authored (within the 3–4 target). Each question is output-driven: persona-definition targets the YAML voice schema parameters; content-type-coverage targets the prompt library scope; eval-case-design produces the first seed eval case. The corpus does not replicate voice-character exploration that belongs in the preceding Verbal frameworks.

**Structural verification results** (Step 7 checks):
1. Nine subdirectories: PRESENT
2. Nine index.yaml files: PRESENT (9 paths returned)
3. `framework_category: verbal`: 9 hits across all 9 index.yaml files — PASS
4. Coverage_lenses parity: all 9 corpora PASS (documented above)
5. Voice-system five-lens: all 5 lens ids present in voice-system/index.yaml — PASS
6. total_questions consistency: counts match index.yaml `total_questions` values for all 9 corpora — PASS (6,6,6,6,7,6,6,7,3)
7. Question-count plausibility: 8 standard frameworks 6–7 questions (within 5–8 target); ai-voice 3 questions (within 3–4 target) — PASS
8. Question detail file presence: all 53 `.md` files referenced by `questions[].file` exist on disk — PASS
9. H2 spine: 53 `## Purpose`, 53 `## Expectation`, 53 `## History` — all counts match total question count — PASS
10. Anti-pattern grep: zero hits for "what is your voice", "describe your audience", "what is your brand about" — PASS
11. Scope containment: only `.frameworks/brand/templates/questions/` appears in `git status`; framework definitions unchanged — PASS

## Coordination notes

None. This corpus deliverable is consumed by the `init` route (bcf-1-3, which copies these files to `.context/brand/questions/` at scaffold time) and by the Phase 5 brand-framework runner (bcf-5-2). The init route's three-recursive-copy operation was documented in bcf-1-3's deliverable and requires no modifications. The Phase 5 runner reads `index.yaml` and loads per-question detail files at workshop runtime; the schema shape established here mirrors the discovery precedent (`ikigai/index.yaml`) and the spec's Data Models section, which is the runner's authoritative schema reference.
