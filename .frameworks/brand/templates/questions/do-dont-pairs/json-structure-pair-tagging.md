# For each pair you've written, name the context it belongs to (UI, marketing, support, onboarding, error), the voice-system principle it demonstrates, and whether it references a specific entry in the terminology bank. Can you supply those three tags for each pair?

## Purpose

This question opens the json-structure lens by collecting the metadata required to populate a well-formed rules.json entry for each pair. The JSON structure — `{id, context, dont, do, principle, tags}` — is the synthesis bundle output that the brand-framework runner emits at session close and that downstream AI prompts consume directly. A pair that has been authored without its metadata cannot be usefully structured in the JSON output; retrofitting the metadata at the end of the session is less reliable than eliciting it as each pair is authored. This question makes the metadata collection explicit.

## Expectation

A good answer tags each pair with three pieces of metadata and notes any pair where a tag is uncertain: "this pair is marketing-context, demonstrates the specificity-over-abstraction principle from the concepts-vocabulary lens, and doesn't reference a specific terminology-bank entry — it's about sentence construction rather than word choice." The tagging exercise often reveals that some pairs are harder to assign a single context or principle to, which is itself a structural signal: pairs that span multiple contexts are useful but should be documented as multi-context in the JSON tags field rather than force-fit into one category.

## History

- created: 2026-06-05
- source: Torrey Podmajersky — "Strategic Writing for UX" (2019, O'Reilly Media), Chapter 7, the structured data representation of do-dont-pairs as a rules bundle; the JSON tagging elicitation device is adapted from Podmajersky's observation that structured pairs are more useful to AI systems and style-guide consumers than unstructured narrative examples
- weight history: [initial: 2 at 2026-06-05; no prior changes]
