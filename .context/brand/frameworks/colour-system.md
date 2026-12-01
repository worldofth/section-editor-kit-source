# Colour System

## Purpose

Colour System translates the brand's seed colour — anchored by the aaker-visual-bridge dimension-to-colour mapping — into a complete, WCAG-compliant colour vocabulary using Material Design 3's algorithmic role generation. The framework's defining discipline is that the ~26 colour roles are derived algorithmically from a single seed colour via the HCT (Hue, Chroma, Tone) colour space, not authored question-by-question: the user selects a seed, the algorithm generates both light-scheme and dark-scheme roles (primary, on-primary, primary-container, on-primary-container, secondary, tertiary, error, surface, and their on- and container- variants), and the session's work is then to review role-override rationale, set expression-axis variants, and assert WCAG pairing compliance rather than to name each role from scratch. Distilled-principles outputs whose Logic-tagged principles carry hard colour constraints are consumed here as non-negotiable guards; Treatment-tagged principles become soft preference settings that inform role-override choices. The framework recruits both aaker-visual-bridge (the seed colour's Aaker-dimension anchor) and distilled-principles (Logic-tagged principles as hard WCAG constraints) at session-time.

Material Design 3's colour system documentation (Google, 2021+, m3.material.io) is the primary source for the HCT-space algorithmic derivation and the ~26-role vocabulary. IBM Carbon Design System's expression-axis model (productive↔expressive, carbondesignsystem.com) provides the second derivation surface: Carbon's approach to expressing brand personality through colour mode and density settings — alongside Material 3's light/dark scheme generation — informs the expression-axis variants that sit alongside the core role set. WCAG 2.2's Contrast (Minimum) criterion (W3C, 2023) is the compliance floor that all on-* role pairings must meet; the session's WCAG-pairing assertion step verifies this before close.

## Coverage map

- `seed-and-brand-relevance` — the seed colour selection anchored to the Aaker-dimension-to-colour mapping; the brand-relevance rationale for the chosen seed; the ~26 algorithmically-derived roles in light and dark schemes
- `role-override-rationale` — cases where derived roles conflict with brand direction; the rationale for each override; override annotations per role preserved alongside the algorithmic baseline
- `expression-axes` — productive↔expressive expression-axis settings per role where applicable; Carbon-style mode variants beyond light/dark
- `wcag-pairings` — contrast-ratio assertions for all on-* role pairings; documented exceptions with rationale where brand constraint overrides the minimum

## Facilitator notes

Colour System sessions have the structured-form-fill bias of the System category: the session is closer to a structured token-decision capture than open exploration. The Material 3 algorithmic generation is the framework's load-bearing discipline — the facilitator should resist the impulse to author all ~26 roles as independent decisions, because the algorithm derives them from the seed colour with guaranteed WCAG compliance as a starting point; the session's productive focus is on the four decision surfaces: seed colour and its brand-relevance rationale, role-override rationale for cases where the derived role conflicts with brand direction, expression-axis settings (productive vs expressive variants per the Carbon model), and WCAG pairing assertions confirming the generated and overridden pairings meet contrast minimums. Because most decisions are derived rather than individually authored, bcf-4-2 will author a structurally smaller corpus for this framework (~4 questions — one per decision surface — rather than the 5–8 questions typical of Verbal and Visual frameworks). The embedding affordances at session-close are visually dense: inline HTML swatches showing the ~26 roles in both light and dark schemes, a WCAG pairing matrix displaying role-on-role contrast ratios with pass/fail indicators, and expression-axis swatch sets showing productive and expressive variants per role where applicable.

## Primary sources

- Google — *Material Design 3: Color System* (Google, 2021+, https://m3.material.io/styles/color/overview). HCT colour space; algorithmic role derivation from seed colour; ~26-role vocabulary; light and dark scheme generation.
- IBM — *Carbon Design System: Color and Expression Axes* (IBM, carbondesignsystem.com/elements/themes/overview/). Productive↔expressive axis; per-theme contextual colour sets; expression-mode discipline.
- W3C — *WCAG 2.2: Success Criterion 1.4.3 Contrast (Minimum)* (W3C, 2023, w3.org/TR/WCAG22/). Contrast compliance floor for all on-* role pairings.
