# What easing curves define your brand's motion vocabulary — name each curve with its cubic-bezier values and describe the motion quality it produces — covering at minimum micro-interactions, page transitions, and entrance/exit animations?

## Purpose

This question opens the motion-easing-and-duration lens with the easing-curve vocabulary: the set of cubic-bezier functions that define the qualitative character of every animation the brand produces. Easing curves are the single most influential determinant of whether motion feels congruent with a brand's character or at odds with it: a brand whose character is deliberate and heavyweight should use decelerate-heavy easing curves (fast start, slow finish) that produce a sense of weight and arrival; a brand whose character is energetic and quick should use accelerate-out easing (slow start, fast finish) that produces a sense of lightness and responsiveness. The choice of easing curve is therefore a brand-character decision, not only a motion-engineering decision.

The three motion-context structure (micro-interactions, page transitions, entrances/exits) ensures that the easing vocabulary covers the full range of motion distances and time scales a typical product UI produces. A single easing curve cannot serve all three contexts — micro-interactions are short-distance, low-duration motions where sharp easing reads as crisp responsiveness; page transitions are large-area motions where the same sharp easing would read as jarring. Naming separate curves per context produces a motion vocabulary that is coherent across scales.

## Expectation

A good answer names at least three easing curves (one per motion context) with the cubic-bezier values and a one-line qualitative description of the motion each produces. The facilitator should listen for whether the answer references a recognised curve family (Material Motion's standard, decelerate, accelerate curves; CSS timing-function keywords as a baseline) or the brand has authored its own cubic-bezier values. Brand-authored values are more distinctive but require testing against real motion; recognised curve families are more predictable but less distinctive. The answer naturally opens a follow-up about which curve is the brand's default: when a component author has no specific context to guide the curve choice, which curve do they use?

## Deployment hints

Deploy this question at the start of the motion-easing-and-duration lens cluster. If the brand has existing motion in a product or marketing site, the facilitator should reference two or three existing animations by name before asking the question, so the subject can describe the easing in terms of existing familiar examples rather than from first principles. This concrete-artefact anchor produces more specific answers than an abstract motion-vocabulary derivation.

## History

- created: 2026-06-05
- source: Material Motion — *Easing and Duration* (Google, 2018+); Material Motion's physically-modelled motion curves (standard, decelerate, accelerate, linear) are the named curve family adopted as the motion-easing-and-duration framework's reference vocabulary per research-summary.md's design-system section; CSS Working Group — *CSS Easing Functions Level 1* (W3C, 2022+); the cubic-bezier() function specification provides the formal expression format for the curve values
- weight history: [initial: 2 at 2026-06-05; no prior changes]
- 2026-07-08: weight changed from 2 to 3 — the question surfaced the subject's own tested curve set (correcting the facilitator's stale values) and closed both open motion experiments (circ/quint/back rejected with evidence). Retrospective session for subject wp-component-editor, category system. Usage signal: times-deployed=1, times-user-depth-flagged=1, confidence-distribution={high:1, medium:0, low:0}.
