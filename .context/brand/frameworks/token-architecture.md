# Token Architecture

## Purpose

Token Architecture establishes the naming grammar, tier model, and lifecycle rules that every downstream System framework's outputs conform to. It runs first within the System category because colour-system tokens, typography-system tokens, spacing-scale tokens, and component metadata cannot be authored with consistent shape unless the naming contract is settled in advance — retrofitting a grammar across an already-authored token set is significantly more expensive than inheriting it from the start. This framework does not recruit specific Verbal or Visual frameworks at session-time; instead, it consumes the discovery framework's three-words output and the brand-architecture context implicitly, using them to populate the namespace slot at the top of the naming grammar so that all downstream token names carry the brand's identity anchor.

The intellectual substrate for this framework is Nathan Curtis's six-slot naming grammar, developed through EightShapes practice writing and documented in his widely-cited "Naming Tokens in Design Systems" (Medium / EightShapes, 2020): namespace, category, concept, property, variant, scale — a positional structure that makes token names parseable by machines and legible to humans without ambiguity. The W3C Design Tokens Community Group's first stable specification (DTCG v1, ratified October 2025) formalises the interoperability layer that the naming grammar populates, including the `$type`, `$value`, and `$description` envelope and the group-reference syntax that enables cross-file token composition. Atlassian's token-lifecycle practice writing — covering `active`, `deprecated`, and `sunset` states with `replacedBy` pointer fields and codemod-friendly migration paths — provides the lifecycle model that prevents token debt accumulation as the system evolves.

## Coverage map

- `naming-grammar` — the six-slot positional grammar (namespace.category.concept.property.variant.scale) applied to every token produced in downstream System frameworks; includes worked examples and the slot-optionality rules
- `tier-model` — the three-tier hierarchy (primitive / semantic / component) that governs which tokens reference which, and how consumers address each tier
- `lifecycle` — the active / deprecated / sunset state machine with replacedBy pointer fields, deprecation-notice conventions, and codemod-friendly migration path expectations

## Facilitator notes

Token Architecture sessions carry the structured-form-fill bias that characterises all System-category workshops: the session is closer to filling in a token-naming contract than to open exploration — the deliverable is a documented grammar and tier model that downstream sessions inherit, not a set of principles that require interpretive application. Because the framework runs first within System, the orchestrator's default ordering surfaces it before any other System framework; facilitators should resist the impulse to defer it in favour of more visually tangible sessions (colour, type) — the naming grammar must be in place before those tokens are authored. The embedding affordances for this session's close are tabular: an inline naming-grammar table showing the six slots with worked examples (a colour token, a typography token, and a spacing token through the full six-slot path), a tier-model table showing primitive / semantic / component layers with representative tokens at each tier, and a lifecycle table showing the three states with replacedBy mappings for any tokens already carrying a known deprecation path. Present any spacing-token worked example as toolchain-conditional: when the brand's CSS toolchain ships a native spacing scale (utility-first frameworks in particular), the downstream spacing-shape-motion session may legitimately decline to author custom spacing tokens, voiding a spacing worked example committed here — flag the contingency rather than presenting the spacing example as settled grammar.

## Primary sources

- Nathan Curtis — "Naming Tokens in Design Systems" (EightShapes / Medium, 2020, https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676). The six-slot positional naming grammar; the load-bearing source for the grammar structure.
- W3C Design Tokens Community Group — *Design Tokens Format Module* v1 (W3C, October 2025, https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/). The interoperability specification for `tokens.json`; DTCG v1 alignment is the portability contract for this framework's outputs.
- Atlassian Design System — *Tokens Changelog and Lifecycle Practice* (Atlassian, atlaskit.atlassian.com/packages/design-system/tokens/changelog). Active / deprecated / sunset state model with replacedBy pointer and codemod-migration conventions.

---

*Change log: 2026-07-08 — Facilitator notes amended to present spacing-token worked examples as toolchain-conditional. Evidence: system-category retrospective for subject wp-component-editor — the spacing-shape-motion session declined custom spacing tokens (Tailwind's native scale adopted as the vocabulary), voiding the token-architecture session's `--sek-space-500` worked example and the 500-midpoint convention it carried.*
