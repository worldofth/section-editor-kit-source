# Evaluator Result: disc-2-4

## Phase 1: Mechanical Checks

**Status**: not-applicable

`validations: []` — no mechanical checks defined for this task.

---

## Phase S: Structural Verification

**Status**: pass

### Directory existence

`.frameworks/discovery/templates/frameworks/` contains 13 files:

```
archetypes.md
cx-journey.md
dharma.md
dunford-positioning.md
empathy-map.md
golden-circle.md
ideal-client.md
ikigai.md
jobs-to-be-done.md
storybrand.md
three-word-brief-voice.md
three-word-brief.md
value-proposition.md
```

Count: 13. Matches expected (4 Category 1 + 3 Category 2 + 3 Category 3 + 3 Category 4).

`.frameworks/discovery/templates/questions/` contains 13 subdirectories:

```
archetypes/
cx-journey/
dharma/
dunford-positioning/
empathy-map/
golden-circle/
ideal-client/
ikigai/
jobs-to-be-done/
storybrand/
three-word-brief/
three-word-brief-voice/
value-proposition/
```

Count: 13. Pass.

### Per-framework file counts

**storybrand**: `total_questions: 8` in index.yaml. Directory contains 8 `.md` files (excluding index.yaml):
`what-does-your-customer-want-most.md`, `what-barrier-stands-between-your-customer-and-what-they-want.md`, `what-makes-this-problem-bigger-than-just-a-practical-inconvenience.md`, `how-do-you-show-your-customer-you-understand-their-situation.md`, `what-simple-steps-does-the-customer-take-to-engage-with-you.md`, `what-are-you-directly-asking-your-customer-to-do.md`, `what-does-the-customer-risk-by-not-acting.md`, `what-does-life-look-like-for-the-customer-after-they-succeed.md`. Count matches. Within 7-10 range. Pass.

**value-proposition**: `total_questions: 7` in index.yaml. Directory contains 7 `.md` files (excluding index.yaml):
`what-tasks-is-the-customer-trying-to-get-done.md`, `what-frustrates-or-blocks-the-customer-before-during-or-after.md`, `what-outcomes-would-make-the-customer-consider-the-job-well-done.md`, `what-do-you-actually-offer-that-helps-customers-get-their-job-done.md`, `how-does-your-offering-address-the-specific-pains-you-named.md`, `how-does-your-offering-produce-the-gains-the-customer-wants.md`, `where-does-the-fit-hold-and-where-does-it-break-down.md`. Count matches. Within 6-10 range. Pass.

**three-word-brief-voice**: `total_questions: 5` in index.yaml. Directory contains 5 `.md` files (excluding index.yaml):
`where-does-your-brand-sit-on-the-four-tone-dimensions.md`, `what-three-words-describe-how-this-brand-sounds-in-writing.md`, `what-does-each-voice-word-mean-in-practice.md`, `how-would-you-recognise-the-voice-in-a-piece-of-writing.md`, `where-does-the-voice-show-up-most-and-least-consistently.md`. Count matches. Within 4-7 range. Pass.

### Scope containment

`git status` and `git diff --stat HEAD` output:

```
On branch main
Changes not staged for commit:
    modified:   .context/praxis/specs/discovery-framework/tasks/disc-2-4/handoffs/index.yaml

Untracked files:
    .context/praxis/specs/discovery-framework/tasks/disc-2-4/handoffs/generator-result-1.md
    .context/praxis/specs/discovery-framework/tasks/disc-2-4/handoffs/process-reflection-generator.md
    .frameworks/discovery/templates/frameworks/storybrand.md
    .frameworks/discovery/templates/frameworks/three-word-brief-voice.md
    .frameworks/discovery/templates/frameworks/value-proposition.md
    .frameworks/discovery/templates/questions/storybrand/
    .frameworks/discovery/templates/questions/three-word-brief-voice/
    .frameworks/discovery/templates/questions/value-proposition/
```

All touched paths are within the allowed set. No Category 1, 2, or 3 question files modified. No source code in the diff. No `.context/discovery/` writes. No `.frameworks/discovery/routes.md` update. No Phase 1 deliverable modifications.

`three-word-brief-voice.md` is present and `three-word-brief-voice/` directory is present. The generator did not collapse, rename, or retire three-word-brief-voice. Pass.

---

## Phase P: Pattern-Parity

**Status**: pass

### Canonical reference review

All three prior-category reference files (`ikigai`, `dunford-positioning`, `empathy-map`) share an identical top-level field structure in the same order:

```yaml
total_questions: <n>
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: <id>
framework_category: <category>
coverage_lenses:
  - <lens-1>
  ...

questions:
  - id: <id>
    weight: 2
    lens: <lens>
    status: active
    summary: "<text>"
    file: <filename>.md
```

No pre-existing divergence between the three reference frameworks. The consistent canonical shape is used as the parity baseline.

### Category 4 index.yaml parity

All three Category 4 index.yaml files match the canonical shape exactly:

- **Top-level field order**: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` — matches canonical in the same order. Pass.
- **weight_scale literal**: All three use `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`. Exact match. Pass.
- **Entry field order**: `id`, `weight`, `lens`, `status`, `summary`, `file` — matches canonical in all 20 entries. Pass.
- **`framework_category: messaging`**: storybrand ✓, value-proposition ✓, three-word-brief-voice ✓. Pass.
- **Lens values vs. coverage_lenses**: All entry `lens` values appear in the respective framework's `coverage_lenses` array. Verified per-framework (see Phase A Pass 2). Pass.
- **All `file:` values point to existing `.md` files**: Confirmed by directory listing. Pass.
- **All entries**: `weight: 2`, `status: active`. Pass.

### Detail-file structural parity

`rg -l "^## Purpose$"` against all three Category 4 question directories: 20 files matched — all 20 detail files contain `## Purpose`. Pass.

`rg -l "^## Expectation$"` against all three Category 4 question directories: 20 files matched — all 20 detail files contain `## Expectation`. Pass.

`rg -l "^## History$"` against all three Category 4 question directories: 20 files matched — all 20 detail files contain `## History`. Pass.

`rg -l "^---$"` against all three Category 4 question directories: exit code 1, zero matches. No YAML frontmatter. Pass.

### Framework-definition structural parity

All three framework definition files contain: `## Purpose`, `## Coverage map`, `## Primary sources`, `## Facilitator notes`. Sections present in all three. Pass.

Coverage map bullet lists match `coverage_lenses` arrays exactly:

- `storybrand.md` coverage map bullets: `character`, `problem`, `guide`, `plan`, `call-to-action`, `avoiding-failure`, `achieving-success` — matches index.yaml `coverage_lenses`. Pass.
- `value-proposition.md` coverage map bullets: `customer-jobs`, `customer-pains`, `customer-gains`, `products-services`, `pain-relievers`, `gain-creators` — matches index.yaml `coverage_lenses`. Pass.
- `three-word-brief-voice.md` coverage map bullets: `tone-dimensions`, `voice-words`, `application-in-practice` — matches index.yaml `coverage_lenses`. Pass.

---

## Phase Po: Portability Grep

**Status**: pass

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/ .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/value-proposition.md .frameworks/discovery/templates/frameworks/three-word-brief-voice.md
```

Exit code 1. Zero matches. All Category 4 content is portability-clean.

---

## Phase C: Source-Citation Spot-Check

**Status**: pass

### Source line presence

The `rg -L "source:"` check confirmed all 20 detail files contain a `- source:` line in the `## History` section. No files missing source citation.

### Spot-check citations: storybrand (3 files)

**`what-does-your-customer-want-most.md`** — `source: Donald Miller — "Building a StoryBrand: Clarify Your Message So Customers Will Listen" (2017, HarperCollins Leadership), Chapter 4 on the character element`. Author named (Donald Miller), work named with full title, publisher, year, chapter-level reference. Plausible and accurate — Chapter 4 covers the character element in the SB7 framework. Pass.

**`what-does-the-customer-risk-by-not-acting.md`** — `source: Donald Miller — "Building a StoryBrand..." (2017), Chapter 9 on the avoiding-failure element; Miller's "pinch of salt" framing for fear-based motivation`. Specific chapter reference with named conceptual content ("pinch of salt" framing). Plausible. Pass.

**`what-are-you-directly-asking-your-customer-to-do.md`** — dual citation: `Donald Miller — "Building a StoryBrand" (2017), Chapter 8 on the call-to-action element` plus `Donald Miller and Dr. J.J. Peterson — "Marketing Made Simple" (2020, HarperCollins Leadership), Chapter 1`. Both authors named, both works named, chapter-level references. The transitional CTA content in "Marketing Made Simple" Chapter 1 is plausible given that book's scope. Pass.

### Spot-check citations: value-proposition (3 files)

**`what-tasks-is-the-customer-trying-to-get-done.md`** — `source: Alex Osterwalder, Yves Pigneur, Greg Bernarda, Alan Smith — "Value Proposition Design: How to Create Products and Services Customers Want" (2014, Wiley), Chapter 1 (the Customer Profile section), specifically the jobs-to-be-done component; Osterwalder et al.'s three-type job taxonomy (functional, social, emotional)`. All four authors named, full title, publisher, year, chapter, specific section. Plausible and accurate — the three-type job taxonomy is the central structure of Chapter 1's Customer Profile in "Value Proposition Design". Pass.

**`where-does-the-fit-hold-and-where-does-it-break-down.md`** — `source: ...Osterwalder et al. (2014), Chapter 3 on fit; Osterwalder et al.'s fit framework — problem-solution fit, product-market fit, and business model fit`. Chapter 3 of "Value Proposition Design" specifically addresses fit stages. Plausible and accurate. Pass.

**`how-does-your-offering-produce-the-gains-the-customer-wants.md`** — `source: ...Chapter 2 (the Value Map section), the gain creators component`. Chapter 2 of "Value Proposition Design" covers the Value Map. Plausible. Pass.

### Spot-check citations: three-word-brief-voice (3 files)

**`where-does-your-brand-sit-on-the-four-tone-dimensions.md`** — `source: Kate Moran — "The Four Dimensions of Tone of Voice" (Nielsen Norman Group, July 17, 2016; nngroup.com/articles/tone-of-voice-dimensions/)`. Author named (Kate Moran), full article title, publisher (Nielsen Norman Group), date, and URL. Plausible and specific — this is the appropriate primary source for the four-dimension tone framework. Pass.

**`what-three-words-describe-how-this-brand-sounds-in-writing.md`** — `source: Ann Handley — "Everybody Writes: Your Go-To Guide to Creating Ridiculously Good Content" (2014, Wiley)`. Author named, full title, year, publisher. Handley's voice-adjective practice is documented in "Everybody Writes". Plausible. Pass.

**`how-would-you-recognise-the-voice-in-a-piece-of-writing.md`** — dual citation: Handley "Everybody Writes" (2014) for the label-off consistency test, and Kate Moran NN/g (2016) for tone-reproducibility principle. Both authors named, both works named. Plausible — the label-off test framing is attributed to Handley's voice practice. Pass.

No implausible citations observed (e.g., no three-word-brief-voice question cited to Neumeier's "Zag"). No shaky citations in any of the 9 spot-checks.

### Generic-attribution grep

```
cd /data/projects/wp-component-editor/ && rg -i "StoryBrand framework\b|value-?proposition canvas literature|tone-?of-?voice best practices|brand voice literature|common .+ practice|general .+ messaging" [all Category 4 paths]
```

Exit code 1. Zero matches. No generic-attribution language in any file. Pass.

No instance of "StoryBrand literature," "canvas literature," "tone-of-voice best practices," or similar. Every claim in Purpose, History, and framework definition prose traces to a named author and named work. Pass.

---

## Phase A: Two-Pass Acceptance Audit

**Status**: pass

### Pass 1 — Handoff substantiveness

**Acceptance Reasoning section**: Present and substantive, not boilerplate.

**Framework-by-framework lens coverage mapping**:
- storybrand: all seven SB7 elements named individually with the question ID(s) addressing each. Character (1 Q), problem (2 Q with justification for the dual-question design), guide (1 Q), plan (1 Q), call-to-action (1 Q), avoiding-failure (1 Q), achieving-success (1 Q). Explicit.
- value-proposition: all six canvas lenses named with question IDs. customer-jobs (1 Q), customer-pains (1 Q), customer-gains (1 Q), products-services (1 Q), pain-relievers (2 Q with explicit justification for the fit-audit question's lens assignment), gain-creators (1 Q). Explicit.
- three-word-brief-voice: all three lenses named with question IDs. tone-dimensions (1 Q), voice-words (2 Q), application-in-practice (2 Q). Explicit.

**Schema-parity claim**: The handoff explicitly claims parity with Categories 1, 2, AND 3. Direct quote: "Parity with Categories 1, 2, and 3 confirmed: All three Category 4 index.yaml files use the same top-level field set... as ikigai (Category 1), dunford-positioning (Category 2), and empathy-map (Category 3)." Four-way parity claim present and explicit. Pass.

**Framework-Count Recommendation section** — sub-part audit:

Section heading `## Framework-Count Recommendation` present. Pass.

**Research summary**: Present. Cites evidence by name: Neumeier "Zag" (positioning-only, no voice), Handley "Everybody Writes" (straddling both), Moran NN/g (strictly voice, no positioning). Identifies the specific Handley citation overlap between Category 2 and Category 4. Traces claims to re-reading of actual three-word-brief files rather than assumption. Not opinion without citations. Pass.

**Three options with impact**: Present. Options named A, B, and C. Each contains concrete corpus impact (file changes, directory changes, registry count changes) and explicit arguments-for and arguments-against. Not boilerplate. Pass.

**Recommendation**: Present and unambiguous — Option B (merge into 12 frameworks). Reasoning tied to the research evidence (thin primary-source base, Handley's treatment of the practice as non-distinct, confusability problem with near-identical names). Not "either option works." Pass.

**Implementation notes**: Present. Per-option, specific file-level remediation actions named for each of A, B, and C. Option B names specific index.yaml edits, specific file moves, specific directory deletions, specific framework-definition prose extensions. Not vague. Pass.

### Pass 2 — Independent verification

**total_questions consistency**: Independently confirmed:
- storybrand: index.yaml `total_questions: 8`, 8 entries in `questions:` array, 8 `.md` files in directory. Consistent.
- value-proposition: index.yaml `total_questions: 7`, 7 entries, 7 `.md` files. Consistent.
- three-word-brief-voice: index.yaml `total_questions: 5`, 5 entries, 5 `.md` files. Consistent.

**Every lens has at least one question** (confirmed via `rg "lens: {lens-id}"` per framework):

storybrand: character ✓ (1), problem ✓ (2), guide ✓ (1), plan ✓ (1), call-to-action ✓ (1), avoiding-failure ✓ (1), achieving-success ✓ (1). Zero empty lenses. Pass.

value-proposition: customer-jobs ✓ (1), customer-pains ✓ (1), customer-gains ✓ (1), products-services ✓ (1), pain-relievers ✓ (2), gain-creators ✓ (1). Zero empty lenses. Pass.

three-word-brief-voice: tone-dimensions ✓ (1), voice-words ✓ (2), application-in-practice ✓ (2). Zero empty lenses. Pass.

**Schema-parity cross-check** (storybrand index.yaml vs. ikigai, dunford-positioning, empathy-map):

Top-level field set identical. Entry field set identical. `weight_scale` literal string identical. `framework_category: messaging` consistent with the per-category value pattern (`identity`, `positioning`, `audience` in prior categories). Pass.

**Framework-Count Recommendation research summary vs. file evidence**:

The recommendation claims the two practices are "distinct but adjacent" with the voice variant having a thin primary-source base and no standalone named practice tradition. Independently reviewed:

- Three-word-brief (Category 2) questions: character, decision-filter, and brand-behaviour territory. The `does-this-decision-feel-like-us.md` file asks about a content publishing decision but frames it as a *character check* ("does this feel like us?"), not a voice/editorial check. The words in three-word-brief questions are identity words (what the brand IS, what it would not do). No question asks how the brand sounds in writing.

- Three-word-brief-voice (Category 4) questions: exclusively about editorial register, writing style, and tonal position. `what-three-words-describe-how-this-brand-sounds-in-writing.md` explicitly draws the distinction between "writing-style adjectives" and "brand-identity words." The questions probe tonal axes, editorial consistency, and voice-in-writing recognition, none of which appear in the Category 2 questions.

The two question sets are genuinely different in scope and emphasis. The recommendation's claim that they are "distinct but adjacent" is accurate — distinct in what they probe, adjacent in that the same Handley practice appears in both. The "no standalone named practice" observation is also accurate: the "three-word brief (voice)" framing combines Moran and Handley rather than deriving from a single named framework. No contradiction between the recommendation and the file evidence. Pass.

---

## Phase Q: Qualitative Review

**Status**: pass

### Question quality

All 20 questions are open, non-leading, and non-double-barreled. Reviewed representative samples:

- "What does your customer want most?" — open, non-leading.
- "What tasks, activities, or goals is the customer trying to accomplish — and why do those tasks matter to them socially or emotionally?" — technically two-part, but the second clause is an elaboration of the first ("and why"), not a second independent question. Acceptable practice in discovery facilitation context. Not a double-barrel finding.
- "Where does your brand sit on the four tone dimensions?" — open, not assumption-laden.
- "Where does the fit hold and where does it break down?" — open, not leading.

No assumption-laden questions found. No leading questions found.

### Purpose / Expectation coherence

Both sections are substantive in every detail file reviewed. Purpose sections ground the question in the primary source and explain the theoretical basis. Expectation sections describe what a good answer looks like, including explicit examples of both adequate and inadequate responses. Neither is a one-liner or a question-restatement. Consistent quality across all files spot-checked.

### storybrand element coverage (seven SB7 elements)

All seven covered. The character element (`what-does-your-customer-want-most.md`) explicitly frames the customer in the hero-seat: "a brand that has not clearly identified what the customer wants cannot place the customer in the hero-seat." The guide element (`how-do-you-show-your-customer-you-understand-their-situation.md`) explicitly states the guide-not-hero positioning: "customers are not looking for another hero — they already occupy the hero-seat." No question treats the brand as hero. Pass.

### value-proposition canvas-fit awareness

The fit question (`where-does-the-fit-hold-and-where-does-it-break-down.md`) probes fit explicitly across both sides of the canvas. From the Purpose: "the test that the canvas ultimately exists to run — not whether both sides have been documented, but whether the Value Map's relief and creation mechanisms actually meet the Customer Profile's most significant pains and gains." The question directly addresses the canvas's central test. Pass.

### three-word-brief-voice distinctness from three-word-brief

Based on independent file review, the two question sets are genuinely different:

- Category 2 three-word-brief questions: "What three words honestly describe this brand when it is at its best?" (character), "Would you object if a competitor claimed these words?" (differentiation), "What are you explicitly not?" (exclusion), "Would you have approved [a decision] under the three-word filter?" (decision application). All probe identity and decision-filtering.

- Category 4 three-word-brief-voice questions: "What three words best describe how this brand sounds when it writes?" (editorial character), "Where does your brand sit on the four tone dimensions?" (tonal diagnosis), "How would you recognise the voice in a piece of writing?" (fingerprint identification). All probe editorial register and writing style.

A voice question could not plausibly substitute for a character question in a session, and vice versa. The distinctness is real, supporting the recommendation's evidence base without undermining it. The recommendation's framing — "distinct but adjacent, sharing one primary source" — is accurate.

### Weight uniformity

All 20 entries carry `weight: 2`. Pass.

### Filename conventions

All 20 question filenames are question-oriented kebab-case: they describe what the question asks (e.g., `what-does-your-customer-want-most.md`, `where-does-the-fit-hold-and-where-does-it-break-down.md`, `how-would-you-recognise-the-voice-in-a-piece-of-writing.md`). None are element-name files (`character.md`, `pain-relievers.md`). Consistent with the disc-2-2 lesson convention and with all 65 predecessor files. Pass.

---

## Summary of Findings

No findings. All phases pass.

| Phase | Status | Notes |
|-------|--------|-------|
| Phase 1 Mechanical | not-applicable | validations: [] |
| Phase S Structural | pass | 13 framework files, 13 question dirs, file counts match, scope contained |
| Phase P Pattern-Parity | pass | Four-way schema parity confirmed |
| Phase Po Portability | pass | Zero matches |
| Phase C Source-Citation | pass | 9 spot-checks clean, zero generic-attribution hits |
| Phase A Two-Pass Audit | pass | Handoff substantive, Framework-Count Recommendation complete |
| Phase Q Qualitative | pass | Question quality high, SB7 coverage complete, fit-audit present |

### Framework-Count Decision

The Framework-Count Recommendation section is present, has all four required sub-parts, is evidence-based, and makes an unambiguous recommendation (Option B: merge into 12 frameworks). The decision itself is queued for the disc-2-review human-decision gate as specified. This evaluator does not resolve it.

---

## Verdict

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

verdict: pass
iteration: 1
```
