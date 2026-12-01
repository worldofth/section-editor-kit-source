# Category 4 Specification — Messaging & Communication

Three frameworks: storybrand, value-proposition, three-word-brief-voice. This task also produces a **Framework-Count Recommendation** as a dedicated handoff section, informing the phase 2 review's 12-vs-13 decision gate.

## Filesystem Layout

All paths relative to working directory (`/data/projects/wp-component-editor/`).

```
.frameworks/discovery/templates/
├── frameworks/
│   ├── storybrand.md                    (new)
│   ├── value-proposition.md             (new)
│   └── three-word-brief-voice.md        (new)
│   (plus disc-2-1, disc-2-2, disc-2-3 files — ten existing)
└── questions/
    ├── storybrand/
    │   ├── index.yaml
    │   └── {question-id}.md × 7-10
    ├── value-proposition/
    │   ├── index.yaml
    │   └── {question-id}.md × 6-10
    └── three-word-brief-voice/
        ├── index.yaml
        └── {question-id}.md × 4-7
    (plus disc-2-1, disc-2-2, disc-2-3 subdirectories — ten existing)
```

This task adds 3 framework-definition files, 3 `index.yaml` files, and between 17 and 27 question detail files. Count from the list; do not trust headings. You do not touch prior-category files.

## Framework 1: storybrand

**id**: `storybrand`
**category**: `messaging`

### Coverage map (the seven elements — Miller's SB7)

1. `character` — the customer (StoryBrand puts the customer in the hero seat, not the brand)
2. `problem` — the problem the character faces, with three layers: external, internal, philosophical
3. `guide` — the brand as guide (not hero); expresses empathy + authority
4. `plan` — a clear plan the guide offers the character to solve the problem
5. `call-to-action` — a direct call that commits the character to action (transactional vs transitional)
6. `avoiding-failure` — what the character avoids by engaging; the stakes of inaction
7. `achieving-success` — what the character achieves by engaging; the aspirational outcome

Miller's framing is that every element is visible in the brand's messaging; discovery questions probe each element to produce source material for that messaging.

### Primary sources to pursue

- Donald Miller — "Building a StoryBrand: Clarify Your Message So Customers Will Listen" (2017). The canonical SB7 book.
- Donald Miller — "Marketing Made Simple" (2020) with Dr. J.J. Peterson; operationalises the SB7 framework.
- StoryBrand worksheets and BrandScript tools (published on storybrand.com); treat as secondary attribution unless the specific question wording traces to Miller's own writing.

### Target question count

7-10 questions covering all seven elements. Every element must have at least one question; character and problem warrant more questions than the others (they are the foundational elements; the rest cascade once these two are articulated).

## Framework 2: value-proposition

**id**: `value-proposition`
**category**: `messaging`

### Coverage map (the six lenses — two sides of the canvas)

**Customer Profile side:**

1. `customer-jobs` — functional, emotional, and social jobs the customer is trying to get done
2. `customer-pains` — what frustrates, blocks, or causes risk for the customer
3. `customer-gains` — what the customer hopes for; outcomes they aspire to

**Value Map side:**

4. `products-services` — what the brand offers
5. `pain-relievers` — how the offerings alleviate specific customer pains
6. `gain-creators` — how the offerings produce specific customer gains

Fit between the two sides (every pain-reliever addressing a specific customer-pain; every gain-creator producing a specific customer-gain) is the canvas's central test. Discovery questions probe each lens; a fit-lens question is not separately required (fit emerges from the answers).

### Primary sources to pursue

- Alex Osterwalder, Yves Pigneur, Greg Bernarda, Alan Smith — "Value Proposition Design: How to Create Products and Services Customers Want" (2014). The canonical canvas source.
- Osterwalder + Pigneur — "Business Model Generation" (2010); the value-proposition thread originates here as one of nine business-model building blocks.
- Strategyzer (Osterwalder's firm) — published canvases and facilitation templates; treat as Osterwalder-authored when his name appears on the template.

### Target question count

6-10 questions covering all six lenses. Every lens must have at least one question. Customer-jobs and customer-pains tend to produce richer conversation than products-services (subjects often default to articulating what they offer, underexamining what customers actually need); weight the question count toward the Customer Profile side where signal tends to be thinner in untrained discovery.

## Framework 3: three-word-brief-voice

**id**: `three-word-brief-voice`
**category**: `messaging`

### Coverage map (the three lenses)

1. `tone-dimensions` — where the brand falls on tone-of-voice dimensions; NN/g's four dimensions (funny vs serious, formal vs casual, respectful vs irreverent, enthusiastic vs matter-of-fact) provide an established structural frame
2. `voice-words` — the three words that describe how the brand sounds (as distinct from three-word-brief's three words describing what the brand IS). Voice words are adjectives about writing/speaking style; brand-filter words are about identity and decisions.
3. `application-in-practice` — how the voice words show up in concrete writing: website copy, customer emails, product messaging, interpersonal customer service

### Primary sources to pursue

- Kate Moran — Nielsen Norman Group's tone-of-voice framework (four dimensions); NN/g article series published from 2016 onward. Search "tone-of-voice" on nngroup.com.
- Ann Handley — "Everybody Writes: Your Go-To Guide to Creating Ridiculously Good Content" (2014). Chapters on brand voice.
- Stephanie Schwab / other brand-voice practitioners where sourceable.
- Note: Marty Neumeier's Zag-positioning work (cited in three-word-brief for Category 2) is NOT a primary source for voice — Neumeier's three-word practice is positioning-scoped, not voice-scoped. Do not cite Neumeier for voice-scoped questions.

### Target question count

4-7 questions covering all three lenses. This framework has the thinnest primary-source base in the category. If research produces fewer than 4 viable questions with specific citations, flag as under-delivery — this is strong evidence for the Framework-Count Recommendation that leans toward collapsing three-word-brief-voice into three-word-brief as a voice-scoped lens.

## Framework-Count Recommendation (handoff section specification)

Your handoff must include a dedicated `## Framework-Count Recommendation` section (separate from `## Deviations` and `## Lessons applied`). This section's purpose is to give the phase 2 review and human-decision gate enough evidence to lock the 12-vs-13 framework count.

The section must have four sub-parts:

### 1. Research summary

Summarise what your research surfaced about three-word-brief (positioning, Category 2) vs three-word-brief-voice (voice, Category 4):

- Do the primary sources treat them as distinct practices, overlapping practices, or one practice applied two ways?
- Are there canonical authors who write about both (so they are clearly distinguished)?
- Are there canonical authors who write about one but not the other (so one is clearly primary and the other is derivative)?
- What does the three-word-brief's Category 2 output (the files disc-2-2 authored) suggest about whether voice is already covered or genuinely separate?

Cite evidence. This is the most important part of the recommendation.

### 2. Three options with impact

Enumerate the three options and their concrete corpus impacts:

**Option A — Keep 13 frameworks (three-word-brief and three-word-brief-voice distinct)**
- Corpus impact: both frameworks stay; total framework count in the spec updates from 12 to 13; Phase 3's init route's framework registry lists both.
- Argument for: sources treat them distinctly; users might want voice-specific discovery independent of positioning-specific.
- Argument against: thin primary-source base for voice variant; users confused by two frameworks with similar names.

**Option B — Merge into 12 frameworks (three-word-brief with two coverage lenses: brand-filter and voice)**
- Corpus impact: three-word-brief-voice's questions migrate into three-word-brief as voice-scoped lens; three-word-brief-voice/ directory deleted; three-word-brief's index.yaml gains new `voice-words`, `tone-dimensions`, `application-in-practice` lenses or equivalent.
- Argument for: closer to most primary sources' framing (one practice, two applications); simpler framework count.
- Argument against: three-word-brief's coverage map gets heavier; two different practices conflated.

**Option C — Retire three-word-brief-voice (12 frameworks, voice handled elsewhere)**
- Corpus impact: three-word-brief-voice/ directory deleted without migration; voice discovery deferred to storybrand's emerging implications or left to the human subject's initiative.
- Argument for: simplest surface; storybrand's character+problem work reveals voice naturally.
- Argument against: loses dedicated voice work; subjects wanting brand-voice articulation have no dedicated flow.

### 3. Your recommendation

State your recommendation unambiguously and give your reasoning. Tie it back to the research summary and to what your hands-on authoring experience revealed about whether three-word-brief-voice's content meaningfully differs from three-word-brief's content and from storybrand's content.

The recommendation is advisory. The human-decision gate in disc-2-review locks the decision. But your recommendation should be considered — not "Option B seems fine", but "Option B is the right choice because [specific evidence]".

### 4. Implementation notes (conditional on human-decision gate outcome)

For each option, name the specific remediation actions that disc-2-review's review-fix step would take:

- Option A: update the spec's framework count from 12 to 13; Phase 3's init scaffold adds three-word-brief-voice to the registry.
- Option B: rename or consolidate directories, migrate questions, update index.yamls, delete three-word-brief-voice files, extend three-word-brief's coverage_lenses.
- Option C: delete three-word-brief-voice files; no migration.

These notes help the review-fix step scope the remediation precisely rather than re-discovering it.

## File schemas

Mirror schemas disc-2-1, disc-2-2, disc-2-3 produced. Before authoring, read one index.yaml from each category and confirm the consistent shape.

### Per-framework `index.yaml`

```yaml
total_questions: {count}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: messaging
coverage_lenses:
  - {lens-id-1}
  - ...

questions:
  - id: {question-id}
    weight: 2
    lens: {lens-id}
    status: active
    summary: "One-line description"
    file: {question-id}.md

  - id: ...
```

Every seed: `weight: 2`, `status: active`. `framework_category: messaging` for all three Category 4 frameworks.

### Per-question detail file

Plain markdown, no YAML frontmatter. Section headings: `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`.

### Per-framework definition file

Sections: `## Purpose`, `## Coverage map`, optional `## Facilitator notes`, `## Primary sources`.

## Filename conventions

- Question IDs: kebab-case, descriptive.
- Framework IDs: kebab-case (`storybrand`, `value-proposition`, `three-word-brief-voice`).
- Lens IDs: kebab-case (`character`, `customer-jobs`, `tone-dimensions`).
- Directory names match framework IDs.

## What you do NOT produce

- **No `.context/discovery/` files.**
- **No Category 1 / 2 / 3 modifications.** If issues are found in their output, flag in handoff for phase 2 review.
- **No SKILL.md files, no Phase 1 deliverable modifications, no `.frameworks/discovery/routes.md` updates.**
- **Do not conditionalise your output based on which framework-count option you recommend.** You produce all three Category 4 frameworks as if distinct. Any collapsing, renaming, or retiring is the review-fix step's responsibility after the human-decision gate.
