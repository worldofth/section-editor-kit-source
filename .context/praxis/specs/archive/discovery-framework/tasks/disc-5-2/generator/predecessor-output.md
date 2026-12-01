# Predecessor Output: discovery-identity (canonical) + discovery-positioning (sibling)

## Why this file exists

This is the second of three Phase 5 sibling-replication tasks. Phase 4 authored `discovery-identity` SKILL.md as the canonical category-session skill. disc-5-1 authored `discovery-positioning` as the first sibling in Phase 5, mirroring discovery-identity's Element 4 schema, frontmatter shape, and nine-section structure verbatim. disc-5-2 now authors `discovery-audience` as the second sibling, mirroring the same canonical pattern.

The cross-source schema parity discipline (lesson `cross-source-schema-parity`) holds across all three Phase 5 siblings: `discovery-identity` is the canonical source for Element 4's appendix schema. Both `discovery-positioning` and `discovery-audience` mirror it verbatim. Do not re-derive the schema. Do not adjust key names. If the prior sibling (disc-5-1's discovery-positioning) is on disk, runtime-read it as a secondary check that the schema is consistent across the Phase 5 batch.

## Files actually produced upstream

Phase 4:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` (192 lines) — canonical category-session skill.

Phase 5 disc-5-1 (will exist when disc-5-2 runs, since disc-5-2 depends on disc-5-1):

- `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — first Phase 5 sibling. Read this in addition to discovery-identity to confirm the canonical schema held through the first replication.

If disc-5-1 deviated from the canonical schema in any way (it should not have; the Phase 5 review will surface any drift), prefer discovery-identity's Element 4 over discovery-positioning's Element 4 as the source of truth.

## Canonical Element 4 schema (mirror this verbatim)

discovery-identity SKILL.md, Element 4, defines the session-artefact format. Mirror these exactly:

**Filename convention**: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`

**H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`

**Prose section**: flowing paragraphs (not bullet lists). H2 sub-headings allowed only when prose naturally groups under sub-lenses of a single framework's coverage map; otherwise single continuous narrative.

**Separator**: literal `---` horizontal rule.

**YAML appendix** (fenced triple-backtick `yaml` block) with these five keys, **hyphenated, in this order**:

1. `questions-deployed` — array of entries, each shaped `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`:
   - `id`: question id from the framework's question index
   - `lens`: lens id from the framework's coverage map
   - `user-depth-flag`: boolean
   - `confidence-on-answer`: enum string `high | medium | low`
   - `follow-up-emerged`: string or `null`

2. `lenses-touched` — array of lens ids drawn from the framework's coverage map.

3. `skipped-frameworks` — array of `{framework-id, reason}` entries.

4. `session-retrospective-notes` — string.

5. `re-entry-markers` — null or `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}`.

**Multi-framework rule**: One artefact file per framework, not a single combined file.

## Canonical Element 2 (skip-log) schema

```yaml
skip-log:
  - subject: {subject-id}
    timestamp: {ISO 8601 datetime}
    reason: "brief reason string"
    session-phase: "pre-session" | "mid-session"
```

## Frontmatter shape (mirror)

discovery-identity's frontmatter shape is the template; substitute the audience-specific values. `argument-hint`, `user-invocable`, `model`, and `effort` are unchanged. `name: discovery-audience`. The `description` line names the audience category and the three frameworks (ideal-client, empathy-map, cx-journey).

## Top-level section structure (mirror)

Nine H2 sections in this order:

1. (no H2) — opening single-line role statement: "You are facilitating an audience-category discovery session."
2. `## Philosophy and Lifecycle Role`
3. `## Context Loading on Startup`
4. `## Pre-init Refusal`
5. `## Phase-Gated Session Flow` (with H3 subsections per phase)
6. `## The Four-Element Contract` (with H3 subsections per element)
7. `## Per-Framework Facilitator Notes`
8. `## Boundaries`
9. `## What This Route Does NOT Do`

## Stale-reference guardrail

After authoring, run a case-insensitive grep against the new SKILL.md for `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word`. Zero hits expected. The previous sibling task (disc-5-1) authored discovery-positioning, and the most likely failure mode of mechanical-substitution is a leak from either the canonical (identity) or the prior sibling (positioning).

## Where to runtime-read

1. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical structural template
2. `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — first Phase 5 sibling, secondary structural reference (read to confirm schema parity held through one replication)
3. `.frameworks/discovery/templates/frameworks/ideal-client.md` — for the ideal-client facilitator-note seed
4. `.frameworks/discovery/templates/frameworks/empathy-map.md` — for the empathy-map facilitator-note seed
5. `.frameworks/discovery/templates/frameworks/cx-journey.md` — for the cx-journey facilitator-note seed (the user's UX/CX background licences deeper facilitation here)
6. `.context/praxis/lessons/cross-source-schema-parity.md` — the discipline that drives canonical-source mirroring
