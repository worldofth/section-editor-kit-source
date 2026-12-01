# Session: {framework-id}[--{instance-id}] — {subject-id} — {cycle-id} — v{n}

A session artefact is the durable record of one conversational workshop against
one framework for one subject, inside one planning cycle. It holds two things:
the prose reasoning trail that shows how the session moved (what was asked, what
surfaced, where depth was produced, where friction emerged) and a structured
appendix that captures machine-readable signal for later retrospective
extraction, synthesis, and plan derivation. Preserve both; the prose is for the
future human reader, the appendix is for the evolution loop and for downstream
routes (category-retrospective, synthesise-plan, and the deferred
marketing-impact route) that read the structured fields directly.

## Narrative

Write the session's reasoning trail as prose. Record the questions asked, the
character of the answers, the moments of depth or deflection, the follow-ups
that emerged, and any tensions surfaced between framework lenses or across prior
sessions. This is a reading document, not a transcript — summarise rather than
quote, but keep enough texture that a reader returning six months later can
reconstruct what happened and why.

When confidence in an answer is low, flag it here. When the session surfaces a
tension with a prior session's artefact, name that tension and the sessions on
both sides.

## Coverage

Note which lenses from the framework's coverage map were reached during this
session and which were not. The structured appendix carries the machine-readable
record; this section is prose context for the retrospective reader.

## Assumptions

Where a decision this session made rests on an assumption rather than evidence —
common in a subject's first cycle — record it here in prose and tag it in the
appendix below. Each tagged decision carries its basis (`evidence` or
`assumption`) and a revisit marker; cycle-one assumptions are revisited at the
first quarterly review, where they either convert to evidence or get culled.

---

```yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
assumption-tags:
  - decision: "{the decision this tag qualifies}"
    basis: assumption          # evidence | assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "{discovery foundation H2 title}"
  - discovery-session: "{discovery session artefact filename}"
  - brand-artefact: "{bundle file or brand session filename}"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null         # or {predecessor: "...", continuation-point: "..."}
```
