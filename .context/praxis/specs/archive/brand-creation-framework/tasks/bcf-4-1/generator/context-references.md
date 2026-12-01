# Context References — bcf-4-1

This briefing carries four content surfaces per `.context/praxis/templates/generator/context-references-conventions.md`: (1) predecessor-output runtime reads, (2) anchor facts + verbatim-quote anchors, (3) the live-files-win override clause, (4) the per-deliverable structural contract.

Phase 2 review (`.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`) prompt-evolution recommendation 1 is applied here: **the Anchor Facts section (Surface 2) carries the load-bearing extract verbatim, so the spec.md and project-plan.md reads are supplementary, not primary**. The two source files exceed the 25,000-token Read limit; the briefing pre-loads what the generator needs.

## Surface 1 — Predecessor-output runtime reads

These files are required reading before authoring the six System framework-definition files under `.frameworks/brand/templates/frameworks/`. Items 1–9 are reading-list discovery context (the briefing's Anchor Facts already carry the load-bearing extracts; the source files are backup reads for fuller context); items 10–11 are mandatory handoff templates.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (System 6) and Architecture Overview. Token-count hint: this spec exceeds the 25,000-token Read limit; the briefing's Anchor Facts below carry the System-6 enumeration verbatim. If the Read tool refuses the whole file, fall back to `rg`-scoped reads (`rg -n -B0 -A40 'System \(6\)' .context/praxis/specs/brand-creation-framework/spec.md`) for the System-6 enumeration.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 4 / bcf-4-1 section names the per-file deliverable list and the five-section structural shape; Phase 4 Gotchas name the four per-framework subtleties (token-architecture runs first, colour-system Material 3 algorithmic role generation, spacing-shape-motion three-lens split, components-and-rules largest-deliverable). Token-count hint: this plan also exceeds the Read limit; the briefing's Anchor Facts below carry the Phase 4 Gotchas verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 '^### Phase 4' .context/praxis/specs/brand-creation-framework/project-plan.md`) if needed.
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — design-system research section names each System framework's primary authors, works, methods, and citations. This is the canonical source for *the intellectual lineage and primary sources* per framework. Read the design-system section (the third major section after intro + verbal-identity + visual-identity) end-to-end.
4. `.frameworks/discovery/templates/frameworks/ikigai.md` — canonical framework-definition shape reference. Read end-to-end.
5. `.frameworks/discovery/templates/frameworks/storybrand.md` — second framework-definition example. Read end-to-end.
6. `.frameworks/discovery/templates/frameworks/three-word-brief.md` — third framework-definition example. Read end-to-end.
7. `.frameworks/brand/templates/frameworks/` (nearest-neighbour brand-shape precedent) — read at least three of the eighteen existing brand framework definitions: one Verbal (suggested: `aaker-dimensions.md`), one Visual (suggested: `aaker-visual-bridge.md`), and one Visual structurally similar to a System framework (suggested: `distilled-principles.md` — System frameworks consume distilled-principles' Logic-tagged principles as token constraints). Each follows the canonical five-section spine; the citation density and prose register are the precedent for your System deliverables.
8. `.frameworks/brand/templates/categories/system.md` — predecessor file from bcf-1-2. Its Default ordering paragraph names the six System framework ids in their canonical sequence. Each of your deliverables uses one of those ids as its file slug.
9. The two upstream Visual framework definitions that downstream System consumes: `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md` (colour-system + typography-system consume its dimensional-translation outputs) and `.frameworks/brand/templates/frameworks/distilled-principles.md` (System decisions implement Logic-tagged principles as token constraints). Read both end-to-end to inform the per-framework sibling-recruitment notes in Facilitator notes paragraphs.
10. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
11. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read predecessor reference (item 8) before authoring. The six framework-definition files must align with the System category template's Default ordering paragraph on two surfaces:

- **Framework ids (file slugs)**: the six ids in `system.md`'s Default ordering paragraph are the six deliverable slugs. Each deliverable lands at `.frameworks/brand/templates/frameworks/{slug}.md`.
- **Framework category**: every deliverable is a System framework. The Verbal category (Phase 2) and Visual category (Phase 3) are out of scope; the eighteen prior framework definitions must remain untouched.

If the predecessor file's id sequence differs from this briefing's Anchor Facts, the predecessor wins; reflect the predecessor's slug in the deliverable and flag the divergence in your handoff.

Also read three of the eighteen prior brand framework definitions (item 7) before writing. They are the nearest-neighbour brand-shape precedent and demonstrate how discovery's five-section spine carried into the brand framework. Treat them as shape exemplars, not as content sources — your System content is sourced from `research-summary.md`'s design-system section, not from the Verbal or Visual definitions.

## Surface 2 — Anchor facts (verbatim-quote anchors)

### The six System framework ids (from spec.md Requirements section)

The spec.md Requirements / Workshop categories section names the six System frameworks as:

1. `token-architecture` — Curtis 6-slot naming grammar (namespace.category.concept.property.variant.scale) + tier model (primitive / semantic / component) + lifecycle (active / deprecated / sunset + replacedBy) + DTCG v1 alignment
2. `colour-system` — Material 3 algorithmic role generation from seed (~26 roles) + light/dark schemes + WCAG-compliant pairings + per-colour usage rules + expression axes (productive↔expressive Carbon-style)
3. `typography-system` — pairings with rationale + modular scale + weights + line-heights + letter-spacing + hierarchy rules
4. `spacing-shape-motion` — spacing scales (cluster vs layout, Atlassian/Polaris pattern) + radius scale + motion easings + duration scale + "this brand moves like X" qualitative principle
5. `imagery-iconography` — photographic/illustration style with rationale + tone + treatment + anti-direction; icon stroke style + grid + when used / not used
6. `components-and-rules` — atomic vocabulary + per-component metadata (`brandWeight: substrate | functional | expressive`) + do/don't as structured JSON

The spec also names that **System (6) runs third** (after Verbal and Visual): "runs third; consumes Verbal voice + Visual principles. Each is a structured workshop (form-fill bias) rather than fully open dialogue."

If the live spec.md disagrees with this enumeration, the live spec wins; flag the divergence in your handoff.

### Phase 4 Gotchas (load-bearing — verbatim from `project-plan.md` Phase 4)

The project-plan.md Phase 4 Gotchas section names four per-framework subtleties that must land in the corresponding Facilitator notes paragraph (and in the corresponding Coverage map's lens-id design where relevant):

**`token-architecture` runs first within System** (verbatim):

> `token-architecture` runs first within the System category because every downstream System framework's outputs are tokens that conform to its naming grammar + tier model + lifecycle. The framework definition must call this out explicitly so the orchestrator's default-ordering surfaces token-architecture first; the category template (bcf-1-2) already establishes the ordering.

For your framework definition: the Facilitator notes paragraph names the runs-first-within-System discipline (every downstream System framework's outputs conform to this framework's naming grammar + tier model + lifecycle), names the orchestrator's default-ordering reliance on this position, and names the bridge to Curtis EightShapes + W3C DTCG v1 alignment as the discipline's substrate. The Coverage map should carry lenses for naming-grammar, tier-model, and lifecycle as separate dimensions.

**`colour-system` Material 3 algorithmic role generation + shorter corpus** (verbatim):

> `colour-system` uses Material 3's algorithmic role generation from seed colour (~26 roles). The question corpus is shorter than Verbal/Visual frameworks because most decisions are derived rather than authored — the user picks a seed, the framework generates roles, the user overrides specific roles + adds expression-axis variants. Aim for ~4 questions: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions.

For your framework definition: the Facilitator notes paragraph names the Material 3 algorithmic role generation from seed (the ~26 roles are derived, not authored question-by-question), names the four decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions), names that bcf-4-2 will author a structurally smaller corpus for this framework (~4 questions), and names the IBM Carbon expression-axis (productive↔expressive) as the second derivation surface alongside Material 3's roles.

**`spacing-shape-motion` three-lens combined framework** (verbatim):

> `spacing-shape-motion` is a combined framework covering 3 distinct token categories. Its coverage_lenses should split the three: `spacing-scale` (cluster vs layout per Atlassian/Polaris pattern), `shape-radius`, `motion-easing-and-duration`. Questions are distributed across the three lenses; not every session will touch all three.

For your framework definition: the Coverage map MUST carry three lenses corresponding to the three token categories — `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The Facilitator notes paragraph names that the three lenses are independent surfaces (not every session touches all three), names the Atlassian/Polaris cluster-vs-layout discipline for the spacing-scale lens, and names the cross-check against sensorial-coherence's motion-register for the motion-easing-and-duration lens.

**`components-and-rules` largest structured-data deliverable + smaller corpus** (verbatim):

> `components-and-rules` produces the largest structured-data deliverable (per-component metadata + brandWeight tagging + do/don't structured JSON). The question corpus is small (~3–4 questions); the bulk of the deliverable is generated at session-close from prior Verbal + Visual + System outputs.

For your framework definition: the Facilitator notes paragraph names the brandWeight tagging vocabulary (`substrate` / `functional` / `expressive`), names the do/don't structured-JSON shape of the deliverable, names that the bulk of the per-component metadata is generated at session-close from prior outputs (Verbal do-dont-pairs, Visual distilled-principles, all System tokens) rather than authored question-by-question, and names that bcf-4-2 will author a structurally smaller corpus for this framework (~3–4 questions).

### System-category structured-form-fill bias (load-bearing — category-wide cue)

The spec's Requirements section names that System workshops are "structured workshop (form-fill bias) rather than fully open dialogue". The project plan's Phase 4 pattern paragraph reinforces this: "System frameworks have a structured-form-fill bias rather than open dialogue — their Facilitator notes sections should call this out (the workshop is more 'fill in this token category's values + rationale' than 'explore this concept'). Visual-artefact embedding is heavy (token swatches for colour-system, type samples for typography-system, component metadata tables for components-and-rules)."

For your framework definitions: each of the six Facilitator notes paragraphs names the form-fill bias as a category-wide cue (the workshop is closer to structured token-decision capture than open exploration; the runner deploys questions but expects concrete values + rationale rather than open reflection). The phrasing can adapt per framework but the cue must be present.

### System-category visual-artefact-embedding affordances

The System category template (`.frameworks/brand/templates/categories/system.md`) names visual-artefact embedding as a first-class feature of System sessions, with the same affordance surface as Visual (mermaid diagrams, inline HTML swatches, SVG, image references) plus a heavier emphasis on tables (token-decision capture lends itself to tabular form). Per-framework affordances (for the Facilitator notes paragraph):

- `token-architecture` — inline naming-grammar tables showing namespace.category.concept.property.variant.scale slots with worked examples; tier-model table (primitive / semantic / component layers with example tokens at each tier); lifecycle table (active / deprecated / sunset with replacedBy mappings)
- `colour-system` — inline HTML swatches for the ~26 Material 3 roles in both light and dark schemes; WCAG pairing matrix showing role-on-role contrast ratios; expression-axis swatches (productive↔expressive variants per role where applicable)
- `typography-system` — inline type-sample HTML showing each pairing in worked context (heading + body + small text rendered with the actual font); modular-scale table showing the type ramp values; weights/line-heights/letter-spacing decision tables
- `spacing-shape-motion` — spacing-scale table showing cluster vs layout values with worked example layouts; radius scale table with visual swatches per radius value; motion duration/easing matrix with curve descriptions
- `imagery-iconography` — image-reference layouts (aspirational / anti / treatment examples inline); icon SVG grid showing the stroke style and grid system with sample icons
- `components-and-rules` — brandWeight-tagged component-metadata table (per-component entries with substrate / functional / expressive tag + rationale); do/don't pairs as inline markdown tables (left column do, right column don't, with rationale rows)

### Sibling Verbal + Visual framework recruitment (for Facilitator notes)

The System category consumes the Verbal + Visual categories' outputs. Per-framework recruitment notes (for the Facilitator notes paragraph):

- `token-architecture` — does not recruit specific upstream frameworks at session-time (it establishes the substrate that all downstream System tokens conform to), but consumes the discovery framework's three-words and brand-architecture context implicitly to inform the namespace value at the top of the naming grammar
- `colour-system` — recruits `aaker-visual-bridge` (Aaker-dimension → colour translation; the seed colour choice is anchored in this mapping) and `distilled-principles` (Logic-tagged principles become hard WCAG constraints; Treatment-tagged principles become soft preference settings)
- `typography-system` — recruits `voice-system` (the voice register's grammar/punctuation register influences typeface character + weight choices) and `visual-spectra` (the geometric↔organic and dense↔spacious axes inform the type-pairing choice)
- `spacing-shape-motion` — recruits `distilled-principles` (Logic-tagged spacing principles become hard token constraints) and cross-checks against `sensorial-coherence` (the motion-easing-and-duration lens cross-references the visual ↔ motion crossmodal mapping that sensorial-coherence established)
- `imagery-iconography` — recruits `reference-gathering` (the aspirational + adjacent references inform the photographic/illustration style decision) and `aaker-visual-bridge` (the Aaker-dimension → shape mapping informs the icon stroke style)
- `components-and-rules` — recruits `do-dont-pairs` (the Verbal-side do/don't pairs become the textual surface of the component-level do/don't pairs), `distilled-principles` (Logic-tagged principles become brandWeight=substrate component rules; Treatment-tagged principles become brandWeight=expressive component rules), and `fixed-vs-variable-decomposition` (the invariant/parameterised tagging informs which component metadata fields are fixed across all components vs parameterised per component)

### Primary sources from research-summary.md (per framework)

These are the canonical author + work + year references that each framework's Primary sources block should cite. Read `research-summary.md`'s design-system section for the full enumeration and URLs; the most load-bearing pins:

- `token-architecture`: Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+; six-slot naming grammar); W3C Design Tokens Community Group — *Design Tokens Specification* v1 (2025); Atlassian — *Token Lifecycle* (Atlassian Design System practice writing)
- `colour-system`: Material Design 3 — *Color System* (Google, 2021+; HCT colour space + algorithmic role generation); IBM Carbon Design System — *Color and the Expression Axes* (productive↔expressive); WCAG 2.2 — *Contrast (Minimum)* (W3C, 2023)
- `typography-system`: Robert Bringhurst — *The Elements of Typographic Style* (Hartley & Marks, 1992+); modular-scale practice (Tim Brown, *More Perfect Typography* / *Universal Typography*; scale calculator practice); typographic-hierarchy and pairing literature (Ellen Lupton, *Thinking with Type*, 2010+)
- `spacing-shape-motion`: Atlassian Design System — *Spacing (cluster vs layout)* (Atlassian practice writing); Shopify Polaris — *Spacing* (Polaris design-system documentation); Material Motion — *Easing and Duration* (Google, 2018+; physically-modelled motion curves)
- `imagery-iconography`: Brad Frost — *Atomic Design* (Brad Frost Web, 2016; subatomic + recipes); contemporary illustration practice (e.g., agency case studies on photographic vs illustrated brand expression); icon-grid practice (Material Symbols, Lucide, Phosphor icon-set documentation)
- `components-and-rules`: Brad Frost — *Atomic Design* (subatomic + recipes; component-metadata vocabulary); shadcn — *Registry Schema* (shadcn ui registry documentation, 2023+); Zeroheight — *Do/Don't structured data pattern* (Zeroheight practice writing on do/don't pairs as structured rules)

If the live `research-summary.md` carries different sources, the live file wins; cite what the live source names.

## Surface 3 — Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. The three most consequential live-files-win surfaces:

- If `spec.md`'s Requirements / Workshop categories section has been edited since this briefing was written, the live spec wins for the System-6 enumeration and the per-framework summaries.
- If `project-plan.md`'s Phase 4 Gotchas section has been edited since this briefing was written, the live plan wins for the four per-framework subtleties.
- If `research-summary.md`'s design-system section has been edited since this briefing was written, the live research-summary wins for the per-framework primary-source citations.

The live-files-win override is the runtime safety net; the briefing's Anchor Facts are pre-loaded to keep the briefing the primary read, not just a pointer.

## Surface 4 — Per-deliverable structural contract

### Common shape (all six files)

Each of the six files has exactly five structural elements, mirroring discovery's framework-definition shape (`ikigai.md`, `storybrand.md`, `three-word-brief.md`) and the eighteen prior brand framework definitions (bcf-2-1's nine Verbal + bcf-3-1's nine Visual):

1. **H1** — the framework name in Title Case (`# Token Architecture`, `# Colour System`, `# Typography System`, `# Spacing, Shape, Motion`, `# Imagery and Iconography`, `# Components and Rules`).
2. **`## Purpose`** — two to three paragraphs naming what the framework does, the intellectual lineage (primary authors and their key works from the Anchor Facts per-framework citation pins), where the framework fits in the System category (which Verbal + Visual frameworks it recruits — see the per-framework recruitment notes above — and which downstream System frameworks consume from it), and what evidence supports it.
3. **`## Coverage map`** — three to five lens entries as a bulleted list. Each lens is a kebab-case slug followed by an em-dash and a one-line description of what the lens captures. **For `spacing-shape-motion`, the Coverage map MUST carry three lenses split as `spacing-scale`, `shape-radius`, `motion-easing-and-duration`** (the load-bearing Gotcha). The lens-id slugs you choose here are the canonical source for bcf-4-2's corpus `coverage_lenses[]` arrays — bcf-4-2 will mirror them byte-for-byte (cross-source-schema-parity lesson, weight 5, prescribed for bcf-4-2). Choose stable, kebab-case lens ids that capture genuine method dimensions, not surface labels.
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance: tactical moves, common cautions, where this framework's depth surface opens, which sibling Verbal + Visual frameworks it recruits (per the recruitment notes above), and which visual-artefact embedding affordances are expected at session-close (per the embedding-affordances notes above). For all six System frameworks, the Facilitator notes paragraph must name the **structured-form-fill bias** as the category-wide cue. For the four frameworks with specific Gotchas (token-architecture runs-first, colour-system Material-3-algorithmic + ~4 questions, spacing-shape-motion three-lens combined, components-and-rules largest-deliverable + ~3–4 questions), the Facilitator notes paragraph must name the Gotcha framing explicitly (verbatim Anchor Facts quotes are the canonical wording).
5. **`## Primary sources`** — bulleted citation list. Each citation names author(s), work title, year, publisher (or URL for online sources). Avoid generic attribution ("various authors", "the standard literature") — cite specific people and works (the per-framework citation pins in the Anchor Facts above are the load-bearing starting point).

The five-section spine is byte-stable across discovery's framework templates and the eighteen prior brand framework definitions; the six System framework definitions mirror it exactly. No additional H2 sections. The H3 sub-sections appear only inside Coverage map (as bulleted list items) or Primary sources (as bulleted list items).

### Per-deliverable filename and slug

The six deliverables land at the following paths. The slug (filename minus `.md`) must match the framework id from the System category template's Default ordering paragraph and the spec's Requirements enumeration:

1. `.frameworks/brand/templates/frameworks/token-architecture.md`
2. `.frameworks/brand/templates/frameworks/colour-system.md`
3. `.frameworks/brand/templates/frameworks/typography-system.md`
4. `.frameworks/brand/templates/frameworks/spacing-shape-motion.md`
5. `.frameworks/brand/templates/frameworks/imagery-iconography.md`
6. `.frameworks/brand/templates/frameworks/components-and-rules.md`

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/frameworks/{slug}.md`. The path-error friction class observed once in Phase 2 (a stray write to `.frameworks/brand/tasks/...` instead of `.frameworks/brand/templates/...`) is preventable with this one-line check before each Write.

## What the new deliverables must NOT contain

- No category-conditional branching in framework prose (e.g., "if system category, do X"). Each framework definition is self-contained for its single System framework; the System category is implicit in the file's location and the registry's `category: system` entry.
- No definition files for Verbal or Visual frameworks (those are Phases 2 and 3 — both already authored; this task is Phase 4 System scope).
- No H3 or deeper section nesting beyond bulleted-list entries inside Coverage map and Primary sources.
- No file longer than ~60 lines (discovery's framework definitions are 25–30 lines; brand definitions may run slightly longer due to citation richness and the Facilitator notes paragraph carrying the per-framework Gotchas + embedding affordances + sibling recruitment + structured-form-fill cue; `components-and-rules` may sit at the upper end of the range due to the brandWeight vocabulary discussion, but a file over 70 lines is likely scope drift).
- No generic attribution in Primary sources. Each citation names specific authors and works.
- No Coverage map for `spacing-shape-motion` that conflates the three token categories into a single lens (the three-lens split is the load-bearing Gotcha).
- No suggestion in `colour-system` Facilitator notes that the user manually authors all ~26 roles (the Material 3 algorithmic generation is the framework's distinguishing feature; the four decision surfaces are seed, role-override, expression-axes, WCAG-pairings).
- No `token-architecture` Facilitator notes paragraph that omits the runs-first discipline (downstream System frameworks' tokens conform to this framework's naming grammar + tier model + lifecycle — the discipline is the framework's load-bearing position).
- No `components-and-rules` Facilitator notes paragraph that frames the deliverable as authored-by-question rather than generated-at-session-close-from-prior-outputs (the bulk of the deliverable derives from upstream framework outputs, not from this framework's question corpus).
