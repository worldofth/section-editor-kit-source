# Context References — bcf-3-1

This briefing carries four content surfaces per `.context/praxis/templates/generator/context-references-conventions.md`: (1) predecessor-output runtime reads, (2) anchor facts + verbatim-quote anchors, (3) the live-files-win override clause, (4) the per-deliverable structural contract.

Phase 2 review (`.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`) prompt-evolution recommendation 1 is applied here: **the Anchor Facts section (Surface 2) carries the load-bearing extract verbatim, so the spec.md and project-plan.md reads are supplementary, not primary**. The two source files exceed the 25,000-token Read limit; the briefing pre-loads what the generator needs.

## Surface 1 — Predecessor-output runtime reads

These files are required reading before authoring the nine Visual framework-definition files under `.frameworks/brand/templates/frameworks/`. Items 1–6 are reading-list discovery context (the briefing's Anchor Facts already carry the load-bearing extracts; the source files are backup reads for fuller context); items 7–10 are mandatory predecessor + handoff templates.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Visual 9) and Architecture Overview. Token-count hint: this spec exceeds the 25,000-token Read limit; the briefing's Anchor Facts below carry the Visual-9 enumeration verbatim. If the Read tool refuses the whole file, fall back to `rg`-scoped reads (`rg -n -B0 -A40 'Visual \(9\)' .context/praxis/specs/brand-creation-framework/spec.md`) for the Visual-9 enumeration.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 3 / bcf-3-1 section names the per-file deliverable list and the five-section structural shape; Phase 3 Gotchas name the four per-framework subtleties (semiotic-positioning square, reference-gathering volume-via-references, sensorial-coherence digital-only scope, inclusive-inputs as constraint not QA). Token-count hint: this plan also exceeds the Read limit; the briefing's Anchor Facts below carry the Phase 3 Gotchas verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 '^### Phase 3' .context/praxis/specs/brand-creation-framework/project-plan.md`) if needed.
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — Visual-identity research section names each Visual framework's primary authors, works, methods, and citations. This is the canonical source for *the intellectual lineage and primary sources* per framework. Read the visual-identity section (the second major section after the intro paragraph) end-to-end.
4. `.frameworks/discovery/templates/frameworks/ikigai.md` — canonical framework-definition shape reference. Read end-to-end.
5. `.frameworks/discovery/templates/frameworks/storybrand.md` — second framework-definition example. Read end-to-end.
6. `.frameworks/discovery/templates/frameworks/three-word-brief.md` — third framework-definition example. Read end-to-end.
7. `.frameworks/brand/templates/frameworks/` (nearest-neighbour brand-shape precedent) — read at least three of the nine Verbal framework definitions authored by bcf-2-1 (suggested: `aaker-dimensions.md`, `voice-system.md`, `ai-voice.md`) to see how discovery's shape was carried into the brand framework. Each follows the canonical five-section spine; the citation density and prose register are the precedent for your Visual deliverables.
8. `.frameworks/brand/templates/categories/visual.md` — predecessor file from bcf-1-2. Its Default ordering paragraph names the nine Visual framework ids in their canonical sequence. Each of your deliverables uses one of those ids as its file slug.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read predecessor reference (item 8) before authoring. The nine framework-definition files must align with the Visual category template's Default ordering paragraph on two surfaces:

- **Framework ids (file slugs)**: the nine ids in `visual.md`'s Default ordering paragraph are the nine deliverable slugs. Each deliverable lands at `.frameworks/brand/templates/frameworks/{slug}.md`.
- **Framework category**: every deliverable is a Visual framework. The Verbal category (Phase 2) and System category (Phase 4) are out of scope.

If the predecessor file's id sequence differs from this briefing's Anchor Facts, the predecessor wins; reflect the predecessor's slug in the deliverable and flag the divergence in your handoff.

Also read three of bcf-2-1's nine Verbal framework definitions (item 7) before writing. They are the nearest-neighbour brand-shape precedent and demonstrate how discovery's five-section spine carried into the brand framework. Treat them as shape exemplars, not as content sources — your Visual content is sourced from `research-summary.md`'s visual-identity section, not from the Verbal definitions.

## Surface 2 — Anchor facts (verbatim-quote anchors)

### The nine Visual framework ids (from spec.md Requirements section)

The spec.md Requirements / Workshop categories section names the nine Visual frameworks as:

1. `semiotic-positioning` — Greimas/Semprini square (A / not-A / B / not-B with axes); rigour underneath three-words
2. `aaker-visual-bridge` — translates Aaker dimensions to visual qualities (sincerity → natural colours + rounded shapes; competence → structured grids + geometric sans; etc.) per research-backed mapping
3. `visual-spectra` — 5–7 axes with % positions (minimal↔maximal / geometric↔organic / restrained↔expressive / classical↔contemporary / warm↔cool / soft↔sharp / dense↔spacious)
4. `reference-gathering` — aspirational / adjacent (with COLLINS non-design adjacency requirement) / anti-references; each tagged by category (typography / colour / layout / photography / motion / density / hierarchy) and with articulated reasoning
5. `pattern-surfacing` — cross-reference AI pattern recognition; outputs recurring qualities, tensions, surprising connections; uses Barthes 3-layer decode (denotation / connotation / myth) as analysis grammar
6. `distilled-principles` — 3–5 Vignelli-style testable rules with reasoning and examples; Logic-vs-Treatment tag per principle at close
7. `fixed-vs-variable-decomposition` — Hübner / MIT Media Lab pattern; every visual principle tagged invariant or parameterised; bridge to AI-applicability
8. `sensorial-coherence` — Spence crossmodal research applied; visual decisions checked against motion behaviour (sonic out of scope for v1 digital brand)
9. `inclusive-inputs` — Microsoft Inclusive Design Toolkit principles fed in as visual-direction constraints (not bolt-on accessibility QA)

If the live spec.md disagrees with this enumeration, the live spec wins; flag the divergence in your handoff.

### Phase 3 Gotchas (load-bearing — verbatim from `project-plan.md` Phase 3)

The project-plan.md Phase 3 Gotchas section names four per-framework subtleties that must land in the corresponding Facilitator notes paragraph (and in the corresponding Coverage map's lens-id design where relevant):

**`semiotic-positioning` four-corner square** (verbatim):

> `semiotic-positioning` produces a 4-corner square structure (A / not-A / B / not-B with axes). Questions deploying this framework must surface the not-A and B axes explicitly, not just A. The visual-artefact authoring pattern includes a mermaid diagram for the square at session close; the question for that lens prompts the user to articulate the 4 corners as part of the answer.

For your framework definition: the Facilitator notes paragraph names the four-corner structure (A / not-A / B / not-B), names the not-A axis as the discipline's productive constraint, and points at the mermaid diagram as the visual-artefact authoring affordance at session close. The Coverage map should carry a lens that captures the four-corner articulation (a `square-articulation` or similarly-named lens slug works).

**`reference-gathering` volume-via-references** (verbatim):

> `reference-gathering` is the highest-volume framework — minimum 8 aspirational + 5 adjacent + 5 anti-references per the prior brief. Its question corpus is structurally simpler than other Visual frameworks (~3–4 questions, mostly prompting for the reference categorisation and reasoning), but its session artefacts grow the largest because they include the reference list itself. The framework definition's Facilitator notes section should call out that reference URLs/paths go into the session prose and image files go to `.context/brand/subjects/{subject-id}/assets/references/{category}/` (an init responsibility — Phase 1's init creates the directory structure; this framework's session populates it).

For your framework definition: the Facilitator notes paragraph names the volume-via-references shape (minimum 8 aspirational + 5 adjacent + 5 anti-references), names that the question corpus is intentionally small (bcf-3-2 will author 3–4 questions for this framework), and names the assets path `.context/brand/subjects/{subject-id}/assets/references/{category}/` (with `{category}` ∈ {aspirational, adjacent, anti}) as the destination for image references.

**`sensorial-coherence` digital-only v1 scope** (verbatim):

> `sensorial-coherence` is digital-only for v1 — it flags non-visual channels but does not generate sonic outputs. Its Facilitator notes section explicitly scopes to motion (covered in System category's `spacing-shape-motion`) and defers sonic to v2. Don't ship questions that assume sonic deliverables.

For your framework definition: the Facilitator notes paragraph explicitly scopes the framework to visual + motion (the latter cross-checks against System's `spacing-shape-motion` framework which Phase 4 will author), defers sonic to v2 with a one-sentence rationale, and names the motion-not-sonic boundary as a discipline. The Coverage map should not carry sonic-flavoured lens ids.

**`inclusive-inputs` as constraint not QA** (verbatim):

> `inclusive-inputs` differs from accessibility QA — it feeds Microsoft IDT principles in as visual-direction *constraints* (e.g., "approachable" brand-IS implies contrast minimums, motion-tolerance, cognitive-load decisions at the principles stage). Its questions surface these constraints alongside the visual-direction work, not after it.

For your framework definition: the Facilitator notes paragraph names the as-constraint-not-as-QA framing explicitly (the framework feeds inputs into the visual direction at the principles stage, not at validation), names Microsoft IDT's three principles (recognise exclusion / learn from diversity / solve for one, extend to many), and explicitly distinguishes the framework from accessibility QA (which happens at component implementation, not at brand direction).

### Visual-category visual-artefact-embedding affordances

The Visual category template (`.frameworks/brand/templates/categories/visual.md`) names visual-artefact embedding as a first-class feature of Visual sessions: mermaid diagrams, inline HTML swatches, SVG, and image references go inline in the session prose, with working assets landing in `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`. Per-framework affordances (for the Facilitator notes paragraph):

- `semiotic-positioning` — mermaid diagram for the square at session close (A / not-A / B / not-B with axes labelled)
- `aaker-visual-bridge` — inline HTML or markdown table mapping each Aaker dimension to visual qualities; optional SVG sketches of representative shape vocabularies
- `visual-spectra` — inline HTML swatch ranges with % position markers along each axis; one row per axis
- `reference-gathering` — image references (file paths or URLs) inline with prose articulation; image files land in `assets/references/{category}/`
- `pattern-surfacing` — inline tables or bulleted lists of recurring qualities + tensions + surprising connections, optionally with embedded reference-image thumbnails
- `distilled-principles` — Vignelli-style testable-rule formulations inline with rationale and one or two illustrative examples per rule
- `fixed-vs-variable-decomposition` — inline table tagging each principle as invariant or parameterised, with the parameter space named where parameterised
- `sensorial-coherence` — inline cross-modal mapping (visual ↔ motion) tables; no sonic artefacts
- `inclusive-inputs` — inline articulation of the IDT-derived constraints, named alongside the affected visual-direction decisions

### Sibling Verbal framework recruitment (for Facilitator notes)

The Visual category consumes the Verbal category's outputs. Per-framework recruitment notes (for the Facilitator notes paragraph):

- `semiotic-positioning` — recruits the discovery framework's three-words and (via brand-architecture) the positioning context
- `aaker-visual-bridge` — recruits `aaker-dimensions` (primary + secondary dimensions) verbatim; without bcf-2-1's `aaker-dimensions.md` outputs this framework has no input to translate
- `visual-spectra` — recruits `aaker-dimensions` and `archetype-expression` to set the directional space
- `reference-gathering` — recruits `archetype-expression` (the archetype pair informs aspirational reasoning) and the discovery framework's three-words
- `pattern-surfacing` — operates on the references gathered by `reference-gathering`; no direct Verbal recruitment beyond the implicit archetype/three-words anchoring
- `distilled-principles` — recruits all prior Visual frameworks; no direct Verbal recruitment beyond the implicit anchoring
- `fixed-vs-variable-decomposition` — operates on `distilled-principles` output; no direct Verbal recruitment
- `sensorial-coherence` — recruits `archetype-expression` (the archetype anchors motion-quality reasoning) and cross-checks against the (forthcoming) `spacing-shape-motion` System framework
- `inclusive-inputs` — recruits `aaker-dimensions` (e.g., sincerity → approachability constraints) and `voice-system` (constraints on language register feed back into visual-direction constraints on type and density)

### Primary sources from research-summary.md (per framework)

These are the canonical author + work + year references that each framework's Primary sources block should cite. Read `research-summary.md`'s visual-identity section for the full enumeration and URLs; the most load-bearing pins:

- `semiotic-positioning`: Algirdas Julien Greimas — semiotic square (1966); Andrea Semprini — brand application of the semiotic square (*Marche e mondi possibili* 1992)
- `aaker-visual-bridge`: David A. Aaker — *Brand Personality* foundation (JMR 1997); reasoned mapping work from contemporary design-system literature (e.g., the synthesis carried in IBM Carbon expression axes + Material 3 role-derivation discipline). The framework's translation map is derived rather than canonical; cite the Aaker source and one or two contemporary visual-translation references
- `visual-spectra`: derived from positioning practice (Wolff Olins tensions / productive polarities methodology, Vignelli-style discipline of testable directions); cite Wolff Olins (canonical late-20th-century practice writing) and Vignelli (Massimo Vignelli — *The Vignelli Canon* 2010)
- `reference-gathering`: COLLINS (non-design adjacency requirement — agency writing on the discipline of reference-collection); contemporary visual-research practice (e.g., agency case-studies on aspirational vs anti-reference collection)
- `pattern-surfacing`: Roland Barthes — *Mythologies* (1957) for the denotation / connotation / myth analysis grammar; Gui Bonsiepe — visual rhetoric writing (1965 onward) for the tagging vocabulary
- `distilled-principles`: Massimo Vignelli — *The Vignelli Canon* (2010) for the testable-rule format; Paula Scher — Pentagram principle-writing (interviews, talks); Bonsiepe rhetorical-figure vocabulary as tagging substrate
- `fixed-vs-variable-decomposition`: Patrik Hübner — Dynamic Brand Identities (web reference, ongoing); Pentagram — MIT Media Lab (2014) identity case study; Casa da Música identity (Sagmeister Walsh and earlier work) as the foundational precedent for parameterised visual identity
- `sensorial-coherence`: Charles Spence — *Multisensory Experiences* (Springer 2018) and his Oxford Crossmodal Research Lab body of work (peer-reviewed papers)
- `inclusive-inputs`: Microsoft — *Inclusive Design Toolkit* (2016+); cognition-expansion writing (Microsoft IDT 2022 cognition extension)

If the live `research-summary.md` carries different sources, the live file wins; cite what the live source names.

## Surface 3 — Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. The three most consequential live-files-win surfaces:

- If `spec.md`'s Requirements / Workshop categories section has been edited since this briefing was written, the live spec wins for the Visual-9 enumeration and the per-framework summaries.
- If `project-plan.md`'s Phase 3 Gotchas section has been edited since this briefing was written, the live plan wins for the four per-framework subtleties.
- If `research-summary.md`'s visual-identity section has been edited since this briefing was written, the live research-summary wins for the per-framework primary-source citations.

The live-files-win override is the runtime safety net; the briefing's Anchor Facts are pre-loaded to keep the briefing the primary read, not just a pointer.

## Surface 4 — Per-deliverable structural contract

### Common shape (all nine files)

Each of the nine files has exactly five structural elements, mirroring discovery's framework-definition shape (`ikigai.md`, `storybrand.md`, `three-word-brief.md`) and bcf-2-1's nine Verbal framework definitions:

1. **H1** — the framework name in Title Case (`# Semiotic Positioning`, `# Aaker Visual Bridge`, `# Visual Spectra`, `# Reference Gathering`, `# Pattern Surfacing`, `# Distilled Principles`, `# Fixed-vs-Variable Decomposition`, `# Sensorial Coherence`, `# Inclusive Inputs`).
2. **`## Purpose`** — two to three paragraphs naming what the framework does, the intellectual lineage (primary authors and their key works from the Anchor Facts per-framework citation pins), where the framework fits in the Visual category (which Verbal frameworks it recruits — see the per-framework recruitment notes above — and which downstream Visual or System frameworks consume from it), and what evidence supports it.
3. **`## Coverage map`** — three to five lens entries as a bulleted list. Each lens is a kebab-case slug followed by an em-dash and a one-line description of what the lens captures. The lens-id slugs you choose here are the canonical source for bcf-3-2's corpus `coverage_lenses[]` arrays — bcf-3-2 will mirror them byte-for-byte (cross-source-schema-parity lesson, weight 5, prescribed for bcf-3-2). Choose stable, kebab-case lens ids that capture genuine method dimensions, not surface labels.
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance: tactical moves, common cautions, where this framework's depth surface opens, which sibling Verbal frameworks it recruits (per the recruitment notes above), and which visual-artefact embedding affordances are expected at session-close (per the embedding-affordances notes above). For the four frameworks with specific gotchas (semiotic-positioning, reference-gathering, sensorial-coherence, inclusive-inputs), the Facilitator notes paragraph must name the gotcha framing explicitly (verbatim Anchor Facts quotes are the canonical wording).
5. **`## Primary sources`** — bulleted citation list. Each citation names author(s), work title, year, publisher (or URL for online sources). Avoid generic attribution ("various authors", "the standard literature") — cite specific people and works (the per-framework citation pins in the Anchor Facts above are the load-bearing starting point).

The five-section spine is byte-stable across discovery's framework templates and the nine Verbal framework definitions; the nine Visual framework definitions mirror it exactly. No additional H2 sections. The H3 sub-sections appear only inside Coverage map (as bulleted list items) or Primary sources (as bulleted list items).

### Per-deliverable filename and slug

The nine deliverables land at the following paths. The slug (filename minus `.md`) must match the framework id from the Visual category template's Default ordering paragraph and the spec's Requirements enumeration:

1. `.frameworks/brand/templates/frameworks/semiotic-positioning.md`
2. `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md`
3. `.frameworks/brand/templates/frameworks/visual-spectra.md`
4. `.frameworks/brand/templates/frameworks/reference-gathering.md`
5. `.frameworks/brand/templates/frameworks/pattern-surfacing.md`
6. `.frameworks/brand/templates/frameworks/distilled-principles.md`
7. `.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md`
8. `.frameworks/brand/templates/frameworks/sensorial-coherence.md`
9. `.frameworks/brand/templates/frameworks/inclusive-inputs.md`

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/frameworks/{slug}.md`. The path-error friction class observed once in Phase 2 (a stray write to `.frameworks/brand/tasks/...` instead of `.frameworks/brand/templates/...`) is preventable with this one-line check before each Write.

## What the new deliverables must NOT contain

- No category-conditional branching in framework prose (e.g., "if visual category, do X"). Each framework definition is self-contained for its single Visual framework; the Visual category is implicit in the file's location and the registry's `category: visual` entry.
- No definition files for Verbal or System frameworks (those are Phases 2 and 4 — Verbal already authored in Phase 2; System upcoming in Phase 4).
- No H3 or deeper section nesting beyond bulleted-list entries inside Coverage map and Primary sources.
- No file longer than ~60 lines (discovery's framework definitions are 25–30 lines; brand definitions may run slightly longer due to citation richness, but a file over 60 lines is likely scope drift).
- No generic attribution in Primary sources. Each citation names specific authors and works.
- No sonic-flavoured content in `sensorial-coherence` (digital-only v1; sonic deferred to v2).
- No accessibility-QA framing in `inclusive-inputs` (the framework is a visual-direction constraint surface, not a QA validation surface).
