<!--
Per-framework definition file. Schema requirements:
  - H1 heading = the framework name as commonly written
  - ## Purpose — what the framework does; when it surfaces depth; what evidence supports it
  - ## Coverage map — bullet list of lens ids with one-line descriptions each
  - ## Facilitator notes — tactical guidance; ALL per-framework variance
    (capacity thresholds, RACE tagging rules, web-research affordances, referral-first
    counsel) lives HERE, so the shared marketing-framework runner body carries zero
    category- or framework-conditional branching
  - ## Consumes — upstream inputs (discovery foundation sections, discovery session
    artefacts, brand artefacts) with verified paths and hard/soft gate posture
  - ## Primary sources — canonical author citations the framework draws from
Consumed by the marketing-framework SKILL at runtime; not by this route.
-->

# {Framework name}

## Purpose

What the framework is for, its intellectual lineage, and its place within the
category (situation-objectives, strategy, channel-plans, content-system,
campaigns, or measurement). Name when this framework surfaces depth, what
evidence supports it, and what problem it solves that adjacent frameworks do
not. Two or three paragraphs is typical.

## Coverage map

The set of lenses a session against this framework aims to touch. Each lens is
listed with a one-line description of what the lens is looking for. Question
corpora for this framework tag each question with a `lens:` id drawn from this
list, and session artefacts record which lenses were reached.

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

Practical guidance on running a session against this framework: where answers
tend to open quickly, where friction emerges, which questions to lead with in
which subject states, how the framework recruits or is recruited by other
frameworks. All framework-specific variance lives here so the runner stays
generic — capacity-adversary thresholds and the per-activity cost table, RACE
tagging rules, whether live web research is a required move, and the
referral-first counsel are carried in this section, never branched on in the
runner body.

## Consumes

Upstream inputs this framework reads, each with a verified path and a gate
posture. The discovery foundation is a HARD gate — a missing
`.context/discovery/subjects/{subject-id}/foundation.md` (or a required section
within it) refuses the session. Brand artefacts are a SOFT gate — when absent,
the facilitator warns and degrades gracefully rather than refusing.

- `foundation-section: {H2 title}` — {what it supplies to this framework} — hard gate
- `discovery-session: {session artefact filename}` — {what it supplies} — hard or soft (state which)
- `brand-artefact: {bundle file or brand session filename}` — {what it supplies} — soft gate

## Primary sources

- {author, work, year — and a brief note on what this source contributes to the framework}
