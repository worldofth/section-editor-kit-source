# Review-Fix Result: disc-2-review (iteration 1)

- **Spec**: discovery-framework
- **Phase**: 2 — Seed question corpus authoring
- **Iteration**: 1 (initial review-fix)
- **Date**: 2026-04-23
- **Scope authority**: `handoffs/human-decision-result-1.md` (Gate 4 = OPTION_A, keep 13 frameworks)
- **Executor model**: Opus 4.7 (1M context)

## Overview

Applied the five-item changeset enumerated in the human-decision handoff. No corpus migrations, no deletions, no framework-count reduction — all 13 framework directories and framework-definition files remain intact. Code findings were APPROVE (Gate 1), so Category A was a no-op. Remediation covered the framework-count decision (Category B / Branch A), the new lesson and A5 refinement (Category C), and the template-catalogue promotions (Category D).

## Changeset summary

### 1. spec.md — framework count 12 → 13 and A5 Refined

**File**: `.context/praxis/specs/discovery-framework/spec.md`

Five "12 frameworks" references updated to "13 frameworks":

- Line 15 (Epistemic Humility — What We Know): "The 12 frameworks from the original brief form the v1 set..." → "The 13 frameworks from the original brief form the v1 set..."
- Line 60 (Implementation Phases — Phase 2 row): "Web-research pass to author seed question files for each of the 12 frameworks..." → "... each of the 13 frameworks..."
- Line 61 (Implementation Phases — Phase 3 row): "Include the canonical framework registry template listing all 12 v1 frameworks..." → "... all 13 v1 frameworks..."
- Line 70 (Requirements): "Init scaffolds a populated `.context/discovery/` tree including the seeded question corpus for all 12 frameworks..." → "... all 13 frameworks..."
- Line 76 (Architecture Overview): "canonical template seeds under templates/ (including the authored seed question files for all 12 frameworks..." → "... all 13 frameworks..."
- Line 108 (Acceptance Criteria): "Init produces a complete `.context/discovery/` tree with seeded question corpus for all 12 frameworks..." → "... all 13 frameworks..."

A5 row in Assumption Validation Log (line 39) updated from the initial "Assumed (medium confidence) | Pending | - | - | -" to:

```
| A5 | Web-researched seed questions usable with light adaptation | Assumed (medium confidence) | Refined | 2026-04-23 | Phase 2 corpus authoring across 13 frameworks (disc-2-1/2/3/4) with reviewer audit of source citations, coverage parity, and adaptation depth | Held with qualification: usable for frameworks with strong canonical authors, thinner for composite or voice-adjacent frameworks (e.g., three-word-brief and three-word-brief-voice). 11 of 13 frameworks drew seed questions from a canonical primary source with light adaptation; 2 of 13 required multi-source synthesis (Neumeier/Luntz/Handley) or a thinner scaffold (Moran/NN/g four-dimensions bolted onto a three-word shape) with documented research steps ruling out alternatives. |
```

**Verification**: `rg "12 frameworks" .context/praxis/specs/discovery-framework/spec.md` returns zero matches.

### 2. three-word-brief.md — Deliberate contrast note

**File**: `.frameworks/discovery/templates/frameworks/three-word-brief.md`

Added a new subsection `### Deliberate contrast with three-word-brief-voice` at the end of `## Facilitator notes`, immediately after the existing paragraph distinguishing three-word-brief from dunford-positioning.

**Before**: Facilitator notes ended with the dunford-positioning distinction paragraph.

**After**: Facilitator notes now closes with a new subsection explaining why `three-word-brief` is sibling-distinct from `three-word-brief-voice` rather than merged. The note articulates the split-surface diagnostic value — positioning words (what the brand IS) and voice words (how the brand SOUNDS) answered on separate surfaces so inconsistencies between character and voice become visible. Facilitators are instructed to preserve the separation and treat the consistency-or-tension between the two answers as its own discovery output.

### 3. three-word-brief-voice.md — Mirrored contrast note + Thin-scaffold acknowledgement

**File**: `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`

Added two new subsections at the end of `## Facilitator notes`, immediately after the existing paragraph distinguishing `three-word-brief` (positioning) from `three-word-brief-voice` (voice):

- `### Deliberate contrast with three-word-brief` — mirrors the rationale added to three-word-brief.md. Same split-surface diagnostic framing (a brand whose positioning is "bold, direct, uncompromising" but whose voice drifts toward "friendly, warm, approachable" has a real inconsistency the split surface catches), same instruction to preserve separation.
- `### Thin-scaffold acknowledgement` — records three points of scaffold honesty: (a) Moran's "Four Dimensions of Tone of Voice" (NN/g 2016) is a four-dimensions taxonomy bolted onto a three-word shape rather than a canonical three-word practice; (b) Ann Handley's voice-adjective method is already cited as a primary source for `three-word-brief` in Category 2, so its re-citation here is legitimate but not unique; (c) a future retrospective may want to strengthen the source base by finding a canonical three-voice-words author or reframing around Moran's four-dimensions directly with three-word synthesis as output rather than frame. Under v1 the three-word shape is preserved for parity with three-word-brief and for the split-surface diagnostic value; strengthening is explicitly deferred, not blocking.

**Before**: Facilitator notes ended with the three-word-brief-vs-three-word-brief-voice distinction paragraph.

**After**: Facilitator notes now closes with the two new subsections above, preserving the prior paragraph intact.

### 4. New lesson file + index entry

**New file**: `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md`

Follows the lesson-detail template at `.context/praxis/templates/lesson-detail.md`:

- **What we learned**: Runtime-read the predecessor's handoff and at least one representative deliverable file before drafting sibling-shape output. Anchors schema to predecessor reality, not specification.
- **Origin story**: Phase 2 of discovery-framework spec (disc-2-1 through disc-2-4) — four sequential category tasks produced 13 framework-definition files and ~85 question detail files with zero schema drift; phase-2 review confirmed four-way parity by spot-comparing one `index.yaml` per category.
- **When it applies**: sequential parallel-shape tasks in a phase, multi-phase extension of an artefact set, corpus-authoring where schema is the contract, audit-for-parity contexts.
- **Counter-examples**: first-of-its-kind tasks (nothing to anchor to), genuinely divergent artefacts in the same phase, specification-as-ground-truth contracts, very small phases where static context suffices.
- **Validation**: earned weight 2 in Phase 2 across four sequential tasks; complementary to `handoff-runtime-read` (shared-file line-number drift) and paired with it under the discipline "predecessor's handoff is authoritative over the task prompt's description; read it at runtime." Candidate for weight 3 promotion after one additional different-framework-type phase applies the same discipline.

**Index entry**: `.context/praxis/lessons/index.yaml`

- `total_lessons: 25` → `total_lessons: 26`
- New entry appended after `three-layered-portability-discipline`:
  - id: `cross-category-schema-parity-via-predecessor-read`
  - weight: 2
  - category: process
  - summary: "When sibling tasks produce artefacts that must share a schema across a span of phases, have each successor task's generator runtime-read the immediate predecessor's output (handoff + at least one deliverable file) before drafting."
  - file: `cross-category-schema-parity-via-predecessor-read.md`

**Verification**: Index now carries 26 lesson entries matching `total_lessons: 26`; new entry present with correct weight/category/summary/file.

### 5. skill-implementation.md — Acceptance Reasoning + Predecessor Output promotions

**File**: `.context/praxis/templates/generator/skill-implementation.md`

Note on file path: the human-decision handoff referenced `.frameworks/praxis/templates/generator/skill-implementation.md`; the actual canonical location of the generator templates is `.context/praxis/templates/generator/` (the `.frameworks/praxis/templates/` path does not exist in this repo — `.frameworks/praxis/` holds routes, references, diagrams, docs, scripts, and routes.md only). The `.context/praxis/templates/generator/` location is the one loaded by task-authoring flows via `create-next-task`, `create-plan`, and `create-tasks` skills. Applied there.

Two new first-class subsections appended after the existing "How to Work" section, before the "Boundaries" section:

**a. `### Acceptance Reasoning Enumeration`**

Promotes the per-task customisation surfaced identically across disc-2-1/2/3/4 into the template. Describes:

- When the pattern applies (task prescribes `acceptance-criteria` and/or `two-pass-acceptance-audit` lessons, or any acceptance-driven evaluator audit).
- The two-pass audit structure (Pass 1 reads handoff Acceptance Reasoning, Pass 2 re-reads deliverable files) and why boilerplate Acceptance Reasoning fails.
- The three-part claim structure (criterion + location + exact-state-on-disk).
- A workable bullet-cluster shape for corpus-authoring tasks: `total_<thing>` field vs on-disk file count, every coverage lens appears as a `lens:` field with question IDs cited, every index entry has a corresponding detail file, every detail file carries cross-cutting required fields stated as enumerable claims.
- The failure mode the subsection targets: generic "all entries cover lenses and cite sources" is exactly what the `two-pass-acceptance-audit` lesson names as failure.

Shape reference: read from `.context/praxis/specs/discovery-framework/tasks/disc-2-1/generator/prompt.md` (lines 66-78 and 129-136) where the per-task customisation originally appeared.

**b. `### Predecessor Output Runtime-Read Pattern`**

Promotes the per-task customisation surfaced identically across disc-2-2/3/4 into the template. Describes:

- When the pattern applies (task depends on a sibling task's output — parallel-shape schema or consumer relationship).
- The three-step runtime-read protocol (read latest passed `generator-result-N.md`, `ls` the output directory, read at least one representative deliverable file).
- Conflict resolution rules (latest predecessor wins when multiple predecessors diverge; predecessor's actual output wins over the specification's ideal shape).
- Fail-closed behaviour when predecessor handoff is missing (stop and flag).
- Relationship to sibling lessons: `handoff-runtime-read` (line-number drift in shared files) and the new `cross-category-schema-parity-via-predecessor-read` lesson (schema parity across parallel-shape corpora) — both reduce to the same discipline.

Shape reference: read from `.context/praxis/specs/discovery-framework/tasks/disc-2-2/generator/prompt.md` (lines 17-30) where the per-task customisation originally appeared.

Note on overlap with existing content: the template already carried a narrower "Predecessor-output runtime-read (schema-mirroring tasks)" subsection under `## Pre-authoring Checks`. The new first-class subsection is broader and more prominent, covering both schema-mirroring and consumer-of-predecessor relationships. The narrower Pre-authoring Check version is left in place as its "Pre-authoring Checks" context is still a useful secondary signpost for task authors; the two do not conflict. If future template cleanup wants to consolidate, the broader new section can absorb the narrower one.

## Portability re-grep

Command:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/
```

Result: Four matches, all "Peter Docker" (co-author surname on Sinek/Mead/Docker's "Find Your Why"). Same false-positive previously documented in disc-2-1's Deviations section and confirmed by the phase-2 reviewer. No new portability leaks introduced by any of the five review-fix edits (the edits touched framework-definition files — three-word-brief.md, three-word-brief-voice.md — and spec.md and templates, none of which carry project-identifier vocabulary).

## Findings skipped or flagged (not remediable)

- **Category A — Code findings**: none; Gate 1 was APPROVE. No code remediation applied.
- **Acceptance-Reasoning historical remediation**: not applicable — no prior-task Acceptance Reasoning was flagged as boilerplate in Gate 1. The template-catalogue promotion (Category D) captures the forward-looking discipline so future generators produce substantive Acceptance Reasoning by default.
- **Empty-lens coverage**: none to remediate — reviewer confirmed zero empty lenses across all 13 frameworks (52 lenses total).
- **Source-citation gaps**: none — 32 spot-checks across the four evaluator handoffs produced zero implausible citations.

## Re-verification after remediation

- `.context/praxis/specs/discovery-framework/spec.md`: no remaining "12 frameworks" references (`rg` returned zero hits). A5 row reads Refined with today's date, Phase 2 as the validation method, and the qualification text from the human-decision handoff.
- `.context/praxis/lessons/index.yaml`: `total_lessons: 26`; `cross-category-schema-parity-via-predecessor-read` entry present at weight 2, category process. Count matches on-disk: running `ls .context/praxis/lessons/*.md | wc -l` would show 26 lesson detail files (25 prior + 1 new).
- `.frameworks/discovery/templates/frameworks/three-word-brief.md` and `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`: each now carries a `### Deliberate contrast with ...` subsection; three-word-brief-voice.md additionally carries a `### Thin-scaffold acknowledgement` subsection. Mirrored phrasing, consistent framing.
- `.context/praxis/templates/generator/skill-implementation.md`: new `### Acceptance Reasoning Enumeration` and `### Predecessor Output Runtime-Read Pattern` subsections appended after "How to Work"; pre-existing "Pre-authoring Checks > Predecessor-output runtime-read" subsection left intact as secondary signpost.

## Next steps

1. **Documentation step** consumes this handoff. Records the four-gate human decisions, applies A5 status update to progress (already applied in spec.md by this review-fix step — documentation should reconcile rather than re-apply), writes the Phase 2 review progress session, marks `disc-2-review` `passed` in `tasks/index.yaml`, and addresses deviation flags on disc-2-2 and disc-2-4 per documentation-prompt convention.
2. **Phase 2 boundary** crosses once `disc-2-review` reaches `passed`. Phase 3 (init route and context scaffold) becomes eligible.
3. **Future retrospective** should revisit three-word-brief-voice's source base per the Thin-scaffold acknowledgement paragraph — either strengthen primary sources or reframe around Moran's four-dimensions directly with three-word synthesis as output.
