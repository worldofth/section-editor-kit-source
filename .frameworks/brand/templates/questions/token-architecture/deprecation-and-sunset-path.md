# Name a token in your current system that is a candidate for deprecation — what is the replacedBy pointer value, what does the deprecated state communicate to consumers, and what triggers the move from deprecated to sunset?

## Purpose

This question opens the lifecycle lens with a concrete artefact — a specific candidate token — rather than an abstract policy statement. The three-state lifecycle (active → deprecated → sunset) is the operational discipline that allows a token system to evolve without breaking consumers abruptly: the deprecated state serves as the warning period, and the sunset state is the hard removal trigger. Surfacing the replacedBy pointer value at session time verifies that the brand has thought through what the replacement token's name is under the six-slot grammar — not just that a replacement exists, but that it is a named artefact the consumer can transition to programmatically.

The question also surfaces the sunset-trigger policy, which is the most commonly omitted lifecycle decision: brands that implement active and deprecated states frequently never define the sunset condition, leaving tokens in deprecated state indefinitely. A concrete trigger — a named software version boundary, a named date, or the resolution of a named codemod script — is the operationalisable form of the lifecycle contract.

## Expectation

A good answer names a specific candidate token (not a hypothetical), the replacedBy value as a specific token name under the six-slot grammar, and the sunset trigger as a concrete condition. The facilitator should listen for whether the replacedBy value is already authoritatively named (the replacement token exists in the current system) or proposed (the replacement token will be named during or after the session). Both are valid; the structured form-fill answer records which state the replacement is in. If the brand has no current deprecation candidates, the facilitator should prompt with a hypothetical: "if you were to rename the namespace next year, what would the first deprecated token be, and what would the replacedBy value look like?" This surfaces the lifecycle discipline even when no candidate is immediately available.

## Deployment hints

Deploy this question as the final question in the lifecycle lens. The question recruits the naming-grammar lens (the replacedBy pointer must be a valid six-slot grammar string) and the tier-model lens (deprecated tokens exist at a specific tier; the replacedBy pointer may cross a tier boundary if the replacement lives at a different tier). For brands with an existing Atlassian or GitLab Pajamas style token governance, this question may produce an existing deprecated token list rather than a single candidate — recording the full list at session close is a useful artefact.

## History

- created: 2026-06-05
- source: Atlassian Design System — *Token Lifecycle* (Atlassian Design System practice writing); the active/deprecated/sunset state machine with replacedBy pointer and codemod-friendly migration path is the canonical lifecycle discipline adopted in the token-architecture framework per research-summary.md's design-system section; GitLab Pajamas Design System — *Deprecation Policy* (GitLab, 2022+); Shopify Polaris — *Token Lifecycle* (Shopify, 2023+)
- weight history: [initial: 2 at 2026-06-05; no prior changes]
