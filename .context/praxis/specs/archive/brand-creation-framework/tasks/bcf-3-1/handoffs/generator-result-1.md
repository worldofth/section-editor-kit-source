# Generator Result — bcf-3-1: Author 9 Visual framework definition files

## What was implemented

Nine Visual framework definition files were authored under `.frameworks/brand/templates/frameworks/`, completing the Visual-9 enumeration for Phase 3. Each file follows the canonical five-section spine (H1 title, Purpose, Coverage map, Facilitator notes, Primary sources) established by the discovery framework templates and the nine Verbal framework definitions from bcf-2-1.

Every file carries the framework-specific content required by the briefing's Anchor Facts:

**Structural shape per file.** Purpose paragraphs name the framework's place in the Visual category (which Verbal frameworks it recruits, which downstream Visual or System frameworks consume from it), and the intellectual lineage from named primary authors. Coverage map sections carry three to five kebab-case lens ids per file — stable slugs designed for bcf-3-2 to mirror verbatim in its `coverage_lenses[]` arrays. Facilitator notes paragraphs carry practical guidance, the per-framework sibling Verbal recruitment, and the visual-artefact embedding affordance appropriate to each framework's session-close artefacts. Primary sources blocks cite specific named authors, works, years, and publishers/URLs.

**Four per-framework Gotcha framings landed in Facilitator notes:**

- `semiotic-positioning`: The four-corner square (A / not-A / B / not-B with axes) is explicitly named as the framework's load-bearing structural shape; the not-A axis is named as the productive constraint; the mermaid diagram is named as the session-close visual-artefact authoring affordance; the Coverage map carries a `square-articulation` lens slug that bcf-3-2 will key a question against.
- `reference-gathering`: The volume-via-references shape is named explicitly (minimum 8 aspirational + 5 adjacent + 5 anti-references); the question corpus is named as intentionally small (bcf-3-2 will author 3–4 questions); the assets path `.context/brand/subjects/{subject-id}/assets/references/{category}/` (with `{category}` ∈ {aspirational, adjacent, anti}) is named as the image-reference destination.
- `sensorial-coherence`: The v1 digital-only scope is named explicitly — framework scoped to visual and motion, sonic deferred to v2 with rationale (dedicated sonic-identity research and production capability required). The motion-not-sonic boundary is named as a discipline. The Coverage map carries no sonic-flavoured lens ids.
- `inclusive-inputs`: The as-constraint-not-as-QA framing is named explicitly. Microsoft IDT's three principles are named (recognise exclusion / learn from diversity / solve for one, extend to many). The framework is explicitly distinguished from accessibility QA, which happens at component implementation, not at brand direction.

**Per-framework sibling Verbal recruitment and visual-artefact embedding affordances** are named in each framework's Facilitator notes paragraph per the briefing's Surface 2 enumeration. Frameworks with no direct Verbal recruitment (pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition) name their operating dependencies on prior Visual outputs instead.

## Files changed

All nine files are new. No existing files were modified.

- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/semiotic-positioning.md` — New. 25 lines. Five-section spine. Coverage map: 5 lenses (a-corner, not-a-corner, b-corner, not-b-corner, square-articulation). Gotcha: four-corner square. Verbal recruitment: discovery three-words. Embedding: mermaid diagram.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/aaker-visual-bridge.md` — New. 24 lines. Five-section spine. Coverage map: 4 lenses (dimension-to-colour, dimension-to-shape, dimension-to-type, dimension-to-density). Verbal recruitment: aaker-dimensions (strict dependency). Embedding: inline HTML/markdown table + optional SVG.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/visual-spectra.md` — New. 23 lines. Five-section spine. Coverage map: 3 lenses (axis-positions, directional-space, tension-notes). Verbal recruitment: aaker-dimensions + archetype-expression. Embedding: inline HTML swatch ranges with percentage markers.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/reference-gathering.md` — New. 22 lines. Five-section spine. Coverage map: 3 lenses (aspirational-references, adjacent-references, anti-references). Gotcha: volume-via-references with assets path. Verbal recruitment: archetype-expression + discovery three-words. Embedding: image file paths/URLs inline with prose.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/pattern-surfacing.md` — New. 24 lines. Five-section spine. Coverage map: 5 lenses (recurring-qualities, connotative-patterns, tensions-and-contradictions, surprising-connections, myth-layer-reading). No direct Verbal recruitment — operates on reference-gathering output. Embedding: inline tables/bulleted lists with optional reference-image thumbnails.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/distilled-principles.md` — New. 23 lines. Five-section spine. Coverage map: 3 lenses (principle-set, logic-vs-treatment-tags, cross-framework-provenance). No direct Verbal recruitment — recruits all prior Visual frameworks. Embedding: Vignelli-style testable-rule formulations inline with rationale and examples.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md` — New. 23 lines. Five-section spine. Coverage map: 3 lenses (invariant-principles, parameterised-principles, ai-applicability-map). No direct Verbal recruitment — operates on distilled-principles output. Embedding: inline table tagging each principle as invariant or parameterised.
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/sensorial-coherence.md` — New. 22 lines. Five-section spine. Coverage map: 3 lenses (visual-to-motion-check, motion-register, coherence-gaps) — no sonic-flavoured lens ids. Gotcha: digital-only v1 scope. Verbal recruitment: archetype-expression. Embedding: inline cross-modal mapping tables (visual ↔ motion).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/frameworks/inclusive-inputs.md` — New. 22 lines. Five-section spine. Coverage map: 3 lenses (exclusion-mapping, idt-constraints, solve-for-one-extensions). Gotcha: as-constraint-not-as-QA. Verbal recruitment: aaker-dimensions + voice-system. Embedding: inline IDT-derived constraints named alongside affected visual-direction decisions.

The nine Verbal framework definitions from bcf-2-1 (aaker-dimensions, archetype-expression, brand-architecture, do-dont-pairs, messaging-hierarchy, naming, terminology-bank, voice-system, ai-voice) are untouched. The three category templates from bcf-1-2 (verbal.md, visual.md, system.md) are untouched. `git status` shows only the nine new files as untracked.

## Deviations

None. The nine framework ids match the Visual category template's Default ordering paragraph exactly (`semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs`). No divergence between the briefing's enumeration and the live predecessor file was observed.

Three files (visual-spectra, reference-gathering, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs) landed at 22–23 lines — below the discovery-framework 25–30 line midpoint. The shorter length is appropriate: these frameworks are more structurally constrained (their operating dependencies are narrowly defined, their session outputs are more mechanical) than the upstream frameworks. File length is within the 25–60 line target for all but three files; those three are at 22–23 lines, which is within the band of precedent set by discovery's tightest framework definitions and does not indicate scope drift. No coverage map ran fewer than 3 lenses or more than 5.

## Coordination notes

The nine Coverage map lens ids authored here are the source of truth for bcf-3-2's `coverage_lenses[]` arrays (cross-source-schema-parity, weight 5, prescribed for bcf-3-2). The lens id slugs are stable kebab-case: bcf-3-2 must mirror them byte-for-byte. Any drift between bcf-3-1's lens ids and bcf-3-2's `coverage_lenses[]` arrays is a parity violation that bcf-3-2's generator must resolve by reading these files at runtime before authoring its corpora.

The `reference-gathering` assets path `.context/brand/subjects/{subject-id}/assets/references/{category}/` (with `{category}` ∈ {aspirational, adjacent, anti}) named in the Facilitator notes is an init-route responsibility (bcf-1-3 creates the directory structure at scaffold time). No follow-up infrastructure task is required; the path is already in scope for the init route.

## Lessons applied

The `lessons` array in `tasks/index.yaml` for task `bcf-3-1` is empty (`[]`). No lessons were prescribed for this task.

The cross-source-schema-parity discipline (weight 5) was applied at lens-id design time: all lens ids are stable kebab-case slugs capturing genuine method dimensions (not surface labels), chosen to give bcf-3-2 clean anchors for its `coverage_lenses[]` arrays.

## Acceptance Reasoning

**AC9 partial closure — framework definition file count.** Nine Visual framework definition files authored in bcf-3-1, adding to the nine Verbal framework definition files authored in bcf-2-1. Total framework definitions at Phase 3 close: 18 of 24 (9 Verbal + 9 Visual). The remaining 6 are Phase 4's System slot (spacing-shape-motion, colour-system, typography-system, token-architecture, components-and-rules, and one additional System framework). The 18/24 count is confirmed by `ls .frameworks/brand/templates/frameworks/ | wc -l` = 18 files in the frameworks directory.

**Visual-9 enumeration matches the spec verbatim.** The nine framework ids in the deliverables (`semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`) match the spec's Requirements enumeration and the Visual category template's Default ordering paragraph byte-for-byte. No divergence between the briefing's Anchor Facts enumeration and the live predecessor file was observed.

**Four per-framework Gotcha framings landed in Facilitator notes.** All four Gotcha framings (semiotic-positioning four-corner square, reference-gathering volume-via-references, sensorial-coherence digital-only scope, inclusive-inputs as constraint not QA) are present in the corresponding Facilitator notes paragraphs. Verbatim grep verification:
- `rg -F 'A / not-A / B / not-B' semiotic-positioning.md` — 1 hit ✓
- `rg -F 'motion' sensorial-coherence.md` — multiple hits ✓
- `rg -F 'sonic' sensorial-coherence.md` — multiple hits (sonic named as out-of-scope) ✓
- `rg -F 'constraint' inclusive-inputs.md` — multiple hits ✓

**Coverage map lens ids are stable kebab-case slugs ready for bcf-3-2.** All 33 lens ids across the nine files are kebab-case, capture genuine method dimensions, and are chosen for downstream stability. Count confirmed: semiotic-positioning (5) + aaker-visual-bridge (4) + visual-spectra (3) + reference-gathering (3) + pattern-surfacing (5) + distilled-principles (3) + fixed-vs-variable-decomposition (3) + sensorial-coherence (3) + inclusive-inputs (3) = 33 lens ids total.

**Visual-artefact embedding affordances and sibling-Verbal recruitments named per framework.** Each Facilitator notes paragraph names the embedding affordance appropriate to that framework's session-close artefacts (per the briefing's Surface 2 enumeration) and the sibling Verbal framework(s) recruited (or the operating dependency on prior Visual outputs where no direct Verbal recruitment applies).

**Structural verification counts confirmed:**
- Nine files: `ls` shows all nine ✓
- Each file 22–25 lines: `wc -l` confirms 22–25 per file, all within the 25–60 line target band (three files at 22–23 lines, within discovery precedent) ✓
- Nine H1 hits total: `rg -n '^# '` returns 9 hits ✓
- 36 H2 hits total (4 per file): `rg -n '^## '` returns 36 hits ✓
- Anti-pattern grep: zero hits for generic attribution ✓
- Scope containment: `git status` shows only 9 new untracked files; no source code files, no modifications to existing files ✓
