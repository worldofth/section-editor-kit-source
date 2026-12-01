---
name: init
description: Scaffold a fresh .context/discovery/ directory for a project adopting the discovery framework, or regenerate it during framework iteration. Triggers on "init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery", or any phrasing that signals starting the discovery context tree from scratch.
---

You are bootstrapping a fresh `.context/discovery/` tree for this project.

## Lifecycle Role

The `init` route serves two moments in a project's life. The first is adoption: a project picks up the discovery framework for the first time and needs an empty-but-correct context tree — schema stubs, template placeholders, the 13-framework registry, and the seeded question corpus — so the workshop skills (`discovery` and `discovery-framework`) have somewhere to read from and write to. The second is iteration: during active framework development, you may wipe `.context/discovery/` to test a clean regeneration and need to recreate the skeleton quickly. In both cases, `init` produces the same documented seed set — a minimal, project-agnostic scaffold populated with the Phase 2 seed corpus and framework definitions.

`init` does not populate the scaffold with subject-specific content. Subjects (the brand or business being discovered against) are created per-session by the category skills, not by init.

---

## Step 1 — Pre-Flight Idempotence Check

Before writing any file, check whether `.context/discovery/` already exists and is non-empty.

Run this check:

```
List the contents of .context/discovery/ (if the directory exists).
```

**Decision logic:**

- If `.context/discovery/` **does not exist**, or exists but **contains no entries** (is an empty directory): proceed to Step 2.
- If `.context/discovery/` **exists and contains one or more entries**: refuse. Do not write or modify any file. Output the refusal message below, filling in the actual entries found.

**Refusal message (populate `<entries>` with the real directory listing):**

```
.context/discovery/ already exists and is not empty. Found these entries:

  <entries — list each top-level item found under .context/discovery/>

init will not overwrite an existing tree. Two safe ways to proceed:

1. To regenerate from scratch:
   Delete the folder entirely and re-run init:

     rm -rf .context/discovery

   Then invoke init again. This produces a clean, empty scaffold
   with the Phase 2 seed corpus copied in fresh.

2. To add only specific missing scaffold files:
   Write them by hand, using .frameworks/discovery/routes/init/SKILL.md
   as your reference — the inline code blocks in Step 3 show the
   exact content each file should contain, and the copy-step
   description names the source trees under .frameworks/discovery/
   templates/ to recurse from. This is the right choice if you only
   need one or two missing files and want to leave the rest of your
   existing .context/discovery/ intact.

No files were written or modified.
```

---

## Step 2 — Create Directories

Create the following directories. If a directory already exists (because `.context/discovery/` was absent but a parent existed), that is fine — proceed:

1. `.context/discovery/`
2. `.context/discovery/categories/`
3. `.context/discovery/config/`
4. `.context/discovery/frameworks/`
5. `.context/discovery/questions/`
6. `.context/discovery/subjects/`
7. `.context/discovery/templates/`

Some of these directories start empty. `subjects/` is always empty at scaffold time — subjects are created per-session by the category skills when a discovery run begins. `questions/` and `frameworks/` are populated by the template-copy sub-step within Step 3 (they are created empty here so the copy step has a destination to recurse into).

---

## Step 3 — Write Scaffold Files and Copy Seed Content

Step 3 has two parts. First, write the **eight** inline files with the exact content shown in the code block beneath each heading; each file lives at the stated path, relative to the project root. Second, copy the Phase 2 seed corpora plus the per-category guidance files from `.frameworks/discovery/templates/` into `.context/discovery/` recursively.

### File 1 of 8 — `.context/discovery/frameworks/index.yaml`

The framework registry. Enumerates all 13 v1 frameworks across the four closed categories. Coverage maps per framework live in the individual detail files (copied in by the template-copy step below), not in this registry.

```yaml
# Framework registry — enumerates the 13 v1 discovery frameworks across the four
# closed categories (identity, positioning, audience, messaging). The workshop
# skills read this file to discover which frameworks are in scope for their
# category and to locate each framework's definition file.
#
# status values:
#   active              — the framework is in the v1 set and eligible for deployment
#   skipped-with-reason — the subject has chosen to skip this framework; reason is
#                         recorded in the relevant session artefact
#   retired             — the framework has been retired from v1+ of this corpus;
#                         kept here for historical traceability
#
# file pointer: each entry names the framework's definition markdown file under
#   .context/discovery/frameworks/{file}. Coverage maps, facilitator notes, and
#   primary sources live in those detail files, not in this registry.

total_frameworks: 13

categories:
  - identity       # ikigai, dharma, golden-circle, archetypes
  - positioning    # dunford-positioning, three-word-brief, jobs-to-be-done
  - audience       # ideal-client, empathy-map, cx-journey
  - messaging      # storybrand, value-proposition, three-word-brief-voice

frameworks:
  - id: ikigai
    category: identity
    status: active
    file: ikigai.md

  - id: dharma
    category: identity
    status: active
    file: dharma.md

  - id: golden-circle
    category: identity
    status: active
    file: golden-circle.md

  - id: archetypes
    category: identity
    status: active
    file: archetypes.md

  - id: dunford-positioning
    category: positioning
    status: active
    file: dunford-positioning.md

  - id: three-word-brief
    category: positioning
    status: active
    file: three-word-brief.md

  - id: jobs-to-be-done
    category: positioning
    status: active
    file: jobs-to-be-done.md

  - id: ideal-client
    category: audience
    status: active
    file: ideal-client.md

  - id: empathy-map
    category: audience
    status: active
    file: empathy-map.md

  - id: cx-journey
    category: audience
    status: active
    file: cx-journey.md

  - id: storybrand
    category: messaging
    status: active
    file: storybrand.md

  - id: value-proposition
    category: messaging
    status: active
    file: value-proposition.md

  - id: three-word-brief-voice
    category: messaging
    status: active
    file: three-word-brief-voice.md
```

---

### File 2 of 8 — `.context/discovery/templates/session.md`

Session artefact template — prose-primary markdown with a structured YAML appendix. The category skills copy this template into `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` when opening a new session, then edit in place as the session unfolds.

The outer fence on this scaffold uses four backticks so the inner triple-backtick ```yaml block is unambiguously nested. Write the file contents (everything between the four-backtick delimiters, exclusive) verbatim.

````markdown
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
````

---

### File 3 of 8 — `.context/discovery/templates/category-synthesis.md`

Category synthesis template — the artefact written by the `category-retrospective` route after two or more sessions in the same category have accumulated. Integrates across sessions, holds tensions rather than resolving them, and cites session artefacts for traceability.

```markdown
# Category synthesis: {category} — {subject-id}

A category synthesis integrates the session artefacts produced across a
category's frameworks for one subject. Its purpose is not to resolve
differences between frameworks but to hold them — surfacing tensions
explicitly so downstream synthesis (the brand foundation) can engage with
them rather than smooth them over. Every claim in this document must cite
the session artefact or artefacts it comes from; no free-floating assertion.

## Tensions held

Record the tensions this category surfaced across its frameworks. A tension
is a place where two sessions or two frameworks produced answers that do
not fully reconcile — the subject's stated purpose and their observed
behaviour, the framework's diagnostic and the subject's self-assessment,
or two frameworks' lenses on the same question. Name the tension, name its
sources, and leave it open; the foundation synthesis will decide what to
do with it.

## Cross-session patterns

Record the patterns that recurred across sessions within this category —
language the subject returned to, lenses that produced consistent depth,
lenses that fell flat, follow-up questions that emerged more than once.
These patterns are the signal the retrospective promotes into question
weight changes and framework-definition adjustments.

## Session citations

List every session artefact this synthesis draws from, with a one-line note
on what each session contributed.

- `{sessions/framework-id-v1.md}` — {one-line contribution summary}
```

---

### File 4 of 8 — `.context/discovery/templates/brand-foundation.md`

Distilled brand foundation template — the artefact written by the `synthesise-foundation` route after all four category syntheses exist. This is the portable output that downstream frameworks consume.

```markdown
# Brand foundation: {subject-id}

The brand foundation is the distilled output of the discovery process —
the synthesis across all four categories, produced as a proposal for human
acceptance. Previously approved phrasing survives regenerations so hard-won
language is not lost. Every section carries provenance back to the category
synthesis or syntheses it draws from.

## Brand purpose

The why — why this brand exists, what it is in service of. Drawn primarily
from the identity category synthesis.

## Positioning statement

What the brand stands for in the market, what category it competes in, who
it is for, and what differentiated value it offers. Drawn primarily from the
positioning category synthesis.

## Audience

Who the brand serves — the ideal client, their jobs to be done, the empathy
map, the customer journey shape. Drawn primarily from the audience category
synthesis.

## Core message

The central message the brand communicates to its audience. Drawn primarily
from the messaging category synthesis.

## Brand narrative

The story the brand tells about itself — the arc connecting purpose,
positioning, audience, and message. Integrative across all four categories.

## The three words

Two sibling-distinct sets of three words — kept separate by design so the
brand holds the contrast between what it IS and how it SOUNDS, rather than
collapsing them into a single smoothed statement.

### Positioning

Three words that capture what the brand is and stands for. Drawn from the
positioning category synthesis (the `three-word-brief` framework in
particular).

### Voice

Three words that capture how the brand sounds when it speaks. Drawn from
the messaging category synthesis (the `three-word-brief-voice` framework
in particular). If these diverge sharply from the positioning words, that
divergence is itself a finding — record it in the synthesis rather than
smoothing it.

## Next steps

Concrete next steps the foundation surfaces — open questions still to
resolve, downstream frameworks ready to consume this output, areas where
additional discovery would strengthen the foundation.

## Provenance

Every section above should be traceable to one or more category syntheses.
List the citations here.

- Brand purpose ← `{syntheses/identity.md}`
- Positioning statement ← `{syntheses/positioning.md}`
- Audience ← `{syntheses/audience.md}`
- Core message ← `{syntheses/messaging.md}`
- Brand narrative ← integrative across all four syntheses
- The three words (positioning) ← `{syntheses/positioning.md}`
- The three words (voice) ← `{syntheses/messaging.md}`
```

---

### File 5 of 8 — `.context/discovery/templates/questions-index.yaml`

Per-framework question-index schema — the shape of the `index.yaml` file that lives at the root of each framework's question corpus directory. The Phase 2 corpus (copied in by the template-copy step below) ships one of these per framework under `.context/discovery/questions/{framework-id}/index.yaml`; this template serves as the canonical schema reference for regenerations or new-framework additions.

Detail files per question live alongside this index at `{framework-id}/{question-id}.md` and are named by the `file:` pointer in each entry.

```yaml
# Per-framework question index. Each framework's question corpus directory
# carries one of these at {framework-id}/index.yaml alongside one markdown
# file per question. Workshop skills read this file to discover which
# questions are available for the framework and to consult their weights
# and coverage-lens assignments before deploying them in a session.

total_questions: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: {identity|positioning|audience|messaging}
coverage_lenses: []   # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 2
#     lens: {lens-id-from-coverage_lenses}
#     status: active        # or: draft, retired, merged-into
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

---

### File 6 of 8 — `.context/discovery/templates/question-detail.md`

Per-question detail schema — the markdown shape each `{framework-id}/{question-id}.md` follows. No YAML frontmatter; the document begins with the question text as an H1 heading.

```markdown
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
```

---

### File 7 of 8 — `.context/discovery/templates/framework-detail.md`

Per-framework definition schema — the markdown shape each `.context/discovery/frameworks/{framework-id}.md` follows. Consumed by the category workshop skills at runtime when a framework comes into scope for a session: the skill reads the coverage map to know which lenses to aim for, and the facilitator notes to shape its conversational posture.

```markdown
<!--
Per-framework definition file. Schema requirements:
  - H1 heading = the framework name as commonly written
  - ## Purpose — what the framework is for; its place in the category
  - ## Coverage map — bullet list of lens ids with one-line descriptions each
  - ## Facilitator notes — practical guidance on running a session against
                           this framework; recruitment relationships with
                           other frameworks; subject-state adjustments
Optional sections (present in many Phase 2 files):
  - ## Primary sources — canonical author citations the framework draws from
Consumed by category workshop skills at runtime; not by this route.
-->

# {Framework name}

## Purpose

What the framework is for, its intellectual lineage, and its place within
the category (identity, positioning, audience, or messaging). Two or three
paragraphs is typical.

## Coverage map

The set of lenses a session against this framework aims to touch. Each
lens is listed with a one-line description of what the lens is looking
for. Question corpora for this framework tag each question with a `lens:`
id drawn from this list, and session artefacts record which lenses were
reached during the session.

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

Practical guidance on running a session against this framework: where
answers tend to open quickly, where friction emerges, which questions
to lead with in which subject states, how the framework recruits or is
recruited by other frameworks in adjacent categories, and any framework-
specific conventions the facilitator should hold.
```

---

### File 8 of 8 — `.context/discovery/config/preferences.yaml`

Project-local facilitator preferences stub. Empty on scaffold — fill in only when the project has a reason to diverge from the default facilitator behaviour. Each field description below explains what a value would mean; add values only as the project forms an opinion.

```yaml
# Project-local facilitator preferences for discovery. All fields are optional;
# unspecified fields fall back to the framework-level default behaviour. Edit
# this file only when the project has a considered reason to diverge from the
# defaults — init ships it empty on purpose.
#
# Key-naming convention: hyphenated keys, matching the session-artefact
# appendix schema (Element 4 of the category-session skills). A single
# convention across all discovery YAML files keeps reader code uniform.

# facilitator-tone
#   Adjusts the default conversational register the workshop skills use.
#   Allowed values: neutral | warm | dry | curious
#   Default when unset: neutral

# question-weight-bump-increment
#   Controls how aggressively the category-retrospective route promotes
#   question weights when usage signal is positive. Integer in the range
#   1..5 on the weight scale; increments of 1 are the default.
#   Default when unset: 1

# prompt-for-session-notes-at-close
#   Whether the category skills should prompt the facilitator for
#   retrospective notes before closing a session artefact. Boolean.
#   Default when unset: true
```

---

### Copy seed content from the framework-layer templates

After writing the eight inline files above, copy the Phase 2 seed content from `.frameworks/discovery/templates/` into the context layer so the workshop skills can read a populated corpus, registry, and per-category guidance set.

Three copy operations, each recursive and preserving all subdirectory names and contents:

1. **Questions corpus** — copy the entire contents of `.frameworks/discovery/templates/questions/` into `.context/discovery/questions/`. This copies 13 framework-id subdirectories (one per framework), each containing an `index.yaml` plus one markdown file per question in that framework's corpus.

   ```
   Source:      .frameworks/discovery/templates/questions/
   Destination: .context/discovery/questions/
   Mode:        recursive; preserve all subdirectory names and contents
   ```

   Run:

   ```sh
   cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/
   ```

   The trailing `/*` is required. `cp -r source/ dest/` would place `source` as a child directory of `dest`, producing a nested `.context/discovery/questions/questions/` tree. The `/*` glob form copies the directory's contents into `dest/`, yielding the intended flat layout.

2. **Framework definitions** — copy the entire contents of `.frameworks/discovery/templates/frameworks/` into `.context/discovery/frameworks/`. This copies 13 markdown files (one per framework), landing alongside the `index.yaml` registry written inline as File 1 above. The registry's `file:` pointers reference these copied-in definition files.

   ```
   Source:      .frameworks/discovery/templates/frameworks/
   Destination: .context/discovery/frameworks/
   Mode:        recursive; copy all markdown files into the destination alongside the existing index.yaml
   ```

   Run:

   ```sh
   cp -r .frameworks/discovery/templates/frameworks/* .context/discovery/frameworks/
   ```

   The trailing `/*` is required for the same reason — it copies the directory's contents into `dest/` rather than placing `frameworks/` as a child of `.context/discovery/frameworks/`.

3. **Per-category guidance files** — copy the entire contents of `.frameworks/discovery/templates/categories/` into `.context/discovery/categories/`. This copies four markdown files (one per category), each carrying an H1 with the category name plus `## Character` and `## Default ordering` sections. The discovery orchestrator reads these files when surfacing the first framework of a category as a suggestion.

   ```
   Source:      .frameworks/discovery/templates/categories/
   Destination: .context/discovery/categories/
   Mode:        recursive; copy all markdown files into the destination
   ```

   Run:

   ```sh
   cp -r .frameworks/discovery/templates/categories/* .context/discovery/categories/
   ```

   The trailing `/*` is required for the same reason as the prior two copies — it copies the directory's contents into `dest/` rather than placing `categories/` as a child of `.context/discovery/categories/`.

After all three copies complete:

- `.context/discovery/questions/` contains exactly 13 framework-id subdirectories. Each subdirectory contains its own `index.yaml` and one or more question detail markdown files.
- `.context/discovery/frameworks/` contains exactly 13 framework-definition markdown files alongside the `index.yaml` registry written inline in File 1.
- `.context/discovery/categories/` contains exactly 4 markdown files (one per category: identity, positioning, audience, messaging), each carrying H1 + `## Character` + `## Default ordering`.

---

## Step 4 — Verification

After writing all inline files and running all three copy operations, verify the scaffold is complete and correct. Report any gaps before proceeding to the success summary.

### 4a — Directory check

Confirm each of the following directories exists:

1. `.context/discovery/`
2. `.context/discovery/categories/`
3. `.context/discovery/config/`
4. `.context/discovery/frameworks/`
5. `.context/discovery/questions/`
6. `.context/discovery/subjects/`
7. `.context/discovery/templates/`

### 4b — File check

Confirm each of the following exists and, where noted, is non-empty:

| # | Path | Non-empty? |
|---|------|-----------|
| 1 | `.context/discovery/frameworks/index.yaml` | yes — contains registry header, `total_frameworks: 13`, and 13 framework entries across the four closed categories |
| 2 | `.context/discovery/templates/session.md` | yes — contains the narrative H2 and the structured-appendix YAML block |
| 3 | `.context/discovery/templates/category-synthesis.md` | yes — contains the tensions, cross-session patterns, and session citations sections |
| 4 | `.context/discovery/templates/brand-foundation.md` | yes — contains purpose, positioning, audience, core message, narrative, three-words (positioning + voice), next steps, and provenance sections |
| 5 | `.context/discovery/templates/questions-index.yaml` | yes — contains schema header and `questions: []` |
| 6 | `.context/discovery/templates/question-detail.md` | yes — contains the schema comment block and section placeholders (Purpose, Expectation, Deployment hints, History) |
| 7 | `.context/discovery/templates/framework-detail.md` | yes — contains the schema comment block and section placeholders (Purpose, Coverage map, Facilitator notes) |
| 8 | `.context/discovery/config/preferences.yaml` | yes — contains commented field descriptions with no concrete values set |
| 9 | `.context/discovery/questions/` | yes — contains 13 framework-id subdirectories, each with an `index.yaml` and one or more question detail markdown files |
| 10 | `.context/discovery/frameworks/` | yes — contains 13 framework-definition markdown files alongside `index.yaml` (14 entries total at the directory root) |
| 11 | `.context/discovery/categories/` | yes — contains 4 markdown files (identity.md, positioning.md, audience.md, messaging.md), each with H1 + `## Character` + `## Default ordering` |

### 4c — Format validity

- Parse each YAML file (`frameworks/index.yaml`, `templates/questions-index.yaml`, `config/preferences.yaml`, and the 13 copied-in `questions/{framework-id}/index.yaml` files) as YAML. If any file fails to parse, report which file and the parse error.
- Re-read each inline markdown file and each copied-in framework-definition, question-detail, and per-category guidance markdown file to confirm non-emptiness and basic structural integrity (H1 heading present, expected H2 sections present where the schema requires them).
- Confirm that `frameworks/index.yaml`'s `total_frameworks: 13` matches the enumerable count of entries in its `frameworks` array (should be 13) and that exactly 4 entries carry `category: identity`, 3 carry `category: positioning`, 3 carry `category: audience`, and 3 carry `category: messaging`.

### 4d — On failure

If any directory is missing, any file is missing, any file fails to parse, or the registry's counts do not match the enumerable on-disk reality: report the specific gap (exact path and what is wrong) and stop. Do not continue to Step 5. Fix the gap and re-run verification before reporting success.

---

## Step 5 — Success Report

When all verification checks pass, output:

```
.context/discovery/ scaffolded successfully.

Created 7 directories and wrote 8 scaffold files inline plus copied
13 framework-definition files, 13 framework question corpora, and
4 per-category guidance files from .frameworks/discovery/templates/.

  Directories: categories/, config/, frameworks/, questions/, subjects/,
               templates/ (plus the parent .context/discovery/)

  Inline scaffolds: frameworks/index.yaml, templates/session.md,
                    templates/category-synthesis.md,
                    templates/brand-foundation.md,
                    templates/questions-index.yaml,
                    templates/question-detail.md,
                    templates/framework-detail.md,
                    config/preferences.yaml

  Copied:           frameworks/ (13 framework-definition files)
                    questions/ (13 framework question corpora)
                    categories/ (4 per-category guidance files)

Next step: no further setup is required — the discovery orchestrator
(`discovery`) can load the registry and dispatch the unified
`discovery-framework` SKILL to run a session against any framework in the
registry.
```

---

## What This Route Does NOT Do

- Does not modify anything under `.claude/`.
- Does not modify anything under `.frameworks/`.
- Does not populate the scaffold with subject-specific content — subjects (the brand or business being discovered against) are created per-session by the category skills, not by init. `.context/discovery/subjects/` is empty on scaffold and remains so until the first session runs.
- Does not author session artefacts, category syntheses, brand foundations, or question ledger entries — those are outputs of the workshop, retrospective, and synthesis routes.
- Does not run validation commands, invoke any project tooling, or call any framework other than discovery itself.
