# Which three content types does your brand generate most frequently with AI assistance or intend to generate with AI — hero headlines, button copy, error messages, onboarding sequences, social posts, support replies — and for which of those three is a voice failure most costly?

## Purpose

This question opens the content-type-coverage lens by grounding the content-type prompt library in the brand's actual AI generation priorities. The ai-voice framework's content-type prompt library covers hero headlines, button copy, error messages, onboarding, and other high-volume types — but not all of these are equally important for every brand, and authoring eval cases for a content type the brand does not use is wasted effort. The "most costly" follow-up surfaces the content types where a voice failure — an off-brand output — would cause the most damage, which determines the eval-case prioritisation.

## Expectation

A good answer names three specific content types with a brief note on volume ("we generate error messages constantly — our product has hundreds of edge cases") and names the one where a voice failure is most costly ("an off-brand error message is particularly dangerous because that's when users are already frustrated; a wrong tone in that moment actively damages trust"). The costliness ranking drives the eval-case authoring priority: the highest-cost content type gets the most eval cases, with the tightest on-brand/off-brand definitions.

## History

- created: 2026-06-05
- source: Jeremy Howard — `llms.txt` convention (2024, llmstxt.org), the content-type-library framing; and Torrey Podmajersky — "Strategic Writing for UX" (2019, O'Reilly Media), Chapter 8, the operational priority of voice control by content type; the volume-and-cost ranking device is an original adaptation for ai-voice content-type prioritisation
- weight history: [initial: 2 at 2026-06-05; no prior changes]
