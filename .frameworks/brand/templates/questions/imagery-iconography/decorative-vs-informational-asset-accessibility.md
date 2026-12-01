# What criteria does the brand use to classify an asset as decorative versus informational — and for each classification, what are the corresponding accessibility requirements (alt text, ARIA role, or intentional omission)?

## Purpose

This question surfaces the asset-usage-rules lens's accessibility layer: the classification discipline that determines which assets require alt text, which assets should use empty alt attributes (marking them as decorative for screen readers), and which assets require ARIA labels or roles for full context. The decorative-vs-informational distinction is not purely an aesthetic classification — it is an accessibility engineering decision with direct WCAG compliance implications. An asset classified as decorative is excluded from the screen reader's content flow; an asset classified as informational must carry equivalent text content via alt text or ARIA label. Misclassifying an informational asset as decorative is a WCAG 2.2 Criterion 1.1.1 failure; over-classifying decorative assets as informational clutters the screen reader's content flow and degrades the accessibility experience.

The classification criteria are the depth-surface component: not "decorative assets don't need alt text" (a restatement of the WCAG rule), but "an asset is decorative when it serves a purely aesthetic purpose and removing it would not reduce the information available to a screen reader user" (an operational criterion that can be applied to a specific asset by a practitioner who has not previously classified that asset type). The operational criterion is the form the brand's implementation-level guidance must take.

## Expectation

A good answer names the criteria for decorative classification (with a specific example of an asset type that meets the criteria — e.g., background texture, atmospheric hero photography that duplicates headline content) and the criteria for informational classification (with a specific example — e.g., a product screenshot, a diagram that is the primary carrier of the surrounding text's meaning), and names the accessibility requirement for each classification. The facilitator should listen for whether the criteria are specific enough to apply without a human decision to ambiguous cases, and whether the brand has considered the informational-but-decorative edge case: an image that is both aesthetically atmospheric and information-carrying, such as a team photo in an about-us context.

## Deployment hints

Deploy this question as the final question in the asset-usage-rules lens cluster. The decorative-vs-informational classification is most productive after the imagery-vs-illustration-substitution-context question because the context-to-asset-type mapping often reveals which contexts are likely to produce ambiguous classification cases. For brands with an existing inclusive-inputs session output, this question's criteria should align with the inclusive-inputs accessibility commitments the brand made in the Visual-category workshop.

## History

- created: 2026-06-05
- source: WCAG 2.2 — *Success Criterion 1.1.1 Non-text Content* (W3C, 2023; the decorative-vs-informational classification requirement); Microsoft Inclusive Design Toolkit (2016+; the inclusivity-by-design approach that informed the inclusive-inputs framework in the Visual category); inclusive-inputs framework (bcf-3-1 deliverable) — the brand's inclusive-design commitments from the inclusive-inputs session are the upstream policy that the decorative-vs-informational classification criteria should honour
- weight history: [initial: 2 at 2026-06-05; no prior changes]
