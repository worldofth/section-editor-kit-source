# Which atomic tiers are in scope for this brand's component inventory — atoms, molecules, organisms, and/or recipes — and name the candidate components at each in-scope tier that the session-close generation will produce metadata for?

## Purpose

This question establishes the inventory scope before the session-close generation begins. The components-and-rules framework produces the largest structured-data deliverable in the System category — per-component metadata with brandWeight tags and do/don't pairs for every component in scope — but the generation is only as complete as the scope definition. A scope that names "all components" without enumerating the atomic tiers and candidate list will produce an incomplete inventory because the generator has no reliable way to enumerate the component set from first principles.

The atomic-tier framing recruits Brad Frost's Atomic Design vocabulary, which the components-and-rules framework adopts as its composition-hierarchy model: atoms are the smallest interactive elements (button, input, badge, icon); molecules are combinations of atoms that function as a unit (search field = input + button + icon; form field = label + input + validation message); organisms are complex UI sections (navigation, card grid, hero section); recipes are product-specific compositions that combine organisms into page-section patterns. Naming which tiers are in scope for the inventory sets the boundary for the session-close generation and prevents scope-creep during that generation.

## Expectation

A good answer names the in-scope tiers and, for each tier, names at least three to five candidates that the subject would expect to see in the completed inventory. The candidate list is provisional — the session-close generation may surface additional candidates — but a starting list enables the generator to validate that the output is plausible. The facilitator should listen for whether the scope is appropriate to the brand's current maturity: a brand in early-stage product development should scope to atoms and molecules; a brand with an established product should scope to organisms and recipes as well. An overly ambitious scope (all four tiers for an early-stage product) is a session-risk flag worth noting.

## Deployment hints

Deploy this question at the start of the component-inventory lens, at the very beginning of the components-and-rules session. The inventory scope is needed before any other decision can proceed, because the brandWeight assignment and do/don't generation both depend on knowing which components are in scope. For brands with an existing component library (a Storybook, a Figma component set, or a documented design system), the facilitator should ask the subject to reference the existing library as the inventory source rather than deriving the list from scratch.

## History

- created: 2026-06-05
- source: Brad Frost — *Atomic Design* (2016; atoms-molecules-organisms-templates-pages hierarchy); Brad Frost — *Introducing Subatomic* (2024–2025; tokens as the subatomic tier below atoms; recipes as the tier above organisms for product-specific compositions); shadcn — *Registry Schema* (2023+; the registry's component-metadata shape as the downstream consumer of the inventory scope definition)
- weight history: [initial: 2 at 2026-06-05; no prior changes]
