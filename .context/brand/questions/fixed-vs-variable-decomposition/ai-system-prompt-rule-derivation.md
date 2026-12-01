# For each invariant principle, state it in the form an AI agent's system prompt can act on directly — a rule that requires no contextual judgment, that an AI can apply deterministically to a design decision or content generation task. What does the rule look like in that form?

## Purpose

This question opens the ai-applicability-map lens by translating invariant principles into AI-executable system-prompt rules. The translation exercise is revealing: a principle that sounds clear in workshop language often reveals ambiguity when expressed as a system-prompt rule, because an AI agent cannot ask for clarification and must apply the rule deterministically. "Always preserve spatial generosity" is not a system-prompt rule; "maintain a minimum 40px top and bottom padding on all card components; do not reduce below this value regardless of content volume" is. The translation pressure is the discipline: if the principle cannot be stated in a form an AI can apply deterministically, the principle is not specific enough to govern consistent AI output.

## Expectation

A good answer states each invariant principle as a specific system-prompt rule: a constraint with defined thresholds, a prohibition with named exceptions, or a linting policy with specific violations named. The rule should be statable in two or three sentences. If the subject cannot produce a rule in that form, the facilitator should ask what information is missing: "what would the AI need to know to apply this principle without asking?" The answer to that question names the specific threshold or condition that the rule currently lacks.

## Deployment hints

The system-prompt rule form is the direct handoff to the AI system configuration in Phase 5. The facilitator should record each rule verbatim and flag any rules that have implicit thresholds (the AI will need a number, not a direction). Implicit thresholds are the most common failure mode in AI-applicability translation: "generous whitespace" needs to be expressed as a specific minimum padding or margin value before it can be enforced by a linting policy.

## History

- created: 2026-06-05
- source: Hübner Dynamic Brand Identities (adaptive identity systems and AI-applicability research); Pentagram MIT Media Lab identity (2014) as a case of principles designed with system-constraint applicability in mind from the outset; the system-prompt rule translation is an original workshop instrument designed for the AI-native brand framework context
- weight history: [initial: 2 at 2026-06-05; no prior changes]
