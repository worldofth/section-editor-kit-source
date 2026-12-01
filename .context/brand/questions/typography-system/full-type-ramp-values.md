# Walk through your full type ramp from display to caption — for each role, what are the size, line-height, and letter-spacing values, and where do any of those values deviate from the strict modular-scale derivation?

## Purpose

This question produces the typography-system session's primary structured-data deliverable: the full type ramp as a record of size, line-height, and letter-spacing per role. The three-parameter tuple per role is the minimum required for type tokens — size alone is insufficient for type system implementation because the line-height determines readable rhythm and the letter-spacing governs legibility at the display and caption extremes. A type ramp that specifies only size values is an incomplete token set; the downstream synthesis bundle needs all three parameters to produce working CSS custom-property tokens.

The deviation question is the depth-surface component: most brands derive their type ramp from a scale ratio but then apply small optical corrections at the top and bottom of the ramp — display roles often need tighter line-heights than the scale ratio would produce, and caption roles often need slightly wider letter-spacing to improve legibility at small sizes. Naming the deviations and their optical rationale separates a type system that has been tested against real interfaces from one that is mathematically derived but not visually validated.

## Expectation

A good answer enumerates at least six scale steps (display, h1/h2/h3, body, caption as a minimum) with values for all three parameters, and names any scale steps where the values deviate from strict modular-scale derivation with the optical rationale. The facilitator should not accept a partial ramp — if the subject is uncertain about caption values, the session's deliverable should note those as provisional and flag them for post-session validation. A complete type ramp, even with provisional values at the extremes, is more useful than a partial ramp with high-confidence values only.

## Deployment hints

Deploy this question after the modular-scale-ratio-and-base-size question. At this point in the session the scale ratio and base size are confirmed, so the ramp can be derived algorithmically during the session using the modular-scale values as a starting point and the subject reviewing for optical corrections. Many facilitators find it productive to present the computed ramp as a starting document and ask the subject to mark the corrections directly, rather than building the ramp from scratch in dialogue.

## History

- created: 2026-06-05
- source: Tim Brown — *More Perfect Typography* (A Book Apart, 2011); the full-ramp specification with line-height and letter-spacing per role is the typography-system deliverable shape Brown recommends; Robert Bringhurst — *The Elements of Typographic Style* (Hartley & Marks, 4th ed. 2012); Bringhurst's line-spacing discipline (leading) and letter-spacing conventions provide the classical rationale for the per-role parameter values and optical deviations
- weight history: [initial: 2 at 2026-06-05; no prior changes]
