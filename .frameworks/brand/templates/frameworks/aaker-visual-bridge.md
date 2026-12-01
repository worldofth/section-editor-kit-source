# Aaker Visual Bridge

## Purpose

Aaker Visual Bridge translates the Verbal category's Aaker dimension profile into concrete, actionable visual qualities — without this framework, the brand's personality dimensions remain abstract adjectives that designers interpret inconsistently. The framework operates as a direct handoff consumer: it reads the aaker-dimensions output verbatim (primary and secondary dimension assignments, on-brand vs off-brand trait inventory) and produces a mapping table from each dimension position to a specific visual register: sincerity maps to natural colour palettes, rounded shapes, and humanist typefaces; competence maps to structured grids, geometric sans serifs, and restrained density; sophistication maps to high-contrast palettes, editorial typographic hierarchies, and minimal surface noise; excitement maps to saturated accents, dynamic asymmetry, and expressive letterform contrasts; ruggedness maps to textural surfaces, high-density layouts, and robust slab or condensed type. Without the aaker-dimensions output, this framework has no input to translate; it is a strict downstream consumer, not a discovery exercise. Its output feeds visual-spectra (which calibrates the perceptual axis positions against the translated visual qualities) and reference-gathering (which uses the translated qualities as the selection filter for aspirational references).

David A. Aaker's 1997 brand personality work established the dimensional framework whose translations this bridge operationalises. The translation map itself is derived rather than canonical — no single peer-reviewed study specifies which typefaces correspond to which Aaker dimensions — and draws on contemporary design-system expression disciplines. IBM Carbon's expression axes (productive vs expressive) and Material Design 3's role-derivation discipline (which derives shape, colour, and motion roles algorithmically from a single personality seed) both demonstrate the translation discipline applied at scale; they function as the closest practitioner analogues to the Aaker-to-visual mapping this framework produces.

## Coverage map

- `dimension-to-colour` — for each active Aaker dimension, the colour temperature, saturation, and palette-role direction (primary, accent, neutral)
- `dimension-to-shape` — shape vocabulary per dimension (rounded vs geometric vs angular vs organic); applies to UI elements, iconography, and photography framing
- `dimension-to-type` — typographic register per dimension (humanist vs geometric sans vs editorial serif vs slab); weight range and contrast discipline
- `dimension-to-density` — layout density and visual weight per dimension; informs spacing decisions downstream in the System category

## Facilitator notes

This framework's session should not re-interrogate the subject about personality — the aaker-dimensions work is complete and this session reads it, not re-derives it. The facilitator's job is to guide the subject through the translation table, confirming or adjusting the default mappings against the brand's specific context. Default mappings are useful starting points but carry cultural and category assumptions that may not hold: a sincerity-primary brand in financial services may reject the default rounded-shapes mapping because roundedness reads as informal in that sector; the facilitator names this as a dimension-to-shape tension worth naming explicitly rather than suppressing. The visual-artefact authoring affordance for this framework is an inline HTML or markdown table mapping each dimension to its translated visual qualities, with optional SVG sketches of representative shape vocabularies — the table becomes the handoff artefact that reference-gathering and visual-spectra consume at their session opens. Verbal recruitment: the aaker-dimensions output is the sole upstream dependency; this framework cannot run until aaker-dimensions is committed.

## Primary sources

- David A. Aaker — "Dimensions of Brand Personality" (Journal of Marketing Research, 1997, American Marketing Association). The five-dimension scale; the empirical foundation whose dimension positions this bridge translates into visual qualities.
- IBM — *Carbon Design System Expression Axes* (IBM, carbondesignsystem.com). Productive-vs-expressive axis as a practical translation mechanism from brand personality to design-token and component-expression decisions.
- Google — *Material Design 3 — Design Tokens and Roles* (Google, m3.material.io/foundations/design-tokens). Role-derivation discipline: how a personality seed generates shape, colour, and motion roles algorithmically; the closest large-scale practitioner analogue to the Aaker-to-visual translation.
