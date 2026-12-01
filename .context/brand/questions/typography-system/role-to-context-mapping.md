# Map each type role to its context — which heading level maps to h1 through h6, which scale step maps to body copy, caption, label, overline, and code — and where the mapping is non-obvious, what is the rationale for that specific assignment?

## Purpose

This question produces the hierarchy-rules lens's first deliverable: the role-to-context mapping table that tells component authors, AI agents, and content systems which type token to apply in which context. The mapping table is not automatically derivable from the type ramp — a brand may have a scale step that is numerically between body and caption but semantically the label type, or a scale step that is at the heading level but optically serves best as an overline. The non-obvious assignments are the load-bearing decisions that require rationale: when the mapping is unexpected, the rationale is the only thing that prevents a future implementer from "correcting" the mapping to the expected pattern.

The H1-through-H6 mapping is particularly consequential for document-structure contexts (content management, editorial, long-form web): the heading level is a semantic HTML attribute that affects accessibility and SEO, so a type token assigned to H3 contexts should not be a scale step that visually reads as equivalent to body copy. The mapping table makes this constraint explicit and auditable.

## Expectation

A good answer enumerates the mapping for every context the brand recognises (H1–H6, body, body-small, caption, label, overline, code are the standard set), with a one-line rationale for any non-obvious assignment. The facilitator should listen for whether the mapping is complete (all contexts named) or partial (only heading and body assigned, with label and caption unresolved). A complete mapping, even with provisional assignments for less-used contexts, is more useful than a partial one. If the brand has a tertiary auxiliary typeface (monospace code, display-only script), the facilitator should prompt for the context mapping for that typeface's scale steps separately.

## Deployment hints

Deploy this question to open the hierarchy-rules lens cluster, after the modular-scale lens questions are complete. The role-to-context mapping is most productive when the type ramp values are already on record, so the mapping exercise can verify that adjacent scale steps do not produce ambiguous role assignments. For brands whose products span editorial (long-form) and interface (short-form, dense) contexts, the facilitator should prompt for whether the role-to-context mapping differs between contexts — a content-heavy marketing site and a data-dense dashboard may require different label-role assignments from the same type system.

## History

- created: 2026-06-05
- source: Ellen Lupton — *Thinking with Type* (Princeton Architectural Press, 2010+); Lupton's hierarchy-and-context mapping discipline is the source for the role-to-context mapping methodology; Robert Bringhurst — *The Elements of Typographic Style* (Hartley & Marks, 4th ed. 2012); Bringhurst's heading-level semantic grounding in classical typographic hierarchy provides the rationale for non-obvious H-level assignments
- weight history: [initial: 2 at 2026-06-05; no prior changes]
