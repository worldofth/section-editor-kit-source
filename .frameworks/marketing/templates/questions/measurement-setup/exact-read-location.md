# For this KPI, exactly where will the number actually be read from — a specific export, a specific dashboard, a specific count — not a vague "we'll check the platform"?

## Purpose

This question opens the `source-wiring` lens by requiring the KPI's source of truth to be named with no ambiguity left to resolve later. A KPI with an unclear source is a KPI the monthly review will not be able to pre-fill facts for, which breaks the review routes' agent-pre-fill mechanism at exactly the point it's needed most.

## Expectation

A generative answer names a specific, repeatable source — a named export, a named dashboard view, a named count someone can go and read every month without guessing. A shallow answer names a general category ("social media analytics") with no specific export or view that someone could actually navigate to and read a number from.

## Deployment hints

Deploy for each existing KPI id in turn, one at a time — this question does its real work applied concretely to a specific KPI, not asked once in the abstract. Reference `kpi-definition.md`'s own source-of-truth discipline rather than re-deriving it; this workshop's job is to make the number actually observable, not to change what the id measures.

## History

- source: authored for the seed corpus, 2026-07-21
- weight history: [initial: 3 at 2026-07-21]
