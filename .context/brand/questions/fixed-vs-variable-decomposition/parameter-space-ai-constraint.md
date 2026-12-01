# For each parameterised principle, translate its parameter specification into the form of an AI soft constraint — a preference the AI treats as the default direction, with named conditions under which the parameter is allowed to move and the range within which it can move. What does that constraint look like?

## Purpose

This question completes the ai-applicability-map lens by translating parameterised principles into AI soft constraints — the form in which the AI brand-framework runner at Phase 5 will consume the principles for contextual generation tasks. A soft constraint is a preference register with named override conditions and defined ranges: the AI follows the preference by default, applies the override condition when the context matches, and stays within the defined range even when overriding. The translation exercise for parameterised principles is as discipline-demanding as the invariant translation: the AI cannot interpolate the intent of "it flexes on data surfaces" without knowing what flexes, by how much, and under what condition.

## Expectation

A good answer states each parameterised principle as a soft constraint with three components: the default direction (what the AI applies in the absence of a context trigger), the override condition (what context activates the parameter movement), and the parameter range (the bounds within which the movement can occur). "Default: use regular weight typeface at 16px for body text. Override: on data-dense surfaces (tables, dashboards with more than 8 data columns), allow medium weight at 14px. Range: never below 13px; never heavier than medium weight regardless of density." is a complete soft-constraint specification.

## Deployment hints

The facilitator should verify that the override condition is specific enough to be detectable by an AI: "data-dense surfaces" is borderline; "tables or dashboards with more than 8 data columns" is detectable. The constraint specification is the final deliverable of the fixed-vs-variable-decomposition session and the direct input for the Phase 5 AI system configuration.

## History

- created: 2026-06-05
- source: Hübner Dynamic Brand Identities (adaptive identity systems and AI-applicability research); Pentagram MIT Media Lab identity (2014) as a case of parametric identity design; Casa da Música identity (Porto, Sagmeister & Walsh, 2007) as a case of systematic colour parameterisation within a structural invariant; the soft-constraint specification format is an original workshop instrument for AI-native brand framework application
- weight history: [initial: 2 at 2026-06-05; no prior changes]
