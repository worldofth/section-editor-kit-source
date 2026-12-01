# What weight range does the brand approve for each type role, what emphasis conventions apply within that range (bold, italic, both, neither), and how do the heading roles scale at your two most important responsive breakpoints?

## Purpose

This question surfaces the two hierarchy-rules constraints that are most commonly under-specified in early-stage type systems: the approved weight range per role and the responsive-scaling behaviour. Weight range matters because it determines what emphasis is available without stepping outside the typeface's intended weight set — a brand that approves only Regular and Bold for body copy has a different emphasis vocabulary than a brand that approves Regular, Medium, SemiBold, and Bold. The approved range also determines which weights the synthesis bundle must include as font-loading requirements, affecting page performance.

Responsive scaling is the constraint that most type systems define incompletely: a heading that is 56px at desktop and 32px at mobile is making two decisions — the scale step at each breakpoint and the behaviour between them. A type system that does not specify responsive behaviour at its two most important breakpoints leaves component authors to make scale decisions independently, which produces inconsistent rhythm across breakpoints. The minimum required is: the heading role values at the two primary breakpoints, with a notation on whether the transition is stepped (fixed values per breakpoint) or fluid (clamp-based continuous scaling).

## Expectation

A good answer names the approved weights for at least body and heading roles, names the emphasis conventions (whether italic is approved for body copy; whether bold-italic is reserved for specific contexts), and names the scale values at the two primary breakpoints for the heading roles. The facilitator should listen for whether the responsive-scaling answer references a fluid-type approach (clamp with min/max) or stepped breakpoints — both are valid, but they produce different token shapes: fluid type uses a formula rather than a discrete value, and the token format may need to accommodate that. A partial answer that covers weight range but not responsive scaling should be noted as provisional and returned to at session close.

## Deployment hints

Deploy this question as the final question in the hierarchy-rules lens cluster. The weight and responsive-scaling rules close the typography-system session's structured deliverable: the type ramp (from full-type-ramp-values) plus the weight range and responsive behaviour (from this question) together constitute a complete type-token record. For brands with an accessibility mandate beyond WCAG AA (e.g., public sector, healthcare), the facilitator should prompt for whether the weight and emphasis conventions include provisions for users who have difficulty reading italic or who rely on very high contrast weight differentiation.

## History

- created: 2026-06-05
- source: Robert Bringhurst — *The Elements of Typographic Style* (Hartley & Marks, 4th ed. 2012); Bringhurst's weight-and-emphasis discipline and the concept of the approved weight range within a typeface family; Tim Brown — *More Perfect Typography* (A Book Apart, 2011); Brown's responsive-typography approach (fluid scaling between breakpoints) provides the responsive-scaling rationale; WCAG 2.2 — *Success Criterion 1.4.4 Resize Text* (W3C, 2023) anchors the minimum responsive-scaling requirement at the accessibility floor
- weight history: [initial: 2 at 2026-06-05; no prior changes]
