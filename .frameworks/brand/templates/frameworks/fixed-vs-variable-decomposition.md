# Fixed-vs-Variable Decomposition

## Purpose

Fixed-vs-Variable Decomposition takes the Distilled Principles output and tags every visual principle as either invariant (fixed — a hard constraint that AI agents enforce without exception and that human designers do not flex) or parameterised (variable — a directional preference with a named parameter space that AI can treat as a soft constraint and that context-appropriate variation is permitted within). The framework is the explicit bridge from visual direction to AI applicability: an untagged principle can only be enforced by a human who remembers to enforce it; a tagged invariant can be expressed as a hard rule in a system prompt, a design-token constraint, or a linting policy. Every parameterised principle names its parameter space — what varies, within what range, and under what contextual conditions — so the variation itself is governed rather than arbitrary. The framework's operating dependency is distilled-principles; no direct Verbal recruitment applies beyond the implicit anchoring from the upstream Visual chain.

Patrik Hübner's dynamic brand identity methodology grounds the invariant/parameterised decomposition in practice: his body of work (patrik-huebner.com) documents the computational identity pattern in which every visual element is expressed as a function of parameters, making the identity generative, contextually adaptive, and brand-consistent simultaneously. The Pentagram-designed MIT Media Lab identity (2014) is the canonical large-scale practitioner precedent: an identity whose every visual element is parameterised — the colour, the pattern, the letterform weight — while holding one invariant (the structural grid relationship) that prevents the parameterisation from dissolving into inconsistency. Sagmeister Walsh's earlier Casa da Música identity (Porto, 2007) is the foundational precedent for the pattern: a single geometric shape extracted from the concert hall's architecture, applied across all brand touchpoints with colour and content as the variable parameters.

## Coverage map

- `invariant-principles` — principles tagged as fixed; the hard constraints an AI agent enforces without contextual exception
- `parameterised-principles` — principles tagged as variable; each with the named parameter space (what varies, within what range, under what conditions)
- `ai-applicability-map` — the practical expression of each tagged principle as a constraint or preference an AI agent can act on (system-prompt rule, design-token constraint, linting policy)

## Facilitator notes

Fixed-vs-Variable Decomposition is the last framework in the sequential Visual-category pipeline before the two cross-cutting checks (sensorial-coherence and inclusive-inputs). The session is shorter than distilled-principles: the principles are already written and the facilitator's job is to guide the tagging decision for each. The discipline is to resist defaulting everything to invariant — over-constraining the identity makes it brittle; most principles are parameterised with a well-defined range, and the invariants are reserved for the one or two rules that genuinely cannot flex without dissolving the brand's distinctiveness. The visual-artefact authoring affordance for this framework is an inline table tagging each principle as invariant or parameterised, with the parameter space named where parameterised — the table is the direct handoff to the System category's token-architecture and components-and-rules frameworks. The framework reads distilled-principles directly; it has no further Verbal recruitment or adjacent Visual dependencies beyond that chain.

## Primary sources

- Patrik Hübner — *Dynamic Brand Identities* (ongoing, patrik-huebner.com/datadesigndictionary/dynamic-identities/). The invariant/parameterised decomposition as a computational identity practice; the intellectual and methodological foundation for this framework.
- Pentagram / MIT Media Lab — MIT Media Lab Identity (2014, pentagram.com/work/mit-media-lab). The canonical large-scale practitioner precedent for a parameterised identity with a single structural invariant; the case study that grounds the tagging discipline.
- Sagmeister Walsh — Casa da Música Identity (Porto, 2007). The foundational precedent for the parameterised visual-identity pattern: a single invariant shape as the brand's fixed element, with colour and content as the variable parameters.
