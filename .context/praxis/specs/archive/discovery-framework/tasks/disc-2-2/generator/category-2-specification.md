# Category 2 Specification — Positioning & Differentiation

This file names exactly what disc-2-2 produces: three frameworks, each with a coverage map, a seed question pool of 5-10 questions drawn from primary sources, and a framework-definition markdown file.

## Filesystem Layout

All paths are relative to the working directory (`/data/projects/wp-component-editor/`).

```
.frameworks/discovery/templates/
├── frameworks/
│   ├── dunford-positioning.md         (new in this task)
│   ├── three-word-brief.md             (new in this task)
│   └── jobs-to-be-done.md              (new in this task)
│   (plus ikigai.md / dharma.md / golden-circle.md / archetypes.md from disc-2-1)
└── questions/
    ├── dunford-positioning/
    │   ├── index.yaml
    │   └── {question-id}.md × 5-10
    ├── three-word-brief/
    │   ├── index.yaml
    │   └── {question-id}.md × 5-10
    └── jobs-to-be-done/
        ├── index.yaml
        └── {question-id}.md × 5-10
    (plus ikigai/ / dharma/ / golden-circle/ / archetypes/ from disc-2-1)
```

This task adds: 3 framework-definition files, 3 `index.yaml` files, and between 15 and 30 question detail files. Count from the list above; do not trust headings that name totals. You do not touch the Category 1 files created by disc-2-1; they exist as shape references.

## Scoping note: three-word-brief (positioning) vs three-word-brief-voice (messaging)

The plan lists `three-word-brief` under Category 2 (Positioning & Differentiation) and `three-word-brief-voice` under Category 4 (Messaging & Communication). The distinction:

- **three-word-brief** (this task, Category 2) — brand filter words used for positioning and decision-making. "When we face a product decision, which three words are the filter?" This is positioning-scoped: what the brand stands for in the marketplace.
- **three-word-brief-voice** (disc-2-4, Category 4) — voice and tone adjectives applied to messaging and communication. "How should the brand's writing sound?" This is voice-scoped: how the brand speaks.

You author `three-word-brief` here with positioning-scoped coverage. You do NOT author `three-word-brief-voice`; that is disc-2-4's concern and its human-review gate will confirm whether the 12-vs-13 framework count stays split or collapses into one framework with two coverage lenses.

If during research you discover that the primary sources do not cleanly separate the positioning use from the voice use (some treat them as one practice), flag this as a deviation in your handoff so disc-2-4's human-review gate has the evidence. Do not unilaterally merge the two frameworks; that decision belongs to the gate.

## Framework 1: dunford-positioning

**id**: `dunford-positioning`
**category**: `positioning`

### Coverage map (the five components)

1. `competitive-alternatives` — what customers would do (or use) instead if the subject's offering did not exist; this is NOT just "competitors" — includes status quo / spreadsheets / nothing
2. `unique-attributes` — capabilities or features the subject has that the competitive alternatives demonstrably lack
3. `value` — the benefit those unique attributes deliver to customers; the "so what" of the attributes
4. `target-customers` — the best-fit customer segment for whom the value is most sharply felt (Dunford's emphasis on the narrow "best-fit" segment, not the broad TAM)
5. `market-category` — the frame of reference the subject chooses to be compared against; the category defines the mental shortcut customers use to understand the offering

### Primary sources to pursue

- April Dunford — "Obviously Awesome: How to Nail Product Positioning so Customers Get It, Buy It, Love It" (2019). Chapter 2 names the five components; Chapter 4 covers the ten-step positioning process; worksheet appendices are cited widely.
- April Dunford — "Sales Pitch: How to Craft a Story to Stand Out and Win" (2023; extends Obviously Awesome with sales-application questions).
- Dunford's public talks and blog posts — her site (aprildunford.com) hosts excerpted worksheets and summary posts; these count as primary when they are Dunford's own writing, not secondary reviews.

### Target question count

6-8 questions covering all five lenses. Target customers and competitive alternatives warrant more questions than market-category (market-category is usually a single articulation; the others are exploratory).

## Framework 2: three-word-brief

**id**: `three-word-brief`
**category**: `positioning`

### Coverage map (the two lenses)

1. `brand-filter-words` — the three words that, taken together, describe what the subject's brand IS (not what it does; not its tagline). These function as a decision filter when facing trade-offs: "does this option support our three words?"
2. `trade-offs-declared` — the things the subject is explicitly NOT (implicit in the three words chosen). Strong positioning words make specific trade-offs visible; vague words (innovative, quality, trusted) reveal no trade-off and therefore fail as filters.

### Primary sources to pursue

- Marty Neumeier — "Zag: The Number One Strategy of High-Performance Brands" (2006). Neumeier's "one word" and positioning-word practice; relevant for the trade-off-declaration lens.
- Matthew Luhn — "The Best Story Wins: How to Leverage Hollywood Storytelling in Business and Beyond" (2018). Three-word storytelling approach.
- Frank Luntz — "Words That Work: It's Not What You Say, It's What People Hear" (2007). Messaging compression discipline applicable to the filter-word lens.
- Ze Frank's public work on three-word brand articulation (if sourceable; note provenance if drawn from a talk or interview rather than a book).

### Target question count

4-7 questions covering both lenses. This framework has the thinnest primary-source base in the category — if research produces fewer than 4 viable questions, flag as under-delivery and record specifically which sources you surveyed and why they did not yield more. Do not fabricate citations to hit a target.

## Framework 3: jobs-to-be-done

**id**: `jobs-to-be-done`
**category**: `positioning`

### Coverage map (the three lenses)

1. `situation` — the concrete circumstance in which a customer "hires" the subject's offering; when does the job arise, what triggers it?
2. `motivation` — what progress the customer is trying to make in that situation; the functional, emotional, and social dimensions of the job
3. `outcome` — what the customer wants to be true after the job is done; the success criterion the customer applies, often implicitly

The canonical JTBD statement structure ("When [situation], I want to [motivation], so I can [outcome]") maps directly to these three lenses. Every seed question should push toward one of the three.

### Primary sources to pursue

- Clayton Christensen, Taddy Hall, Karen Dillon, David Duncan — "Competing Against Luck: The Story of Innovation and Customer Choice" (2016). The canonical JTBD book.
- Bob Moesta — "Demand-Side Sales 101: Stop Selling and Help Your Customers Make Progress" (2020). Moesta was Christensen's primary collaborator on JTBD method; his forces-of-progress framing is widely cited.
- Alan Klement — "When Coffee and Kale Compete" (2016). Klement's framing of "jobs are situations, not tasks" is distinctive and often cited alongside Christensen.
- Tony Ulwick — "What Customers Want: Using Outcome-Driven Innovation to Create Breakthrough Products and Services" (2005). Ulwick's Outcome-Driven Innovation is a distinct JTBD variant — cite Ulwick specifically when drawing from his outcome-metrics tradition rather than Christensen's progress-narrative tradition.

### Target question count

6-8 questions covering all three lenses. Situation and motivation lenses warrant more questions than outcome (outcome is often the articulation that emerges after situation + motivation are explored, so a single direct outcome question works; situation and motivation are exploratory and benefit from multiple angles).

## File schemas

Mirror the schemas disc-2-1 produced. Before authoring, read one Category 1 `index.yaml` and one question detail file to confirm shape. In summary (authoritative shape lives in disc-2-1's output, not in this specification):

### Per-framework `index.yaml`

```yaml
total_questions: {count}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: positioning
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

Every seed question carries `weight: 2` and `status: active`. The `framework_category` value is `positioning` for all three frameworks in this task.

### Per-question detail file

Plain markdown, no YAML frontmatter. Section headings: `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`.

```markdown
# {Question text or short handle}

## Purpose

One paragraph describing what lens this question opens and why it was
selected for this framework's pool.

## Expectation

What a good answer surfaces — the rubric the facilitator uses to judge
depth. Prose, not a checklist.

## Deployment hints

Optional. When this question lands well, what it pairs with, when to defer.

## History

- created: {ISO date}
- source: {author} — "{work title}" ({year}), {chapter or section}
- weight history: [initial: 2 at created date; no prior changes]
```

### Per-framework definition file

Sections: `## Purpose`, `## Coverage map` (bullet list of lens IDs with one-line descriptions matching the index's `coverage_lenses`), `## Facilitator notes` (optional but typical), `## Primary sources`.

## Weight rationale

All seed questions carry `weight: 2`. See disc-2-1's category-1-specification for the full reasoning; the discipline is unchanged.

## Filename conventions

- Question IDs: kebab-case, descriptive (e.g., `what-would-customers-do-without-us` for a competitive-alternatives question, not `q1`).
- Framework IDs: kebab-case (`dunford-positioning`, `three-word-brief`, `jobs-to-be-done`).
- Lens IDs: kebab-case (`competitive-alternatives`, `brand-filter-words`, `situation`).
- Directory names match the framework ID exactly.

## What you do NOT produce

- **No files under `.context/discovery/`**. Phase 3's init route owns that tree.
- **No Category 1 / Category 3 / Category 4 content**. Category 1 is disc-2-1 (done); Category 3 is disc-2-3; Category 4 is disc-2-4.
- **No `three-word-brief-voice` framework**. Deferred to disc-2-4's human-review gate.
- **No SKILL.md files**. Later phases.
- **No modifications to `.frameworks/discovery/routes.md`, docs/README.md, or references/communication-style.md**.
- **No modifications to Category 1 files**. If you would improve something you see in Category 1 output, flag it in your handoff for the phase 2 review; do not edit.
