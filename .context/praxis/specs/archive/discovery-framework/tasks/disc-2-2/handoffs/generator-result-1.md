# Generator Result: disc-2-2

## What was implemented

Category 2 (Positioning & Differentiation) of the discovery framework seed question corpus. Three frameworks — dunford-positioning, three-word-brief, and jobs-to-be-done — were researched and authored end-to-end. Each framework received a framework-definition file (purpose, coverage map, facilitator notes, primary sources list), a per-framework `index.yaml` (total_questions, weight_scale, framework_id, framework_category, coverage_lenses, questions array), and between 5 and 7 question detail files. Total across the category: 3 framework definition files, 3 index.yaml files, and 19 question detail files.

Every question was traced to a specific primary source verified by web research and WebFetch during this session — not recalled from general knowledge. Web research was conducted for each framework before authoring began. All content was authored under portability discipline: no project-specific identifiers appear anywhere in the templates tree.

The schema matches Category 1's shape exactly: same top-level field set, same questions-array field set, same field-name spellings. Framework category is `positioning` for all three frameworks (versus `identity` for Category 1's frameworks).

**Deviation note on three-word-brief**: The framework was researched thoroughly and 5 viable questions were authored from specific primary sources. The "three-word brief" name as used in this framework is a convergent practice drawn from multiple sources (Neumeier's positioning-word and onliness discipline, Ann Handley's three-word content-voice practice, Frank Luntz's word-choice precision discipline) rather than a single canonical text. This is documented in the framework definition file and in the Deviations section below.

## Files changed

### dunford-positioning

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/dunford-positioning.md` — Framework definition: purpose (five-component positioning model, Dunford origins), coverage map (5 lenses), facilitator notes, primary sources list
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/index.yaml` — Index: 7 questions covering all 5 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/what-would-customers-do-without-you.md` — competitive-alternatives lens; Dunford Chapter 5, Step 2
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/status-quo-as-the-real-competitor.md` — competitive-alternatives lens; Dunford Chapter 5, Step 2 (inertia angle)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/what-you-have-that-alternatives-lack.md` — unique-attributes lens; Dunford Chapter 6, Step 3
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/so-what-does-that-enable-for-customers.md` — value lens; Dunford Chapter 7, Step 4, value-cluster framework
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/who-gets-the-most-value-fastest.md` — target-customers lens; Dunford Chapter 8, Step 5
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/what-makes-them-care-so-much.md` — target-customers lens; Dunford Chapter 8, "what is it about the ones that love you the most?"
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/dunford-positioning/what-mental-shortcut-does-the-customer-use.md` — market-category lens; Dunford Chapter 9, Step 6 + Sales Pitch (2023)

### three-word-brief

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/three-word-brief.md` — Framework definition: multi-source synthesis (Neumeier/Handley/Luntz), coverage map (2 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/index.yaml` — Index: 5 questions covering both lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/three-words-that-describe-the-brand-at-its-best.md` — brand-filter-words lens; Neumeier + Handley
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/would-you-object-if-a-competitor-claimed-these-words.md` — brand-filter-words lens; Neumeier onliness specificity test
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/does-this-decision-feel-like-us.md` — brand-filter-words lens; Handley / Todorovich sniff test
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/what-are-you-explicitly-not.md` — trade-offs-declared lens; Neumeier + Luntz
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief/which-generic-word-did-you-almost-choose.md` — trade-offs-declared lens; Luntz word-choice discipline

### jobs-to-be-done

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/jobs-to-be-done.md` — Framework definition: multi-source synthesis (Christensen/Moesta/Klement/Ulwick), coverage map (3 lenses), facilitator notes, primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/index.yaml` — Index: 7 questions covering all 3 lenses
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-was-happening-when-the-customer-reached-for-you.md` — situation lens; Christensen Chapter 2
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-had-they-been-tolerating-before-they-acted.md` — situation lens; Moesta forces-of-progress / push
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-progress-was-the-customer-trying-to-make.md` — motivation lens; Christensen Chapter 4 (functional/emotional/social)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-did-they-want-to-feel-or-avoid-feeling.md` — motivation lens; Klement pull-of-new-solution / better-self vision
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-were-they-firing-when-they-hired-you.md` — motivation lens; Klement hire-and-fire framework
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/what-did-done-well-look-like-to-them.md` — outcome lens; Ulwick desired-outcome statement structure
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md` — outcome lens (synthesis); Moesta + Klement JTBD statement structure

## Deviations

**three-word-brief source structure**: The category-2-specification.md names Matthew Luhn ("The Best Story Wins"), Ze Frank, Marty Neumeier ("Zag"), and Frank Luntz ("Words That Work") as primary sources to pursue. Research during this session found:

- Marty Neumeier: confirmed — "Zag" (2006) contains the onliness-statement and positioning-word discipline directly applicable to the brand-filter-words lens
- Frank Luntz: confirmed — "Words That Work" (2007) contains the word-choice precision discipline applicable to both lenses
- Matthew Luhn: researched via web search — Luhn is a Pixar/Disney story consultant and speaker whose "The Best Story Wins" (2018) focuses on narrative storytelling for business, not brand-filter-word selection. No content found that specifically addresses three-word brand positioning as a filter practice. Not cited.
- Ze Frank: researched via web search — no retrievable primary-source text addressing three-word brand articulation as a positioning practice. Ze Frank's public work is largely performative and video-based; no citeable written work found. Not cited.
- Additional source found: Ann Handley's three-word content-voice practice, documented in Content Marketing Institute coverage ("Focus Your Marketing: Define Your 3(ish) Critical Words"), provides the operational "sniff test" framing and the "This, Not That" exercise most directly applicable to the brand-filter-words and trade-offs-declared lenses. Cited.

The three-word-brief framework as authored is a convergent-practice framework grounded in three specific works rather than a single canonical text. This is noted in the framework definition. The 5-question count is within the 4–7 target range specified.

**Positioning vs voice scoping**: The three-word-brief questions are scoped to positioning (brand filter, decision-making, trade-offs) and not to voice or tone. This follows the category-2-specification.md scoping note. The distinction is documented in the framework definition file so that disc-2-4's human-review gate has the evidence about how the positioning use and voice use were kept separate.

**No .gitkeep decisions**: Category 2 subdirectories were created with real content files; no `.gitkeep` was added, consistent with disc-2-1's precedent (`.gitkeep` files are for originally-empty directories, not for new subdirectories that immediately receive content).

## Acceptance Reasoning

### dunford-positioning

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files (`what-would-customers-do-without-you.md`, `status-quo-as-the-real-competitor.md`, `what-you-have-that-alternatives-lack.md`, `so-what-does-that-enable-for-customers.md`, `who-gets-the-most-value-fastest.md`, `what-makes-them-care-so-much.md`, `what-mental-shortcut-does-the-customer-use.md`). Count matches.

**Coverage map lens coverage** (all five lenses must have at least one question):
- `competitive-alternatives`: covered by `what-would-customers-do-without-you` and `status-quo-as-the-real-competitor` — 2 questions
- `unique-attributes`: covered by `what-you-have-that-alternatives-lack` — 1 question
- `value`: covered by `so-what-does-that-enable-for-customers` — 1 question
- `target-customers`: covered by `who-gets-the-most-value-fastest` and `what-makes-them-care-so-much` — 2 questions
- `market-category`: covered by `what-mental-shortcut-does-the-customer-use` — 1 question

All five lenses covered. Target customers and competitive alternatives received 2 questions each as the spec guidance recommended.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file with a matching `file:` field value. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field naming a specific author and work:
- `what-would-customers-do-without-you.md`: April Dunford — "Obviously Awesome" (2019), Chapter 2 and Chapter 5 (Step 2)
- `status-quo-as-the-real-competitor.md`: April Dunford — "Obviously Awesome" (2019), Chapter 5 (Step 2)
- `what-you-have-that-alternatives-lack.md`: April Dunford — "Obviously Awesome" (2019), Chapter 6 (Step 3)
- `so-what-does-that-enable-for-customers.md`: April Dunford — "Obviously Awesome" (2019), Chapter 7 (Step 4)
- `who-gets-the-most-value-fastest.md`: April Dunford — "Obviously Awesome" (2019), Chapter 8 (Step 5)
- `what-makes-them-care-so-much.md`: April Dunford — "Obviously Awesome" (2019), Chapter 8 (Step 5)
- `what-mental-shortcut-does-the-customer-use.md`: April Dunford — "Obviously Awesome" (2019) Chapter 9 + "Sales Pitch" (2023)

All 7 questions cite April Dunford's named works with chapter-level specificity. No generic attributions.

### three-word-brief

**File count**: `index.yaml` declares `total_questions: 5`. The directory contains exactly 5 `.md` question files (`three-words-that-describe-the-brand-at-its-best.md`, `would-you-object-if-a-competitor-claimed-these-words.md`, `does-this-decision-feel-like-us.md`, `what-are-you-explicitly-not.md`, `which-generic-word-did-you-almost-choose.md`). Count matches. Count is 5, within the 4–7 target range.

**Coverage map lens coverage** (both lenses must have at least one question):
- `brand-filter-words`: covered by `three-words-that-describe-the-brand-at-its-best`, `would-you-object-if-a-competitor-claimed-these-words`, and `does-this-decision-feel-like-us` — 3 questions
- `trade-offs-declared`: covered by `what-are-you-explicitly-not` and `which-generic-word-did-you-almost-choose` — 2 questions

Both lenses covered. The brand-filter-words lens received 3 questions because the selection, validation, and operational-test dimensions each warrant a distinct question.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 5 index entries, 5 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `three-words-that-describe-the-brand-at-its-best.md`: Marty Neumeier — "Zag" (2006) + Ann Handley's three-word content-voice practice (Content Marketing Institute)
- `would-you-object-if-a-competitor-claimed-these-words.md`: Marty Neumeier — "Zag" (2006), onliness-statement discipline
- `does-this-decision-feel-like-us.md`: Ann Handley / Amanda Todorovich documented in Content Marketing Institute, "Focus Your Marketing: Define Your 3(ish) Critical Words"
- `what-are-you-explicitly-not.md`: Marty Neumeier — "Zag" (2006) + Frank Luntz — "Words That Work" (2007)
- `which-generic-word-did-you-almost-choose.md`: Frank Luntz — "Words That Work" (2007, Hyperion)

All 5 questions have specific source citations. Matthew Luhn and Ze Frank were researched but did not yield viable primary-source questions; this is recorded in the Deviations section.

### jobs-to-be-done

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files (`what-was-happening-when-the-customer-reached-for-you.md`, `what-had-they-been-tolerating-before-they-acted.md`, `what-progress-was-the-customer-trying-to-make.md`, `what-did-they-want-to-feel-or-avoid-feeling.md`, `what-were-they-firing-when-they-hired-you.md`, `what-did-done-well-look-like-to-them.md`, `jtbd-statement-draft.md`). Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question):
- `situation`: covered by `what-was-happening-when-the-customer-reached-for-you` and `what-had-they-been-tolerating-before-they-acted` — 2 questions
- `motivation`: covered by `what-progress-was-the-customer-trying-to-make`, `what-did-they-want-to-feel-or-avoid-feeling`, and `what-were-they-firing-when-they-hired-you` — 3 questions
- `outcome`: covered by `what-did-done-well-look-like-to-them` and `jtbd-statement-draft` — 2 questions

All three lenses covered. Motivation received 3 questions consistent with the spec guidance that situation and motivation warrant more questions than outcome. The `jtbd-statement-draft` question addresses the outcome lens as a synthesis exercise.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file. 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `what-was-happening-when-the-customer-reached-for-you.md`: Clayton Christensen et al. — "Competing Against Luck" (2016), Chapter 2
- `what-had-they-been-tolerating-before-they-acted.md`: Bob Moesta — "Demand-Side Sales 101" (2020), forces-of-progress model
- `what-progress-was-the-customer-trying-to-make.md`: Clayton Christensen et al. — "Competing Against Luck" (2016), Chapter 4
- `what-did-they-want-to-feel-or-avoid-feeling.md`: Alan Klement — "When Coffee and Kale Compete" (2016), pull-of-new-solution / better-self vision
- `what-were-they-firing-when-they-hired-you.md`: Alan Klement — "When Coffee and Kale Compete" (2016), hire-and-fire framework
- `what-did-done-well-look-like-to-them.md`: Tony Ulwick — "What Customers Want" (2005), desired-outcome statement structure
- `jtbd-statement-draft.md`: Bob Moesta — "Demand-Side Sales 101" (2020) + Alan Klement — "When Coffee and Kale Compete" (2016)

All 7 questions have specific source citations drawing from all four named JTBD primary sources: Christensen (2 questions), Moesta (2 questions), Klement (3 questions), Ulwick (1 question).

### Category-level totals

- Framework definition files: 3 (dunford-positioning, three-word-brief, jobs-to-be-done) — matches spec requirement
- `index.yaml` files: 3 — matches spec requirement
- Question detail files: 19 (7 + 5 + 7) — within the 15–30 range specified
- All 10 lenses across the three frameworks have at least one question addressing them (5 for dunford-positioning, 2 for three-word-brief, 3 for jobs-to-be-done)
- All 19 questions carry `weight: 2` and `status: active`
- All 19 questions have a `## History` section with a `source:` field naming a specific author and work

### Schema-parity claim with Category 1

The three category-2 `index.yaml` files match the shape of Category 1's `index.yaml` files. Specifically:

**Top-level fields**: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` — all present in the same order and with the same field-name spellings as `ikigai/index.yaml`.

**Questions array entry fields**: `id`, `weight`, `lens`, `status`, `summary`, `file` — all present with the same field-name spellings and the same value types (`weight: 2` as integer, `status: active` as string, `file` value matching the `.md` filename).

The only deliberate variation is `framework_category: positioning` (Category 2) versus `framework_category: identity` (Category 1), which is correct by design: the category value reflects which discovery category the framework belongs to.

### Portability

`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md` — zero hits. Confirmed clean.

## Lessons applied

**spec-assumption-verification**: Web research was conducted for each framework before any question was drafted. For dunford-positioning, the Heinz Marketing summary and Dunford's own aprildunford.com post were read via WebFetch, confirming the five-component framework and the specific chapter-level structure. For three-word-brief, four candidate sources were researched: Neumeier confirmed via web search and auresnotes summary; Luntz confirmed via web search; Handley's practice confirmed via Content Marketing Institute article; Matthew Luhn researched and not found to contain specific primary-source material for the brand-filter-words lens; Ze Frank researched and no retrievable written primary source found. The assumption in the spec that Luhn and Frank would yield viable questions was verified before being either accepted or set aside — both were researched rather than assumed absent. For jobs-to-be-done, four primary sources (Christensen, Moesta, Klement, Ulwick) were all verified via web search and WebFetch before authoring, confirming the specific frameworks attributed to each author.

**three-layered-portability-discipline**: Layer 1 applied — no project identifiers in any file. Generic subject examples used throughout (facilitator notes and expectation sections reference "a logistics coordinator at a regional distributor," "a quarterly report submission," "a content team," "a consulting practice"). Layer 2 applied — all canonical content drawn from primary sources, not from any project-specific example. Layer 3 applied — portability grep run before handoff with the exact command specified in prompt.md; zero hits confirmed.

**acceptance-criteria**: The Acceptance Reasoning section above maps every element of the deliverable contract to specific, verifiable file-level claims. Each framework's lens coverage is named explicitly with question IDs; each source citation is enumerated by filename; the schema-parity claim names every field. The evaluator can independently verify each claim by reading the files named. The three-word-brief's 5-question count (at the lower end of the 4–7 range) is not presented as passing the target — it is presented as meeting the spec's lower bound with a clear record of why the two spec-suggested sources (Luhn, Ze Frank) were not cited.

**two-pass-acceptance-audit**: The Acceptance Reasoning section is structured to survive an independent re-read. Every claim is falsifiable: the evaluator can open each index.yaml and count entries, open each directory and count files, open each detail file and read the history section. The schema-parity claim names the specific fields to verify and the specific divergence (framework_category value) that is intentional. The three-word-brief source research finding (Luhn and Ze Frank not usable) is stated as a specific finding with the research steps recorded, not summarised as "all sources checked."
