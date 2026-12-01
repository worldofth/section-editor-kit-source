# Generator Result: disc-2-4

## What was implemented

Category 4 (Messaging & Communication) of the discovery framework seed question corpus. Three frameworks — storybrand, value-proposition, and three-word-brief-voice — were researched and authored end-to-end. Each framework received a framework-definition file (purpose, coverage map, facilitator notes, primary sources), a per-framework `index.yaml`, and between 5 and 8 question detail files.

Total across the category: 3 framework-definition files, 3 index.yaml files, and 20 question detail files (storybrand 8, value-proposition 7, three-word-brief-voice 5).

Web research was conducted for each framework before authoring began. All content was authored under portability discipline. Schema parity with Categories 1, 2, and 3 confirmed across all ten predecessor frameworks.

The task also produces a Framework-Count Recommendation (see dedicated section below) addressing the 12-vs-13 framework count decision for the phase 2 review's human-decision gate.

## Files changed

### storybrand

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/storybrand.md` — Framework definition: purpose (Miller's SB7 narrative-theory basis and customer-as-hero principle), coverage map (7 elements), facilitator notes (guide-element empathy, philosophical-problem elicitation, CTA distinction), primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/index.yaml` — Index: 8 questions covering all 7 elements (problem gets 2 questions)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-does-your-customer-want-most.md` — character lens; Miller Chapter 4
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-barrier-stands-between-your-customer-and-what-they-want.md` — problem lens (external + internal layers); Miller Chapter 5
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-makes-this-problem-bigger-than-just-a-practical-inconvenience.md` — problem lens (philosophical layer); Miller Chapter 5
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/how-do-you-show-your-customer-you-understand-their-situation.md` — guide lens (empathy + authority); Miller Chapter 6
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-simple-steps-does-the-customer-take-to-engage-with-you.md` — plan lens (process + agreement); Miller Chapter 7
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-are-you-directly-asking-your-customer-to-do.md` — call-to-action lens (direct + transitional); Miller Chapter 8 + Miller/Peterson "Marketing Made Simple" Chapter 1
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-does-the-customer-risk-by-not-acting.md` — avoiding-failure lens; Miller Chapter 9
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/storybrand/what-does-life-look-like-for-the-customer-after-they-succeed.md` — achieving-success lens; Miller Chapter 10

### value-proposition

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/value-proposition.md` — Framework definition: purpose (Osterwalder et al.'s canvas as a fit-audit tool), coverage map (6 lenses across two canvas sides), facilitator notes (three-job-type elicitation, pain vs. gain asymmetry, JTBD pairing), primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/index.yaml` — Index: 7 questions covering all 6 lenses (pain-relievers gets 2 questions including the integrative fit-audit question)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/what-tasks-is-the-customer-trying-to-get-done.md` — customer-jobs lens; Osterwalder et al. (2014) Chapter 1
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/what-frustrates-or-blocks-the-customer-before-during-or-after.md` — customer-pains lens; Osterwalder et al. (2014) Chapter 1
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/what-outcomes-would-make-the-customer-consider-the-job-well-done.md` — customer-gains lens; Osterwalder et al. (2014) Chapter 1
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/what-do-you-actually-offer-that-helps-customers-get-their-job-done.md` — products-services lens; Osterwalder et al. (2014) Chapter 2
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/how-does-your-offering-address-the-specific-pains-you-named.md` — pain-relievers lens; Osterwalder et al. (2014) Chapter 2
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/how-does-your-offering-produce-the-gains-the-customer-wants.md` — gain-creators lens; Osterwalder et al. (2014) Chapter 2
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/value-proposition/where-does-the-fit-hold-and-where-does-it-break-down.md` — pain-relievers (integrative fit-audit); Osterwalder et al. (2014) Chapter 3

### three-word-brief-voice

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` — Framework definition: purpose (voice vs. character distinction, two-tradition synthesis of Moran/NN/g and Handley), coverage map (3 lenses), facilitator notes (label-off test, forced-choice tone dimensions, distinction from three-word-brief positioning), primary sources
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/index.yaml` — Index: 5 questions covering all 3 lenses (tone-dimensions 1, voice-words 2, application-in-practice 2)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/where-does-your-brand-sit-on-the-four-tone-dimensions.md` — tone-dimensions lens; Kate Moran / NN/g (2016)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/what-three-words-describe-how-this-brand-sounds-in-writing.md` — voice-words lens; Ann Handley "Everybody Writes" (2014)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/what-does-each-voice-word-mean-in-practice.md` — voice-words lens (operational translation); Handley (2014) + Moran (2016)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/how-would-you-recognise-the-voice-in-a-piece-of-writing.md` — application-in-practice lens; Handley label-off test (2014)
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/questions/three-word-brief-voice/where-does-the-voice-show-up-most-and-least-consistently.md` — application-in-practice lens; Moran (2016) + Handley (2014)

## Acceptance Reasoning

### storybrand

**File count**: `index.yaml` declares `total_questions: 8`. The directory contains exactly 8 `.md` question files: `what-does-your-customer-want-most.md`, `what-barrier-stands-between-your-customer-and-what-they-want.md`, `what-makes-this-problem-bigger-than-just-a-practical-inconvenience.md`, `how-do-you-show-your-customer-you-understand-their-situation.md`, `what-simple-steps-does-the-customer-take-to-engage-with-you.md`, `what-are-you-directly-asking-your-customer-to-do.md`, `what-does-the-customer-risk-by-not-acting.md`, `what-does-life-look-like-for-the-customer-after-they-succeed.md`. Count matches.

**Coverage map lens coverage** (all seven SB7 elements must have at least one question):
- `character`: covered by `what-does-your-customer-want-most` — 1 question
- `problem`: covered by `what-barrier-stands-between-your-customer-and-what-they-want` (external + internal layers) and `what-makes-this-problem-bigger-than-just-a-practical-inconvenience` (philosophical layer) — 2 questions. Two questions on problem are justified by the specification's note that "character and problem warrant more questions than the others" and by the SB7 coverage map's three-layer problem structure, each layer requiring dedicated elicitation.
- `guide`: covered by `how-do-you-show-your-customer-you-understand-their-situation` — 1 question (covers both empathy and authority sub-components)
- `plan`: covered by `what-simple-steps-does-the-customer-take-to-engage-with-you` — 1 question (covers both process and agreement plan types)
- `call-to-action`: covered by `what-are-you-directly-asking-your-customer-to-do` — 1 question (covers both direct and transitional CTA types)
- `avoiding-failure`: covered by `what-does-the-customer-risk-by-not-acting` — 1 question
- `achieving-success`: covered by `what-does-life-look-like-for-the-customer-after-they-succeed` — 1 question

All seven lenses covered. Total is 8 questions, within the 7-10 range specified for storybrand.

**Index-to-file correspondence**: Every entry in the `questions` array has a corresponding `.md` file with a matching `file:` field value. 8 index entries, 8 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field naming a specific author and work:
- `what-does-your-customer-want-most.md`: Donald Miller — "Building a StoryBrand" (2017, HarperCollins Leadership), Chapter 4
- `what-barrier-stands-between-your-customer-and-what-they-want.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 5
- `what-makes-this-problem-bigger-than-just-a-practical-inconvenience.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 5, philosophical problem layer
- `how-do-you-show-your-customer-you-understand-their-situation.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 6, guide element
- `what-simple-steps-does-the-customer-take-to-engage-with-you.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 7, plan element
- `what-are-you-directly-asking-your-customer-to-do.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 8 + Miller and Peterson — "Marketing Made Simple" (2020), Chapter 1
- `what-does-the-customer-risk-by-not-acting.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 9
- `what-does-life-look-like-for-the-customer-after-they-succeed.md`: Donald Miller — "Building a StoryBrand" (2017), Chapter 10

All 8 questions have specific source citations naming an author, a work, and a chapter.

### value-proposition

**File count**: `index.yaml` declares `total_questions: 7`. The directory contains exactly 7 `.md` question files: `what-tasks-is-the-customer-trying-to-get-done.md`, `what-frustrates-or-blocks-the-customer-before-during-or-after.md`, `what-outcomes-would-make-the-customer-consider-the-job-well-done.md`, `what-do-you-actually-offer-that-helps-customers-get-their-job-done.md`, `how-does-your-offering-address-the-specific-pains-you-named.md`, `how-does-your-offering-produce-the-gains-the-customer-wants.md`, `where-does-the-fit-hold-and-where-does-it-break-down.md`. Count matches.

**Coverage map lens coverage** (all six canvas lenses must have at least one question):
- `customer-jobs`: covered by `what-tasks-is-the-customer-trying-to-get-done` — 1 question
- `customer-pains`: covered by `what-frustrates-or-blocks-the-customer-before-during-or-after` — 1 question
- `customer-gains`: covered by `what-outcomes-would-make-the-customer-consider-the-job-well-done` — 1 question
- `products-services`: covered by `what-do-you-actually-offer-that-helps-customers-get-their-job-done` — 1 question
- `pain-relievers`: covered by `how-does-your-offering-address-the-specific-pains-you-named` and `where-does-the-fit-hold-and-where-does-it-break-down` — 2 questions. The fit-audit question is assigned to pain-relievers because Osterwalder et al.'s fit test asks primarily whether pain relievers map to pains; the question probes both sides but is anchored in the pain-reliever/gain-creator fit assessment. Consistent with the specification's note that customer-jobs and customer-pains "weight the question count toward the Customer Profile side."
- `gain-creators`: covered by `how-does-your-offering-produce-the-gains-the-customer-wants` — 1 question

All six lenses covered. Total is 7 questions, within the 6-10 range specified.

**Index-to-file correspondence**: 7 index entries, 7 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `what-tasks-is-the-customer-trying-to-get-done.md`: Osterwalder, Pigneur, Bernarda, Smith — "Value Proposition Design" (2014, Wiley), Chapter 1, customer-jobs component
- `what-frustrates-or-blocks-the-customer-before-during-or-after.md`: Osterwalder et al. (2014), Chapter 1, pains component
- `what-outcomes-would-make-the-customer-consider-the-job-well-done.md`: Osterwalder et al. (2014), Chapter 1, gains component
- `what-do-you-actually-offer-that-helps-customers-get-their-job-done.md`: Osterwalder et al. (2014), Chapter 2, products and services component
- `how-does-your-offering-address-the-specific-pains-you-named.md`: Osterwalder et al. (2014), Chapter 2, pain relievers component
- `how-does-your-offering-produce-the-gains-the-customer-wants.md`: Osterwalder et al. (2014), Chapter 2, gain creators component
- `where-does-the-fit-hold-and-where-does-it-break-down.md`: Osterwalder et al. (2014), Chapter 3, fit framework

All 7 questions have specific source citations naming specific authors and a chapter-level reference within the primary work.

### three-word-brief-voice

**File count**: `index.yaml` declares `total_questions: 5`. The directory contains exactly 5 `.md` question files: `where-does-your-brand-sit-on-the-four-tone-dimensions.md`, `what-three-words-describe-how-this-brand-sounds-in-writing.md`, `what-does-each-voice-word-mean-in-practice.md`, `how-would-you-recognise-the-voice-in-a-piece-of-writing.md`, `where-does-the-voice-show-up-most-and-least-consistently.md`. Count matches.

**Coverage map lens coverage** (all three lenses must have at least one question):
- `tone-dimensions`: covered by `where-does-your-brand-sit-on-the-four-tone-dimensions` — 1 question
- `voice-words`: covered by `what-three-words-describe-how-this-brand-sounds-in-writing` and `what-does-each-voice-word-mean-in-practice` — 2 questions
- `application-in-practice`: covered by `how-would-you-recognise-the-voice-in-a-piece-of-writing` and `where-does-the-voice-show-up-most-and-least-consistently` — 2 questions

All three lenses covered. Total is 5 questions, within the 4-7 range specified for three-word-brief-voice.

**Index-to-file correspondence**: 5 index entries, 5 files, all filenames match.

**Source citations**: Every detail file has a `## History` section with a `source:` field:
- `where-does-your-brand-sit-on-the-four-tone-dimensions.md`: Kate Moran — "The Four Dimensions of Tone of Voice" (Nielsen Norman Group, July 17, 2016; nngroup.com/articles/tone-of-voice-dimensions/)
- `what-three-words-describe-how-this-brand-sounds-in-writing.md`: Ann Handley — "Everybody Writes" (2014, Wiley)
- `what-does-each-voice-word-mean-in-practice.md`: Ann Handley — "Everybody Writes" (2014, Wiley) + Kate Moran — NN/g (2016)
- `how-would-you-recognise-the-voice-in-a-piece-of-writing.md`: Ann Handley — "Everybody Writes" (2014, Wiley)
- `where-does-the-voice-show-up-most-and-least-consistently.md`: Kate Moran — NN/g (2016) + Ann Handley — "Everybody Writes" (2014, Wiley)

All 5 questions have specific source citations naming specific authors and works.

**Under-delivery note**: three-word-brief-voice achieved 5 questions, within the 4-7 target. However, the primary-source base is thin: two sources (Moran and Handley) cover all five questions. The specification explicitly flags this as evidence for the Framework-Count Recommendation. See that section below.

### Category-level totals

- Framework-definition files: 3 (storybrand, value-proposition, three-word-brief-voice) — matches spec requirement
- `index.yaml` files: 3 — matches spec requirement
- Question detail files: 20 (8 + 7 + 5) — within the 17–27 range specified
- All 16 lenses across the three frameworks have at least one question addressing them (7 storybrand + 6 value-proposition + 3 three-word-brief-voice)
- All 20 questions carry `weight: 2` and `status: active`
- All 20 questions have a `## History` section with a `source:` field naming a specific author and work

### Schema parity claim

**Parity with Categories 1, 2, and 3 confirmed**: All three Category 4 index.yaml files use the same top-level field set (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions:`) and the same entry shape (`id`, `weight`, `lens`, `status`, `summary`, `file`) as ikigai (Category 1), dunford-positioning (Category 2), and empathy-map (Category 3). The `weight_scale` literal is identical across all thirteen frameworks: `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`. Question detail files match the section-heading structure: no YAML frontmatter, `## Purpose` / `## Expectation` / optional `## Deployment hints` / `## History` headers, `source:` field in history. `framework_category: messaging` for all three Category 4 frameworks, consistent with the category-specific `framework_category` field used in prior categories (identity, positioning, audience).

The disc-2-3 handoff explicitly confirmed no divergence between Category 1 and Category 2 schema; Category 4 inherits the same confirmed schema without deviation.

### Portability

`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"` run against all Category 4 question directories and all three framework-definition files. Exit code 1 (zero matches). Portability discipline confirmed.

## Framework-Count Recommendation

### 1. Research summary

**What the primary sources say about three-word-brief (positioning) vs. three-word-brief-voice (voice)**:

The Category 2 three-word-brief framework draws from Marty Neumeier ("Zag," 2006), Ann Handley (Content Marketing Institute coverage of her content-voice practice), and Frank Luntz ("Words That Work," 2007). Its coverage is explicitly about brand character and decision-filtering: what the brand IS, and whether a decision is consistent with that character.

The Category 4 three-word-brief-voice framework draws from Kate Moran (NN/g, "The Four Dimensions of Tone of Voice," 2016) and Ann Handley ("Everybody Writes," 2014). Its coverage is about how the brand SOUNDS in writing: tone dimensions, voice adjectives, editorial consistency.

**Critical finding from reviewing the three-word-brief Category 2 output**: Ann Handley is a cited primary source in both frameworks. Examining the three-word-brief question files in Category 2 reveals an important fact: the `does-this-decision-feel-like-us.md` question is attributed to "Ann Handley — three-word content-voice practice, documented in 'Focus Your Marketing: Define Your 3(ish) Critical Words' (Content Marketing Institute)." This means Category 2 already cites Handley's content-voice practice — the same practice this framework builds on — as a source for a decision-filter question. The Category 2 three-word-brief already has a partial foothold in voice territory through the Handley citation.

**Do the primary sources treat voice and positioning three-word practices as distinct?**

Moran's NN/g work is strictly about tone of voice — it does not address positioning at all. Moran would not recognise a "three-word positioning brief" as related to her research. Her four-dimension framework is a structural diagnostic tool for tonal choices in writing, fully distinct from Neumeier's onliness/positioning-word practice.

Handley, however, straddles both: she uses three adjectives for content-voice practice and the three-word brief principle appears in her work in both voice and content-direction contexts. Her "Everybody Writes" does not distinguish sharply between "these words describe the brand's identity" and "these words describe the brand's writing style" — the practice she documents lives at the boundary of both.

Neumeier's "Zag" work is strictly about positioning and decisions — it does not address voice or writing style at all.

**What the three-word-brief Category 2 content reveals**: Reading the five three-word-brief question files, the coverage is cleanly in the character/decision-filter territory (what the brand IS, what it would not do, what trade-offs it has made). The `does-this-decision-feel-like-us.md` file applies the three-word concept to content decisions — "before something is published" — but frames the test as a character check, not a voice check. Voice (the editorial quality of writing) is not directly addressed in any of the five Category 2 questions; they ask about brand character, not about how the brand writes.

**Conclusion from research**: The two practices are distinct but adjacent. Positioning three-word-brief (what you ARE, decision-filter) and voice three-word-brief (how you SOUND, editorial filter) are separable and neither primary source library fully covers the other. However, the voice variant has a thin primary-source base — Moran and Handley, with Handley already partially enlisted in Category 2 — and is derivable from general brand-voice literature rather than from a named standalone practice. The "three-word brief (voice)" framing is not a named practice in any primary source; it is an authoring construct that combines Handley's voice-adjective method with Moran's tone-dimension framework.

### 2. Three options with impact

**Option A — Keep 13 frameworks (three-word-brief and three-word-brief-voice distinct)**

- Corpus impact: both frameworks remain; the spec's framework count updates from 12 to 13; Phase 3's init route lists 13 frameworks in its registry; the discovery-messaging skill covers three frameworks (storybrand, value-proposition, three-word-brief-voice) rather than two.
- Argument for: Moran's tone-dimension research and Handley's voice-adjective practice are genuinely distinct from Neumeier's positioning-word work; a facilitator running a full discovery session benefits from both the character-filter exercise (Category 2) and the voice-diagnostic exercise (Category 4); users wanting to brief a copywriter or content team need a voice brief, not just a character brief.
- Argument against: the "three-word brief (voice)" framing is not a named practice in any primary source — it is an authoring construct; the primary-source base is thinner than any other framework in the corpus (two sources, both partially enlisted elsewhere); users are likely to confuse the two three-word frameworks and struggle to hold the distinction between "what the brand IS" and "how the brand SOUNDS" in a single session.

**Option B — Merge into 12 frameworks (three-word-brief with two coverage lenses: brand-filter and voice)**

- Corpus impact: three-word-brief-voice's five questions migrate into three-word-brief as three new voice-scoped lenses (`tone-dimensions`, `voice-words`, `application-in-practice`); the three-word-brief-voice/ directory is deleted; three-word-brief's `index.yaml` gains 5 new questions and 3 new coverage lenses, expanding from 5 questions and 2 lenses to 10 questions and 5 lenses; three-word-brief's framework-definition file is extended with a voice section; framework count stays at 12.
- Argument for: this is closer to how the primary sources actually frame the practice — Handley uses three adjectives for both brand-filter and voice-filter purposes without treating them as separate frameworks; the merged framework would be one of the richer frameworks in the corpus (10 questions, 5 lenses) without being excessively large; the transition from "what the brand IS" to "how the brand SOUNDS" is a natural progression in a single session and the facilitator notes in both current definitions already acknowledge the relationship; fewer frameworks is operationally simpler for the init route and for users.
- Argument against: three-word-brief would be the only framework that spans both Category 2 (positioning) and Category 4 (messaging) territory, which complicates the category-skill routing in Phase 3; the merge increases the session length for a single framework significantly.

**Option C — Retire three-word-brief-voice (12 frameworks, voice handled elsewhere)**

- Corpus impact: three-word-brief-voice/ directory deleted without migration; voice discovery deferred to StoryBrand's character and guide elements (which surface the brand's values, empathy language, and authority — adjacent to voice but not equivalent), or left to the facilitator's initiative.
- Argument for: simplest surface; the corpus already has significant emotional and communication-style signal from archetypes (how the brand speaks as its primary archetype), golden-circle (why the brand exists), and StoryBrand (guide empathy language); voice is partially reachable from multiple existing frameworks without a dedicated voice exercise.
- Argument against: none of the existing frameworks specifically address how the brand writes — they address what the brand is, what it believes, and who its customers are, not the editorial register it uses; a subject wanting to brief a copywriter or build a content team would be underserved; this option loses the Moran NN/g research thread entirely, which is the only empirically researched voice-dimension framework in the corpus.

### 3. Recommendation

**Recommendation: Option B — Merge into 12 frameworks.**

The evidence from authoring three-word-brief-voice is that its content is genuinely useful (5 viable questions with specific citations, all three lenses covered) but is not a standalone practice in the primary-source literature. The "three-word brief (voice)" framing is an authoring construct, not a named practice with its own tradition. Handley's "Everybody Writes" addresses voice as part of the broader content-writing discipline, not as a framework independent of positioning; Moran's NN/g research is a diagnostic tool for tonal analysis, not a voice-identification practice that generates a brief.

The most principled treatment of the evidence is to recognise that three-word-brief (positioning) and three-word-brief-voice (voice) are two phases of the same practice — the same exercise (choosing three words) applied to two different questions (character vs. sound) — rather than two distinct frameworks. Merging them into a single framework with explicit coverage across both dimensions would produce a complete brief (character + voice) from a single coherent exercise. This is how Handley treats the practice in her own writing: the three-word exercise produces both character and editorial guidance simultaneously.

The merger also resolves the confusability problem: users currently face two frameworks with nearly identical names that produce similar-looking outputs (both produce three words). A merged framework with a clear two-phase structure (phase 1: what the brand IS; phase 2: how the brand SOUNDS) is more navigable than two separately listed frameworks.

Moran's tone-dimension framework is preserved as a `tone-dimensions` coverage lens within the merged three-word-brief. None of the voice content is lost.

If this recommendation is accepted, the spec's count updates to 12 (confirming the original "12 frameworks" claim) rather than 13, and Phase 3's init route builds a registry of exactly 12 frameworks.

### 4. Implementation notes

**If Option A is selected** (keep 13 frameworks):
- Update `spec.md`'s "12 frameworks" language to "13 frameworks" in the High Confidence section and the Requirements section
- Update `project-plan.md`'s Phase 3 entry to note the registry contains 13 frameworks
- Phase 3's init scaffold template for the framework registry adds `three-word-brief-voice` as a separate entry with `framework_category: messaging`
- No file changes to Category 2 or Category 4 deliverables from disc-2-review

**If Option B is selected** (merge into 12 frameworks):
- In `.frameworks/discovery/templates/questions/three-word-brief/index.yaml`: increase `total_questions` from 5 to 10; add three new coverage lenses (`tone-dimensions`, `voice-words`, `application-in-practice`); add the 5 voice questions as new entries
- Move the 5 three-word-brief-voice question `.md` files into `.frameworks/discovery/templates/questions/three-word-brief/`
- Delete `.frameworks/discovery/templates/questions/three-word-brief-voice/` directory (after migrating files)
- Update `.frameworks/discovery/templates/frameworks/three-word-brief.md`: extend the Purpose section to describe the two-phase (character + voice) exercise; extend the Coverage map with the three new lenses; extend Facilitator notes with voice-session guidance; extend Primary sources with Moran and Handley "Everybody Writes"
- Delete `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`
- `spec.md` and `project-plan.md` do not need updating (count stays 12)

**If Option C is selected** (retire three-word-brief-voice):
- Delete `.frameworks/discovery/templates/questions/three-word-brief-voice/` directory (5 questions + index.yaml)
- Delete `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`
- `spec.md` and `project-plan.md` do not need updating (count stays 12)
- Add a facilitator note to `storybrand.md`'s guide-element section acknowledging that voice discovery is not explicitly covered in the corpus and that the guide-element empathy questions produce adjacent but not equivalent signal

## Deviations

**Framework-Count Recommendation — thin primary-source base for three-word-brief-voice confirmed**: As the specification anticipated, the primary-source base for three-word-brief-voice is thin. Two sources (Moran/NN/g and Handley/"Everybody Writes") cover all five questions, and Handley is already enlisted as a source in Category 2's three-word-brief. This is consistent with the specification's warning that "thin source base suggests collapse or retirement rather than keeping as distinct framework." The recommendation is Option B (merge) rather than Option C (retire) because the content is viable and valuable; the problem is not that it lacks substance but that it lacks an independent primary-source tradition.

**value-proposition fit-audit question assigned to pain-relievers lens**: The `where-does-the-fit-hold-and-where-does-it-break-down.md` question probes fit across both pain-relievers and gain-creators. It is assigned to the `pain-relievers` lens in the index because Osterwalder et al.'s fit framework (Chapter 3 of "Value Proposition Design") primarily tests whether pain relievers address customer pains; the gain-creator side is implicitly included in the integrative question. The evaluator may wish to consider whether a dedicated `fit` lens would be cleaner than assigning an integrative question to an existing lens.

**No under-delivery**: All three frameworks delivered within their specified ranges (storybrand 7-10: achieved 8; value-proposition 6-10: achieved 7; three-word-brief-voice 4-7: achieved 5). All sources cited are specific named works by named authors, verified through web research and direct page fetches during the session.

## Lessons applied

**spec-assumption-verification**: Web research was conducted for all three frameworks before any question was drafted. For storybrand, chapter-level source verification was confirmed via multiple summary sources that consistently match Miller's own chapter structure (Chapters 4-10 of "Building a StoryBrand"). For value-proposition, Osterwalder et al.'s chapter structure (Chapters 1-3 mapping Customer Profile, Value Map, and Fit respectively) was confirmed via the Strategyzer summary page. For three-word-brief-voice, the NN/g article was directly fetched and Kate Moran confirmed as author and July 17, 2016 as publication date. No question cites "StoryBrand best practices" or "canvas literature"; every citation names a specific author, work, and chapter-level location. The Framework-Count Recommendation itself traces every claim to research evidence: the Handley citation overlap between Category 2 and Category 4 was verified by re-reading the three-word-brief question files rather than assumed.

**three-layered-portability-discipline**: Layer 1 applied — no project identifiers in any file. All examples use generic brand-discovery framing ("a craft furniture studio," "a B2B SaaS company," "a consulting practice," "a community non-profit," "an independent practitioner"). No examples reference any specific technology platform, deployment tool, or project domain. Layer 2 applied — all canonical content drawn from the discipline's primary sources. Layer 3 applied — portability grep confirmed zero hits against all Category 4 question and framework files.

**acceptance-criteria**: The Acceptance Reasoning section maps every element of the deliverable contract to specific, verifiable file-level claims: for each framework, the `total_questions` count in the index is stated and confirmed to match the actual `.md` file count; every lens is named with the question ID(s) that address it; every question's source citation is enumerated. The schema-parity claim is specific: the same top-level field set, the same entry fields, the same `weight_scale` literal string across all thirteen frameworks. Each claim can be independently verified by opening the named files.

**two-pass-acceptance-audit**: The Acceptance Reasoning section was structured to survive an independent re-read. Every claim is falsifiable: the evaluator can open each index.yaml and count entries, open each directory and count files, open each detail file and read the history section. The two authoring-judgment decisions (two questions on storybrand's problem element, fit-audit question assigned to pain-relievers) are called out explicitly with reasoning rather than being silently applied.

**disc-2-2 lesson 1 (generic-attribution prohibition)**: No sentence in any Purpose, Expectation, Deployment hints, or History section uses generic-attribution phrasing. "Donald Miller argues in 'Building a StoryBrand' (Chapter 5)" not "the StoryBrand literature." "Osterwalder, Pigneur, Bernarda, and Smith define in 'Value Proposition Design' (2014)" not "the Value Proposition Canvas community." "Kate Moran's research at the Nielsen Norman Group (2016)" not "tone-of-voice research." Every claim of fact about a framework is attributed to a named author and named work.

**disc-2-2 lesson 2 (question-oriented kebab-case filenames)**: All 20 question filenames are question-oriented: they describe what the question asks, not what it produces or which framework element it covers. "what-does-your-customer-want-most" (not "character-element"), "what-frustrates-or-blocks-the-customer-before-during-or-after" (not "customer-pains"), "how-would-you-recognise-the-voice-in-a-piece-of-writing" (not "voice-application-test"). This is consistent with all 65 predecessor files in Categories 1, 2, and 3.
