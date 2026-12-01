# Session: {framework-id} — {subject-id} — v{n}

A session artefact is the durable record of one conversational workshop against
one framework for one subject. It holds two things: the prose reasoning trail
that shows how the session moved (what was asked, what surfaced, where depth
was produced, where friction emerged) and a structured appendix that captures
machine-readable signal for later retrospective extraction. Preserve both; the
prose is for the future human reader, the appendix is for the evolution loop.

## Narrative

Write the session's reasoning trail as prose. Record the questions asked,
the character of the answers, the moments of depth or deflection, the
follow-ups that emerged, and any tensions surfaced between framework lenses
or across prior sessions. This is a reading document, not a transcript —
summarise rather than quote, but keep enough texture that a reader returning
six months later can reconstruct what happened and why.

When confidence in an answer is low, flag it here.

## Structured appendix

```yaml
# Machine-readable session signal. Read by category-retrospective to promote
# question weights, surface new questions, and adjust framework definitions.
#
# Key-naming convention: hyphenated keys throughout. Matches the Element 4
# contract in .frameworks/discovery/routes/discovery-framework/SKILL.md and the
# spec.md Data Models section. Workshop skills and the retrospective route
# read and write this file against the hyphen form only.

questions-deployed:
  - id: {kebab-case-question-id}
    lens: {lens-id-from-framework-coverage-map}
    user-depth-flag: false   # boolean: did the user flag the answer as producing depth
    confidence-on-answer: {low|medium|high}
    follow-up-emerged: ""    # text of any follow-up question the answer produced; "" or null when none

lenses-touched: []   # list of lens ids from the framework's coverage map
                     # that were reached during this session

session-retrospective-notes: ""   # quick annotations the user left before closing

re-entry-markers: null
# Set to null for a fresh v1 or a fresh v{n+1} with no continuation.
# When the session extends a prior one (Element 1's continue routing), replace
# with an object:
#   re-entry-markers:
#     predecessor: "{framework-id}-v{n-1}.md"
#     continuation-point: "brief description of where this re-entry picked up"
```
