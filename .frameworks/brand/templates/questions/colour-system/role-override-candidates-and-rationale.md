# Of the approximately 26 derived colour roles that Material 3 generates from your seed, which three or four warrant explicit override — and for each, what is the role name, the derived value you are replacing, the override value you are substituting, and the brand-direction rationale that justifies the departure?

## Purpose

This question surfaces the brand's editorial decisions within an algorithmically-derived colour system. Material 3's HCT-based role generation produces semantically coherent, WCAG-compliant role values, but brand direction sometimes requires departures: a `primary` role shifted toward a secondary hue to better express a brand's Aaker dimension, a `surface-variant` role adjusted for a content-heavy layout that needs higher contrast between surface tiers, or a `tertiary` role whose algorithmically derived hue is too close to a direct competitor's signature colour. The question is not asking whether overrides are needed — the structured-form-fill framing assumes they may be needed — but which roles are candidates and what makes each one a justified departure from the algorithmic baseline.

The per-role structure (role name, derived value, override value, rationale) is the minimum required for the session's output to be auditable. Without both the derived value and the override value, a future reviewer cannot assess whether the override was conservative (a small tonal shift) or radical (a complete hue substitution), which affects how the WCAG compliance of the override is evaluated.

## Expectation

A good answer names three to four roles with the override tuple for each — role name, derived hex, override hex, rationale. The facilitator should listen for whether the rationale is grounded in upstream framework outputs (the brand's Aaker dimension, the archetype's colour vocabulary, a specific competitor's colour that the override avoids) or is purely aesthetic. Both are valid, but brand-grounded rationales are more durable: an aesthetic override may be revisited at the next rebrand, while a brand-positioning override should be as stable as the positioning itself. If the subject finds no override candidates (the algorithmic values are fully acceptable), that is also a valid answer — recording zero overrides is part of the structured deliverable and confirms that the seed choice was well-calibrated.

## Deployment hints

Deploy this question after the seed-colour-and-brand-positioning-rationale question, once the seed value is confirmed and the algorithmic roles have been generated (ideally the facilitator runs the HCT tool before the session and can present the derived palette for the subject to review). If the full ~26-role palette is overwhelming, present the eight most prominent roles (primary, on-primary, secondary, on-secondary, surface, on-surface, error, on-error) as the first pass, then extend to the full set.

## History

- created: 2026-06-05
- source: Material Design 3 — *Color System* (Google, 2021+); the ~26 named roles and their algorithmic derivation from seed via HCT tonal palettes are the central architectural feature of the colour-system framework; the role-override discipline is derived from Material 3's documentation of the role-customisation surface available to product teams
- weight history: [initial: 2 at 2026-06-05; no prior changes]
