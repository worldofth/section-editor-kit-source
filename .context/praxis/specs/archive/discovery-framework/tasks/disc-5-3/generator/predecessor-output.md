# Predecessor Output: discovery-identity (canonical) + discovery-positioning + discovery-audience

## Why this file exists

This is the third and final Phase 5 sibling-replication task. discovery-identity is the canonical category-session skill from Phase 4. disc-5-1's discovery-positioning and disc-5-2's discovery-audience are the prior Phase 5 siblings (both should exist on disk when this task runs). disc-5-3 authors discovery-messaging mirroring the canonical pattern.

The cross-source schema parity discipline applies across all four siblings. discovery-identity is the canonical source. If the prior Phase 5 siblings diverged, prefer discovery-identity. Flag any inter-sibling divergence in your handoff so the Phase 5 review surfaces it.

## Files actually produced upstream

Phase 4:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical.

Phase 5 (will exist when disc-5-3 runs because of dependency ordering):

- `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — first Phase 5 sibling.
- `.frameworks/discovery/routes/discovery-audience/SKILL.md` — second Phase 5 sibling.

Read all three at runtime. Element 4 across all three should be byte-equivalent in its schema documentation.

## Canonical Element 4 schema (mirror this verbatim)

discovery-identity SKILL.md, Element 4:

**Filename convention**: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`

**H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`

**Prose section**: flowing paragraphs (not bullet lists). H2 sub-headings allowed only when prose naturally groups under sub-lenses of a single framework's coverage map.

**Separator**: literal `---` horizontal rule.

**YAML appendix** (fenced triple-backtick `yaml` block) with these five keys, **hyphenated, in this order**:

1. `questions-deployed` — array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` entries
2. `lenses-touched` — array of lens ids
3. `skipped-frameworks` — array of `{framework-id, reason}` entries
4. `session-retrospective-notes` — string
5. `re-entry-markers` — null or `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}`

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

`name: discovery-messaging`. `description` line names the messaging category and the three frameworks (storybrand, value-proposition, three-word-brief-voice). `argument-hint`, `user-invocable`, `model`, `effort` unchanged from the canonical sibling.

## Top-level section structure (mirror)

Nine H2 sections in the canonical order, with the opening role statement: "You are facilitating a messaging-category discovery session."

## Stale-reference guardrail

After authoring, run a case-insensitive grep against the new SKILL.md for `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|ideal-client|empathy-map|cx-journey`. Zero hits expected. The most likely failure mode is a leak from one of the three predecessors. Note: `three-word` is intentionally excluded from this grep because three-word-brief-voice is a legitimate messaging framework — but the prompt distinguishes it from the positioning category's three-word-brief and the SKILL.md must not conflate them.

## The IS-vs-SOUNDS split (load-bearing)

The positioning category contains `three-word-brief` (asks what the brand IS — character, decisions, what it stands for). The messaging category contains `three-word-brief-voice` (asks how the brand SOUNDS — editorial register, tonal default, voice words). The deliberate split is documented in both framework definition files; do not collapse them. discovery-messaging's per-framework facilitator note for three-word-brief-voice should reference the deliberate split and treat it as a feature rather than a redundancy. The diagnostic value of the split is in the consistency-or-tension between the two answers.

## Where to runtime-read

1. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical structural template
2. `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — first Phase 5 sibling
3. `.frameworks/discovery/routes/discovery-audience/SKILL.md` — second Phase 5 sibling
4. `.frameworks/discovery/templates/frameworks/storybrand.md` — for storybrand facilitator-note seed
5. `.frameworks/discovery/templates/frameworks/value-proposition.md` — for value-proposition facilitator-note seed
6. `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` — for three-word-brief-voice facilitator-note seed (read alongside `.frameworks/discovery/templates/frameworks/three-word-brief.md` to understand the IS-vs-SOUNDS split)
7. `.context/praxis/lessons/cross-source-schema-parity.md`
