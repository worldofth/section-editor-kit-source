# Generator Result — bcf-1-2

## What was implemented

Three new category template files were authored at `.frameworks/brand/templates/categories/` — `verbal.md`, `visual.md`, and `system.md` — following the two-section shape established by discovery's four category templates (identity, positioning, audience, messaging). Each file contains exactly three structural elements: an H1 category name, a `## Character` paragraph framing the category's role and surface area, and a `## Default ordering` paragraph naming the spec-verbatim framework sequence with rationale. No additional H2 or H3 sections are present; no bulleted internal lists appear in either paragraph.

The verbal category template frames Verbal as the foundational category that downstream Visual and System decisions reference, names the YAML appendix with Logic-vs-Treatment tags and provenance citations as load-bearing for consumers, and lists all nine frameworks in the canonical sequence (brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice) with per-framework rationale embedded inline. The visual category template frames Visual as the category consuming Verbal's Aaker dimensions, archetype, and three-words, explicitly names the mermaid/HTML/SVG/image-reference embedding convention and the working assets path, and lists all nine frameworks (semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs) with per-framework rationale. The system category template explicitly names System's structured form-fill bias (contrasting it with the more open conversational shape of Verbal and Visual), covers the token architecture/colour/typography/spacing-shape-motion/imagery-iconography/components-and-rules surface, notes the same mermaid/HTML/SVG/image-reference embedding capability, and lists all six frameworks (token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules) with the load-bearing rationale that token-architecture runs first because every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle.

All three files' default-ordering paragraphs contain the spec-verbatim framework sequence for their respective category, confirmed by post-write `rg -F` verification greps returning one hit per framework ID.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/templates/categories/verbal.md` — New file; H1 `# Verbal` + `## Character` (one paragraph framing verbal identity as foundational category, naming the surface and YAML appendix convention) + `## Default ordering` (nine-framework sequence with per-framework rationale).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/categories/visual.md` — New file; H1 `# Visual` + `## Character` (one paragraph naming Visual's consumption of Verbal's Aaker/archetype/three-words, the visual surface, and the working-assets path) + `## Default ordering` (nine-framework sequence with per-framework rationale).
- `/data/projects/wp-component-editor/.frameworks/brand/templates/categories/system.md` — New file; H1 `# System` + `## Character` (one paragraph naming System's form-fill bias, the codification surface, and the visual-embedding capability) + `## Default ordering` (six-framework sequence with token-architecture-first rationale).

## Deviations

None. The predecessor task `bcf-1-1` created the `.frameworks/brand/templates/categories/` directory as stated in its generator handoff. The three deliverables match the prompt's structural specifications exactly. No existing files were modified.

## Coordination notes

The three category template files authored here are consumed by two downstream tasks: `bcf-1-3` (the `init` route SKILL) copies them into `.context/brand/categories/` at scaffold time, and the Phase 5 `brand` orchestrator reads the `## Default ordering` paragraph to surface the right framework first when a user enters a category for the first time. The framework IDs in each file's default-ordering paragraph are byte-identical to the IDs named in the spec's Requirements section and must remain so across any downstream edits. The System category's token-architecture-first rationale is load-bearing for the orchestrator's default-ordering logic — it is the only rationale paragraph that names an architectural invariant (downstream System frameworks produce tokens conforming to token-architecture's grammar) rather than a sequencing preference.

## Lessons applied

The `lessons` array in `tasks/index.yaml` for task `bcf-1-2` is empty (`[]`). No lessons were prescribed for this task.

## Acceptance Reasoning

The spec's Acceptance Criteria most directly touched by this task are those governing the workshop categories and their default orderings being represented — the category templates are the surface that the `init` route and the `brand` orchestrator read to surface the correct framework sequence per category.

**Verbal category template — nine frameworks in the specified order:**

The file names the sequence brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice verbatim in the `## Default ordering` paragraph. Pre-publish `rg -c` for each of the nine framework IDs returns exactly 1 count per ID (each appears once, inside the default-ordering paragraph). The rationale for each framework's position in the sequence is embedded inline: brand-architecture as the monolithic↔branded-house spectrum-setter; naming as the concrete identity anchor; aaker-dimensions and archetype-expression as the personality and behavioural character layer; voice-system and terminology-bank as the codification layer; do-dont-pairs and messaging-hierarchy as the operationalisation layer; ai-voice as the AI-applicable artefact closer. Count confirmed: nine framework IDs present.

**Visual category template — nine frameworks in the specified order:**

The file names the sequence semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs verbatim in the `## Default ordering` paragraph. Pre-publish `rg -c` for each of the nine framework IDs returns exactly 1 count per ID. The rationale is embedded inline: semiotic-positioning as the semiotic rigour anchor; aaker-visual-bridge as the personality-to-visual translator; visual-spectra and reference-gathering as the directional space; pattern-surfacing as the AI-aggregation step; distilled-principles as the testable-rules output; fixed-vs-variable-decomposition as the AI-applicability tag; sensorial-coherence and inclusive-inputs as cross-cutting checks. Count confirmed: nine framework IDs present.

**System category template — six frameworks in the specified order, with token-architecture first:**

The file names the sequence token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules verbatim in the `## Default ordering` paragraph. Pre-publish `rg -c` for each of the six framework IDs returns exactly 1 count per ID. Token-architecture is named first and its load-bearing rationale is stated explicitly: every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle — without token-architecture as the spectrum-setter, the per-token frameworks would produce incompatible shapes. The remaining sequence rationale follows: colour-system and typography-system as the primary tokens most directly consumed by component authoring; spacing-shape-motion as the secondary scale tokens; imagery-iconography as the asset surface; components-and-rules as the composition layer. Count confirmed: six framework IDs present.
