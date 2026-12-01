<!--
Per-question detail file. Schema requirements:
  - H1 heading = the question text as asked in a session
  - ## Purpose   — what the question is for; why this question rather than another
  - ## Expectation — what a good answer surfaces; the shape of a generative response
  - ## Deployment hints — optional; advice on when and how to deploy the question
  - ## History — metadata trail with a source: line and a weight history list
No YAML frontmatter; the index.yaml at the framework's root carries the
machine-readable metadata and points at this file via the `file:` pointer.
-->

# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses the
facilitator should not accept as complete.

## Deployment hints

Optional. When this question lands well (early in a session, after a
warm-up, following a particular other question), when it does not, and
any context the facilitator should hold while deploying it.

## History

- created: {ISO-date}
- source: {primary-source citation describing where the question came from
  and, if adapted, what the adaptation did}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with
  reason}]
