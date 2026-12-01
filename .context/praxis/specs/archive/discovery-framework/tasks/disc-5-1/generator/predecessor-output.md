# Predecessor Output: discovery-identity (canonical sibling)

## Why this file exists

Phase 4 authored `discovery-identity` SKILL.md as the prototype category-session skill. Phase 5 replicates the pattern across positioning, audience, and messaging. The replication risk that drove the Phase 4 review's HIGH cross-source schema-parity finding is that each sibling could re-derive Element 4's appendix schema and produce three subtly divergent versions, multiplying schema drift across the corpus.

The discipline locked in Phase 4 review-fix: **discovery-identity is the canonical source for Element 4's session-artefact schema**. Sibling skills mirror it verbatim. Do not re-derive the schema. Do not adjust key names. Do not introduce new fields without first updating discovery-identity and the init session template in lockstep.

This file exists so the generator does not have to read the entire discovery-identity SKILL.md just to extract the schema — it captures the load-bearing parts here, with file:line pointers back to the source for verification.

## Files actually produced by Phase 4

Phase 4 produced:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` (192 lines) — the prototype category-session skill. Read this in full at task runtime; it is the structural template you mirror.
- `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` (audit findings; not load-bearing for Phase 5 except where it surfaced the schema parity finding which review-fix resolved).
- `.context/praxis/specs/discovery-framework/reviews/phase-4-review.md` (review report; the HIGH finding it raised has been resolved in review-fix).

The Phase 4 review-fix updated discovery-identity's Element 4 to use the canonical hyphen-form schema, updated init's session template to match, and authored a new lesson `cross-source-schema-parity` (`/data/projects/wp-component-editor/.context/praxis/lessons/cross-source-schema-parity.md`).

## Deviations from plan (verbatim from disc-4-1 generator-result)

> "None. I followed the prompt's structural requirements directly: the frontmatter fields match exactly, the four elements appear as H3 sections under a single H2 (the prompt permitted H2 or H3-under-shared-H2), the phase gates use the praxis "Wait for user to explicitly approve moving forward, then proceed to Phase N" language, and the Pre-init Refusal message preserves the three required elements. The default framework sequence in Phase 2 (ikigai → dharma → golden-circle → archetypes) is surfaced as a default-with-rationale rather than a prescription, consistent with the prompt's instruction to let the user adjust freely."

## Canonical Element 4 schema (mirror this verbatim)

discovery-identity SKILL.md, Element 4, defines the session-artefact format. Mirror these exactly:

**Filename convention**: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`

**H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`

**Prose section**: flowing paragraphs (not bullet lists). H2 sub-headings allowed only when prose naturally groups under sub-lenses of a single framework's coverage map; otherwise single continuous narrative.

**Separator**: literal `---` horizontal rule.

**YAML appendix** (fenced triple-backtick `yaml` block) with these five keys, **hyphenated, in this order**:

1. `questions-deployed` — array of entries, each shaped `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`:
   - `id`: question id from the framework's question index
   - `lens`: lens id from the framework's coverage map (the lens this question targets, copied per-deployment so the retrospective can aggregate by lens without an additional corpus lookup)
   - `user-depth-flag`: boolean — did the user flag the question as producing depth
   - `confidence-on-answer`: enum string `high | medium | low` — the facilitator's read of how confident the answer felt
   - `follow-up-emerged`: string capturing the follow-up question, or `null` if none

2. `lenses-touched` — array of lens ids drawn from the framework's coverage map; lenses reached during the session.

3. `skipped-frameworks` — array of entries shaped `{framework-id, reason}`. Empty array `[]` for single-framework sessions.

4. `session-retrospective-notes` — string. The user's closing annotations captured at Phase 4's retrospective prompt. Empty string when nothing to add (or when preference disables the prompt).

5. `re-entry-markers` — either `null` (fresh v1 or fresh v{n+1} with no continuation) or object shaped `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}` when extending a prior session.

**Multi-framework rule**: One artefact file per framework, not a single combined file. When a single invocation runs workshops across two or more category frameworks in the same sitting, write a separate artefact file for each framework the session actually covered, at its own `{framework-id}-v{n}.md` path. The `session-retrospective-notes` string may repeat verbatim across the sibling files if the user's closing annotations cover multiple frameworks.

## Canonical Element 2 (skip-log) schema

The skip-log entry appended to `.context/discovery/frameworks/index.yaml` under the framework's entry in the `frameworks:` array:

```yaml
skip-log:
  - subject: {subject-id}
    timestamp: {ISO 8601 datetime}
    reason: "brief reason string"
    session-phase: "pre-session" | "mid-session"
```

Mirror these field names verbatim.

## Frontmatter shape (mirror)

discovery-identity's frontmatter:

```
---
name: discovery-identity
description: Run a conversational discovery session across the identity-category frameworks (ikigai, dharma, golden-circle, archetypes) for a subject. Triggers on "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "continue identity", "run identity discovery", "start identity session", "discovery identity".
argument-hint: <subject-id> [framework-id]
user-invocable: true
model: opus
effort: max
---
```

For discovery-positioning the field shape is identical; only the category-specific values change (`name`, the description's category name and frameworks list, the trigger phrases). `argument-hint`, `user-invocable`, `model`, and `effort` are unchanged.

## Top-level section structure (mirror)

discovery-identity uses these H2 sections in this order:

1. (no H2) — opening single-line role statement: "You are facilitating an identity-category discovery session."
2. `## Philosophy and Lifecycle Role`
3. `## Context Loading on Startup`
4. `## Pre-init Refusal`
5. `## Phase-Gated Session Flow` (with H3 subsections per phase)
6. `## The Four-Element Contract` (with H3 subsections per element)
7. `## Per-Framework Facilitator Notes`
8. `## Boundaries`
9. `## What This Route Does NOT Do`

discovery-positioning uses the same nine-section structure with the category name substituted throughout.

## Stale-reference guardrail

After authoring discovery-positioning SKILL.md, run a grep against the new file for `identity|ikigai|dharma|golden-circle|archetypes` (case-insensitive). Zero hits expected. The word `purpose` may appear in generic contexts (the lifecycle-role paragraph mentions purpose-of-the-skill etc.), but watch for any leak that says "purpose framework" or treats purpose as one of this category's frameworks — that is a stale identity-category reference.

## Where to runtime-read

At task execution, read these files in full before drafting:

1. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — the structural template (192 lines)
2. `.frameworks/discovery/templates/frameworks/dunford-positioning.md` — for the dunford-positioning facilitator-note seed
3. `.frameworks/discovery/templates/frameworks/three-word-brief.md` — for the three-word-brief facilitator-note seed
4. `.frameworks/discovery/templates/frameworks/jobs-to-be-done.md` — for the jobs-to-be-done facilitator-note seed
5. `.frameworks/discovery/templates/questions/dunford-positioning/index.yaml` (and one or two question detail files) — for the per-framework rhythm signal
6. `.context/praxis/lessons/cross-source-schema-parity.md` — the discipline that drives the canonical-source mirroring

The generator template (`.context/praxis/templates/generator/session-skill.md`) names additional pattern sources (create-spec, pause); read those during authoring as well, per the template's instruction.
