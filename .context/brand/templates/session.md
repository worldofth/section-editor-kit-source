# Session: {framework-id} — {subject-id} — v{n}

A session artefact is the durable record of one conversational workshop against
one framework for one subject. It holds two things: the prose reasoning trail
that shows how the session moved (what was asked, what surfaced, where depth
was produced, where friction emerged) and a structured appendix that captures
machine-readable signal for later retrospective extraction and synthesis.
Preserve both; the prose is for the future human reader, the appendix is for
the evolution loop and for downstream routes (category-retrospective,
foundation-impact, synthesise-system) that read the structured fields directly.

## Narrative

Write the session's reasoning trail as prose. Record the questions asked,
the character of the answers, the moments of depth or deflection, the
follow-ups that emerged, and any tensions surfaced between framework lenses
or across prior sessions. This is a reading document, not a transcript —
summarise rather than quote, but keep enough texture that a reader returning
six months later can reconstruct what happened and why.

When confidence in an answer is low, flag it here. When the session surfaces
a tension with a prior session's artefact, name that tension and the sessions
on both sides.

## Coverage

Note which lenses from the framework's coverage map were reached during this
session and which were not. The structured appendix carries the machine-readable
record; this section is prose context for the retrospective reader.

## Logic-vs-Treatment

At session close, tag each principle, asset, or rule the session produced as
either `logic` (an invariant, AI-enforceable as a hard constraint — the brand
is broken if this is violated) or `treatment` (a variable, AI-enforceable as
a soft preference — the brand holds this with flexibility). Record the tag and
its rationale here in prose; the structured appendix below carries the
machine-readable form.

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
logic-treatment-tags:
  - artefact-name: "{name of principle/asset/rule}"
    tag: logic            # logic | treatment
    rationale: "{string}"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```
