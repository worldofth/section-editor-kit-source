# AI Voice

## Purpose

AI Voice is the output-driven framework that packages the Verbal category's work into artefacts AI agents can consume directly: a YAML voice persona schema, a compiled system-prompt template, a content-type prompt library with eval cases, and a `llms.txt` generator. It is more output-driven than question-driven. Where every other Verbal framework is conversation-first and artefact-second, AI Voice reverses the ratio: the conversation is short (three to four questions to confirm the voice schema's parameters and the content-type scope), and the deliverable mass lives in the session-close generated artefacts produced by the brand-framework runner (Phase 5, bcf-5-2). The question corpus is intentionally small — bcf-2-2 authors roughly three to four questions — because the inputs are fully determined by the preceding Verbal frameworks. What remains is schema construction, prompt templating, and eval-case authoring, all of which are generation tasks rather than discovery tasks.

The emerging 2025–2026 practice of AI-readable voice documentation has no single canonical author, but several sources ground its methodology. The `llms.txt` convention, introduced by Jeremy Howard in 2024 (llmstxt.org), established the two-file split: a short index (~5,000 tokens) for AI crawlers and a full implementation file for comprehensive AI consumption. The content-type prompt library and eval-case design draws from prompt-engineering practice documented at Search Engine Land (2024), Branded Agency (2025), and Parloa's knowledge hub (2025), each of which articulates the COSTAR-style structured prompt format (Context, Objective, Style, Tone, Audience, Response) as a practical pattern for brand-voice prompting. The YAML voice schema is the framework's own contribution: by expressing the Voice Chart, spectra positions, terminology bank entries, and persona in a single structured file, AI agents can consume the brand's voice without reading the full session artefacts, and the schema serves as the source of truth that the synthesis route's `voice.yaml` bundle file mirrors.

## Coverage map

- `persona-definition` — the YAML voice persona schema that downstream AI prompts consume
- `content-type-coverage` — the content-type prompt library (hero headline, button copy, error message, onboarding, etc.) and the eval-case set per type
- `eval-case-design` — on-brand/off-brand expected outputs as eval fixtures

## Facilitator notes

AI Voice sessions should open by confirming that all preceding Verbal frameworks have been committed — the voice schema is only as good as the voice-system, terminology-bank, and do-dont-pairs work it compiles. The question corpus is deliberately limited to confirming schema parameters (which content types matter most for this brand, which AI agents or platforms will consume the voice schema) and the eval-case scope (how many cases per content type, what constitutes a passing on-brand output). The bulk of the session's value is delivered at close, when the brand-framework runner generates the YAML schema, system-prompt template, content-type library, and llms.txt files from the accumulated Verbal-category artefacts — this is the output-driven framing that distinguishes AI Voice from the other Verbal frameworks, and the facilitator should name it explicitly so the subject understands that the session's deliverable mass is in the generated artefacts, not in the conversation transcript. The eval cases are the most enduring output: they function as regression tests for AI content quality and should be authored to serve that role for months or years after the workshop.

## Primary sources

- Jeremy Howard — `llms.txt` convention (2024, llmstxt.org). Two-file AI-consumption split (index + full); the canonical format for AI-readable documentation.
- Search Engine Land — "How to Train In-House LLMs on Brand Voice" (2024, searchengineland.com). Practical methodology for brand-voice prompt engineering; content-type library framing.
- Branded Agency — "Prompting for Brand Voice" (2025, brandedagency.com/blog/prompting-for-brand-voice). COSTAR-style structured prompt format; brand-voice persona schema construction.
- Parloa — "Prompt Engineering Frameworks" (2025, parloa.com/knowledge-hub/prompt-engineering-frameworks/). Structured prompt-engineering patterns for conversational AI; content-type coverage and eval discipline.
