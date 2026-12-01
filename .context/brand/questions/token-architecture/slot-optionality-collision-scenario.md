# Which slots in the six-slot naming grammar are optional for your system, and what is your collision-resolution rule when two different tokens would produce the same name string?

## Purpose

This question surfaces the two structural tension points in the six-slot grammar that most commonly produce naming failures in practice: slot omission and name collision. Slot omission is a productive design choice — not every token system needs all six slots populated — but without an explicit optionality rule, different team members omit different slots and produce incompatible names. Name collision is the structural failure mode of any positional grammar: two tokens that are genuinely different concepts can map to the same string if the grammar's optional-slot rules are not carefully applied.

The optionality and collision questions belong together because the collision scenario is almost always caused by incorrect slot omission. A team that omits the `variant` slot for most tokens will eventually discover two tokens that differ only by variant — and without a rule that requires the variant slot in that case, they will produce a collision. Surfacing the collision-resolution rule at session time rather than at integration time prevents the structural failure mode from manifesting in downstream token consumers.

## Expectation

A good answer names the specific slots that the brand has decided to make optional in its system (typically `variant` and `scale` for many colour roles; `variant` for most typography tokens) and states the collision-resolution rule: either a slot that was previously optional becomes required when a collision would otherwise occur, or the grammar reserves a specific suffix convention for disambiguation. The facilitator should listen for whether the answer is a deliberate policy or a description of current practice — "we've never had a collision" is different from "we have a rule that the variant slot becomes required whenever two tokens share the first four slots." The rule-based answer is the target; the facilitator can prompt for the rule by presenting a hypothetical collision scenario.

## Deployment hints

Deploy this question after the six-slot-grammar-worked-example exercise, when the three worked examples are on record. The worked examples often surface the first optionality decision spontaneously (one slot was omitted from at least one of the three examples), making this question a natural continuation rather than a new topic. For brands with an existing token set, this question is particularly valuable because the answer may reveal that the current practice has no collision-resolution rule, which is a findable risk.

## History

- created: 2026-06-05
- source: Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+); the slot-optionality rules and collision-prevention discipline are named in Curtis's naming grammar documentation as the load-bearing maintenance properties of a long-lived token vocabulary; Atlassian Design System — *Token Lifecycle* documentation (Atlassian Design System practice writing) — the lifecycle documentation includes collision-avoidance discipline as part of token governance
- weight history: [initial: 2 at 2026-06-05; no prior changes]
