# In your three-tier token model — primitive, semantic, component — name which tier each downstream consumer addresses, and what is the rationale for preventing consumers from skipping tiers?

## Purpose

This question surfaces the tier-model's consumer-routing contract: the principle that different consumers address different tiers, and that addressing the wrong tier (typically a UI component that reads primitive values directly) produces a token system that is brittle under theming and rebrand. The three-tier hierarchy — primitive (raw values with no semantic meaning), semantic (intent-carrying aliases that primitives feed), component (scoped semantic tokens for specific component contexts) — is the structural organisation that gives the token system its maintainability. Without an explicit consumer-routing contract, individual developers and AI agents make locally-rational decisions that violate the tier boundary and introduce coupling that prevents future token evolution.

The question is a form-fill-bias depth question: it is not asking "what tiers do you have?" but rather "which tier does each consumer address and what is the rationale?" The rationale captures the brand's specific understanding of why the tier-skipping prohibition matters — which may be framed in terms of theming (brand-theme switching requires only semantic-tier changes), AI-applicability (agents read semantic tokens whose names carry intent, not primitive tokens whose names carry only raw values), or rebrand cost (semantic-tier re-aliasing without component-tier changes is the target rebrand path).

## Expectation

A good answer names at least three consumer types (component code, design tooling, AI agents / synthesis bundle) and the tier each addresses, with a one-sentence rationale per tier boundary. The facilitator should listen for whether the rationale is technical (semantic tokens carry intent; primitive tokens are opaque) or operational (changing a primitive token propagates to all semantic tokens that alias it, which is the intended theming vector, not a side effect to work around). Both rationale types are valid; the structured-form-fill answer is the per-consumer routing table plus the rationale for each boundary.

## Deployment hints

Deploy this question after the naming-grammar lens questions have established the grammar's structure. The tier-model lens is the second major surface of the token-architecture session; beginning it with the consumer-routing question grounds the abstract tier hierarchy in the specific context of how the brand's consumers will access the tokens. For brands with an existing component library, the consumer-routing answer may surface a tier-skipping pattern that is already present in the codebase — noting that finding at session close as a technical-debt item is a useful artefact.

## History

- created: 2026-06-05
- source: Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+); the three-tier primitive/semantic/component hierarchy and the consumer-routing contract are central to Curtis's token-architecture discipline; W3C Design Tokens Community Group — *Design Tokens Specification* v1 (2025); the DTCG spec's aliasing mechanism (token references via `{token.path}` syntax) is the formal expression of the tier-aliasing discipline
- weight history: [initial: 2 at 2026-06-05; no prior changes]
