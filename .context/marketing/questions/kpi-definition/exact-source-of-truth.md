# Exactly where will you go to read this number every month — which platform, which export, which count — with no ambiguity about how to get it?

## Purpose

This question opens the `source-of-truth` lens by requiring a level of specificity that makes the monthly review's agent-pre-fill mechanism actually work. A KPI whose source is vague ("I'll just check around") is a KPI the review routes cannot reliably pre-fill facts for, which breaks the very mechanism this workshop exists to set up.

## Expectation

A generative answer names an exact, repeatable retrieval step — "the newsletter platform's dashboard, the open-rate figure for the current month's issue" — specific enough that a different person could follow the same instructions and land on the same number. A shallow answer gestures at a general area ("somewhere in the analytics") without naming the specific screen, export, or count.

## Deployment hints

Deploy as the final check on each KPI entry before it's written into `kpis.yaml` — this is the last gate before the number counts as fully defined. Where the source can't be named exactly, treat that as a signal the KPI isn't ready, per `kpi-vagueness-check`, rather than writing it down provisionally.

## History

- source: authored for the seed corpus, 2026-07-20
- weight history: [initial: 3 at 2026-07-20]
