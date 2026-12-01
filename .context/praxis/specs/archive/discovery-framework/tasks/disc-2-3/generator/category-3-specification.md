# Category 3 Specification — Audience & Customer

Three frameworks: ideal-client, empathy-map, cx-journey. For each, you produce an `index.yaml` with 5-10 questions drawn from primary sources, individual question detail files, and a framework-definition markdown file.

## Filesystem Layout

All paths relative to working directory (`/data/projects/wp-component-editor/`).

```
.frameworks/discovery/templates/
├── frameworks/
│   ├── ideal-client.md                 (new)
│   ├── empathy-map.md                  (new)
│   └── cx-journey.md                   (new)
│   (plus disc-2-1 and disc-2-2 files)
└── questions/
    ├── ideal-client/
    │   ├── index.yaml
    │   └── {question-id}.md × 5-10
    ├── empathy-map/
    │   ├── index.yaml
    │   └── {question-id}.md × 6-10
    └── cx-journey/
        ├── index.yaml
        └── {question-id}.md × 6-10
    (plus disc-2-1 and disc-2-2 subdirectories)
```

This task adds 3 framework-definition files, 3 `index.yaml` files, and between 16 and 30 question detail files. Count from the list, not from headings. You do not touch Category 1 or Category 2 files.

## Framework 1: ideal-client

**id**: `ideal-client`
**category**: `audience`

### Coverage map (the three lenses)

1. `psychographic-profile` — who the ideal client IS in terms of values, worldview, problems, aspirations, decision-making style. Distinct from demographic profile (age, income, job title) — psychographic is about internal character, not external category.
2. `jobs-context` — the situations, triggers, and environments in which the ideal client appears; when the subject's offering becomes relevant to them
3. `anti-client` — who the brand is explicitly NOT for. Anti-client lens makes exclusion visible, which strengthens the positive profile. A vague "anyone who needs our offering" ideal-client is thin; the anti-client lens forces specificity.

### Primary sources to pursue

- Bryan Harris — ICP-interview methodology (Growth Tools; widely published on his site and podcast; he attributes core methodology to Adrienne Barnes)
- Adrienne Barnes — "Best Buyer Personas" methodology (available through her own publications and Harris's attributed writing)
- Lincoln Murphy — "Customer Success" co-author; his ICP work emphasises success-outcome-based profiling
- Tony Ulwick — "What Customers Want" (2005) for outcome-driven psychographic segmentation
- Adele Revella — "Buyer Personas: How to Gain Insight into Your Customer's Expectations, Align your Marketing Strategies, and Win More Business" (2015)

### Target question count

5-7 questions covering all three lenses. Anti-client warrants at least one dedicated question; jobs-context warrants more exploratory questions than psychographic-profile (psychographic tends to converge once articulated; jobs-context opens situational variation).

## Framework 2: empathy-map

**id**: `empathy-map`
**category**: `audience`

### Coverage map (the six quadrants — Dave Gray's canvas)

1. `think-feel` — what the customer thinks and feels (internal, often unspoken)
2. `see` — what the customer sees in their environment (context, market, peers)
3. `hear` — what the customer hears (from friends, colleagues, authorities, media)
4. `say-and-do` — what the customer says publicly and does observably (may differ from think-feel)
5. `pains` — what hurts, frustrates, or blocks the customer (fears, obstacles, costs)
6. `gains` — what the customer hopes for, desires, or aspires to (benefits sought)

This is the canonical six-quadrant empathy-map canvas. Do not collapse or rename quadrants; they are widely recognised.

### Primary sources to pursue

- Dave Gray + Sunni Brown + James Macanufo — "Gamestorming: A Playbook for Innovators, Rulebreakers, and Changemakers" (2010) — the canonical empathy-map canvas and six-quadrant structure
- Dave Gray's own follow-up publications on the empathy-map canvas evolution (his XPLANE and Liminal Thinking work cites the canvas extensively)
- The original XPLANE empathy-map canvas (Gray's firm; cite XPLANE when the canvas itself is referenced rather than a question structure)

### Target question count

6-10 questions — one per quadrant plus 1-4 integrative questions. Every quadrant must have at least one question addressing it; the `think-feel` quadrant is distinctive (internal / unspoken) and warrants a question that specifically probes internal state rather than observable behaviour.

## Framework 3: cx-journey

**id**: `cx-journey`
**category**: `audience`

### Coverage map (the six canonical stages)

1. `awareness` — how the customer first encounters the brand or becomes conscious of the problem the brand addresses
2. `consideration` — how the customer evaluates the brand alongside alternatives, what shapes their evaluation
3. `decision` — what tips the customer from consideration to purchase; the commit point
4. `onboarding` — the first-use experience; the transition from buyer to user
5. `use` — the ongoing experience of using the brand's offering, what it feels like over time
6. `advocacy` — whether and why the customer becomes a referrer, repeat buyer, or active voice for the brand

Six stages is the canonical structure widely used across CX practice (Bodine & Manning, NN/g, Kalbach). Do not collapse stages or add sub-stages; at this v1 corpus level, the six-stage shape is the commitment.

### Primary sources to pursue

- Adam Richardson — "Using Customer Journey Maps to Improve Customer Experience" (Harvard Business Review, 15 November 2010) — one of the earliest canonical CX-journey mapping articles
- Kerry Bodine + Harley Manning — "Outside In: The Power of Putting Customers at the Center of Your Business" (2012) — Forrester-originated CX discipline
- Jim Kalbach — "Mapping Experiences: A Complete Guide to Creating Value through Journeys, Blueprints, and Diagrams" (2016; comprehensive contemporary reference)
- Kate Kaplan — Nielsen Norman Group customer-journey-mapping articles (published at nngroup.com; her series on journey-mapping templates is widely cited)

### Facilitator-notes depth directive

The user has UX/CX background. The cx-journey framework's `## Facilitator notes` section in `.frameworks/discovery/templates/frameworks/cx-journey.md` can push deeper than the other Category 3 facilitator-notes. Specifically:

- Name that subjects with CX/UX background may want to probe into service-blueprint territory (backstage actors, moments of truth, pain-point coordinates) — the seed corpus should accommodate that depth without requiring it.
- Note that the cx-journey framework's questions can pair with jobs-to-be-done questions (from Category 2) productively — a customer-journey stage often aligns with a job in JTBD terms, but they are distinct lenses.
- Note that for subjects without CX/UX background, the facilitator may want to stay at the six-stage-narrative level rather than pushing into service-blueprint depth.

This is still prose — 3-5 sentences of depth, not a treatise. The other frameworks' facilitator-notes sections stay at 1-2 paragraphs; cx-journey can use 2-3.

### Target question count

6-8 questions covering all six stages. Some stages warrant more questions than others (consideration and decision tend to produce the richest conversation; advocacy is often a single concluding question). The Expectation sections for cx-journey questions should reference the structural nature of the journey — questions asked at awareness stage surface different signal than at advocacy stage.

## File schemas

Mirror the schemas disc-2-1 and disc-2-2 produced. Before authoring, read one Category 1 and one Category 2 index.yaml and detail file to confirm shape.

### Per-framework `index.yaml`

```yaml
total_questions: {count}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: audience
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

Every seed question: `weight: 2`, `status: active`. `framework_category: audience` for all three frameworks.

### Per-question detail file

Plain markdown, no YAML frontmatter. Section headings: `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`. Same shape disc-2-1 and disc-2-2 used.

### Per-framework definition file

Sections: `## Purpose`, `## Coverage map`, optional `## Facilitator notes`, `## Primary sources`. cx-journey's Facilitator notes is the deeper-depth section noted above.

## Filename conventions

- Question IDs: kebab-case, descriptive.
- Framework IDs: kebab-case (`ideal-client`, `empathy-map`, `cx-journey`).
- Lens IDs: kebab-case (`psychographic-profile`, `think-feel`, `awareness`).
- Directory names match framework IDs.

## What you do NOT produce

- **No `.context/discovery/` files.**
- **No Category 1 / Category 2 / Category 4 content.** Category 4 (`storybrand`, `value-proposition`, `three-word-brief-voice`) is disc-2-4's responsibility.
- **No SKILL.md files.**
- **No modifications to `.frameworks/discovery/routes.md`, docs/README.md, references/communication-style.md.**
- **No modifications to disc-2-1 or disc-2-2 output.** Flag any issues in your handoff for phase 2 review; do not edit.
