# Looking at the voice-system, terminology-bank, and do-dont-pairs work we've completed — which of those decisions are the three or four most important parameters to capture in the YAML voice schema that will drive AI prompts for this brand?

## Purpose

This question opens the persona-definition lens by asking subjects to identify the most load-bearing voice decisions for AI prompt injection. The YAML voice schema is a compression of all the preceding Verbal-category work into a format that a language model can consume in a system prompt. Not all voice decisions compress equally well: spectra positions, banned terms, and a small set of do-dont-pair examples translate well into YAML parameters; abstract archetype descriptions and nuanced context-tone-map entries need to be reformulated before they are useful in an AI prompt. This question surfaces which decisions the subject considers most important to get right in the schema, which also helps prioritise which parameters need the most precision.

## Expectation

A good answer names three or four specific voice parameters that the subject considers non-negotiable: "the banned-terms list is essential — it's the one thing that will immediately fail if an AI model doesn't have it"; "the spectra positions are important because they're quantifiable and directly injectable"; "the top two do-dont-pairs for error-state copy are the highest-risk context where AI-generated copy is most likely to be off-brand." The rationale for each parameter names why it is non-negotiable, which is the signal the brand-framework runner uses to weight which parameters to surface first in the schema.

## Deployment hints

This question requires that the preceding Verbal-category sessions have been completed and their outputs are available. If they have not been completed, this question cannot be answered meaningfully. The facilitator should confirm that voice-system, terminology-bank, and do-dont-pairs artefacts are finalised before opening the ai-voice session.

## History

- created: 2026-06-05
- source: Torrey Podmajersky — "Strategic Writing for UX" (2019, O'Reilly Media), Chapter 8, the voice schema as a system-level artefact; and Jeremy Howard — `llms.txt` convention (2024, llmstxt.org), the two-file AI-consumption split (index + full); adapted as a persona-definition discovery question for the ai-voice session
- weight history: [initial: 2 at 2026-06-05; no prior changes]
