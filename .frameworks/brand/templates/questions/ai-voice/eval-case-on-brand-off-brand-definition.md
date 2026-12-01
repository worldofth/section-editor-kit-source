# For the content type you just identified as highest-cost for a voice failure: write one sentence that would be a perfect on-brand output and one sentence that would be a clear off-brand failure — not a grammar failure, but a voice failure. What makes the off-brand example off-brand?

## Purpose

This question opens the eval-case-design lens by producing the first concrete eval case through direct authoring rather than through description. Eval cases are the most enduring output of the ai-voice session: they function as regression tests for AI content quality and should be authored to serve that role for months or years after the workshop. The "not a grammar failure, but a voice failure" qualifier is load-bearing: a grammar failure is easy to detect automatically; a voice failure is subtle and requires a human or an evaluating model with brand context to identify. The off-brand-reason follow-up makes the evaluator's job explicit — it names the specific voice dimension that the off-brand example violates.

## Expectation

A good answer produces two specific sentences — one on-brand, one off-brand — for the named content type, with a clear explanation of what makes the off-brand example a voice failure: "the on-brand error message is 'Something went wrong saving your work. Your last draft is safe — try again in a moment.' The off-brand version is 'An error has occurred. Please try again.' The off-brand version fails the Caregiver archetype: it is passive, impersonal, and makes no commitment to the user's data." The explanation names the specific voice principle violated, which is what makes the eval case usable as an automated or human-review fixture.

## Deployment hints

This question produces the seed eval case for the most important content type. The brand-framework runner will generate additional eval cases at session close; this question's output is the anchor that the runner uses to maintain quality consistency across the generated set. The facilitator should record the on-brand and off-brand sentences verbatim, with the off-brand-reason explanation, before moving on.

## History

- created: 2026-06-05
- source: Jeremy Howard — `llms.txt` convention (2024, llmstxt.org), eval cases as the regression-test surface for AI content quality; and Torrey Podmajersky — "Strategic Writing for UX" (2019, O'Reilly Media), Chapter 8, the eval-case design principle that on-brand/off-brand pairs must be voice failures rather than quality failures to be useful as AI-evaluation fixtures
- weight history: [initial: 2 at 2026-06-05; no prior changes]
