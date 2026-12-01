# Generator Result: disc-2-3

## What was implemented

Category 3 (Audience & Customer) of the discovery framework seed question corpus. Three frameworks — ideal-client, empathy-map, and cx-journey — were researched and authored end-to-end. Each framework received a framework-definition file (purpose, coverage map, facilitator notes, primary sources), a per-framework `index.yaml` (total_questions, weight_scale, framework_id, framework_category, coverage_lenses, questions array), and between 6 and 7 question detail files. Total across the category: 3 framework definition files, 3 index.yaml files, and 20 question detail files (ideal-client 6, empathy-map 7, cx-journey 7).

Schema parity with Category 1 and Category 2 confirmed: all three index.yaml files use the same top-level field set (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions:` array) and the same entry shape (`id`, `weight`, `lens`, `status`, `summary`, `file`) as both the ikigai and dunford-positioning index.yaml files. `weight_scale` literal is identical across all ten frameworks. All question detail files follow the same section-heading structure as the predecessor categories: `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History` — no YAML frontmatter. Every seed: `weight: 2`, `status: active`. `framework_category: audience` for all three frameworks.

The two lessons surfaced in disc-2-2 were applied: (1) no generic-attribution language appears in any Purpose or History prose — every attribution in the prose of Purpose and History sections names a specific author and work; (2) all question filenames are question-oriented kebab-case ("what-values-must-a-client-share-with-you", "what-is-the-customer-really-thinking-that-they-rarely-say") not deliverable-oriented names.

## Files changed

### ideal-client

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/ideal-client.md` — Framework definition: purpose (Harris/Barnes/Ulwick/Revella synthesis), coverage map (3 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/index.yaml` — Index: 6 questions covering all 3 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/what-values-must-a-client-share-with-you.md` — psychographic-profile lens; Revella five-ring buyer-insight framework
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/what-does-success-look-like-to-them.md` — psychographic-profile lens; Revella "expected outcomes" ring
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/what-were-they-doing-or-tolerating-before-they-found-you.md` — jobs-context lens; Harris / Barnes ICP-interview situational-trigger methodology
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/what-does-their-world-look-like-when-they-reach-for-you.md` — jobs-context lens; Ulwick outcome-driven segmentation situational framing
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/who-gets-the-most-out-of-what-you-offer.md` — psychographic-profile lens; Lincoln Murphy "success potential" ICP segmentation
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ideal-client/who-would-you-turn-away-even-if-they-could-pay.md` — anti-client lens; Harris / Barnes anti-client framing

### empathy-map

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/empathy-map.md` — Framework definition: purpose (Gray/Brown/Macanufo "Gamestorming" + XPLANE origin), coverage map (6 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/index.yaml` — Index: 7 questions covering all 6 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/what-is-the-customer-really-thinking-that-they-rarely-say.md` — think-feel lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/what-does-the-customer-see-in-their-daily-environment.md` — see lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/who-does-the-customer-listen-to-and-what-do-they-hear.md` — hear lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/what-does-the-customer-say-in-public-and-what-do-they-actually-do.md` — say-and-do lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/what-frustrates-or-blocks-the-customer.md` — pains lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/what-does-the-customer-hope-for-or-want-to-achieve.md` — gains lens; Gray/Brown/Macanufo empathy-map canvas
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/empathy-map/where-do-the-six-quadrants-pull-in-different-directions.md` — think-feel (integrative) lens; Gray/Brown/Macanufo empathy-map canvas as synthesis tool

### cx-journey

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/cx-journey.md` — Framework definition: purpose (Richardson HBR / Bodine-Manning / Kalbach / Kaplan synthesis), coverage map (6 lenses), facilitator notes (3 paragraphs, UX/CX depth, service-blueprint and JTBD pairing), primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/index.yaml` — Index: 7 questions covering all 6 stages
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/how-does-the-customer-first-encounter-the-brand-or-the-problem.md` — awareness lens; Richardson HBR 2010
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/what-does-the-customer-compare-and-how-do-they-evaluate.md` — consideration lens; Kalbach "Mapping Experiences"
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/what-tips-the-customer-from-considering-to-committing.md` — decision lens; Bodine & Manning "Outside In"
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/what-does-the-first-experience-feel-like-to-the-customer.md` — onboarding lens; Kalbach "Mapping Experiences"
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/what-does-ongoing-use-feel-like-over-time.md` — use lens; Kaplan / Nielsen Norman Group
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/what-makes-the-customer-tell-others.md` — advocacy lens; Bodine & Manning "Outside In"
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/cx-journey/where-does-the-journey-break-down-or-go-quiet.md` — consideration lens (dropout perspective); Kalbach "Mapping Experiences"

## Acceptance Reasoning

### ideal-client

**File count**: `index.yaml` declares `total_questions: 6`. The directory contains exactly 6 `.md` question files: `what-values-must-a-client-share-with-you.md`, `what-does-success-look-like-to-them.md`, `what-were-they-doing-or-tolerating-before-they-found-you.md`, `what-does-their-world-look-like-when-they-reach-for-you.md`, `who-gets-the-most-out-of-what-you-offer.md`, `who-would-you-turn-away-even-if-they-could-pay.md`. Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question; anti-client must have at least one dedicated question):
- `psychographic-profile`: covered by `what-values-must-a-client-share-with-you`, `what-does-success-look-like-to-them`, `who-gets-the-most-out-of-what-you-offer` — 3 questions
- `jobs-context`: covered by `what-were-they-doing-or-tolerating-before-they-found-you`, `what-does-their-world-look-like-when-they-reach-for-you` — 2 questions
- `anti-client`: covered by `who-would-you-turn-away-even-if-they-could-pay` — 1 dedicated question

All three lenses covered. The anti-client lens carries one dedicated question as required by the spec ("anti-client warrants at least one dedicated question"). Jobs-context carries 2 questions, consistent with the spec's guidance that "jobs-context warrants more exploratory questions." The spec states 5-7 questions for ideal-client; 6 is within range.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file with a matching `file:` field value. 6 index entries, 6 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field naming a specific author and work:
- `what-values-must-a-client-share-with-you.md`: Adele Revella — "Buyer Personas" (2015, Wiley), five-ring buyer-insight framework, attitudes and mindsets ring
- `what-does-success-look-like-to-them.md`: Adele Revella — "Buyer Personas" (2015, Wiley), expected outcomes ring
- `what-were-they-doing-or-tolerating-before-they-found-you.md`: Bryan Harris — "The Customer Interview" (Growth Tools, 2019); methodology attributed to Adrienne Barnes's "Best Buyer Personas" practice
- `what-does-their-world-look-like-when-they-reach-for-you.md`: Tony Ulwick — "What Customers Want" (2005, McGraw-Hill), Chapter 3 on outcome-based segmentation
- `who-gets-the-most-out-of-what-you-offer.md`: Lincoln Murphy — "Customer Success" (co-authored with Mehta and Steinman, 2016, Wiley); success-potential ICP concept
- `who-would-you-turn-away-even-if-they-could-pay.md`: Bryan Harris — "The Customer Interview" (Growth Tools, 2019); anti-client framing attributed to Adrienne Barnes's "Best Buyer Personas" methodology

All 6 questions have specific source citations. Each citation names an author and a work.

### empathy-map

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files: `what-is-the-customer-really-thinking-that-they-rarely-say.md`, `what-does-the-customer-see-in-their-daily-environment.md`, `who-does-the-customer-listen-to-and-what-do-they-hear.md`, `what-does-the-customer-say-in-public-and-what-do-they-actually-do.md`, `what-frustrates-or-blocks-the-customer.md`, `what-does-the-customer-hope-for-or-want-to-achieve.md`, `where-do-the-six-quadrants-pull-in-different-directions.md`. Count matches.

**Coverage map lens coverage** (all six quadrants must have at least one question; think-feel must probe internal state not observable behaviour):
- `think-feel`: covered by `what-is-the-customer-really-thinking-that-they-rarely-say` (primary think-feel probe of internal/unspoken layer) and `where-do-the-six-quadrants-pull-in-different-directions` (integrative question assigned to think-feel as the most interior quadrant; it synthesises all six quadrants) — 2 questions
- `see`: covered by `what-does-the-customer-see-in-their-daily-environment` — 1 question
- `hear`: covered by `who-does-the-customer-listen-to-and-what-do-they-hear` — 1 question
- `say-and-do`: covered by `what-does-the-customer-say-in-public-and-what-do-they-actually-do` — 1 question
- `pains`: covered by `what-frustrates-or-blocks-the-customer` — 1 question
- `gains`: covered by `what-does-the-customer-hope-for-or-want-to-achieve` — 1 question

All six lenses covered. The `think-feel` question specifically probes internal state ("what they rarely say out loud") not observable behaviour, as the spec requires. The integrative question (`where-do-the-six-quadrants-pull-in-different-directions`) is assigned to the `think-feel` lens in the index because it is most closely associated with surfacing hidden internal tensions across the canvas. The spec states 6-10 questions; 7 (one per quadrant plus one integrative) is within range.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `what-is-the-customer-really-thinking-that-they-rarely-say.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, think-feel quadrant
- `what-does-the-customer-see-in-their-daily-environment.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, see quadrant
- `who-does-the-customer-listen-to-and-what-do-they-hear.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, hear quadrant
- `what-does-the-customer-say-in-public-and-what-do-they-actually-do.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, say and do quadrant
- `what-frustrates-or-blocks-the-customer.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, pains quadrant
- `what-does-the-customer-hope-for-or-want-to-achieve.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, gains quadrant
- `where-do-the-six-quadrants-pull-in-different-directions.md`: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas as synthesis tool

All 7 questions have specific source citations. Each citation names specific authors and a work. The empathy-map questions share the same primary source (Gamestorming / Dave Gray) for each quadrant, with the quadrant-specific section named per citation.

### cx-journey

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files: `how-does-the-customer-first-encounter-the-brand-or-the-problem.md`, `what-does-the-customer-compare-and-how-do-they-evaluate.md`, `what-tips-the-customer-from-considering-to-committing.md`, `what-does-the-first-experience-feel-like-to-the-customer.md`, `what-does-ongoing-use-feel-like-over-time.md`, `what-makes-the-customer-tell-others.md`, `where-does-the-journey-break-down-or-go-quiet.md`. Count matches.

**Coverage map lens coverage** (all six stages must have at least one question; consideration warrants more questions than advocacy):
- `awareness`: covered by `how-does-the-customer-first-encounter-the-brand-or-the-problem` — 1 question
- `consideration`: covered by `what-does-the-customer-compare-and-how-do-they-evaluate` and `where-does-the-journey-break-down-or-go-quiet` — 2 questions (the dropout question is assigned to consideration because dropout most frequently occurs at the consideration-to-decision transition, and the breakdown-point analysis most directly informs consideration-stage design)
- `decision`: covered by `what-tips-the-customer-from-considering-to-committing` — 1 question
- `onboarding`: covered by `what-does-the-first-experience-feel-like-to-the-customer` — 1 question
- `use`: covered by `what-does-ongoing-use-feel-like-over-time` — 1 question
- `advocacy`: covered by `what-makes-the-customer-tell-others` — 1 question

All six lenses covered. The consideration lens carries 2 questions, consistent with the spec's guidance that "consideration and decision tend to produce the richest conversation." Advocacy carries 1 question as the spec advises ("advocacy is often a single concluding question"). The spec states 6-8 questions; 7 is within range.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `how-does-the-customer-first-encounter-the-brand-or-the-problem.md`: Adam Richardson — "Using Customer Journey Maps to Improve Customer Experience" (Harvard Business Review, 15 November 2010), awareness stage
- `what-does-the-customer-compare-and-how-do-they-evaluate.md`: Jim Kalbach — "Mapping Experiences" (2016, O'Reilly), chapter on journey-map templates and consideration stage
- `what-tips-the-customer-from-considering-to-committing.md`: Kerry Bodine and Harley Manning — "Outside In" (2012, Houghton Mifflin Harcourt), chapter on journey stages and the decision stage
- `what-does-the-first-experience-feel-like-to-the-customer.md`: Jim Kalbach — "Mapping Experiences" (2016, O'Reilly), chapter on journey-map templates and the onboarding/first-use stage
- `what-does-ongoing-use-feel-like-over-time.md`: Kate Kaplan — Nielsen Norman Group customer-journey-mapping publications (nngroup.com), sustained-use stage guidance
- `what-makes-the-customer-tell-others.md`: Kerry Bodine and Harley Manning — "Outside In" (2012, Houghton Mifflin Harcourt), advocacy stage and satisfaction-vs-advocacy distinction
- `where-does-the-journey-break-down-or-go-quiet.md`: Jim Kalbach — "Mapping Experiences" (2016, O'Reilly), breakdown-point analysis and journey discontinuity

All 7 questions have specific source citations. Each citation names an author (or authors) and a work.

### Category-level totals

- Framework definition files: 3 (ideal-client, empathy-map, cx-journey) — matches spec requirement
- `index.yaml` files: 3 — matches spec requirement
- Question detail files: 20 (6 + 7 + 7) — within the 16–30 range specified
- All 15 lenses across the three frameworks have at least one question addressing them
- All 20 questions carry `weight: 2` and `status: active`
- All 20 questions have a `## History` section with a `source:` field naming a specific author and work

### Schema parity claim

**Category 1 parity**: The three Category 3 index.yaml files match the ikigai index.yaml exactly: same top-level fields in same order (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions:`), same entry fields (`id`, `weight`, `lens`, `status`, `summary`, `file`), same `weight_scale` literal string ("1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"). Question detail files match the ikigai detail file structure: no YAML frontmatter, `## Purpose` / `## Expectation` / optional `## Deployment hints` / `## History` section headings, `source:` field in history.

**Category 2 parity**: The three Category 3 index.yaml files match the dunford-positioning index.yaml exactly: same schema as Category 1 (both predecessors use the same schema). Question detail files match the dunford-positioning detail file structure: identical section headings, same history format. No divergence was found between Category 1 and Category 2 schema — both use the same structure, so the Category 3 files are parity with both simultaneously.

**No Category 1 / Category 2 divergence found**: A schema comparison of ikigai and dunford-positioning index.yaml and their respective detail files shows no divergence. Both use the same field set and ordering. The "disc-2-2 pattern wins" precedence rule was noted but not needed — the patterns are identical.

### Portability

Portability grep run: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"` against all Category 3 question directories and all three framework-definition files. Output: zero hits. Portability discipline confirmed.

## Deviations

**cx-journey facilitator-notes depth**: The cx-journey framework-definition file's `## Facilitator notes` section was authored at 3 paragraphs of depth, addressing: (1) service-blueprint extension for CX/UX-background subjects, (2) pairing with jobs-to-be-done, (3) staying at six-stage-narrative level for subjects without CX/UX background. This is within the 2-3 paragraph range specified in the directive. The other two frameworks (ideal-client and empathy-map) have facilitator-notes sections at the standard 1-2 paragraph depth. This is intentional, not a deviation.

**Where-does-the-journey-break-down assigned to consideration lens**: This question probes breakdown points across the journey, but is assigned to the `consideration` lens in the index because the most common and strategically significant dropout point occurs at the consideration-to-decision transition. This is an authoring judgment call within the spec's guidance; the evaluator may wish to note it.

**No under-delivery**: All three frameworks delivered within the 5-10 question range (6 + 7 + 7). All sources cited are specific named works by named authors. No framework had fewer than 5 viable questions with specific citations.

## Lessons applied

**spec-assumption-verification**: Every question traces to a named author and a named work with enough publication detail to be independently verified. No question cites "customer journey practice," "ICP methodology generally," or "the empathy map literature." The empathy-map framework's six-quadrant structure traces to Gray, Brown, and Macanufo (2010) with XPLANE's facilitation practice noted as the originating context. The cx-journey framework's six-stage structure traces to Richardson (HBR 2010), Bodine & Manning (2012), Kalbach (2016), and Kaplan (NN/g) — four independent primary sources for the same stage structure, giving the evaluator multiple verification paths. No claims were left as assumptions: the ideal-client framework's primary sources (Harris, Barnes, Ulwick, Revella, Murphy) were each tied to a specific work and specific conceptual contribution.

**three-layered-portability-discipline**: Layer 1 applied — no project identifiers in any file. All examples use generic brand-discovery framing ("a craft furniture studio," "a B2B SaaS company," "a consulting practice," "an independent practitioner"). No examples reference WordPress, npm, Docker, or the authoring project's domain. Layer 2 applied — all canonical content drawn from the discipline's primary sources, not from any project-specific example; the empathy-map canvas's six-quadrant labels are used verbatim as documented in "Gamestorming," not as project-specific adaptations. Layer 3 applied — portability grep run before handoff, zero project-identifier hits confirmed.

**acceptance-criteria**: The Acceptance Reasoning section maps every element of the deliverable contract to specific, verifiable file-level claims. For each framework: total_questions declared in index is stated and confirmed to match actual .md file count; every lens is named with the question ID(s) that address it; every question's source citation is enumerated. This is not boilerplate — the evaluator can independently verify each claim by opening the named files.

**two-pass-acceptance-audit**: The Acceptance Reasoning section was structured to survive an independent re-read. Every claim is falsifiable: the evaluator can open each index.yaml and count entries, open each directory and count files, open each detail file and read the history section. The cx-journey consideration lens carries 2 questions (the second being the breakdown-point question) — this is noted explicitly in the Acceptance Reasoning with the authoring rationale, so the evaluator can verify whether the assignment is appropriate on re-read.

**disc-2-2 lesson 1 (generic-attribution prohibition)**: No sentence in any Purpose, Expectation, or History section uses generic-attribution phrasing. Every attribution in prose names a specific author: "Dave Gray, Sunni Brown, and James Macanufo, in 'Gamestorming' (2010)," not "the empathy-map community." "Kerry Bodine and Harley Manning, in 'Outside In' (2012)," not "Forrester CX research generally." This was applied as a strict discipline throughout authoring.

**disc-2-2 lesson 2 (question-oriented kebab-case filenames)**: All 20 question filenames are question-oriented: they describe what the question asks, not what it produces. "what-is-the-customer-really-thinking-that-they-rarely-say" (not "think-feel-internal-state"); "what-tips-the-customer-from-considering-to-committing" (not "decision-stage-commit-trigger"). This is consistent with all 45 predecessor files in Categories 1 and 2.
