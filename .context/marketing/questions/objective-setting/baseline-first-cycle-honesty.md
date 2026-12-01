# If this is your first cycle tracking this, what's the honest starting point — not the number you'd like to have started from?

## Purpose

This question continues the `current-baseline` lens for the specific case of a first-cycle metric with no prior tracking history. It names a subtle failure mode directly: subjects setting a baseline for the first time sometimes round it toward a number that makes the coming target look more achievable, rather than reporting the actual current state plainly.

## Expectation

A generative answer states the number as it actually is right now, even where that number is uncomfortable or embarrassing, and treats "none" or "I don't currently have any way to know this" as a valid and honest answer in its own right — which then routes directly to `exact-source-of-truth` in kpi-definition. A shallow answer rounds toward optimism or substitutes a related-but-different number that happens to look better.

## Deployment hints

Deploy specifically when `current-baseline-known-vs-guessed` surfaces a metric with no prior tracking history. Skip it for metrics the subject has already tracked across a previous cycle, where the real baseline is simply whatever the last cycle's review recorded.

## History

- source: authored for the seed corpus, 2026-07-20
- weight history: [initial: 3 at 2026-07-20]
