# Context References — bcf-2-1

## Runtime reads (open before drafting)

These files are required reading before authoring the nine Verbal framework-definition files under `.frameworks/brand/templates/frameworks/`. The first six are reading-list discovery context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Verbal 9) — each of the nine Verbal frameworks is named with its purpose, primary authors, and method-distinguishing notes. This is the canonical source for *what each framework is*. Token-count note: this spec exceeds the 25,000-token Read limit; if you read it whole and the Read tool refuses, fall back to `rg`-scoped reads for the Requirements section using `rg -n '### .*Verbal' ... spec.md` and `rg -B0 -A40 '^**Verbal'` and similar — the Verbal-9 enumeration lives near "Workshop categories and sub-frameworks (24 total)".
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 2 / bcf-2-1 section names the per-file deliverable list and the five-section structure (H1 + Purpose + Coverage map + Facilitator notes + Primary sources).
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — Verbal-identity research section names each framework's primary authors, works, methods, and citations. This is the canonical source for *the intellectual lineage and primary sources* per framework. Read the whole verbal-identity section (the first major section after the intro paragraph).
4. `.frameworks/discovery/templates/frameworks/ikigai.md` — canonical framework-definition shape reference. Read end-to-end.
5. `.frameworks/discovery/templates/frameworks/storybrand.md` — second framework-definition example. Read end-to-end.
6. `.frameworks/discovery/templates/frameworks/three-word-brief.md` — third framework-definition example. Read end-to-end.
7. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms `.frameworks/brand/templates/categories/verbal.md` landed; the Verbal category template's default-ordering paragraph is the canonical framework-id sequence (brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice).
8. `.frameworks/brand/templates/categories/verbal.md` — read the file directly. The Default ordering paragraph names the nine framework ids verbatim; each of your deliverables must use exactly one of those ids as the file slug.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read predecessor reference (item 8) before authoring. The nine framework-definition files must align with the Verbal category template's Default ordering paragraph on two surfaces:

- **Framework ids (file slugs)**: the nine ids in `verbal.md`'s default ordering are the nine deliverable slugs. Each deliverable lands at `.frameworks/brand/templates/frameworks/{slug}.md`.
- **Framework category**: every deliverable is a Verbal framework. The Visual and System categories are Phases 3 and 4; do not author definitions for any framework outside the Verbal nine.

If the predecessor handoff records a deviation that changes a framework id or category from the plan, the predecessor's actual output wins; reflect the predecessor's slug in the deliverable. Flag any divergence in your handoff.

## Anchor facts (verbatim quotes from the canonical sources)

### The nine Verbal framework ids (from spec.md Requirements section)

The spec.md Requirements / Workshop categories section names the nine Verbal frameworks as:

1. `brand-architecture` — Aaker/Olins monolithic↔branded-house spectrum; prerequisite when sub-brands exist
2. `naming` — Lexicon diamond brief + sound symbolism + descriptive↔abstract × real↔coined taxonomy grid
3. `aaker-dimensions` — Aaker's 5 personality dimensions (sincerity / excitement / competence / sophistication / ruggedness) with primary + secondary; bridge to Visual
4. `archetype-expression` — Mark/Pearson 12 archetypes with pair-allowance (per JBR 2022 critique); applies discovery's archetype reading to voice and behaviour
5. `voice-system` — merged Podmajersky 5-row Voice Chart (Concepts / Vocabulary / Verbosity / Grammar / Punctuation+Caps) + NN/G 4-dim voice spectra with % positions + per-channel tone-by-context map
6. `terminology-bank` — Colman-style managed taxonomy (preferred terms / banned terms / synonyms / disambiguation)
7. `do-dont-pairs` — minimum 10 side-by-side on-brand vs off-brand pairs as structured JSON-emittable data
8. `messaging-hierarchy` — Purpose → Values → Key Messages → Proof Points → CTAs, with Raskin strategic-narrative (undeniable change → winners/losers → promised land → obstacles → magic gift) as a sub-section when applicable
9. `ai-voice` — YAML voice schema + compiled system-prompt template + content-type prompt library (hero headline, button copy, error message, onboarding, etc.) + llms.txt generator + eval cases with on-brand/off-brand expected outputs

If the live spec.md disagrees with this enumeration, the live spec wins; flag the divergence in your handoff.

### Voice-system consolidation (load-bearing)

The `voice-system` framework consolidates three prior-brief items into one framework: Podmajersky 5-row Voice Chart + NN/G 4-dimension voice spectra + per-channel tone-by-context map. Per the project plan Gotchas section, the coverage_lenses for voice-system must cover all three dimensions. The recommended five lenses are: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`. Use these lens ids verbatim — bcf-2-2 will author the corresponding question corpus with `coverage_lenses` keyed against your Coverage map, and a drift here forces a Layer 2 live-files-win override in bcf-2-2.

### Ai-voice smaller scope (load-bearing)

Per the project plan Gotchas section, the `ai-voice` framework is more output-driven than question-driven. Its deliverables are schemas + templates + eval cases, not pure conversation. Its Coverage map carries fewer lenses (target three lenses, e.g., `persona-definition`, `content-type-coverage`, `eval-case-design`) and its question corpus is smaller (~3–4 questions, authored by bcf-2-2). The bulk of ai-voice's output is generated by the brand-framework runner's session-close step (Phase 5; bcf-5-2), not by question deployment. The Facilitator notes paragraph should call out this output-driven framing explicitly.

### Primary sources from research-summary.md (per framework)

These are the canonical author + work + year references that each framework's Primary sources block should cite. Read `research-summary.md`'s verbal-identity section for the full enumeration; the most load-bearing pins:

- `brand-architecture`: David Aaker & Erich Joachimsthaler — *Brand Leadership* (2000); Wally Olins — *The Wolff Olins Guide to Corporate Identity* (1989) and earlier writings
- `naming`: David Placek / Lexicon Branding (founded 1982) — diamond brief and sound symbolism methodology; Catchword — 6-step naming process; Anthony Shore / Operative Words — mile-wide-then-mile-deep
- `aaker-dimensions`: David A. Aaker — *Brand Personality* construct, originally from "Dimensions of Brand Personality" (Journal of Marketing Research, 1997) — five dimensions of sincerity / excitement / competence / sophistication / ruggedness
- `archetype-expression`: Margaret Mark & Carol S. Pearson — *The Hero and the Outlaw* (2001); critique acknowledging archetype pairs from *Journal of Business Research* (2022) — Mark/Pearson 12-archetype taxonomy with pair-allowance
- `voice-system`: Torrey Podmajersky — *Strategic Writing for UX* (2019/2024, O'Reilly) — 5-row Voice Chart; Kate Moran (Nielsen Norman Group, 2016) — "The Four Dimensions of Tone of Voice"; tone-by-context as derived practice
- `terminology-bank`: Jonathon Colman — content-design taxonomy work; Sarah Richards — *Content Design* (2017) — terminology and plain-language discipline as content-design floor
- `do-dont-pairs`: derives from microcopy and content-design practice; Kinneret Yifrah — *Microcopy: The Complete Guide* (2017); IBM Carbon content guidelines; Mailchimp Voice & Tone
- `messaging-hierarchy`: Simon Sinek — *Start with Why* (2009) for Purpose framing (canonical "why → how → what"); Andy Raskin — strategic-narrative arc from his Salesforce / Zuora consulting work (Medium articles c. 2016–2019)
- `ai-voice`: emerging 2025–2026 practice — no single canonical author; cite Search Engine Land, Branded Agency, Parloa knowledge-hub references from research-summary.md, plus llms.txt convention (Jeremy Howard, 2024)

## What the new deliverables must contain (per-deliverable structural contract)

### Common shape (all nine files)

Each of the nine files has exactly five structural elements, mirroring discovery's framework-definition shape (`ikigai.md`, `storybrand.md`, `three-word-brief.md`):

1. **H1** — the framework name in Title Case (`# Brand Architecture`, `# Naming`, `# Aaker Dimensions`, `# Archetype Expression`, `# Voice System`, `# Terminology Bank`, `# Do/Don't Pairs`, `# Messaging Hierarchy`, `# AI Voice`).
2. **`## Purpose`** — two to three paragraphs naming what the framework does, the intellectual lineage (primary authors and their key works), where the framework fits in the Verbal category (what it consumes from earlier frameworks, what it produces for downstream frameworks), and what evidence supports it.
3. **`## Coverage map`** — three to five lens entries as a bulleted list. Each lens is a kebab-case slug followed by an em-dash and a one-line description of what the lens captures. For `voice-system`, use the five lenses named in the Anchor Facts above. For `ai-voice`, use three lenses (output-driven framing).
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance: tactical moves, common cautions, where this framework's depth surface opens, where friction emerges, and which sibling frameworks it recruits during a session.
5. **`## Primary sources`** — bulleted citation list. Each citation names author(s), work title, year, publisher (or URL for online sources). Avoid generic attribution ("various authors") — cite specific people and works.

The five-section spine is byte-stable across discovery's framework templates; the nine Verbal framework definitions mirror it exactly. No additional H2 sections. The H3 sub-sections appear only inside Coverage map (as bulleted list items) or Primary sources (as bulleted list items).

### Per-deliverable filename and slug

The nine deliverables land at the following paths. The slug (filename minus `.md`) must match the framework id from the Verbal category template's Default ordering paragraph and the spec's Requirements enumeration.

1. `.frameworks/brand/templates/frameworks/brand-architecture.md`
2. `.frameworks/brand/templates/frameworks/naming.md`
3. `.frameworks/brand/templates/frameworks/aaker-dimensions.md`
4. `.frameworks/brand/templates/frameworks/archetype-expression.md`
5. `.frameworks/brand/templates/frameworks/voice-system.md`
6. `.frameworks/brand/templates/frameworks/terminology-bank.md`
7. `.frameworks/brand/templates/frameworks/do-dont-pairs.md`
8. `.frameworks/brand/templates/frameworks/messaging-hierarchy.md`
9. `.frameworks/brand/templates/frameworks/ai-voice.md`

## What the new deliverables must NOT contain

- No category-conditional branching in framework prose (e.g., "if visual category, do X"). Each framework definition is self-contained for its single Verbal framework.
- No definition files for Visual or System frameworks (those are Phases 3 and 4).
- No H3 or deeper section nesting beyond bulleted-list entries inside Coverage map and Primary sources.
- No file longer than ~60 lines (discovery's framework definitions are 25–30 lines; brand definitions may run slightly longer due to citation richness, but a file over 60 lines is likely scope drift).
- No generic attribution in Primary sources. Each citation names specific authors and works.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. Specifically: if the spec's Requirements / Workshop categories section or `research-summary.md`'s verbal-identity section has been edited since this briefing was written, the live file wins.
