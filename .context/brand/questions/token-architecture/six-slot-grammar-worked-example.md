# Walk a colour token, a typography token, and a spacing token through the full six-slot naming grammar — what are the slot-by-slot values for each, and which slots are omitted as optional?

## Purpose

This question converts the token-architecture session from abstract grammar specification into concrete artefact production. The worked-example exercise is the primary verification mechanism for the six-slot grammar: a grammar that cannot produce three token names across three token categories is not yet a workable grammar. The three-example spread (colour, typography, spacing) is the minimum that exercises the grammar's cross-category transferability — a grammar that works only for colour tokens is not a general naming grammar but a colour-naming convention.

The six-slot grammar disciplines the naming of every token the brand will produce in downstream System sessions. Working through three examples at session time catches slot-collision risks, category naming disagreements, and scale-naming inconsistencies before they propagate to colour-system, typography-system, and spacing-shape-motion sessions. The optional-slot identification step is particularly load-bearing: teams that do not identify which slots may be omitted tend to author tokens with inconsistent lengths, which creates lookup failures in consumer code.

## Expectation

A good answer produces three complete token names — one colour, one typography, one spacing — with a slot-by-slot breakdown showing the value at each of the six positions (namespace, category, concept, property, variant, scale) and an explicit note on which slots were omitted and why. The facilitator should verify that the three examples use the same namespace value confirmed in the namespace-value-and-rationale question. A token name with an inconsistent namespace is a structural failure. The answer tends to open a productive follow-up about category naming conventions (whether `color` is spelled with or without a `u`, whether the category slot uses singular or plural forms) — these conventions are worth recording at session close as naming-grammar conventions.

## Deployment hints

Deploy this question immediately after the namespace-value-and-rationale question and before the slot-optionality-collision-scenario question. The three worked examples become the session's naming-grammar artefact: record the slot-by-slot values in a table at session close. If the subject produces only one or two examples, prompt for the third — the cross-category transferability check is the structural value of the exercise. For brands with an existing partial token set, the worked examples should come from the existing set rather than being invented from scratch, which surfaces any grammar violations in the current practice.

## History

- created: 2026-06-05
- source: Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+); the three-category worked-example discipline is derived from Curtis's cross-category grammar transferability requirement; W3C Design Tokens Community Group — *Design Tokens Specification* v1 (2025); the DTCG spec's token type enumeration (color, dimension, fontFamily, etc.) anchors the category-slot vocabulary against which the worked examples are verified
- weight history: [initial: 2 at 2026-06-05; no prior changes]
