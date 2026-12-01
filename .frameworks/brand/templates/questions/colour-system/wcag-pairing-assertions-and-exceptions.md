# Which on-* role pairings does your brand explicitly assert must meet WCAG AA or AAA contrast ratios — and for any pairing where brand constraint means you are accepting a contrast ratio below the standard minimum, what is the pairing, the actual ratio, and the documented rationale for the exception?

## Purpose

This question closes the colour-system session with the contractual accessibility layer: the explicit list of WCAG pairing assertions that the brand commits to maintaining. Material 3's HCT derivation is designed to produce WCAG-compliant on-* role pairs automatically, but two failure modes require explicit assertion. First, any role that was overridden in the role-override-candidates-and-rationale question may have had its HCT-guaranteed compliance broken by the override — the override's final WCAG ratio must be explicitly verified and recorded. Second, any expression-axis variant introduced in the expression-axis-settings-per-role question may produce a pairing where the expressive variant falls below AA in some contexts — the brand must either adjust the variant or document the exception.

The exception-documentation discipline is as important as the assertion list. A brand that cannot name a single pairing where brand constraint overrides minimum WCAG ratios is almost certainly under-documenting: most non-trivial colour systems have at least one decorative or large-text surface where the brand accepts a 3:1 ratio rather than the 4.5:1 AA minimum. Documenting the exception with a specific pairing, the actual ratio, and the rationale (decorative context, large-type surface, legacy-heritage constraint) is more auditable and more durable than silent non-compliance.

## Expectation

A good answer enumerates the key on-* pairings the brand asserts (primary / on-primary, surface / on-surface, and any custom pairings introduced by overrides or expression-axis variants) with the WCAG level each is asserted to meet. For each exception, the answer names the pairing, the actual contrast ratio, and the documented rationale. The facilitator should listen for whether the assertion list includes the overridden roles from the prior question — if a role was overridden, its on-* pairing assertion must be re-verified, not inherited from the algorithmic baseline. The answer closes the colour-system session's deliverable with the accessibility contract that downstream synthesis and AI consumers need to respect.

## Deployment hints

Deploy this question as the final question in the colour-system session. The WCAG pairing assertions are most productive after the seed, role overrides, and expression-axis decisions are all on record, because those upstream decisions determine which pairings need explicit assertion and which are guaranteed by the algorithmic baseline. If the brand is designing for an audience with known visual accessibility requirements (e.g., a government or healthcare brand with regulatory obligations beyond WCAG AA), the facilitator should prompt for any AAA assertions or additional contrast requirements.

## History

- created: 2026-06-05
- source: WCAG 2.2 — *Success Criterion 1.4.3 Contrast (Minimum)* (W3C, 2023; 4.5:1 for normal text, 3:1 for large text); WCAG 2.2 — *Success Criterion 1.4.6 Contrast (Enhanced)* (W3C, 2023; 7:1 for AAA); Material Design 3 — *Color System* (Google, 2021+; HCT-derived WCAG compliance guarantees for unmodified role pairs)
- weight history: [initial: 2 at 2026-06-05; no prior changes]
