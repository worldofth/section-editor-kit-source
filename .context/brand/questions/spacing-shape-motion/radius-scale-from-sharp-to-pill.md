# Walk through your border-radius scale from sharp to pill — for each named radius token, what is the pixel or rem value, which component contexts is it intended for, and what is the visual-register rationale for placing that component at that point on the scale?

## Purpose

This question produces the shape-radius lens's primary deliverable: the radius token set as a record of value, intended context, and visual-register rationale per step. The radius scale is the shape vocabulary of the entire component set — every interactive element, card, modal, badge, and input field expresses the brand's form language through its border radius. A radius scale that is not anchored in component contexts and visual-register rationale is a set of numbers that component authors apply inconsistently, producing a form language that is incoherent across the product.

The visual-register rationale is the depth-surface component of this question. A brand that uses sharp corners (0px radius) is communicating precision, rigidity, or authority — the formal register of the shape is part of the brand's total visual signal. A brand that uses full-pill radii on primary buttons and intermediate radii on cards is differentiating by component prominence: the most prominent interactive elements get the most expressive shape, while structural elements get the most neutral. Naming this differentiation rationale makes the shape system a principled expression of the brand's visual character rather than a set of aesthetic preferences.

## Expectation

A good answer names at least four radius values (sharp, small, medium, and pill as a minimum) with the pixel or rem values, at least one component context per step, and the visual-register rationale for the scale's character direction. The facilitator should listen for whether the rationale is grounded in the brand's visual character (the radius choices reinforce the Aaker dimension or the spectra positions) or is purely functional (sharp corners are used for utility components because they communicate functionality). Both are valid; the structured form-fill answer records both the value and the rationale.

## Deployment hints

Deploy this question at the start of the shape-radius lens cluster, after the spacing-scale lens is complete. For brands with an existing component library, the radius scale question is most productive as an audit: "here are the border-radius values we currently use across our component set — does this constitute our intended radius vocabulary, or are some of these values unintended?" The audit approach is more efficient than building the scale from scratch and more likely to surface inconsistencies in the current practice.

## History

- created: 2026-06-05
- source: Shopify Polaris — *Border radius* (Shopify, 2020+); Polaris's radius-scale-from-sharp-to-pill documentation is the clearest expression of the radius-token-with-component-context discipline; Material Design 3 — *Shape* (Google, 2021+); Material 3's shape system with named radius scales (extra-small, small, medium, large, extra-large, full) provides the vocabulary for the scale-step naming
- weight history: [initial: 2 at 2026-06-05; no prior changes]
