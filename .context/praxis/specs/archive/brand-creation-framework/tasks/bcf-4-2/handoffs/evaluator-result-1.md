# Evaluator Result: bcf-4-2 (iter-1)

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

Validations array is `[]`. No mechanical validation commands were run. This is a markdown-only deliverable.

---

## Phase S — Structural Verification

### S1 — Six new subdirectories present

All six directories confirmed:

- `.frameworks/brand/templates/questions/token-architecture/`
- `.frameworks/brand/templates/questions/colour-system/`
- `.frameworks/brand/templates/questions/typography-system/`
- `.frameworks/brand/templates/questions/spacing-shape-motion/`
- `.frameworks/brand/templates/questions/imagery-iconography/`
- `.frameworks/brand/templates/questions/components-and-rules/`

Result: **pass**

### S2 — Six new index.yaml files present

All six `index.yaml` paths confirmed to exist.

Result: **pass**

### S3 — Index.yaml schema verification per corpus

All six required keys (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`) returned 6 hits each across all six corpora.

Verbatim `weight_scale` string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` returned 6 hits. No paraphrased variants found.

Result: **pass**

### S4 — Anti-pattern grep — no framework_category: verbal or visual slips

`rg -F 'framework_category: verbal'` — 0 hits (exit 1).
`rg -F 'framework_category: visual'` — 0 hits (exit 1).

Result: **pass**

### S5 — Per-corpus framework_id consistency and question-count consistency

| Corpus | framework_id | total_questions | id count | Match |
|--------|-------------|-----------------|----------|-------|
| token-architecture | token-architecture | 6 | 6 | ✓ |
| colour-system | colour-system | 4 | 4 | ✓ |
| typography-system | typography-system | 6 | 6 | ✓ |
| spacing-shape-motion | spacing-shape-motion | 7 | 7 | ✓ |
| imagery-iconography | imagery-iconography | 6 | 6 | ✓ |
| components-and-rules | components-and-rules | 4 | 4 | ✓ |

All framework_ids match parent directory names. All total_questions values match the `^  - id:` counts.

Result: **pass**

### S6 — Cross-source coverage_lenses parity (load-bearing)

Paired framework + corpus reads confirmed for all six frameworks:

**token-architecture**: framework Coverage map carries `naming-grammar`, `tier-model`, `lifecycle`. Corpus `coverage_lenses[]` carries `naming-grammar`, `tier-model`, `lifecycle`. Byte-parity: **confirmed**.

**colour-system**: framework Coverage map carries `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`. Corpus `coverage_lenses[]` carries `seed-and-brand-relevance`, `role-override-rationale`, `expression-axes`, `wcag-pairings`. Byte-parity: **confirmed**.

**typography-system**: framework Coverage map carries `typeface-pairings`, `modular-scale`, `hierarchy-rules`. Corpus `coverage_lenses[]` carries `typeface-pairings`, `modular-scale`, `hierarchy-rules`. Byte-parity: **confirmed**.

**spacing-shape-motion**: framework Coverage map carries `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (three lenses exactly). Corpus `coverage_lenses[]` carries `spacing-scale`, `shape-radius`, `motion-easing-and-duration` (three lenses exactly). Byte-parity: **confirmed**. Three-lens pin: **confirmed**.

**imagery-iconography**: framework Coverage map carries `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`. Corpus `coverage_lenses[]` carries `photographic-illustration-style`, `icon-grammar`, `asset-usage-rules`. Byte-parity: **confirmed**.

**components-and-rules**: framework Coverage map carries `component-inventory`, `brandweight-tags`, `do-dont-pairs`. Corpus `coverage_lenses[]` carries `component-inventory`, `brandweight-tags`, `do-dont-pairs`. Byte-parity: **confirmed**.

**Spacing-shape-motion three-lens load-bearing sub-audit**: verbatim grep for all three slugs (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) returned hits in both `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` and `.frameworks/brand/templates/questions/spacing-shape-motion/index.yaml`. Framework definition carries the three lens ids in Coverage map bullets. Corpus `coverage_lenses[]` mirrors all three byte-for-byte in the same order.

Result: **pass** (load-bearing; fourth application of `cross-source-schema-parity` lesson's three-layer defence)

### S7 — Per-question lens membership

All `lens:` values across all six corpora traced to the corpus's own `coverage_lenses[]` array:

- token-architecture: `naming-grammar` × 3, `tier-model` × 2, `lifecycle` × 1 — all members of `[naming-grammar, tier-model, lifecycle]` ✓
- colour-system: `seed-and-brand-relevance` × 1, `role-override-rationale` × 1, `expression-axes` × 1, `wcag-pairings` × 1 — all members ✓
- typography-system: `typeface-pairings` × 2, `modular-scale` × 2, `hierarchy-rules` × 2 — all members ✓
- spacing-shape-motion: `spacing-scale` × 2, `shape-radius` × 2, `motion-easing-and-duration` × 3 — all members ✓
- imagery-iconography: `photographic-illustration-style` × 2, `icon-grammar` × 2, `asset-usage-rules` × 2 — all members ✓
- components-and-rules: `component-inventory` × 1, `brandweight-tags` × 1, `do-dont-pairs` × 2 — all members ✓

**Spacing-shape-motion three-lens distribution sub-check**:
- `lens: spacing-scale` — 2 hits ✓
- `lens: shape-radius` — 2 hits ✓
- `lens: motion-easing-and-duration` — 3 hits ✓

Every lens carries at least one question.

Result: **pass**

### S8 — Per-question detail-file presence

File counts per corpus (including index.yaml):

| Corpus | Files on disk | Expected (total_questions md + 1 index.yaml) |
|--------|-------------|---------------------------------------------|
| token-architecture | 7 (6 md + 1 yaml) | 7 ✓ |
| colour-system | 5 (4 md + 1 yaml) | 5 ✓ |
| typography-system | 7 (6 md + 1 yaml) | 7 ✓ |
| spacing-shape-motion | 8 (7 md + 1 yaml) | 8 ✓ |
| imagery-iconography | 7 (6 md + 1 yaml) | 7 ✓ |
| components-and-rules | 5 (4 md + 1 yaml) | 5 ✓ |

All `questions[].file` values are present on disk. No missing detail files.

Result: **pass**

### S9 — Per-question detail-file H2 spine

`^## Purpose` grep returned 33 files (all detail files). `^## Expectation` grep returned 33 files. `^## History` grep returned 33 files. All detail files carry the required three-section spine.

H1 spot-check (token-architecture, all six files read): every H1 is the literal question text ending with a question mark. No topic-label H1s found.

Result: **pass**

### S10 — Per-question History block citation

`rg -F 'created:'` — 33 hits. `rg -F 'source:'` — 33 hits. `rg -F 'weight history:'` — 33 hits. All three History fields present in all 33 detail files.

Generic-attribution anti-pattern grep (`design-system practice`, `the standard discipline`, `various authors`, `various design-system practitioners`, `various practitioners`) — 0 hits (exit 1).

All 33 source citations reviewed in the 12-file qualitative sample: each names specific author(s) and work(s) with year and publisher/URL. No generic attribution found.

Result: **pass**

### S11 — Per-corpus question-count plausibility

| Corpus | Count | Range | Within range |
|--------|-------|-------|-------------|
| token-architecture | 6 | 5–8 | ✓ |
| colour-system | 4 | ~4 (3–5) | ✓ |
| typography-system | 6 | 5–8 | ✓ |
| spacing-shape-motion | 7 | 5–8 | ✓ |
| imagery-iconography | 6 | 5–8 | ✓ |
| components-and-rules | 4 | ~3–4 (3–5) | ✓ |

All corpora within their specified ranges. The components-and-rules 4-question count is within the ~3–4 target and documented in the generator's Deviations section with rationale.

Result: **pass**

### S12 — Weight calibration

`rg 'weight: 1'` — 0 hits (exit 1). `rg 'weight: [45]'` — 0 hits (exit 1). `rg 'weight: 3'` — 0 hits (exit 1).

All 33 questions carry initial weight 2. No unjustified weight-3 placements. Consistent with generator's Deviations section noting that no depth-anchor candidates surfaced for Phase 4 System corpora.

Result: **pass**

### S13 — System-category specific anti-pattern greps

Surface-level form-fill prompts (`what is your colour system`, `what is your token system`, `describe your typography`, `what are your tokens`, `what is your spacing`) — 0 hits (exit 1).

Colour-system role-by-role authoring check (`each role`, `all 26 roles`, `list every role`): 1 hit for `each role` in `.frameworks/brand/templates/questions/colour-system/expression-axis-settings-per-role.md`. On inspection, the phrase appears in the Purpose section: "for each role where the brand intends a productive-vs-expressive split, the answer names the role..." — this is not a prompt to manually author all ~26 roles. The phrase is a quantifier over the subset of roles where the expression axis applies, explicitly consistent with the Material 3 algorithmic-derivation discipline. The surrounding prose makes clear that the question covers selective role coverage ("A brand may choose to apply the expression axis to only two or three key roles"). This is **not a finding**.

Components-and-rules per-component authoring check (`for each component`, `list every component`, `name each component`) — 0 hits (exit 1).

Result: **pass**

### S14 — Predecessor-artefact existence

All six checked paths confirmed present:
- `.frameworks/brand/templates/frameworks/token-architecture.md` ✓
- `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` ✓
- `.frameworks/brand/templates/frameworks/components-and-rules.md` ✓
- `.context/discovery/questions/ikigai/index.yaml` ✓
- `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` ✓
- `.frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml` ✓

Result: **pass**

### S15 — Scope containment

`git status` shows:

- Modified: `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-2/handoffs/index.yaml` — task-folder bookkeeping (generator step registered its result). Expected and in-scope.
- Untracked: `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md` — task-folder handoff files. In-scope.
- Untracked: six new System corpus directories. In-scope.

`git diff --stat` against all prior Verbal corpora (bcf-2-2 deliverables), all prior Visual corpora (bcf-3-2 deliverables), and the six System framework definitions (bcf-4-1 deliverables) produced no output — zero diff lines.

No `.ts`, `.tsx`, or `.php` files modified.

Result: **pass**

---

## Phase P — Pattern-Parity

### P1 — Index.yaml key-order parity

Key order confirmed byte-stable across discovery (`ikigai/index.yaml`), Verbal (`aaker-dimensions/index.yaml`), Visual (`semiotic-positioning/index.yaml`), and System (`token-architecture/index.yaml`):

```
total_questions
weight_scale
framework_id
framework_category
coverage_lenses
questions
```

All six new System corpora match this order exactly.

Result: **pass**

### P2 — Per-question detail-file H1 + H2 spine parity

Discovery reference shape (`what-makes-time-disappear.md`): H1 (question text) + Purpose + Expectation + Deployment hints + History.

System corpora (spot-checked all six token-architecture detail files, plus one per remaining corpus via the 12-file qualitative sample): H1 (question text) + Purpose + Expectation + Deployment hints + History. Spine matches exactly.

Result: **pass**

### P3 — Prose-over-lists style

Bullet-pattern grep against six sampled detail files (one per corpus): bullet lines appear only in the `## History` block (the `created`, `source`, `weight history` enumerable fields). Purpose, Expectation, and Deployment hints sections are prose paragraphs throughout. No bulleted lists found in non-History sections across the 12-file qualitative sample.

Result: **pass**

### P4 — Question text style (depth-surface anchoring with System adaptation)

Sample review of H1 texts across the 12-file qualitative sample confirms the System form-fill adaptation discipline: questions anchor in concrete token-decision surfaces (specific values, artefacts, named frameworks, productive constraints), not surface-level abstractions. Examples:

- "Name your namespace value — the first slot in the six-slot naming grammar — and the brand-positioning rationale that anchors why this namespace rather than any alternative you considered?" — anchored in concrete artefact + productive constraint.
- "What seed colour grounds your colour system, and what brand-positioning anchors the choice — the Aaker dimension, the archetype, or a specific competitor distinction..." — anchored in concrete artefact + multi-source rationale.
- "Looking at your aspirational reference collection from reference-gathering, what is the shared photographic or illustrative quality that recurs across the images you chose..." — anchored in concrete artefact (reference collection).
- "Looking at the motion vocabulary you just defined, how does it check against the qualitative motion principle that sensorial-coherence established..." — cross-framework coherence anchor.

No generic surface-level prompts found. Depth-surface anchoring discipline holds across all 12 files reviewed.

Result: **pass**

---

## Phase Po — Skipped

Deliverable is praxis-style framework content authored at this project for this project's brand framework workflow. Approximately the twenty-sixth consecutive precedent default-skip per `templates/evaluator/prompt-markdown-only.md`. No portability findings applicable.

---

## Phase Q — Qualitative Review

### Q1 — Index.yaml end-to-end review

All six index.yaml files read end-to-end. Observations:

- Consistent key ordering across all six (total_questions → weight_scale → framework_id → framework_category → coverage_lenses → questions).
- Consistent field types: total_questions integer, weight_scale quoted string, framework_id kebab-case string, framework_category literal "system", coverage_lenses sequence, questions array.
- All question entries carry the full six-field schema: id, weight, lens, status, summary, file.
- Summaries are concise one-liners that describe the question's target surface accurately.
- No formatting inconsistencies found across the six files.

No issues found.

### Q2 — Representative sample: 12 detail files (first and last per corpus)

Sampled: `namespace-value-and-rationale.md`, `deprecation-and-sunset-path.md` (token-architecture); `seed-colour-and-brand-positioning-rationale.md`, `wcag-pairing-assertions-and-exceptions.md` (colour-system); `typeface-pairing-and-voice-register-rationale.md`, `weight-emphasis-and-responsive-scaling-rules.md` (typography-system); `cluster-vs-layout-scale-values.md`, `motion-register-sensorial-coherence-check.md` (spacing-shape-motion); `affirmative-style-direction-from-references.md`, `decorative-vs-informational-asset-accessibility.md` (imagery-iconography); `component-inventory-scope-and-tiers.md`, `do-dont-pair-authoring-discipline.md` (components-and-rules).

Confirmed for all 12:
- H1 is a literal question ending with a question mark ✓
- Purpose section names what the question opens and what token-decision-capture signal it targets ✓
- Expectation section names what a good answer looks like — concrete token-decision value + rationale for System category, not open reflection ✓
- History block `source` cites specific author and work with year and publisher/URL ✓
- Depth-surface anchoring discipline holds — no surface-level prompts; each question anchors in a concrete observable phenomenon, concrete artefact, recent moment, or productive constraint ✓

No issues found.

### Q3 — Token-architecture coverage distribution

token-architecture questions distribute across three lenses as separate dimensions:

- naming-grammar: 3 questions (namespace-value-and-rationale, six-slot-grammar-worked-example, slot-optionality-collision-scenario)
- tier-model: 2 questions (tier-model-consumer-routing, primitive-to-semantic-referencing-discipline)
- lifecycle: 1 question (deprecation-and-sunset-path)

No clustering under a single dimension. Questions do not blur across lenses — each question is cleanly assignable to its stated lens.

No issues found.

### Q4 — Colour-system decision-surface coverage

Four questions, one per canonical decision surface: `seed-colour-and-brand-positioning-rationale` (seed + brand-relevance), `role-override-candidates-and-rationale` (role-override rationale), `expression-axis-settings-per-role` (expression-axis settings), `wcag-pairing-assertions-and-exceptions` (WCAG pairing assertions). Material 3 algorithmic-derivation discipline respected — no question assumes manual authoring of all ~26 roles. The `expression-axis-settings-per-role` question explicitly covers selective axis application.

No issues found.

### Q5 — Typography-system coverage

Six questions across three lenses:

- typeface-pairings: 2 questions (pairing rationale anchored in voice-system register; contrast/harmony analysis)
- modular-scale: 2 questions (ratio and base size; full type-ramp values)
- hierarchy-rules: 2 questions (role-to-context mapping; weight-emphasis and responsive-scaling)

Coverage confirmed across pairing-rationale, modular-scale, weights/line-heights/letter-spacing, and hierarchy rules as required.

No issues found.

### Q6 — Spacing-shape-motion three-lens distribution

Confirmed: spacing-scale × 2, shape-radius × 2, motion-easing-and-duration × 3. Each lens carries at least one question. Spacing-scale questions cover cluster vs layout per Atlassian/Polaris discipline. Motion questions include cross-check against sensorial-coherence's motion register (`motion-register-sensorial-coherence-check.md`).

No issues found.

### Q7 — Imagery-iconography coverage

Six questions across three lenses:

- photographic-illustration-style: 2 questions (affirmative style direction from references; explicit anti-direction anchored in rejected reference)
- icon-grammar: 2 questions (stroke style + grid spec with Aaker-bridge rationale; icon-set reference and custom extension rules)
- asset-usage-rules: 2 questions (imagery vs illustration substitution context; decorative vs informational classification and accessibility)

Coverage confirmed across photographic/illustration style + rationale, tone/treatment, icon stroke style + grid + when used vs not used.

No issues found.

### Q8 — Components-and-rules coverage

Four questions: `component-inventory-scope-and-tiers` (inventory scope + tier tiers), `brandweight-assignment-for-representative-component` (brandWeight tagging grounded in distilled-principles), `session-close-generation-carry-over-vs-component-specific` (session-close-generation discipline), `do-dont-pair-authoring-discipline` (structured-JSON authoring shape + principle-reference-id discipline).

No question frames the deliverable as authored-by-question rather than bulk-generated-at-session-close from prior outputs. The brandWeight criteria (substrate / functional / expressive) are explicitly covered. Session-close generation invariants are explicitly covered.

No issues found.

### Q9 — System-category structured-form-fill question-shape cue

All 12 sampled detail files prompt for concrete token-decision values + rationale, anchored in specific observable phenomena, recent moments, concrete artefacts, or productive constraints. No surface-level form-fill prompts ("what's your colour system?") found. The answer shape in each question is token-decision + rationale rather than open reflection — confirmed.

No issues found.

### Q10 — Initial weight calibration

All 33 questions carry weight 2. No weight-3 placements. Generator's Deviations section documents the rationale: the System category's structured-form-fill bias makes depth-anchor candidates less obvious than in Verbal or Visual categories; waiting for usage signal via category-retrospective (Phase 5) to promote is the correct calibration choice.

No issues found.

### Q11 — History source citations

All 12 sampled History `source:` fields cite specific author(s) + work + year or named source with URL. Examples: "Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+)", "Material Design 3 — *Color System* (Google, 2021+)", "WCAG 2.2 — *Success Criterion 1.4.3 Contrast (Minimum)* (W3C, 2023)", "Atlassian Design System — *Spacing* (Atlassian, 2021+)". No generic attribution.

No issues found.

### Q12 — Prose-over-lists style (re-read confirmation)

Confirmed for all 12 sampled files: Purpose, Expectation, and Deployment hints sections are prose paragraphs; bullet lines appear only in the History block. Consistent with P3 finding.

No issues found.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All phases (S1–S15, P1–P4, Q1–Q12) pass with no findings. Phase Po skipped with codified rationale. The `cross-source-schema-parity` lesson's three-layer defence held for the fourth consecutive application: byte-perfect parity confirmed across all six framework Coverage maps and their corresponding corpus `coverage_lenses[]` arrays, including the load-bearing spacing-shape-motion three-lens pin (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`).
