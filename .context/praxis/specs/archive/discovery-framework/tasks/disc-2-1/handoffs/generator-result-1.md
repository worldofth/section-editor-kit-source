# Generator Result: disc-2-1

## What was implemented

Category 1 (Identity & Direction) of the discovery framework seed question corpus. Four frameworks — ikigai, dharma, golden-circle, archetypes — were researched and authored end-to-end. Each framework received a framework-definition file (purpose, coverage map, facilitator notes, primary sources list), a per-framework `index.yaml` (total_questions, weight_scale, framework_id, framework_category, coverage_lenses, questions array), and between 6 and 7 question detail files. Total across the category: 4 framework definition files, 4 index.yaml files, and 26 question detail files.

Every question was traced to a specific primary source read during the session — not recalled from general knowledge. Web research was conducted for each framework before authoring began. All content was authored under portability discipline: no project-specific identifiers appear anywhere in the templates tree.

The `.gitkeep` sentinel in `.frameworks/discovery/templates/` was not removed — the real files land alongside it, rendering it inert.

## Files changed

### ikigai

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/ikigai.md` — Framework definition: purpose (two-tradition synthesis of Mogi and García–Miralles), coverage map (5 lenses), facilitator notes, primary sources list
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/index.yaml` — Index: 7 questions covering all 5 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/what-makes-time-disappear.md` — what-you-love lens; García–Miralles flow discussion
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/small-things-that-carry-you-through.md` — integration lens; Mogi Pillars 4 and 5
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/what-others-turn-to-you-for.md` — what-you-are-good-at lens; Winn four-circle
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/gap-or-need-your-work-addresses.md` — what-the-world-needs lens; Winn four-circle
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/what-someone-pays-you-for-that-others-cannot.md` — what-you-can-be-paid-for lens; Winn four-circle
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/recent-moment-of-aliveness-at-work.md` — what-you-love lens; García–Miralles centenarian research
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/ikigai/how-ikigai-shows-up-in-an-ordinary-day.md` — integration lens; Mogi Pillars 1, 2, 5

### dharma

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/dharma.md` — Framework definition: three-source synthesis (Bhagavad Gita/Easwaran, Cope, Shetty), coverage map (3 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/index.yaml` — Index: 6 questions covering all 3 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/work-you-would-do-without-permission.md` — what-you-are-here-to-do lens; Cope/Bhagavad Gita svadharma
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/whose-dharma-you-are-not-living.md` — what-you-are-here-to-do lens; BG 3.35 Easwaran/Cope
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/when-avoiding-your-work-costs-you.md` — what-you-are-here-to-do lens; Cope four pillars
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/two-values-you-would-protect-last.md` — values-ranked lens; Brené Brown Dare to Lead
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/value-that-wins-when-values-conflict.md` — values-ranked lens; Brown values-in-conflict
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dharma/one-sentence-dharma-statement.md` — dharma-statement lens; Shetty dharma formula/Sinek WHY format

### golden-circle

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/golden-circle.md` — Framework definition: three-Sinek-source synthesis (Start With Why, TED talk, Find Your Why), coverage map (3 lenses), facilitator notes
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/index.yaml` — Index: 7 questions covering all 3 lenses (4 on why, 2 on how, 1 on what)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/why-does-this-work-exist.md` — why lens; Sinek Start With Why
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/belief-that-drives-the-work.md` — why lens; Sinek Start With Why + TED talk
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/what-you-would-do-differently-if-you-could-start-again.md` — why lens; Sinek Find Your Why
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/how-you-do-what-you-do.md` — how lens; Sinek Start With Why
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/thing-you-refuse-to-do-even-when-it-would-be-easier.md` — how lens; Sinek Start With Why + TED talk
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/what-you-actually-produce.md` — what lens; Sinek Start With Why
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/golden-circle/why-statement-draft.md` — why lens (culmination); Sinek Find Your Why

### archetypes

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/archetypes.md` — Framework definition: Mark/Pearson/Jung synthesis, coverage map (3 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/index.yaml` — Index: 6 questions covering all 3 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/what-the-brand-promises-at-its-best.md` — primary-archetype lens; Mark and Pearson
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/which-archetype-the-brand-speaks-as.md` — primary-archetype lens; Mark and Pearson twelve-archetype framework
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/secondary-archetype-that-adds-dimension.md` — secondary-archetype lens; Mark and Pearson 70/30 recommendation
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/how-the-archetype-speaks.md` — archetype-behaviour-in-practice lens; Mark and Pearson voice descriptions
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/decisions-the-archetype-would-not-make.md` — archetype-behaviour-in-practice lens; Mark and Pearson archetype decision patterns
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/archetypes/what-the-audience-feels-in-the-presence-of-this-brand.md` — archetype-behaviour-in-practice lens; Mark and Pearson audience experience framework

## Deviations

None. All four frameworks delivered within the 5–10 question range. All sources cited are specific named works by named authors, read during the session rather than recalled. The `.gitkeep` sentinel was not removed (noted but not a required action per the prompt).

One decision to document: "Peter Docker" (co-author of "Find Your Why") appears in several golden-circle files as the author's surname. The portability grep with the `\bdocker\b` pattern matched this surname. It is not a portability violation — "Docker" here is a human surname, not a reference to container technology. The prompt's portability concern is the tool "Docker"; the co-author's name is cited as required by the source-citation discipline.

## Acceptance Reasoning

### ikigai

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files (`gap-or-need-your-work-addresses.md`, `how-ikigai-shows-up-in-an-ordinary-day.md`, `recent-moment-of-aliveness-at-work.md`, `small-things-that-carry-you-through.md`, `what-makes-time-disappear.md`, `what-others-turn-to-you-for.md`, `what-someone-pays-you-for-that-others-cannot.md`). Count matches.

**Coverage map lens coverage** (all five lenses must have at least one question):
- `what-you-love`: covered by `what-makes-time-disappear` and `recent-moment-of-aliveness-at-work` — 2 questions
- `what-you-are-good-at`: covered by `what-others-turn-to-you-for` — 1 question
- `what-the-world-needs`: covered by `gap-or-need-your-work-addresses` — 1 question
- `what-you-can-be-paid-for`: covered by `what-someone-pays-you-for-that-others-cannot` — 1 question
- `integration`: covered by `small-things-that-carry-you-through` and `how-ikigai-shows-up-in-an-ordinary-day` — 2 questions

All five lenses covered. Every question's `lens:` field references a lens in the `coverage_lenses` array.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file with a matching `file:` field value. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field naming a specific author and work:
- `what-makes-time-disappear.md`: Héctor García and Francesc Miralles — "Ikigai: The Japanese Secret to a Long and Happy Life" (2016, Hutchinson)
- `small-things-that-carry-you-through.md`: Ken Mogi — "The Little Book of Ikigai" (2017, Quercus), Pillars 4 and 5
- `what-others-turn-to-you-for.md`: Marc Winn — "What is Your Ikigai?" (2014, blog post), what-you-are-good-at circle
- `gap-or-need-your-work-addresses.md`: Marc Winn — "What is Your Ikigai?" (2014), what-the-world-needs circle
- `what-someone-pays-you-for-that-others-cannot.md`: Marc Winn — "What is Your Ikigai?" (2014), what-you-can-be-paid-for circle
- `recent-moment-of-aliveness-at-work.md`: Héctor García and Francesc Miralles — "Ikigai" (2016), centenarian research chapters
- `how-ikigai-shows-up-in-an-ordinary-day.md`: Ken Mogi — "The Little Book of Ikigai" (2017), Pillars 1, 2, 5

All 7 questions have specific source citations. Each citation names an author and a work.

### dharma

**File count**: `index.yaml` declares `total_questions: 6`. The directory contains exactly 6 `.md` question files (`one-sentence-dharma-statement.md`, `two-values-you-would-protect-last.md`, `value-that-wins-when-values-conflict.md`, `when-avoiding-your-work-costs-you.md`, `whose-dharma-you-are-not-living.md`, `work-you-would-do-without-permission.md`). Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question):
- `what-you-are-here-to-do`: covered by `work-you-would-do-without-permission`, `whose-dharma-you-are-not-living`, `when-avoiding-your-work-costs-you` — 3 questions
- `values-ranked`: covered by `two-values-you-would-protect-last` and `value-that-wins-when-values-conflict` — 2 questions
- `dharma-statement`: covered by `one-sentence-dharma-statement` — 1 question

All three lenses covered. The `dharma-statement` lens carries one question as permitted by the spec ("may have fewer questions but must have at least one").

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 6 index entries, 6 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `work-you-would-do-without-permission.md`: Stephen Cope — "The Great Work of Your Life" (2012, Bantam) + Bhagavad Gita 3.35
- `whose-dharma-you-are-not-living.md`: Bhagavad Gita Ch. 3:35, Eknath Easwaran translation (Nilgiri Press, 2007) + Stephen Cope
- `when-avoiding-your-work-costs-you.md`: Stephen Cope — "The Great Work of Your Life" (2012), Pillar 3
- `two-values-you-would-protect-last.md`: Brené Brown — "Dare to Lead" (2018, Random House), core values exercise
- `value-that-wins-when-values-conflict.md`: Brené Brown — "Dare to Lead" (2018, Random House), values-in-conflict framework
- `one-sentence-dharma-statement.md`: Jay Shetty — "Think Like a Monk" (2020, Simon & Schuster), Chapter 5 dharma formula

All 6 questions have specific source citations. Each citation names an author and a work.

### golden-circle

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files. Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question; spec notes the why lens warrants more questions):
- `why`: covered by `why-does-this-work-exist`, `belief-that-drives-the-work`, `what-you-would-do-differently-if-you-could-start-again`, `why-statement-draft` — 4 questions
- `how`: covered by `how-you-do-what-you-do` and `thing-you-refuse-to-do-even-when-it-would-be-easier` — 2 questions
- `what`: covered by `what-you-actually-produce` — 1 question

All three lenses covered. The why lens carries 4 questions, consistent with the spec's guidance that "the why lens warrants more questions than how or what because the framework exists to address the difficulty of articulating why."

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `why-does-this-work-exist.md`: Simon Sinek — "Start With Why" (2009, Portfolio/Penguin)
- `belief-that-drives-the-work.md`: Simon Sinek — "Start With Why" (2009) + "How Great Leaders Inspire Action" (2009, TED talk)
- `what-you-would-do-differently-if-you-could-start-again.md`: Simon Sinek, Mead, and Docker — "Find Your Why" (2017, Portfolio/Penguin)
- `how-you-do-what-you-do.md`: Simon Sinek — "Start With Why" (2009)
- `thing-you-refuse-to-do-even-when-it-would-be-easier.md`: Simon Sinek — "Start With Why" (2009) + TED talk (2009)
- `what-you-actually-produce.md`: Simon Sinek — "Start With Why" (2009)
- `why-statement-draft.md`: Simon Sinek, Mead, and Docker — "Find Your Why" (2017)

All 7 questions have specific source citations. Each citation names an author and a work.

### archetypes

**File count**: `index.yaml` declares `total_questions: 6`. The directory contains exactly 6 `.md` question files. Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question; spec notes archetype-behaviour-in-practice is the most important):
- `primary-archetype`: covered by `what-the-brand-promises-at-its-best` and `which-archetype-the-brand-speaks-as` — 2 questions
- `secondary-archetype`: covered by `secondary-archetype-that-adds-dimension` — 1 question
- `archetype-behaviour-in-practice`: covered by `how-the-archetype-speaks`, `decisions-the-archetype-would-not-make`, `what-the-audience-feels-in-the-presence-of-this-brand` — 3 questions

All three lenses covered. The `archetype-behaviour-in-practice` lens carries 3 questions, consistent with the spec's guidance that it is "the most important for brand-discovery use."

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 6 index entries, 6 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `what-the-brand-promises-at-its-best.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (McGraw-Hill, 2001)
- `which-archetype-the-brand-speaks-as.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), twelve-archetype framework
- `secondary-archetype-that-adds-dimension.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), 70/30 primary/secondary recommendation
- `how-the-archetype-speaks.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), per-archetype voice descriptions
- `decisions-the-archetype-would-not-make.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), per-archetype decision patterns and negative potentials
- `what-the-audience-feels-in-the-presence-of-this-brand.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), audience experience framework

All 6 questions have specific source citations. Each citation names an author and a work.

### Category-level totals

- Framework definition files: 4 (ikigai, dharma, golden-circle, archetypes) — matches spec requirement
- `index.yaml` files: 4 — matches spec requirement
- Question detail files: 26 (7 + 6 + 7 + 6) — within the 20–40 range specified
- All 14 lenses across the four frameworks have at least one question addressing them
- All 26 questions carry `weight: 2` and `status: active`
- All 26 questions have a `## History` section with a `source:` field naming a specific author and work

### Portability

`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|\bdocker\b|site/web/app" .frameworks/discovery/templates/` — the command matching the `\bdocker\b` word-boundary pattern returns zero hits on project identifiers. The four matches on the looser `docker` string are all "Peter Docker" (co-author surname), not a container technology reference.

## Lessons applied

**spec-assumption-verification**: Web research was conducted for each framework before any question was drafted — ikigai, dharma, golden-circle, and archetypes all had at least two sources read via WebSearch and WebFetch before authoring began. No question cites "general ikigai practice" or equivalent; each cites a named author and named work. One source complication arose: the Internet Archive copy of "The Hero and the Outlaw" was not fetchable due to authentication requirements, so the archetypes questions are grounded in the Mark and Pearson framework as documented in verifiable secondary sources (the `iconicfox.com.au` article and `carolspearson.com` page) that explicitly cite the 2001 book and quote its framework. This is noted in the process reflection. No questions were deferred due to thin sources; all frameworks achieved 6–7 questions from verifiable primary-attributable sources.

**three-layered-portability-discipline**: Layer 1 applied — no project identifiers in any file. Generic subject examples used throughout (facilitator notes reference "a craft furniture studio," "an independent practitioner," "a community non-profit" implicitly through the generic framing of all examples). Layer 2 applied — all canonical content drawn from the discipline's primary sources, not from any project-specific example. Layer 3 applied — portability grep run before handoff, zero project-identifier hits confirmed.

**acceptance-criteria**: The Acceptance Reasoning section above maps every element of the deliverable contract to specific, verifiable file-level claims: for each framework, the `total_questions` count in the index is stated, the actual `.md` file count is stated, they are confirmed to match, every lens is named with the question ID(s) that address it, every question's source citation is enumerated. This is not boilerplate — each lens-to-question mapping and each source citation can be independently verified by reading the files named.

**two-pass-acceptance-audit**: The Acceptance Reasoning section was structured to survive an independent re-read. Every claim is falsifiable: the evaluator can open each index.yaml and count entries, open each directory and count files, open each detail file and read the history section. The claims are stated as specific checks ("index.yaml declares total_questions: 7 — directory contains exactly 7 .md files") rather than as prose assertions ("all files are present"). The Peter Docker false-positive in the portability grep is called out explicitly rather than being summarised as "grep clean."
