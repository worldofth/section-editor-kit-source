<!--
Per-question detail file. Schema requirements:
  - H1 heading = the question text as asked in a session
  - ## Purpose   — what the question is for; the lens it opens
  - ## Expectation — what a good answer surfaces; shape of a generative response
  - ## Deployment hints — when and how to deploy the question; follow-ups it suggests
  - ## History — citation of the primary source and weight history
No YAML frontmatter; the index.yaml at the framework's root carries the
machine-readable metadata and points at this file via the `file:` pointer.
-->

# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one. One or two paragraphs.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses the
facilitator should not accept as complete.

## Deployment hints

When this question lands well (early in a session, after a warm-up, following
a particular other question), when it does not, and any context the facilitator
should hold while deploying it. What follow-up questions it suggests when the
answer produces depth.

## History

- source: {primary-source citation — author + work — and a brief note on how
  the question came into the corpus}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
