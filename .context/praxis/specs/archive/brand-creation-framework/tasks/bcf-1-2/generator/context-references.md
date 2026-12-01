# Context References — bcf-1-2

## Runtime reads (open before drafting)

These files are required reading before authoring the three category templates. The first seven are reading-list discovery context for the brand framework's category-template shape; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — the spec being implemented. The **Requirements / Workshop categories and sub-frameworks** section names every framework in each of the three brand categories (verbal × 9, visual × 9, system × 6). The order in the spec is the canonical default ordering.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 / bcf-1-2 section names the literal Character paragraph framing for each category and the default-ordering rationale (especially "token-architecture runs first within System because every downstream System framework's outputs are tokens").
3. `.frameworks/discovery/templates/categories/identity.md` — canonical category-template shape reference. The brand category templates mirror this shape exactly (H1 category name + `## Character` one-paragraph framing + `## Default ordering` one-paragraph framing).
4. `.frameworks/discovery/templates/categories/positioning.md` — second category-template example.
5. `.frameworks/discovery/templates/categories/audience.md` — third category-template example.
6. `.frameworks/discovery/templates/categories/messaging.md` — fourth category-template example.
7. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — the predecessor handoff. Confirms the `.frameworks/brand/templates/categories/` directory exists (bcf-1-1 created the tree). Read this before writing into the directory; if the predecessor handoff is missing or the directory does not exist, stop and flag.
8. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
9. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## What the predecessor reads tell you (anchor facts)

- **The category-template shape is fixed at three elements**: H1 category name; `## Character` (one paragraph framing the category's role in the brand-creation process); `## Default ordering` (one paragraph naming the framework sequence and the rationale). Discovery's four files all share this shape; the brand category templates do too.
- **Three brand categories**: Verbal (9 frameworks), Visual (9 frameworks), System (6 frameworks). The category order is verbal → visual → system in the framework's overall lifecycle (Verbal runs first because downstream Visual and System decisions reference verbal positioning; Visual runs second because it consumes Verbal's Aaker dimensions, archetype, three-words; System runs third because it codifies Verbal voice and Visual principles into tokens and components).
- **Verbal default ordering** (per spec Requirements): `brand-architecture` → `naming` → `aaker-dimensions` → `archetype-expression` → `voice-system` → `terminology-bank` → `do-dont-pairs` → `messaging-hierarchy` → `ai-voice`. The rationale: brand-architecture sets the monolithic↔branded-house spectrum that affects all subsequent verbal decisions; naming establishes the concrete identity; aaker-dimensions and archetype-expression set personality; voice-system and terminology-bank codify the voice; do-dont-pairs and messaging-hierarchy operationalise it; ai-voice produces the AI-applicable artefacts at the end.
- **Visual default ordering** (per spec Requirements): `semiotic-positioning` → `aaker-visual-bridge` → `visual-spectra` → `reference-gathering` → `pattern-surfacing` → `distilled-principles` → `fixed-vs-variable-decomposition` → `sensorial-coherence` → `inclusive-inputs`. The rationale: semiotic-positioning anchors the rigour underneath three-words; aaker-visual-bridge translates personality to visual qualities; visual-spectra and reference-gathering set the directional space; pattern-surfacing aggregates AI signal; distilled-principles produces testable rules; fixed-vs-variable-decomposition tags AI-applicability; sensorial-coherence and inclusive-inputs are cross-cutting checks.
- **System default ordering** (per spec Requirements and project plan): `token-architecture` → `colour-system` → `typography-system` → `spacing-shape-motion` → `imagery-iconography` → `components-and-rules`. **The project plan explicitly calls out** that token-architecture runs first because every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle. The category template must surface this rationale so the orchestrator's default-ordering surfaces token-architecture first.
- **Each Character paragraph names its consumption relationship**: Verbal is self-contained (runs first); Visual consumes Verbal's Aaker dimensions, archetype, and three-words; System consumes Verbal voice and Visual principles. The category template's Character paragraph must name what the category produces and what (if anything) it consumes from earlier categories.
- **System's structural-form bias**: the project plan and spec both name System as having a "structured form-fill bias" rather than fully open dialogue. The System category template's Character paragraph should reflect this — the System category is more form-fill than conversational compared to Verbal and Visual.

## What the new deliverables must contain (per-file structural contract)

### `.frameworks/brand/templates/categories/verbal.md`

- H1: `# Verbal`.
- `## Character` (one paragraph): name verbal identity as the foundational category that downstream Visual and System decisions reference; name the surface (naming, voice, narrative, terminology, AI-voice); name that Verbal sessions produce session artefacts with a structured YAML appendix carrying Logic-vs-Treatment tags and provenance citations; honour the prose-over-lists convention.
- `## Default ordering` (one paragraph): name the nine-framework default sequence verbatim (brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice); explain the rationale (brand-architecture as the spectrum-setter; naming as the concrete identity; aaker-dimensions + archetype-expression as personality; voice-system + terminology-bank as the codification; do-dont-pairs + messaging-hierarchy as operationalisation; ai-voice as the AI-applicable closer); name that this is a default, not a prescription — the user's preference overrides it.

### `.frameworks/brand/templates/categories/visual.md`

- H1: `# Visual`.
- `## Character` (one paragraph): name visual direction as the category that consumes Verbal's Aaker dimensions, archetype, and three-words; name the surface (semiotic positioning, visual spectra, references, pattern surfacing, distilled principles, fixed-vs-variable decomposition); name that visual sessions embed mermaid / inline HTML / SVG / image references for visual exploration (working assets land in `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`); honour the prose-over-lists convention.
- `## Default ordering` (one paragraph): name the nine-framework default sequence verbatim (semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs); explain the rationale (semiotic-positioning as the rigour anchor; aaker-visual-bridge as the personality-to-visual translator; visual-spectra and reference-gathering as the directional space; pattern-surfacing as the AI-aggregation step; distilled-principles as the testable-rules output; fixed-vs-variable-decomposition as the AI-applicability tag; sensorial-coherence and inclusive-inputs as cross-cutting checks); name the default-not-prescription clause.

### `.frameworks/brand/templates/categories/system.md`

- H1: `# System`.
- `## Character` (one paragraph): name System as the codification of Verbal voice and Visual principles into token and component artefacts; name the structured form-fill bias (System is more form-fill than open dialogue compared to Verbal and Visual); name the surface (token architecture, colour, typography, spacing-shape-motion, imagery-iconography, components-and-rules); name that System sessions also embed mermaid / inline HTML / SVG / image references where useful; honour the prose-over-lists convention.
- `## Default ordering` (one paragraph): name the six-framework default sequence verbatim (token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules); **explicitly call out that token-architecture runs first because every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle** (this is the load-bearing rationale the orchestrator's default-ordering depends on); explain the remaining sequence (colour and typography as the primary tokens; spacing-shape-motion as the secondary scale tokens; imagery-iconography as the asset surface; components-and-rules as the composition layer); name the default-not-prescription clause.

## What the new deliverables must NOT contain

- No additional H2 sections beyond `## Character` and `## Default ordering`. The two-section shape is fixed by discovery's precedent.
- No bulleted lists inside the Character or Default ordering paragraphs. The framework names within the default-ordering sequence can be inline (separated by `→` or commas), not vertical bullets.
- No per-framework detail content. The category templates are thin landing references; per-framework definitions live in `.frameworks/brand/templates/frameworks/{framework-id}.md` (authored in Phases 2–4, not in this task).
- No edits to the files outside `.frameworks/brand/templates/categories/`. The three deliverables are the only writes.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff so the spec or briefing can be reconciled. Specifically: if the spec's framework ordering has been edited since this briefing was written, the spec's ordering wins.
