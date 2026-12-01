# Predecessor Output: Canonical schemas the retrospective reads and writes

The category-retrospective route reads session artefacts and mutates the shared question corpus and framework definitions. The schemas for every file the retrospective touches live in four canonical sources. Pin against them at authoring time. Any drift between the retrospective SKILL.md and the sources below is a finding.

---

## Canonical source 1 — Element 4 of the four session skills

The session-artefact shape the retrospective reads. `discovery-identity` is the first-authored canonical sibling; the three Phase 5 siblings mirror it verbatim. Read all four SKILLs and verify the five hyphenated appendix keys match (cross-source-schema-parity was promoted to weight 3 after Phase 5 based on zero drift across three sibling replications).

Files to read in full:
- `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — parity
- `.frameworks/discovery/routes/discovery-audience/SKILL.md` — parity
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — parity

The Element 4 appendix schema (quoted verbatim from discovery-identity):

```yaml
questions-deployed:
  - id: {question-id from the framework's question index}
    lens: {lens-id from the framework's coverage map}
    user-depth-flag: {boolean}
    confidence-on-answer: {high | medium | low}
    follow-up-emerged: {string or null}

lenses-touched: [list of lens ids from the framework's coverage map]

skipped-frameworks:
  - framework-id: {id}
    reason: {string}

session-retrospective-notes: {string; empty when user declined the prompt}

re-entry-markers: null OR {predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}
```

The retrospective aggregates across many session artefacts of this shape. Element 1 (Signal Aggregation) of the retrospective describes the aggregation's inputs in terms of these exact keys.

---

## Canonical source 2 — init's File 2 session template

Init's scaffolded session template carries the same five hyphenated keys with explicit field shapes. Read `.frameworks/discovery/routes/init/SKILL.md` at the "File 2 of 9" section for the verbatim template. The relevant appendix block is quoted inline below so you do not have to fetch it during authoring.

From init's SKILL.md File 2 of 9 (lines 185-243 of `.frameworks/discovery/routes/init/SKILL.md`):

```yaml
# Machine-readable session signal. Read by category-retrospective to promote
# question weights, surface new questions, and adjust framework definitions.
#
# Key-naming convention: hyphenated keys throughout. Matches the Element 4
# contract in .frameworks/discovery/routes/discovery-identity/SKILL.md and the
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

skipped-frameworks: []
# Entry shape (only populated if the session spanned multiple frameworks in
# a category and one or more were skipped):
#   - framework-id: {id}
#     reason: "Why the subject or facilitator chose to skip"

session-retrospective-notes: ""   # quick annotations the user left before closing

re-entry-markers: null
# Set to null for a fresh v1 or a fresh v{n+1} with no continuation.
# When the session extends a prior one (Element 1's continue routing), replace
# with an object:
#   re-entry-markers:
#     predecessor: "{framework-id}-v{n-1}.md"
#     continuation-point: "brief description of where this re-entry picked up"
```

Init's File 2 already names the category-retrospective route as the consumer in its comment preamble. The retrospective SKILL.md's Element 1 should mirror this naming convention explicitly — read, not write, against these keys.

---

## Canonical source 3 — init's File 3 category-synthesis template

The retrospective WRITES the category synthesis document at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`. Init's File 3 of 9 defines its canonical shape. Read `.frameworks/discovery/routes/init/SKILL.md` at "File 3 of 9" for the verbatim template; quoted here (lines 248-286 of init SKILL.md):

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

The retrospective's Element 3 (Category Synthesis Format) mirrors this shape verbatim: three H2 sections ("Tensions held", "Cross-session patterns", "Session citations"), the opening paragraph's "hold, not resolve" discipline, the citation-required-for-every-claim rule. Do not add novel sections beyond the three init documents.

---

## Canonical source 4 — init's File 6, 7, 8 templates (mutation targets)

The retrospective mutates shared corpus files. Their schemas are defined by init's Files 6-8. Quoted below for reference; read the full File sections in `.frameworks/discovery/routes/init/SKILL.md` for the full canonical text.

### File 6 of 9 — `questions-index.yaml`

```yaml
total_questions: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: {identity|positioning|audience|messaging}
coverage_lenses: []

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 2
#     lens: {lens-id-from-coverage_lenses}
#     status: active        # or: draft, retired, merged-into
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

Mutations the retrospective applies:
- **Weight change**: edit the entry's `weight` field; append a history entry to the corresponding detail file.
- **New question**: append a new entry to `questions`; increment `total_questions`; write the new detail file.
- **Retire**: set the entry's `status: retired`; append history entry to detail file with retirement reason.
- **Merge**: set one entry's `status: merged-into` and name the surviving entry in its summary; consolidate history into the surviving detail file.

### File 7 of 9 — `question-detail.md`

```markdown
# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses.

## Deployment hints

Optional.

## History

- created: {ISO-date}
- source: {primary-source citation}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
```

Every mutation appends a new entry to the `weight history` list with the date and reason. New questions get a `created` line and a source citation (cite the retrospective session that surfaced the question). Retirements get a `retired: {ISO-date}` line with reason.

### File 8 of 9 — `framework-detail.md`

```markdown
# {Framework name}

## Purpose

What the framework is for, its lineage, its place in the category.

## Coverage map

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

Practical guidance.
```

Coverage-map mutations the retrospective may apply:
- Add a lens (new bullet under Coverage map)
- Rename a lens (with history note somewhere in the file; typically a footer)
- Clarify a lens description (edit the one-line)
- Refine facilitator notes with signal from the retrospective

Changes to framework definitions should be conservative — coverage-map adjustments should come from pattern evidence across multiple sessions, not from a single session's friction.

---

## Pointers at the four sibling SKILL.md files

The retrospective's Per-Category Facilitator Notes section (one paragraph per category) must reflect the actual framework line-ups in each category's SKILL.md:

- **identity** — `discovery-identity/SKILL.md`: ikigai, dharma, golden-circle, archetypes
- **positioning** — `discovery-positioning/SKILL.md`: dunford-positioning, three-word-brief, jobs-to-be-done
- **audience** — `discovery-audience/SKILL.md`: ideal-client, empathy-map, cx-journey
- **messaging** — `discovery-messaging/SKILL.md`: storybrand, value-proposition, three-word-brief-voice

The messaging category carries the IS-vs-SOUNDS split between positioning's `three-word-brief` and messaging's `three-word-brief-voice` — the Phase 5 review confirmed this discipline lands in messaging's facilitator notes. Retrospectives across identity or messaging will likely surface tensions the synthesis should hold rather than resolve.

---

## Pin the canonical sources explicitly

In Element 1 of the retrospective SKILL.md, after documenting the usage-profile aggregation inputs, add this sentence:

> The appendix shapes read here mirror `discovery-identity`'s Element 4 (the canonical source for category-session artefact format) and init's File 2 session template; any drift is a finding.

In Element 3, after documenting the three synthesis sections, add this sentence:

> This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding.

These pins are what the evaluator confirms via its parity greps.
