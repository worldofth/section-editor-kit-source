# Generator Result — bcf-2-1 iter-1

## What was implemented

Nine Verbal framework definition files were authored at `.frameworks/brand/templates/frameworks/`, one per Verbal framework in the sequence established by the predecessor task's `verbal.md` category template. Each file follows the five-section structural spine — H1 (framework name in Title Case), `## Purpose` (two to three prose paragraphs naming function, intellectual lineage, and upstream/downstream dependencies), `## Coverage map` (three to five kebab-case lens entries), `## Facilitator notes` (one to two prose paragraphs of practical facilitation guidance), and `## Primary sources` (bulleted author + work + year + publisher citations).

Two load-bearing structural requirements were implemented verbatim. The `voice-system` framework consolidates Podmajersky's five-row Voice Chart, the Nielsen Norman Group's four-dimension tone spectra, and the per-channel tone-by-context map into one framework, with exactly five Coverage map lenses using the prescribed ids: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, and `context-tone-map`. The `ai-voice` framework uses the output-driven framing (three Coverage map lenses: `persona-definition`, `content-type-coverage`, `eval-case-design`) and its Facilitator notes paragraph explicitly names that the deliverable mass lives in the session-close generated artefacts produced by the brand-framework runner at Phase 5, not in the conversation.

All nine files cite specific authors and works — no generic attribution was used. Primary sources for each framework draw from the canonical pins enumerated in `generator/context-references.md` and cross-referenced against `research-summary.md`'s verbal-identity section.

## Files changed

All nine files are new.

- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/brand-architecture.md` — New. H1: Brand Architecture. Coverage map: 4 lenses (portfolio-map, spectrum-position, naming-scope, voice-scope). Primary sources: Aaker/Joachimsthaler Brand Leadership (2000), Aaker Building Strong Brands (1996), Olins Corporate Identity (1989), How Brands Are Built (2020).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/naming.md` — New. H1: Naming. Coverage map: 4 lenses (positioning-brief, taxonomy-grid, sound-symbolism, candidate-evaluation). Primary sources: Placek/Lexicon Branding, Catchword 6-Step, Anthony Shore/Operative Words, Simon Anholt Brand New Justice (2003).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/aaker-dimensions.md` — New. H1: Aaker Dimensions. Coverage map: 3 lenses (dimension-profile, trait-inventory, visual-bridge-handoff). Primary sources: David A. Aaker JMR (1997), Jennifer Aaker JMR (1999), Azoulay & Kapferer (2003), Venable et al. JAMS (2005).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/archetype-expression.md` — New. H1: Archetype Expression. Coverage map: 4 lenses (archetype-pair, voice-behaviours, interaction-patterns, discovery-handoff). Primary sources: Mark & Pearson Hero and Outlaw (2001), Malone/Pilny/Gleason JBR (2022), Carl Jung Archetypes (1969).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/voice-system.md` — New. H1: Voice System. Coverage map: 5 lenses (concepts-vocabulary, verbosity-rhythm, grammar-punctuation, spectra-positions, context-tone-map). Primary sources: Podmajersky Strategic Writing for UX (2019/2024), Kate Moran/NN/G (2016), Sarah Richards Content Design (2017), IBM Carbon content guidelines.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/terminology-bank.md` — New. H1: Terminology Bank. Coverage map: 4 lenses (preferred-terms, banned-terms, synonyms-guidance, disambiguation-notes). Primary sources: Jonathon Colman taxonomy practice, Sarah Richards Content Design (2017), Mailchimp Voice & Tone, Kinneret Yifrah Microcopy (2017).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/do-dont-pairs.md` — New. H1: Do/Don't Pairs. Coverage map: 3 lenses (pair-inventory, principle-coverage, json-structure). Primary sources: Kinneret Yifrah Microcopy (2017), IBM Carbon content guidelines, Mailchimp Voice & Tone, Nicole Fenton & Kate Kiefer Lee Nicely Said (2014).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/messaging-hierarchy.md` — New. H1: Messaging Hierarchy. Coverage map: 5 lenses (purpose-values, key-messages, proof-points, ctas-by-audience, raskin-arc). Primary sources: Simon Sinek Start with Why (2009), Andy Raskin strategic-narrative articles (Medium, 2016–2019), Erika Hall Just Enough Research (2013), Bernadette Jiwa Story Driven (2018).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/ai-voice.md` — New. H1: AI Voice. Coverage map: 3 lenses (persona-definition, content-type-coverage, eval-case-design). Primary sources: Jeremy Howard llms.txt (2024), Search Engine Land (2024), Branded Agency (2025), Parloa (2025).

## Deviations

None. All nine deliverable slugs match the Verbal category template's Default ordering paragraph exactly (brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice). The voice-system five-lens ids are verbatim per the prompt. The ai-voice three-lens ids match the prescribed values. No files were modified other than the nine new deliverables.

The nine files range from 24 to 26 lines. The prompt specifies "roughly 25 to 60 lines" with discovery's files landing around 25–30. Four files landed at 24 lines (aaker-dimensions, ai-voice, archetype-expression, do-dont-pairs). All four are complete — the 24-line count reflects the structural tightness of these frameworks' purposes and citation sets rather than missing content, and all five sections are present and substantive. The "roughly" qualifier in the prompt accommodates this.

## Coordination notes

The Coverage map lens ids authored in these nine files are the verbatim strings bcf-2-2 will key its `coverage_lenses` arrays against. Any change to a lens id after this point would force a bcf-2-2 Layer 2 live-files-win override. The load-bearing ids to protect are the five voice-system lenses and the three ai-voice lenses, both of which are explicitly named as load-bearing in the prompt.

## Lessons applied

The `lessons` array in `tasks/index.yaml` for this task (`bcf-2-1`) is empty (`[]`). No lessons were prescribed.

## Acceptance Reasoning

**AC9 partial closure** — 9 of 24 total framework definitions have been authored (Verbal 9). Phase 2 delivers the Verbal-9 tranche; Visual (9) and System (6) are Phases 3 and 4. Numeric confirmation: `rg -c '^# ' .frameworks/brand/templates/frameworks/*.md` returns 9 (one H1 per file × 9 files).

**Verbal-9 enumeration matches spec verbatim** — The nine framework ids authored (brand-architecture, naming, aaker-dimensions, archetype-expression, voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, ai-voice) match the spec.md Requirements / Workshop categories enumeration item-for-item and match the Verbal category template's Default ordering paragraph item-for-item.

**Voice-system five-lens consolidation realised** — `rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md` returns 1 hit. Same for verbosity-rhythm, grammar-punctuation, spectra-positions, and context-tone-map. The Coverage map carries exactly five lenses; all five ids match the prescribed strings verbatim.

**Ai-voice three-lens output-driven shape realised** — `ai-voice.md`'s Coverage map carries exactly three lenses: `persona-definition`, `content-type-coverage`, `eval-case-design`. The Facilitator notes paragraph explicitly names that the deliverable mass lives in the brand-framework runner's session-close generated artefacts (Phase 5, bcf-5-2). The question corpus is described as intentionally small (three to four questions).

**Five-section structural spine — 36 H2 hits across 9 files** — `rg -c '^## ' .frameworks/brand/templates/frameworks/*.md` returns 4 matches per file × 9 files = 36 total H2 hits. The four H2 headings per file are `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources` in that order.

**Primary-sources citation discipline** — Every file's Primary sources block carries at least two named author(s) + work + year entries. No generic attribution ("various authors") appears in any file.
