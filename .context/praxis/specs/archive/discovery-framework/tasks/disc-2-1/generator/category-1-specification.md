# Category 1 Specification — Identity & Direction

This file names exactly what disc-2-1 produces: four frameworks, each with a coverage map, a seed question pool of 5-10 questions drawn from primary sources, and a framework-definition markdown file. The prompt.md names the discipline; this file names the content.

## Filesystem Layout

All paths are relative to the working directory (`/data/projects/wp-component-editor/`).

```
.frameworks/discovery/templates/
├── frameworks/
│   ├── ikigai.md
│   ├── dharma.md
│   ├── golden-circle.md
│   └── archetypes.md
└── questions/
    ├── ikigai/
    │   ├── index.yaml
    │   ├── {question-id-1}.md
    │   ├── {question-id-2}.md
    │   └── ... (5-10 files)
    ├── dharma/
    │   ├── index.yaml
    │   └── ... (5-10 files)
    ├── golden-circle/
    │   ├── index.yaml
    │   └── ... (5-10 files)
    └── archetypes/
        ├── index.yaml
        └── ... (5-10 files)
```

Four framework-definition files, four `index.yaml` files, and between 20 and 40 question detail files total (5-10 per framework × 4 frameworks). Count from the list above; do not trust any heading that names a total.

## Framework 1: ikigai

**id**: `ikigai`
**category**: `identity`

### Coverage map (the five lenses)

1. `what-you-love` — what brings aliveness, flow, or delight
2. `what-you-are-good-at` — earned competence, recognised skill, natural aptitude
3. `what-the-world-needs` — what service or contribution is called for
4. `what-you-can-be-paid-for` — what is valued enough that someone will exchange resources for it
5. `integration` — the overlap where the four circles meet; how the subject inhabits ikigai day-to-day rather than as a diagram

The four-circle Venn diagram popularised by Marc Winn (2014) covers lenses 1-4. The fifth lens (`integration`) is essential because Ken Mogi's ikigai is lived experience, not a diagram intersection — questions at this lens probe how ikigai shows up in small, daily acts rather than as a grand life purpose.

### Primary sources to pursue

- Ken Mogi — "The Little Book of Ikigai: The Essential Japanese Way to Finding Your Purpose in Life" (the five pillars: starting small, releasing yourself, harmony and sustainability, the joy of little things, being in the here and now)
- Héctor García & Francesc Miralles — "Ikigai: The Japanese Secret to a Long and Happy Life" (the Okinawan centenarian interviews, flow references drawing on Csíkszentmihályi)
- Marc Winn — the 2014 four-circle Venn-diagram post (provenance note: this is an adaptation, not original ikigai; cite Winn specifically when using the four-circle lens, not Mogi)

### Target question count

5-8 questions covering all five lenses. Every lens must have at least one question addressing it.

## Framework 2: dharma

**id**: `dharma`
**category**: `identity`

### Coverage map (the three lenses)

1. `what-you-are-here-to-do` — the sense of calling or svadharma; what work the subject feels summoned toward
2. `values-ranked` — the subject's hierarchy of values, named in the order they would sacrifice for (not the order they nominate abstractly)
3. `dharma-statement` — a short articulation of the subject's dharma as a one-sentence statement, usable for decision-making ("when I face a fork in the road, I can return to this")

### Primary sources to pursue

- Stephen Cope — "The Great Work of Your Life: A Guide for the Journey to Your True Calling" (draws on the Bhagavad Gita's svadharma teaching, applied to contemporary calling)
- Bhagavad Gita — reliable translations (Eknath Easwaran, Stephen Mitchell) for direct svadharma references; use the translation in the citation, not the original Sanskrit
- Jay Shetty — "Think Like a Monk" (the dharma-archetype exercise; note this is modern adaptation, cite Shetty)
- Values-clarification work adjacent to dharma discipline (Brené Brown's "Dare to Lead" values exercise; Russ Harris's ACT values work) — use for `values-ranked` lens where dharma-specific sources are thin

### Target question count

5-7 questions covering all three lenses. `dharma-statement` lens may have fewer questions (it is more of a culminating articulation than an exploratory lens) but must have at least one.

## Framework 3: golden-circle

**id**: `golden-circle`
**category**: `identity`

### Coverage map (the three lenses)

1. `why` — the cause, belief, or purpose that drives the subject's work (not "why we make money" — Sinek explicitly excludes this)
2. `how` — the distinctive actions or values that express the why in practice; the subject's characteristic approach
3. `what` — the products, services, or outputs the subject delivers (start-from-the-outside-in ordering is deliberate in Sinek's framing: why is hardest to articulate and easiest to skip)

### Primary sources to pursue

- Simon Sinek — "Start With Why: How Great Leaders Inspire Everyone to Take Action" (2009 book)
- Simon Sinek — "How Great Leaders Inspire Action" (2009 TED talk; widely transcribed — cite the talk title, not the URL)
- Simon Sinek — "Find Your Why: A Practical Guide for Discovering Purpose, for You and Your Team" (2017; more operational than the first book, includes worksheet questions)

### Target question count

5-8 questions covering all three lenses. The why lens warrants more questions than how or what because the framework exists to address the difficulty of articulating why.

## Framework 4: archetypes

**id**: `archetypes`
**category**: `identity`

### Coverage map (the three lenses)

1. `primary-archetype` — which of the twelve brand archetypes the subject most inhabits (Innocent, Explorer, Sage, Hero, Outlaw, Magician, Regular Guy/Everyman, Lover, Jester, Caregiver, Creator, Ruler)
2. `secondary-archetype` — the supporting archetype that shapes how the primary plays out
3. `archetype-behaviour-in-practice` — how the archetype expresses in concrete behaviour: voice, aesthetic, decisions, customer experience

### Primary sources to pursue

- Margaret Mark and Carol Pearson — "The Hero and the Outlaw: Building Extraordinary Brands Through the Power of Archetypes" (2001) — the canonical brand-archetype source; defines the twelve archetypes and their psychographic bases
- Carol Pearson — "Awakening the Heroes Within" (deeper psychology behind the archetype set)
- Carl Jung — original archetype work where directly relevant (cite Jung's specific text, not "Jungian psychology" generically)

### Target question count

5-7 questions covering all three lenses. The `archetype-behaviour-in-practice` lens is the most important for brand-discovery use — a primary-archetype name without behaviour-in-practice is decorative. Weight questions toward this lens accordingly.

## File schemas

### Per-framework `index.yaml`

Mirror `.context/praxis/lessons/index.yaml`'s shape, substituting question fields for lesson fields.

```yaml
total_questions: {count}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: identity
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  - ...

questions:
  - id: {question-id}
    weight: 2
    lens: {lens-id}
    status: active
    summary: "One-line description of what this question opens"
    file: {question-id}.md

  - id: ...
```

Notes:

- `total_questions` must match the number of question entries in the array, which must match the number of `.md` files in the directory.
- `weight_scale` is a fixed string literal, identical across every framework (do not vary per framework).
- `framework_id` and `framework_category` are new fields specific to discovery's schema (praxis's lessons-index does not have these); include them so the index is self-describing when read standalone.
- `coverage_lenses` lists the lens IDs from this framework's coverage map. It is a closed set per framework; no question's `lens` field may reference a lens not in this list.
- `questions` array entries carry `id`, `weight`, `lens`, `status`, `summary`, `file` — all five fields required. `weight: 2` is the initial value for all seed questions (repeated across source material, not emerging). `status: active` is the initial value for all seed questions.

### Per-question detail file (`{question-id}.md`)

Plain markdown, no YAML frontmatter (mirrors `.context/praxis/lessons/*.md` convention). Use these section headings:

```markdown
# {Question text as the H1}

## Purpose

One paragraph describing what lens this question opens and why it was
selected for this framework's pool. Avoid restating the question itself.

## Expectation

What a good answer surfaces — the rubric the facilitator uses to judge whether
the subject's response produced depth or stayed at surface. Written as prose
not as a checklist.

## Deployment hints

Optional section (omit if no useful hints). Note when this question lands well
(e.g., early in a session after warm-up; after the subject has articulated a
candidate answer to an adjacent question; when the subject seems to be
rehearsing a public narrative rather than reaching for something fresh).

## History

- created: {ISO date}
- source: {author} — "{work title}" ({year} where known), {chapter or page or
  section where applicable}
- weight history: [initial: 2 at created date; no prior changes]
```

Notes:

- The H1 is the question text itself. If the question is long, the H1 can carry
  a short handle and the first paragraph below gives the full text — choose based on readability.
- `source:` must name an author and a work. "Common ikigai practice" is not acceptable. "Adapted from Ken Mogi's five pillars" is acceptable if you name which pillar.
- `weight history` is an array of entries; seed questions start with one entry.

### Per-framework definition file (`{framework-id}.md`)

```markdown
# {Framework display name}

## Purpose

One or two paragraphs describing what this framework discovers — what angle on
identity & direction it opens that the other frameworks in this category do
not.

## Coverage map

A bullet list of the lens IDs from this framework's coverage map with a
one-line description of each. These lens IDs must match the `coverage_lenses`
array in the framework's `questions/{framework-id}/index.yaml`.

## Facilitator notes

Optional but usually present. Prose describing how this framework tends to
behave in session: what depths it reaches, what surface it usually stays at,
which adjacent frameworks its questions tend to recruit. If the framework has
a particular rhythm (e.g., "archetypes converges quickly once the primary
surfaces") note it here. Keep this one or two paragraphs; deep facilitator
craft belongs in future lesson files, not here.

## Primary sources

A short list of the primary sources drawn from when seeding this framework's
question pool. One line per source. The per-question `history` fields carry
the detailed citations; this section is a reading list for someone who wants
to go deeper.
```

## Weight rationale

All seed questions carry `weight: 2` (repeated). The rationale:

- Weight 1 (emerging) is reserved for novel questions added during session retrospectives when a single occurrence has surfaced.
- Weight 2 (repeated) fits seed questions: they have been asked enough across the discipline's source material to warrant a place in the pool, but they have not yet proven themselves against real discovery sessions in this framework.
- Promotion to weight 3 (established) will come from retrospective evidence: if a question reliably produces depth across multiple sessions, the retrospective promotes it.

Do not vary seed weights by some proxy for quality or authority. Keep all seeds at 2; let the retrospective-driven evolution loop do the work of differentiating them.

## Filename conventions

- Question IDs: kebab-case, descriptive enough that the ID alone suggests the question's angle (e.g., `what-makes-time-disappear` for an ikigai flow question, not `q1`).
- Framework IDs: kebab-case (`ikigai`, `dharma`, `golden-circle`, `archetypes`).
- Lens IDs: kebab-case (`what-you-love`, `primary-archetype`, `dharma-statement`).
- Directory names match the framework ID exactly.

## What you do NOT produce

- **No init-route files**. This task produces content under `.frameworks/discovery/templates/`; Phase 3's init route is what copies these into `.context/discovery/`. If you write any file under `.context/discovery/`, you have broken the phasing.
- **No SKILL.md files** for any discovery route. Those are Phase 3-7 concerns.
- **No changes to `.frameworks/discovery/routes.md`**. That file already lists all nine routes correctly.
- **No category-retrospective or review-questions logic**. You are seeding the corpus, not implementing the mutation routes.
