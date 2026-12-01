---
name: init
description: Scaffold a fresh `.context/brand/` directory for a project adopting the brand framework, or regenerate it during framework iteration. Project-scoped and subject-agnostic — takes no subject id and does not gate on any discovery foundation. Refuses only if `.context/brand/` already exists and is non-empty.
---

You are bootstrapping a fresh `.context/brand/` tree for this project.

## Lifecycle Role

The `init` route serves two moments in a project's life. The first is adoption: a project picks up the brand framework for the first time and needs an empty-but-correct context tree (framework registry, template placeholders, the 24-framework registry, the seeded question corpus, and the three category templates) so the workshop skills (`brand` and `brand-framework`) have somewhere to read from and write to. The second is iteration: during active framework development, the user may wipe `.context/brand/` to test a clean regeneration and need to recreate the skeleton quickly. In both cases, `init` produces the same documented seed set — a minimal scaffold populated with the Phase 2–4 seed corpus and framework definitions copied in via the three recursive copy operations.

Note that at Phase 1 close the source directories for the framework definitions and question corpora (`.frameworks/brand/templates/frameworks/` and `.frameworks/brand/templates/questions/`) are empty — only the three category templates in `.frameworks/brand/templates/categories/` are populated at this stage. The copy operations are documented and wired in full; they only do meaningful work for the `frameworks/` and `questions/` destinations once Phases 2 through 4 author the framework definitions and question corpora. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–4 land, re-running `init` (from a clean tree) would copy the populated sources in.

`init` does not populate the scaffold with subject-specific content. Subjects are created per-session by the workshop skills, not by `init`. `.context/brand/subjects/` is empty on scaffold and remains so until the first workshop session runs.

`init` is **project-scoped and subject-agnostic**: it takes no subject id and produces nothing that depends on a subject or its discovery foundation. It is run once per project (or once per clean regeneration), not once per subject — a project scaffolds the tree a single time and then runs any number of subjects against it. The discovery foundation *is* a hard prerequisite for brand work, but it is a **per-subject** prerequisite, enforced at the moment a subject is first worked — the subject-scoped routes (`brand`, `brand-framework`, `category-retrospective`, `synthesise-system`, `check`, `foundation-impact`) each refuse when `.context/discovery/subjects/{subject-id}/foundation.md` is absent for the subject they are handed. `init` therefore carries no foundation gate of its own; adding one here would wrongly couple a once-per-project scaffold to one particular subject's foundation. (This mirrors `review-questions`, the other subject-agnostic route, which likewise carries no foundation refusal.)

---

## Step 1 — Pre-Flight Idempotence Check

Check whether `.context/brand/` already exists and is non-empty.

Run this check:

```
List the contents of .context/brand/ (if the directory exists).
```

**Decision logic:**

- If `.context/brand/` **does not exist**, or exists but **contains no entries** (is an empty directory): proceed to Step 2.
- If `.context/brand/` **exists and contains one or more entries**: refuse. Do not write or modify any file. Output the refusal message below, filling in the actual entries found.

**Refusal message (populate `<entries>` with the real directory listing):**

```
.context/brand/ already exists and is not empty. Found these entries:

  <entries — list each top-level item found under .context/brand/>

init will not overwrite an existing tree. Two safe ways to proceed:

1. To regenerate from scratch:
   Delete the folder entirely and re-run init:

     rm -rf .context/brand

   Then invoke init again. This produces a clean scaffold with
   the seed corpus copied in fresh.

2. To add only specific missing scaffold files:
   Write them by hand, using .frameworks/brand/routes/init/SKILL.md
   as your reference — the inline code blocks in Step 3 show the
   exact content each file should contain, and the copy-step
   description names the source trees under .frameworks/brand/
   templates/ to recurse from. This is the right choice if you only
   need one or two missing files and want to leave the rest of your
   existing .context/brand/ intact.

No files were written or modified.
```

---

## Step 2 — Create Directories

Create the following seven directories. If a directory already exists (because a parent was scaffolded), that is fine — proceed:

1. `.context/brand/`
2. `.context/brand/categories/`
3. `.context/brand/config/`
4. `.context/brand/frameworks/`
5. `.context/brand/questions/`
6. `.context/brand/subjects/`
7. `.context/brand/templates/`

`subjects/` is always empty at scaffold time — subjects are created per-session by the workshop skills when a brand session begins. `questions/` and `frameworks/` are populated by the recursive copy operations in Step 3 (or remain empty at Phase 1 close if the source `.frameworks/brand/templates/questions/` and `.frameworks/brand/templates/frameworks/` are empty, which they are until Phases 2 through 4 author them). `categories/` is populated by the first of the three recursive copies, which copies from `.frameworks/brand/templates/categories/` — that directory is populated by bcf-1-2 at Phase 1 close.

---

## Step 3 — Write Scaffold Files and Copy Seed Content

Step 3 has two parts. First, write the **eight** inline scaffold files with the exact content shown beneath each heading. Second, run the three recursive copy operations.

---

### File 1 of 8 — `.context/brand/frameworks/index.yaml`

The framework registry. Enumerates all 24 brand frameworks across the three closed categories (verbal × 9, visual × 9, system × 6). Coverage maps per framework live in the individual detail files (copied in by the recursive-copy step below), not in this registry.

```yaml
# Framework registry — enumerates the 24 brand frameworks across the three
# closed categories (verbal, visual, system). The workshop skills read this
# file to discover which frameworks are in scope and to locate each
# framework's definition file.
#
# status values:
#   active      — the framework is in the v1 set and eligible for deployment
#   deprecated  — the framework has been retired; kept for historical traceability
#
# weight: 1-5 default ordering weight within category. Default is 3; the
# project's question-corpus retrospective will promote weights based on
# usage signal from category-retrospective runs.
#
# file pointer: each entry names the framework's definition markdown file
# under .context/brand/frameworks/{file}. Coverage maps, facilitator notes,
# and primary sources live in those detail files, not in this registry.

total_frameworks: 24

categories:
  - verbal    # brand architecture, naming, personality, voice, messaging, AI-voice
  - visual    # semiotic positioning, visual direction, reference gathering, system principles
  - system    # token architecture, colour, typography, spacing-shape-motion, imagery, components

frameworks:
  # Verbal (9) — runs first; downstream Visual and System decisions reference verbal positioning

  - id: brand-architecture
    category: verbal
    status: active
    weight: 3
    summary: "Aaker/Olins monolithic↔branded-house spectrum; prerequisite when sub-brands exist"
    file: brand-architecture.md

  - id: naming
    category: verbal
    status: active
    weight: 3
    summary: "Lexicon diamond brief + sound symbolism + descriptive↔abstract × real↔coined taxonomy grid"
    file: naming.md

  - id: aaker-dimensions
    category: verbal
    status: active
    weight: 3
    summary: "Aaker's 5 personality dimensions (sincerity/excitement/competence/sophistication/ruggedness) with primary + secondary; bridge to Visual"
    file: aaker-dimensions.md

  - id: archetype-expression
    category: verbal
    status: active
    weight: 3
    summary: "Mark/Pearson 12 archetypes with pair-allowance; applies discovery's archetype reading to voice and behaviour"
    file: archetype-expression.md

  - id: voice-system
    category: verbal
    status: active
    weight: 3
    summary: "Merged Podmajersky 5-row Voice Chart + NN/G 4-dim voice spectra with % positions + per-channel tone-by-context map"
    file: voice-system.md

  - id: terminology-bank
    category: verbal
    status: active
    weight: 3
    summary: "Colman-style managed taxonomy (preferred terms / banned terms / synonyms / disambiguation)"
    file: terminology-bank.md

  - id: do-dont-pairs
    category: verbal
    status: active
    weight: 3
    summary: "Minimum 10 side-by-side on-brand vs off-brand pairs as structured JSON-emittable data"
    file: do-dont-pairs.md

  - id: messaging-hierarchy
    category: verbal
    status: active
    weight: 3
    summary: "Purpose → Values → Key Messages → Proof Points → CTAs; Raskin strategic-narrative as sub-section when applicable"
    file: messaging-hierarchy.md

  - id: ai-voice
    category: verbal
    status: active
    weight: 3
    summary: "YAML voice schema + compiled system-prompt template + content-type prompt library + llms.txt generator + eval cases"
    file: ai-voice.md

  # Visual (9) — runs second; consumes Verbal's Aaker dimensions, archetype, three-words

  - id: semiotic-positioning
    category: visual
    status: active
    weight: 3
    summary: "Greimas/Semprini square (A / not-A / B / not-B with axes); rigour underneath three-words"
    file: semiotic-positioning.md

  - id: aaker-visual-bridge
    category: visual
    status: active
    weight: 3
    summary: "Translates Aaker dimensions to visual qualities (sincerity → natural colours + rounded shapes; competence → structured grids; etc.)"
    file: aaker-visual-bridge.md

  - id: visual-spectra
    category: visual
    status: active
    weight: 3
    summary: "5–7 axes with % positions (minimal↔maximal / geometric↔organic / restrained↔expressive / classical↔contemporary / warm↔cool / soft↔sharp / dense↔spacious)"
    file: visual-spectra.md

  - id: reference-gathering
    category: visual
    status: active
    weight: 3
    summary: "Aspirational / adjacent (with COLLINS non-design adjacency requirement) / anti-references; each tagged by category and with articulated reasoning"
    file: reference-gathering.md

  - id: pattern-surfacing
    category: visual
    status: active
    weight: 3
    summary: "Cross-reference AI pattern recognition; outputs recurring qualities, tensions, surprising connections; uses Barthes 3-layer decode as analysis grammar"
    file: pattern-surfacing.md

  - id: distilled-principles
    category: visual
    status: active
    weight: 3
    summary: "3–5 Vignelli-style testable rules with reasoning and examples; Logic-vs-Treatment tag per principle at close"
    file: distilled-principles.md

  - id: fixed-vs-variable-decomposition
    category: visual
    status: active
    weight: 3
    summary: "Hübner / MIT Media Lab pattern; every visual principle tagged invariant or parameterised; bridge to AI-applicability"
    file: fixed-vs-variable-decomposition.md

  - id: sensorial-coherence
    category: visual
    status: active
    weight: 3
    summary: "Spence crossmodal research applied; visual decisions checked against motion behaviour (sonic out of scope for v1 digital brand)"
    file: sensorial-coherence.md

  - id: inclusive-inputs
    category: visual
    status: active
    weight: 3
    summary: "Microsoft Inclusive Design Toolkit principles fed in as visual-direction constraints (not bolt-on accessibility QA)"
    file: inclusive-inputs.md

  # System (6) — runs third; consumes Verbal voice + Visual principles; structured form-fill bias

  - id: token-architecture
    category: system
    status: active
    weight: 3
    summary: "Curtis 6-slot naming grammar + tier model (primitive/semantic/component) + lifecycle + DTCG v1 alignment"
    file: token-architecture.md

  - id: colour-system
    category: system
    status: active
    weight: 3
    summary: "Material 3 algorithmic role generation from seed (~26 roles) + light/dark schemes + WCAG-compliant pairings + per-colour usage rules"
    file: colour-system.md

  - id: typography-system
    category: system
    status: active
    weight: 3
    summary: "Pairings with rationale + modular scale + weights + line-heights + letter-spacing + hierarchy rules"
    file: typography-system.md

  - id: spacing-shape-motion
    category: system
    status: active
    weight: 3
    summary: "Spacing scales + radius scale + motion easings + duration scale + qualitative motion principle"
    file: spacing-shape-motion.md

  - id: imagery-iconography
    category: system
    status: active
    weight: 3
    summary: "Photographic/illustration style with rationale + tone + treatment + anti-direction; icon stroke style + grid + when used / not used"
    file: imagery-iconography.md

  - id: components-and-rules
    category: system
    status: active
    weight: 3
    summary: "Atomic vocabulary + per-component metadata (brandWeight: substrate|functional|expressive) + do/don't as structured JSON"
    file: components-and-rules.md
```

---

### File 2 of 8 — `.context/brand/templates/session.md`

The workshop session artefact template — prose narrative plus structured YAML appendix. This file mirrors discovery's session template extended with brand-specific additions (Logic-vs-Treatment tags and provenance citations).

The outer fence on this scaffold block uses four backticks so the inner triple-backtick YAML block nests cleanly.

````markdown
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
````

This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding.

---

### File 3 of 8 — `.context/brand/templates/category-synthesis.md`

The category synthesis template — prose-primary markdown that `category-retrospective` writes when aggregating across a category's sessions.

```markdown
# Synthesis: {category} — {subject-id}

A category synthesis integrates the session artefacts produced across a
category's frameworks for one subject. Its purpose is not to resolve
differences between frameworks but to hold them — surfacing tensions
explicitly so the final brand system synthesis can engage with them rather
than smooth them over. Every claim in this document must cite the session
artefact or artefacts it comes from.

## Tensions held

Record the tensions this category surfaced across its frameworks. A tension
is a place where two sessions or two frameworks produced answers that do
not fully reconcile — the subject's stated direction in one framework and
their revealed behaviour in another, two lenses on the same principle that
point in opposite directions, or a foundation section and a session output
that pull against each other. Name the tension, name its sources, and leave
it open.

## Cross-framework patterns

Record the patterns that recurred across sessions within this category —
language the subject returned to, lenses that produced consistent depth,
lenses that fell flat, follow-up questions that emerged more than once.
These are the signals the retrospective promotes into question-weight changes
and framework-definition adjustments.

## Weight-promotion candidates

Name the questions or lenses whose usage signal (from the sessions' structured
appendices) warrants a weight increase. The category-retrospective route
updates weights under human approval.

## Emerging questions

Record any questions that emerged from the session dialogue that are not yet
in the question corpus. These are candidates for addition via review-questions.

## Session citations

List every session artefact this synthesis draws from, with a one-line note
on what each session contributed.

- `{framework-id}-v{n}.md` — {one-line contribution summary}
```

---

### File 4 of 8 — `.context/brand/templates/brand-system.md`

The final synthesis bundle markdown shape — `synthesise-system` writes this file as the `system/index.md` mirror of the rendered `system/index.html`.

```markdown
# Brand System: {subject-id}

The brand system is the distilled synthesis across all three categories —
Verbal, Visual, and System — compiled from session artefacts, category
syntheses, and the discovery foundation. It is the markdown source from
which the rendered HTML bundle and the AI-readable artefacts (tokens.json,
voice.yaml, rules.json, llms.txt) are derived. Source artefacts remain the
source of truth; this bundle is derived. Drift between sources and bundle
is corrected by re-running synthesise-system.

## At a glance

One-paragraph overview of the brand system: what the brand is, how it
sounds, what it looks like, and the thread that connects those three
surfaces. Written for a reader who needs the essence in 60 seconds.

## Verbal identity

Compiled from verbal session artefacts. Covers brand architecture, naming
rationale, personality dimensions, archetype expression, voice system,
terminology bank, do/don't pairs, messaging hierarchy, and AI-voice schema.
Logic-vs-Treatment tags from session appendices carry through here: Logic
items appear as hard constraints; Treatment items appear as directional
preferences.

## Visual logic

Compiled from visual session artefacts. Covers semiotic positioning,
Aaker-to-visual translation, visual spectra positions, reference set
reasoning, distilled principles, fixed-vs-variable decomposition,
sensorial coherence, and inclusive-inputs constraints.

## Design system

Compiled from system session artefacts. Covers token architecture, colour
system, typography system, spacing-shape-motion scales, imagery and
iconography guidance, and component-level rules. Token definitions here
are the source for tokens.json (DTCG v1 format).

## Next steps

Open questions and recommended follow-ups the synthesis surfaces. May
include frameworks not yet run, lenses with low coverage, or foundation
sections whose brand implications have not been explored.

## Provenance

Citations naming the session artefacts and foundation sections this
bundle draws from.

- Verbal identity ← `subjects/{subject-id}/sessions/`
- Visual logic ← `subjects/{subject-id}/sessions/`
- Design system ← `subjects/{subject-id}/sessions/`
- Foundation ← `.context/discovery/subjects/{subject-id}/foundation.md`
```

---

### File 5 of 8 — `.context/brand/templates/questions-index.yaml`

The per-framework question-index schema. This is the shape of the `index.yaml` file that lives at the root of each framework's question corpus directory.

```yaml
# Per-framework question index. Each framework's question corpus directory
# carries one of these at questions/{framework-id}/index.yaml alongside one
# markdown file per question. Workshop skills read this file to discover
# which questions are available for the framework and to consult their
# weights and coverage-lens assignments before deploying them in a session.

framework_id: {framework-id}
framework_category: {verbal|visual|system}
coverage_lenses: []   # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 3
#     lens: {lens-id-from-coverage_lenses}
#     status: active        # active | retired
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

---

### File 6 of 8 — `.context/brand/templates/question-detail.md`

The per-question detail schema. Each `{framework-id}/{question-id}.md` follows this shape.

```markdown
<!--
Per-question detail file. Schema requirements:
  - H1 heading = the question text as asked in a session
  - ## Purpose   — what the question is for; the lens it opens
  - ## Expectation — what a good answer surfaces; shape of a generative response
  - ## Deployment hints — when and how to deploy the question; follow-ups it suggests
  - ## History — citation of the primary source and weight history
No YAML frontmatter; the index.yaml at the framework's root carries the
machine-readable metadata and points at this file via the `file:` pointer.
-->

# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one. One or two paragraphs.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses the
facilitator should not accept as complete.

## Deployment hints

When this question lands well (early in a session, after a warm-up, following
a particular other question), when it does not, and any context the facilitator
should hold while deploying it. What follow-up questions it suggests when the
answer produces depth.

## History

- source: {primary-source citation — author + work — and a brief note on how
  the question came into the corpus}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
```

---

### File 7 of 8 — `.context/brand/templates/framework-detail.md`

The per-framework definition schema. Each `.context/brand/frameworks/{framework-id}.md` follows this shape. Consumed by the `brand-framework` runner at runtime when a framework comes into scope for a session.

```markdown
<!--
Per-framework definition file. Schema requirements:
  - H1 heading = the framework name as commonly written
  - ## Purpose — what the framework does; when it surfaces depth; what evidence supports it
  - ## Coverage map — bullet list of lens ids with one-line descriptions each
  - ## Facilitator notes — tactical guidance; where this framework recruits sibling frameworks
  - ## Primary sources — canonical author citations the framework draws from
Consumed by brand-framework SKILL at runtime; not by this route.
-->

# {Framework name}

## Purpose

What the framework is for, its intellectual lineage, and its place within
the category (verbal, visual, or system). Name when this framework surfaces
depth, what evidence supports it, and what problem it solves that adjacent
frameworks do not. Two or three paragraphs is typical.

## Coverage map

The set of lenses a session against this framework aims to touch. Each
lens is listed with a one-line description of what the lens is looking for.
Question corpora for this framework tag each question with a `lens:` id
drawn from this list, and session artefacts record which lenses were reached.

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

Practical guidance on running a session against this framework: where answers
tend to open quickly, where friction emerges, which questions to lead with in
which subject states, how the framework recruits or is recruited by other
frameworks in adjacent or sibling categories, and any framework-specific
conventions the facilitator should hold.

## Primary sources

- {author, work, year — and a brief note on what this source contributes to the framework}
```

This schema mirrors the spec's Data Models / Framework definition section; any drift is a finding.

---

### File 8 of 8 — `.context/brand/config/preferences.yaml`

The preferences stub. Sensible defaults set at scaffold time; the user edits this file when the project has a considered reason to diverge.

```yaml
# Project-local facilitator preferences for the brand framework. Edit these
# values when the project has a considered reason to diverge from the defaults.
# Key-naming convention: hyphenated keys, matching the session-artefact
# appendix schema and the framework registry. A single convention across all
# brand YAML files keeps reader code uniform.

facilitator-tone: warm-direct      # warm-direct | clinical | playful
question-weight-bump-increment: 1  # how much category-retrospective bumps weights on positive signal
prompt-for-session-notes-at-close: true
logic-treatment-prompt-style: at-close   # at-close | in-composition
```

---

### Recursive copy operations

After writing the eight inline files above, run the following three recursive copy operations to seed the context layer from the framework-layer templates.

**Copy 1 — Category guidance files:**

```sh
cp -r .frameworks/brand/templates/categories/* .context/brand/categories/
```

This copy is meaningful at Phase 1 close: bcf-1-2 authored the three category template files (`verbal.md`, `visual.md`, `system.md`) in `.frameworks/brand/templates/categories/`. After this copy, `.context/brand/categories/` contains all three files.

**Copy 2 — Framework definitions:**

```sh
cp -r .frameworks/brand/templates/frameworks/* .context/brand/frameworks/
```

This copy documents the framework-definition seeding. At Phase 1 close, `.frameworks/brand/templates/frameworks/` is empty — Phases 2 through 4 author the 24 framework definition files. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–4 land, re-running `init` from a clean tree would populate `.context/brand/frameworks/` with all 24 definition files alongside the `index.yaml` registry written inline as File 1 above.

**Copy 3 — Question corpora:**

```sh
cp -r .frameworks/brand/templates/questions/* .context/brand/questions/
```

This copy documents the question-corpus seeding. At Phase 1 close, `.frameworks/brand/templates/questions/` is empty — Phases 2 through 4 author the per-framework question corpora. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–4 land, re-running `init` from a clean tree would populate `.context/brand/questions/` with 24 framework-id subdirectories, each containing an `index.yaml` and one or more question detail markdown files.

The trailing `/*` on each copy command is required: `cp -r source/ dest/` would place `source` as a child directory of `dest`, producing a nested tree. The `/*` glob form copies the directory's contents into `dest/`, yielding the intended flat layout.

---

## Step 4 — Verification and Success Report

After Step 3 completes, verify the scaffold is correct before reporting success. Report any gap before continuing.

### Verification table

| Check | Expected |
|---|---|
| Directory presence | All seven `.context/brand/` directories exist: the root plus `categories/`, `config/`, `frameworks/`, `questions/`, `subjects/`, `templates/`. |
| File 1 — `frameworks/index.yaml` | Present, parses as valid YAML, `total_frameworks: 24`, 24 entries in the `frameworks:` array (9 verbal + 9 visual + 6 system). |
| Files 2–7 — six templates under `templates/` | All six present and non-empty: `session.md`, `category-synthesis.md`, `brand-system.md`, `questions-index.yaml`, `question-detail.md`, `framework-detail.md`. |
| File 8 — `config/preferences.yaml` | Present, parses as valid YAML, four top-level keys present: `facilitator-tone`, `question-weight-bump-increment`, `prompt-for-session-notes-at-close`, `logic-treatment-prompt-style`. |
| Categories copy | `.context/brand/categories/` contains `verbal.md`, `visual.md`, `system.md` — one per brand category, each with H1 + `## Character` + `## Default ordering`. |
| Frameworks copy | `.context/brand/frameworks/` may be empty or may contain framework definition files, depending on whether Phases 2–4 have run yet. No error if empty at Phase 1 close; the `index.yaml` registry is sufficient. |
| Questions copy | `.context/brand/questions/` may be empty or may contain framework-id subdirectories, depending on whether Phases 2–4 have run yet. No error if empty at Phase 1 close. |

### On failure

If any directory is missing, any file is missing or fails to parse as valid YAML, or the `frameworks/index.yaml` registry counts do not match the on-disk reality: name the failed check, the actual state, and the recovery path (delete `.context/brand/` and re-run `init` from a clean tree). Do not declare success until all checks pass.

### Success report

When all checks pass, output:

```
.context/brand/ scaffolded successfully.

Created 7 directories and wrote 8 scaffold files inline plus ran 3 recursive
copy operations from .frameworks/brand/templates/.

  Directories: categories/, config/, frameworks/, questions/, subjects/,
               templates/ (plus the parent .context/brand/)

  Inline scaffolds: frameworks/index.yaml
                    templates/session.md
                    templates/category-synthesis.md
                    templates/brand-system.md
                    templates/questions-index.yaml
                    templates/question-detail.md
                    templates/framework-detail.md
                    config/preferences.yaml

  Copied:  categories/ — 3 category guidance files (verbal, visual, system)
           frameworks/ — 24 framework definition files if Phases 2–4 have run,
                         empty otherwise (correct intermediate state at Phase 1 close)
           questions/  — 24 framework question corpora if Phases 2–4 have run,
                         empty otherwise (correct intermediate state at Phase 1 close)

  Framework registry: 24 frameworks across 3 categories
    Verbal (9):  brand-architecture, naming, aaker-dimensions, archetype-expression,
                 voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, ai-voice
    Visual (9):  semiotic-positioning, aaker-visual-bridge, visual-spectra,
                 reference-gathering, pattern-surfacing, distilled-principles,
                 fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs
    System (6):  token-architecture, colour-system, typography-system,
                 spacing-shape-motion, imagery-iconography, components-and-rules

Next step: run /brand {subject-id} to enter the workshop orchestrator, which
will present the framework registry state and suggest the first framework to
run. Or run /brand brand-framework {subject-id} {framework-id} directly to
enter a specific framework session.
```
