# Evaluator Result: bcf-3-2

```yaml
# Evaluator Result: bcf-3-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Phase S — Structural Verification

### S1 — Nine subdirectories present

All nine Visual corpus directories exist under `.frameworks/brand/templates/questions/`:
`semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`. **Pass.**

### S2 — Nine index.yaml files present

All nine `index.yaml` files exist at the expected paths. **Pass.**

### S3 — Index.yaml schema verification

All nine corpora carry the canonical key set:

- `total_questions`: 9/9 hits
- `weight_scale`: 9/9 hits; all nine use the exact canonical string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` verbatim
- `framework_id`: 9/9 hits
- `framework_category: visual`: 9/9 hits
- `coverage_lenses`: 9/9 hits
- `questions`: 9/9 hits

**Pass.**

### S4 — Anti-pattern grep: no framework_category: verbal slips

`rg -F 'framework_category: verbal'` across all nine Visual corpus index.yaml files returned zero hits. **Pass.**

### S5 — Per-corpus framework_id consistency and question count consistency

All nine `framework_id` values match their parent directory names byte-for-byte. All nine `total_questions` integers equal the `^  - id:` count per corpus:

- semiotic-positioning: 6 / 6
- aaker-visual-bridge: 6 / 6
- visual-spectra: 6 / 6
- reference-gathering: 3 / 3
- pattern-surfacing: 6 / 6
- distilled-principles: 6 / 6
- fixed-vs-variable-decomposition: 5 / 5
- sensorial-coherence: 5 / 5
- inclusive-inputs: 6 / 6

**Pass.**

### S6 — Cross-source coverage_lenses parity (load-bearing — cross-source-schema-parity lesson)

Paired greps run for all nine frameworks. Results (framework Coverage map → corpus coverage_lenses):

1. **semiotic-positioning**: Framework: `a-corner`, `not-a-corner`, `b-corner`, `not-b-corner`, `square-articulation` (5 lenses). Corpus: identical set, identical order. **Match.**
2. **aaker-visual-bridge**: Framework: `dimension-to-colour`, `dimension-to-shape`, `dimension-to-type`, `dimension-to-density` (4 lenses). Corpus: identical set, identical order. **Match.**
3. **visual-spectra**: Framework: `axis-positions`, `directional-space`, `tension-notes` (3 lenses). Corpus: identical set, identical order. **Match.**
4. **reference-gathering**: Framework: `aspirational-references`, `adjacent-references`, `anti-references` (3 lenses). Corpus: identical set, identical order. **Match.**
5. **pattern-surfacing**: Framework: `recurring-qualities`, `connotative-patterns`, `tensions-and-contradictions`, `surprising-connections`, `myth-layer-reading` (5 lenses). Corpus: identical set, identical order. **Match.**
6. **distilled-principles**: Framework: `principle-set`, `logic-vs-treatment-tags`, `cross-framework-provenance` (3 lenses). Corpus: identical set, identical order. **Match.**
7. **fixed-vs-variable-decomposition**: Framework: `invariant-principles`, `parameterised-principles`, `ai-applicability-map` (3 lenses). Corpus: identical set, identical order. **Match.**
8. **sensorial-coherence**: Framework: `visual-to-motion-check`, `motion-register`, `coherence-gaps` (3 lenses). Corpus: identical set, identical order. **Match.**
9. **inclusive-inputs**: Framework: `exclusion-mapping`, `idt-constraints`, `solve-for-one-extensions` (3 lenses). Corpus: identical set, identical order. **Match.**

All nine corpora pass byte-for-byte parity against the corresponding Visual framework definition's Coverage map. Zero divergence. **Pass.**

### S7 — Per-question lens membership

`rg -n 'lens:'` returned 49 hits across all nine corpora. Every `lens:` value traced to a member of the same file's `coverage_lenses[]` array. Verified by reading lens values against coverage_lenses blocks in each index.yaml — no orphaned lens values observed. **Pass.**

### S8 — Per-question detail-file presence

All `questions[].file` values were verified against disk. Each corpus directory contains index.yaml plus N markdown files where N equals `total_questions`. All filenames match the `file:` values byte-for-byte across all 49 questions. **Pass.**

### S9 — Per-question detail-file H2 spine

- `## Purpose`: 49/49 detail files (count = total_questions). **Pass.**
- `## Expectation`: 49/49 detail files. **Pass.**
- `## History`: 49/49 detail files. **Pass.**

H1 spot-check (one per corpus, 14 H1s sampled): all H1s are literal question text ending with question marks. No topic-label H1s observed. **Pass.**

### S10 — Per-question History block citation

- `created:`: 49 hits (= total detail-file count). **Pass.**
- `source:`: 49 hits. **Pass.**
- `weight history:`: 49 hits. **Pass.**

Anti-pattern grep for generic attribution (`visual design practice`, `the standard discipline`, `various authors`, `various visual strategists`) across all nine corpus directories returned zero hits. **Pass.**

### S11 — Per-corpus question-count plausibility

- Eight standard frameworks (semiotic-positioning, aaker-visual-bridge, visual-spectra, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs): counts are 6, 6, 6, 6, 6, 5, 5, 6 — all within 5–8 range. **Pass.**
- `reference-gathering`: count is 3 — within 3–4 range. **Pass.**

No deviations requiring generator documentation.

### S12 — Foundational-question weight calibration

- `weight: 3` in `semiotic-positioning/index.yaml`: 1 hit at line 43 (`four-corner-square-articulation`). **Pass.**
- `weight: 3` in `distilled-principles/index.yaml`: 1 hit at line 20 (`junior-designer-testability`). **Pass.**
- `weight: 3` in the other seven corpora: zero hits. **Pass.**
- `weight: 1` across all nine corpora: zero hits. **Pass.**
- `weight: [45]` across all nine corpora: zero hits. **Pass.**

### S13 — Visual-category specific anti-pattern greps

- `rg -F 'sonic'` in `sensorial-coherence/`: zero hits. **Pass.**
- `rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' -e 'Pa11y'` in `inclusive-inputs/`: two `WCAG audit` hits in `motion-tolerance-boundary.md` and `colour-contrast-direction-constraint.md`. Both hits are in explicitly negative/distinguishing prose: `motion-tolerance-boundary.md` uses "rather than discovering it at implementation or at WCAG audit" (positional marker establishing that the brand-direction constraint precedes QA); `colour-contrast-direction-constraint.md` uses "this is not a WCAG audit" (direct negation). Neither hit frames a QA question — both reinforce the as-constraint framing. The generator's Deviations section and Acceptance Reasoning document these two occurrences explicitly. **Pass with documented context.**

### S14 — Predecessor-artefact existence

All required predecessor artefacts exist:
- `.frameworks/brand/templates/frameworks/semiotic-positioning.md`
- `.frameworks/brand/templates/frameworks/distilled-principles.md`
- `.frameworks/brand/templates/frameworks/sensorial-coherence.md`
- `.frameworks/brand/templates/frameworks/inclusive-inputs.md`
- `.context/discovery/questions/ikigai/index.yaml`
- `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml`

**Pass.**

### S15 — Scope containment

`git status` shows only untracked files under the nine new Visual corpus directories and task-folder bookkeeping files (`generator-result-1.md`, `process-reflection-generator.md`, `handoffs/index.yaml` modification). `git diff --stat` against `.frameworks/brand/templates/frameworks/` and all nine Verbal corpus directories (`.frameworks/brand/templates/questions/brand-architecture/`, `naming/`, `aaker-dimensions/`, `archetype-expression/`, `voice-system/`, `terminology-bank/`, `do-dont-pairs/`, `messaging-hierarchy/`, `ai-voice/`) returned empty — no modifications to existing files. No `.ts`, `.tsx`, or `.php` modifications. **Pass.**

---

## Phase P — Pattern-Parity

### P1 — Index.yaml key-order parity

Top-level key order across discovery `ikigai/index.yaml`, Verbal precedent `aaker-dimensions/index.yaml`, and Visual spot-check `semiotic-positioning/index.yaml` is byte-stable: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. **Pass.**

### P2 — Per-question detail-file H2 spine parity

Discovery reference (`what-makes-time-disappear.md`) and bcf-2-2 Verbal precedent (voice-system detail files) show: H1 + `## Purpose` + `## Expectation` + `## Deployment hints` + `## History`. Spot-check of semiotic-positioning detail files matches this shape exactly — all six semiotic-positioning files carry `## Deployment hints` between `## Expectation` and `## History`. **Pass.**

### P3 — Prose-over-lists style inside Purpose, Expectation, Deployment hints

Sampled: `four-corner-square-articulation.md` (semiotic-positioning), `junior-designer-testability.md` (distilled-principles), `non-design-adjacent-industry-reasoning.md` (reference-gathering), `secondary-dimension-visual-tension.md` (aaker-visual-bridge), `parameter-space-ai-constraint.md` (fixed-vs-variable-decomposition), `opposing-dimension-tension-mapping.md` (visual-spectra), `myth-layer-worldview-reading.md` (pattern-surfacing), `incoherence-signal-check.md` (sensorial-coherence), `solve-for-one-principle-candidate.md` (inclusive-inputs). All Purpose, Expectation, and Deployment hints sections are prose paragraphs. History blocks carry bulleted entries (correct). **Pass.**

### P4 — Question text style (depth-surface anchoring)

All 14 H1s sampled (including the full semiotic-positioning set of 6 plus one from each other corpus) anchor in specific phenomena, named constraints, concrete artefacts, or recent moments. No surface-level question patterns observed ("what's your visual identity?", multi-question H1 runs beyond the permitted semiotic-square exception, yes/no questions). **Pass.**

---

## Phase Po — Skipped with Documented Rationale

This task authors praxis-style brand framework content (nine Visual question-corpus directories under `.frameworks/brand/templates/questions/`) at this project for this project's brand framework workflow. This is approximately the twenty-fourth consecutive instance of the portability-discipline default-skip. A portability grep against project-internal infrastructure identifiers would yield zero hits in question-corpus content — the questions and citations reference external authors and works, not project-internal infrastructure. The task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

**Q1 — Nine index.yaml files read end-to-end.** All nine corpora make sense as self-contained question-corpus indexes. Key ordering, naming, and types are consistent across all nine. The framework_id and framework_category fields are correct in every corpus. The coverage_lenses arrays are well-formed YAML lists. The questions arrays carry complete entries with id, weight, lens, status, summary, file fields throughout.

**Q2 — Representative detail-file sample (18 files, two per corpus).** All 18 sampled files carry: H1 as a literal question ending with a question mark; Purpose naming what the question opens and what depth-surface signal it targets; Expectation naming what a good answer looks like in concrete terms; History citing a specific author, work, and year. Depth-surface anchoring discipline holds throughout — no surface-level questions observed.

**Q3 — Semiotic-positioning four-corner question.** `four-corner-square-articulation.md` H1: "Name your primary positioning axis as A — then name not-A (the position your brand actively rejects), the orthogonal axis B (the constructive tension partner), and not-B (what B also excludes). What are the axis labels you'd put on the two dimensions?" The question explicitly prompts for all four corners (A, not-A, B, not-B) as part of the answer plus axis labelling. This is the depth-anchor of the framework and carries weight 3 at line 43 of semiotic-positioning/index.yaml. **Pass.**

**Q4 — Distilled-principles testability question.** `junior-designer-testability.md` H1: "Take one of your candidate principles and put it to this test: could a junior designer who has never met you apply it tomorrow to a specific layout decision and know, without asking, whether they did or didn't follow it? If the answer is no, what makes it untestable — and can you rewrite it so that the test can be passed?" The Vignelli is-this-testable-rule discipline is named explicitly in the Purpose section with citation to *The Vignelli Canon* (2010). Carries weight 3 at line 20 of distilled-principles/index.yaml. **Pass.**

**Q5 — Reference-gathering corpus focus.** Three questions, one per lens: aspirational-references (recurring quality across the aspirational collection), adjacent-references (COLLINS non-design adjacency requirement with cross-industry domain identification), anti-references (specific visual quality being rejected). Questions focus on categorisation discipline and per-category reasoning. The COLLINS non-design adjacency requirement is named explicitly in `non-design-adjacent-industry-reasoning.md`. Questions do not name specific references. **Pass.**

**Q6 — Sensorial-coherence digital-only scope.** All five sensorial-coherence questions are scoped to visual and motion. No sonic content in question H1s, Purpose, or Expectation sections. `incoherence-signal-check.md` History cites Spence (2018) for crossmodal incoherence research but the question content stays within the visual-to-motion check. Zero sonic hits in the corpus. **Pass.**

**Q7 — Inclusive-inputs as-constraint framing.** All six questions frame IDT constraints as visual-direction inputs operating at the brand-direction stage. The three IDT principles are covered across the corpus (recognise exclusion via `visual-decision-exclusion-mapping` and `colour-contrast-direction-constraint`; learn from diversity via `cognitive-load-discipline-as-constraint` and `exclusion-source-for-extension`; solve for one extend to many via `exclusion-source-for-extension` and `solve-for-one-principle-candidate`). The `motion-tolerance-boundary.md` explicitly states the constraint precedes WCAG audit; `colour-contrast-direction-constraint.md` explicitly states "this is not a WCAG audit." **Pass.**

**Q8 — Foundational weight-3 placement.** `semiotic-positioning` carries one weight-3 question targeting four-corner square articulation (`four-corner-square-articulation`, index.yaml line 43). `distilled-principles` carries one weight-3 question targeting principle testability (`junior-designer-testability`, index.yaml line 20). No weight-3 questions in any other corpus. **Pass.**

**Q9 — History source citations.** All sampled History blocks cite specific authors, works, and years: Greimas *Sémantique structurale* (1966), Barthes *Mythologies* (1957), Vignelli *The Vignelli Canon* (2010), Aaker Journal of Marketing Research (1997), Microsoft IDT (2016+, 2022 extension), Spence (2018), Wolff Olins (1994), COLLINS agency documentation. No generic attribution observed. **Pass.**

**Q10 — Prose-over-lists style confirmed.** Re-read confirmation of P3: all sampled Purpose, Expectation, and Deployment hints sections are prose paragraphs throughout. **Pass.**

---

## Summary of Findings

No findings across Phase S, Phase P, or Phase Q. The cross-source-schema-parity lesson (weight 5) was applied correctly: all nine `coverage_lenses[]` arrays mirror their corresponding Visual framework definition's Coverage map lens ids byte-for-byte, in the same order, with no drift. The two WCAG audit references in `inclusive-inputs` are negative/distinguishing prose that reinforces the as-constraint framing — documented by the generator in Deviations and Acceptance Reasoning; not findings.
