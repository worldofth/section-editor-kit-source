# Evaluator Result: bcf-2-2 (iter-1)

## Phase Execution Summary

Phases run: S (S1–S14), P (P1–P4), Q (Q1–Q7). Phase Po: skipped with documented rationale (twenty-second-consecutive praxis-style framework content authored AT this project FOR this project's brand framework workflow; default-skip codification applies per `prompt-markdown-only.md`). Phase R: not applicable (no `reality_test: true`). Phase A: not applicable (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson). Phase C: not applicable (no `spec-assumption-verification` lesson).

---

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

`validations` key is absent from `index.yaml`, equivalent to `validations: []`. No mechanical validation commands run.

---

## Phase S — Structural Verification

### S1 — Nine subdirectories present

All nine directories confirmed present:
- `.frameworks/brand/templates/questions/brand-architecture/`
- `.frameworks/brand/templates/questions/naming/`
- `.frameworks/brand/templates/questions/aaker-dimensions/`
- `.frameworks/brand/templates/questions/archetype-expression/`
- `.frameworks/brand/templates/questions/voice-system/`
- `.frameworks/brand/templates/questions/terminology-bank/`
- `.frameworks/brand/templates/questions/do-dont-pairs/`
- `.frameworks/brand/templates/questions/messaging-hierarchy/`
- `.frameworks/brand/templates/questions/ai-voice/`

**Result: PASS**

### S2 — Nine index.yaml files present

Nine `index.yaml` paths returned from `ls .frameworks/brand/templates/questions/*/index.yaml`.

**Result: PASS**

### S3 — Index.yaml schema verification per corpus

All six required keys returned 9 hits across all 9 corpora:
- `total_questions:` — 9 hits
- `weight_scale:` — 9 hits
- `framework_id:` — 9 hits
- `framework_category: verbal` — 9 hits
- `coverage_lenses:` — 9 hits
- `questions:` — 9 hits

Canonical `weight_scale` string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` — 9 hits. No paraphrased variants found.

**Result: PASS**

### S4 — Per-corpus framework_id consistency with directory name

All nine `framework_id` values match their parent directory names verbatim:
- `brand-architecture` → `brand-architecture`
- `naming` → `naming`
- `aaker-dimensions` → `aaker-dimensions`
- `archetype-expression` → `archetype-expression`
- `voice-system` → `voice-system`
- `terminology-bank` → `terminology-bank`
- `do-dont-pairs` → `do-dont-pairs`
- `messaging-hierarchy` → `messaging-hierarchy`
- `ai-voice` → `ai-voice`

**Result: PASS**

### S5 — Per-corpus question count consistency

For each corpus, `total_questions` value matches the count of `^  - id:` entries:

| Corpus | total_questions | id count | Match |
|---|---|---|---|
| brand-architecture | 6 | 6 | ✓ |
| naming | 6 | 6 | ✓ |
| aaker-dimensions | 6 | 6 | ✓ |
| archetype-expression | 6 | 6 | ✓ |
| voice-system | 7 | 7 | ✓ |
| terminology-bank | 6 | 6 | ✓ |
| do-dont-pairs | 6 | 6 | ✓ |
| messaging-hierarchy | 7 | 7 | ✓ |
| ai-voice | 3 | 3 | ✓ |

**Result: PASS**

### S6 — Cross-source coverage_lenses parity (load-bearing — `cross-source-schema-parity` lesson)

For each of the nine frameworks, the `coverage_lenses[]` array in the corpus index.yaml mirrors the Coverage map lens ids in the corresponding framework definition byte-for-byte. Verified by direct comparison of both sources:

- **brand-architecture**: corpus lenses `portfolio-map`, `spectrum-position`, `naming-scope`, `voice-scope` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **naming**: corpus lenses `positioning-brief`, `taxonomy-grid`, `sound-symbolism`, `candidate-evaluation` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **aaker-dimensions**: corpus lenses `dimension-profile`, `trait-inventory`, `visual-bridge-handoff` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **archetype-expression**: corpus lenses `archetype-pair`, `voice-behaviours`, `interaction-patterns`, `discovery-handoff` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **voice-system**: corpus lenses `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **terminology-bank**: corpus lenses `preferred-terms`, `banned-terms`, `synonyms-guidance`, `disambiguation-notes` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **do-dont-pairs**: corpus lenses `pair-inventory`, `principle-coverage`, `json-structure` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **messaging-hierarchy**: corpus lenses `purpose-values`, `key-messages`, `proof-points`, `ctas-by-audience`, `raskin-arc` — framework Coverage map lenses identical. PARITY CONFIRMED.
- **ai-voice**: corpus lenses `persona-definition`, `content-type-coverage`, `eval-case-design` — framework Coverage map lenses identical. PARITY CONFIRMED.

Verbatim paired-grep sweep for voice-system's five lenses: each of `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map` returned hits in both `voice-system.md` and `voice-system/index.yaml`. Zero mismatches.

**Result: PASS (no drift in any of the nine frameworks)**

### S7 — Per-question lens membership

All 53 `lens:` values across all nine corpora verified to be members of the corresponding corpus's own `coverage_lenses[]` array. Spot-checked the complete lens output from `rg -n 'lens:' .frameworks/brand/templates/questions/*/index.yaml` — every lens value maps to a declared coverage_lenses entry in the same file.

- voice-system: 7 questions across 5 lenses — all valid (concepts-vocabulary ×2, verbosity-rhythm ×2, grammar-punctuation ×1, spectra-positions ×1, context-tone-map ×1)
- messaging-hierarchy: 7 questions across 5 lenses — all valid
- All other corpora: each question's lens maps to a declared coverage_lenses entry

**Result: PASS**

### S8 — Per-question detail-file presence

Each corpus directory contains exactly `index.yaml` plus N markdown files matching the expected question count. Total: 53 detail markdown files present across all nine directories. All filenames match the `questions[].file` values in the corresponding index.yaml.

**Result: PASS**

### S9 — Per-question detail-file H2 spine

All three required H2 sections returned counts equal to the total detail-file count:
- `## Purpose` — 53 files
- `## Expectation` — 53 files
- `## History` — 53 files

H1 spot-check (one per corpus): all H1s are literal question text ending with a question mark. No topic-label H1s found. Sample confirmed for brand-architecture, naming, aaker-dimensions, archetype-expression, voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, ai-voice.

**Result: PASS**

### S10 — Per-question History block citation

All three History citation fields present across all 53 detail files:
- `created:` — 53 hits
- `source:` — 53 hits
- `weight history:` — 53 hits

Anti-pattern grep for generic attribution (`brand strategy practice`, `the standard discipline`, `various authors`) — zero hits.

**Result: PASS**

### S11 — Per-corpus question-count plausibility

Eight standard frameworks:
- brand-architecture: 6 (within 5–8 target) ✓
- naming: 6 (within 5–8 target) ✓
- aaker-dimensions: 6 (within 5–8 target) ✓
- archetype-expression: 6 (within 5–8 target) ✓
- voice-system: 7 (within 5–8 target) ✓
- terminology-bank: 6 (within 5–8 target) ✓
- do-dont-pairs: 6 (within 5–8 target) ✓
- messaging-hierarchy: 7 (within 5–8 target) ✓

ai-voice: 3 (within 3–4 target) ✓

No corpus outside its target range. No documented deviation needed.

**Result: PASS**

### S12 — Foundational-question weight calibration

`weight: 3` hits: exactly two — `aaker-dimensions/index.yaml` (primary-aaker-dimension-identification) and `archetype-expression/index.yaml` (archetype-pair-identification). Both are the correct foundational questions per the spec.

`weight: 1` hits: zero.

`weight: 4` or `weight: 5` hits: zero.

All other 51 questions carry `weight: 2`.

**Result: PASS**

### S13 — Predecessor-artefact existence

All three required artefacts present:
- `.frameworks/brand/templates/frameworks/brand-architecture.md` ✓
- `.frameworks/brand/templates/frameworks/ai-voice.md` ✓
- `.context/discovery/questions/ikigai/index.yaml` ✓

**Result: PASS**

### S14 — Scope containment

`git status` output:
- Modified: `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/handoffs/index.yaml` (task bookkeeping — expected)
- Untracked: `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/handoffs/generator-result-1.md` (task handoff — expected)
- Untracked: `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/handoffs/process-reflection-generator.md` (task bookkeeping — expected)
- Untracked: `.frameworks/brand/templates/questions/` (the deliverable — expected)

No modifications to `.frameworks/brand/templates/frameworks/` (bcf-2-1's deliverables are untouched). No `.ts`, `.tsx`, or `.php` files modified.

**Result: PASS**

---

## Phase P — Pattern-Parity

### P1 — Index.yaml key-order parity

Ikigai reference index top-level key order: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` (with blank lines between groups).

Brand-architecture corpus index key order: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` — identical order and blank-line structure.

All nine brand corpora follow this same key order. Full parity with the discovery reference shape.

**Result: PASS**

### P2 — Per-question detail-file H1 + H2 spine parity

Discovery reference (`what-makes-time-disappear.md`) spine: H1 (question text) → `## Purpose` → `## Expectation` → `## Deployment hints` → `## History`.

Brand corpora spine matches exactly. Deployment hints is optional and present in many files (correctly absent in some where no deployment context is needed — e.g., `architecture-decision-backstory.md` has no Deployment hints section, which is within spec). H1 is the literal question text ending with a question mark in all sampled files.

**Result: PASS**

### P3 — Prose-over-lists style

Checked Purpose, Expectation, and Deployment hints sections across a representative sample. All sections are prose paragraphs — no bulleted lists inside these sections. The `^- ` pattern in detail files is confined exclusively to History blocks (the `created:`, `source:`, `weight history:` bullet entries), which is the correct and expected pattern.

**Result: PASS**

### P4 — Question text style (depth-surface anchoring)

Nine detail files spot-checked (one per corpus):

1. **brand-architecture** — `current-offering-family-inventory.md`: "If a customer who has used your most established offering starts using a newer one, do they feel they are still inside the same brand, or do they feel they have moved into something adjacent?" — anchors in a specific customer-crossing scenario. Depth-anchored. ✓
2. **naming** — `connotation-invite-and-avoid.md`: "What specific connotations does your brand need a name to carry — and which connotations, if they appeared in the name, would be disqualifying?" — asks for specific disqualifying connotations. Depth-anchored. ✓
3. **aaker-dimensions** — `primary-aaker-dimension-identification.md`: "If you could only keep one of the five Aaker dimensions..." — forced-ranking constraint that prevents hedging. Depth-anchored. ✓
4. **archetype-expression** — `archetype-pair-identification.md`: "From the Mark/Pearson twelve archetypes, which one best describes..." — specific taxonomy + pair-allowance discipline. Depth-anchored. ✓
5. **voice-system** — `foregrounded-concepts-forbidden-words.md`: "When you look at your reference collection — the three or four pieces of communication you're most proud of..." — anchors in a specific artefact set. Depth-anchored. ✓
6. **terminology-bank** — `brand-specific-semantic-drift.md`: "Is there a word your team uses in a way that means something different inside your brand than it does in general usage..." — targets observable internal/external semantic gap. Depth-anchored. ✓
7. **do-dont-pairs** — `plausible-dont-not-cartoon-bad.md`: "For the Don't side of each pair you're about to write: is this something a capable writer — someone who writes well but doesn't know your brand — might actually produce?" — anchors in a specific plausibility test. Depth-anchored. ✓
8. **messaging-hierarchy** — `undeniable-market-change-probe.md`: "Is there an undeniable change happening in your market right now — something that is making some players winners and others losers..." — specific observable market signal. Depth-anchored. ✓
9. **ai-voice** — `eval-case-on-brand-off-brand-definition.md`: "For the content type you just identified as highest-cost for a voice failure: write one sentence that would be a perfect on-brand output..." — produces a concrete artefact (eval case). Depth-anchored. ✓

No surface-level question patterns found. No "what's your X?", "describe your X", multi-question runs, or yes/no closers.

**Result: PASS**

---

## Phase Po — Skipped

Rationale: The deliverable is praxis-style framework content (nine question-corpora directories) authored AT this project FOR this project's brand framework workflow. This is approximately the twenty-second consecutive such instance; the default-skip codification in `prompt-markdown-only.md` applies. A portability grep against project-infrastructure identifiers would primarily surface zero hits in this content, which references external authors and published works rather than project infrastructure. The exemption from `three-layered-portability-discipline` applies.

---

## Phase Q — Qualitative Review

### Q1 — Nine index.yaml files end-to-end review

All nine index.yaml files read in full. Each is a self-contained question-corpus index. Key ordering, naming, and types are consistent across all nine:
- `total_questions` is an integer matching the questions array length
- `weight_scale` carries the canonical string verbatim in all nine
- `framework_id` is a lowercase kebab-case string matching the directory name
- `framework_category` is `verbal` in all nine
- `coverage_lenses` is a YAML list of lowercase kebab-case lens ids
- `questions` is a list of entries with `id`, `weight`, `lens`, `status`, `summary`, `file` keys

The questions array shape is consistent across all nine: each entry carries exactly the six expected keys (`id`, `weight`, `lens`, `status`, `summary`, `file`). `status: active` is present in all entries. Summaries are concise and descriptive without being generic.

**No issues found.**

### Q2 — Representative detail-file sample (18 files, first and last per corpus)

Files read: `current-offering-family-inventory.md`, `single-voice-or-register-family.md` (brand-architecture); `connotation-invite-and-avoid.md`, `shortlist-clearance-and-resonance-tests.md` (naming); `primary-aaker-dimension-identification.md`, `dimension-to-visual-quality-handoff.md` (aaker-dimensions); `archetype-pair-identification.md`, `discovery-artefact-archetype-divergence.md` (archetype-expression); `foregrounded-concepts-forbidden-words.md`, `per-channel-tone-map.md` (voice-system); `core-concept-single-correct-word.md` (first of terminology-bank, via reading); `brand-specific-semantic-drift.md` (last of terminology-bank); `plausible-dont-not-cartoon-bad.md`, `new-copywriter-test.md` (do-dont-pairs); `foundational-why-and-observable-evidence.md`, `undeniable-market-change-probe.md` (messaging-hierarchy); `voice-schema-persona-parameters.md`, `eval-case-on-brand-off-brand-definition.md` (ai-voice). Additional files read during P4 and source-citation checks.

Across all sampled files:

- **H1 is a literal question ending with a question mark**: confirmed in every file. No topic labels.
- **Purpose section names what the question opens and what depth-surface signal it targets**: confirmed. Each Purpose section names the specific lens, names the depth mechanism (what cognitive move the question requires), and names why that mechanism surfaces depth rather than surface-level preference. The Purpose sections are substantive — typically 80–120 words of well-reasoned prose.
- **Expectation section names what a good answer looks like**: confirmed. Each Expectation section names a specific answer shape ("a good answer names a specific term and describes..."), often includes a worked example, and names what a weak answer would look like and how the facilitator should respond to it.
- **History block `source` cites a specific author and work**: confirmed in all sampled files. Citations name author, title, publication, year, and page or chapter reference where applicable. For emerging-practice citations (ai-voice), named sources with URLs are used (Jeremy Howard, `llms.txt`, 2024, llmstxt.org).
- **Depth-surface anchoring discipline holds**: confirmed (see P4).

**No issues found.**

### Q3 — Voice-system five-lens coverage confirmation

Voice-system corpus covers all five lenses with the following distribution:
- `concepts-vocabulary`: 2 questions (foregrounded-concepts-forbidden-words, word-the-brand-would-never-use)
- `verbosity-rhythm`: 2 questions (long-form-content-30-percent-cut, sentence-length-instinct-with-content-evidence)
- `grammar-punctuation`: 1 question (punctuation-capitalisation-conventions)
- `spectra-positions`: 1 question (spectra-positions-four-axes)
- `context-tone-map`: 1 question (per-channel-tone-map)

Every lens has at least one question. Two lenses have two questions each. No missing-lens coverage.

**No issues found.**

### Q4 — Ai-voice corpus framing confirmation

The three ai-voice questions are:
1. `voice-schema-persona-parameters` (persona-definition) — asks which voice decisions from completed Verbal work are the most important YAML schema parameters. Output-driven.
2. `content-type-priority-and-volume` (content-type-coverage) — asks which content types matter most at volume and where voice failure is most costly. Output-driven.
3. `eval-case-on-brand-off-brand-definition` (eval-case-design) — asks subjects to author an on-brand/off-brand sentence pair as the seed eval case. Output-driven.

None of the three questions probe voice character or personality in a conversational way — that work belongs to the preceding Verbal frameworks. The corpus is correctly scoped to confirming schema inputs, defining prompt-library priorities, and generating the first eval fixture. Count is 3 (within the 3–4 target, at the minimum, which is appropriate given the output-driven framing).

**No issues found.**

### Q5 — Foundational weight-3 question placement

`weight: 3` appears in exactly two corpora:
- `aaker-dimensions`: `primary-aaker-dimension-identification` — targets primary Aaker dimension identification via forced-ranking constraint. Correct placement.
- `archetype-expression`: `archetype-pair-identification` — targets archetype-pair identification using the Mark/Pearson pair-allowance discipline. Correct placement.

No `weight: 3` appears in any other corpus. No corpus that should have a weight-3 foundational question is missing one.

**No issues found.**

### Q6 — Primary sources citation specificity

All sampled History `source:` entries cite specific named authors and works. Examples:
- David A. Aaker — "Dimensions of Brand Personality" (Journal of Marketing Research, Vol. 34, No. 3, August 1997, pp. 347–356, American Marketing Association) — with journal, volume, issue, and page numbers.
- Torrey Podmajersky — "Strategic Writing for UX" (2019, O'Reilly Media), chapter named.
- Margaret Mark and Carol Pearson — "The Hero and the Outlaw: Building Extraordinary Brands Through the Power of Archetypes" (2001, McGraw-Hill), chapter named.
- Rob Meyerson — "Brand Naming: The Complete Guide..." (2021, Business Expert Press), chapter named.
- Andy Raskin — "The Greatest Sales Deck I've Ever Seen" (Medium, 2016) with URL context.
- Jeremy Howard — `llms.txt` convention (2024, llmstxt.org) for ai-voice citations.

Anti-pattern grep confirmed zero hits for generic attribution strings. No `source:` entry uses vague attribution such as "brand strategy practice," "the standard discipline," or "various authors."

**No issues found.**

### Q7 — Prose-over-lists style re-read confirmation

Confirmed via reading 18+ detail files: Purpose, Expectation, and Deployment hints sections are uniformly prose paragraphs. The only bullet-list format in any detail file appears in History blocks, where the three-item bullet structure (`- created:`, `- source:`, `- weight history:`) is the canonical and correct shape.

**No issues found.**

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All Phase S checks (S1–S14) pass with no findings. The load-bearing S6 cross-source coverage_lenses parity audit confirmed byte-for-byte parity across all nine framework Coverage map ↔ corpus index.yaml pairs. All Phase P checks (P1–P4) pass. Phase Q qualitative review found no issues across any of the seven Q sub-checks. Phase Po skipped with documented rationale.
