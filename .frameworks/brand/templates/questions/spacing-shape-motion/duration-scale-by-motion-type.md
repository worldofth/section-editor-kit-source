# Name the duration values in your motion vocabulary, keyed to motion type and element size — what duration range governs micro-interactions, what governs transitions, and what governs entrances and exits for large-area elements like modals and drawers?

## Purpose

This question surfaces the duration scale: the set of millisecond values that govern how long each category of motion takes to complete. Duration is the temporal complement to easing: the easing curve determines the quality of the motion, while the duration determines its weight and pace. A motion that is 100ms long feels instantaneous and crisp; the same easing curve applied over 600ms feels deliberate and heavy. The duration scale must be appropriate to the element size and motion distance — a micro-interaction that moves a small icon by 4px and a modal that slides in from the right edge of the screen require different duration ranges to feel physically plausible.

The three-category structure (micro-interactions, transitions, entrances/exits) mirrors the easing-curves question to produce a paired duration-and-easing record per motion context. The pairing is the minimum required for implementation: a component author who knows the easing curve but not the duration cannot implement the motion; a component author who knows the duration but not the easing curve produces a motion that is temporally correct but qualitatively wrong. Together, the easing and duration for each motion context constitute the brand's motion token for that context.

## Expectation

A good answer names a duration range or specific value for each of the three motion contexts, with a brief rationale for why the range fits the motion type. The facilitator should listen for whether the durations are anchored in element size (larger elements need longer durations to feel physically plausible) or in brand character (slower durations for a deliberate brand, faster durations for a responsive brand). The element-size anchor is the Material Motion physical-modelling rationale; the brand-character anchor is the sensorial-coherence rationale. Both are valid, and the richest answers combine both. The answer naturally opens a follow-up: for each named duration value, what is the motion-register-sensorial-coherence-check question's cross-check result?

## Deployment hints

Deploy this question immediately after the easing-curves-and-cubic-bezier-values question. The duration scale and easing curve questions are most productive as a pair — the facilitator can record them in a motion matrix where each row is a motion context and the columns are easing curve, duration range, and a worked example component. The motion matrix is the session's motion-vocabulary artefact and is the input for the sensorial-coherence cross-check question.

## History

- created: 2026-06-05
- source: Material Motion — *Easing and Duration* (Google, 2018+); Material Motion's physical-modelling discipline for duration calibration — duration scales with element size and motion distance, not as a fixed set of arbitrary values — is the structural anchor for the duration-scale methodology; Google Material Design 3 — *Motion* (Google, 2022+); the duration-by-motion-type taxonomy (quick, medium, long, extra-long) provides the reference vocabulary for the motion-context categories
- weight history: [initial: 2 at 2026-06-05; no prior changes]
