# Canonical Sources — bcf-5-3

This file is the **cross-source-schema-parity briefing** for bcf-5-3. It carries verbatim quotes of the load-bearing canonical sources Element 1 reads from, Element 2 mutates, and Element 3 mirrors. The generator reads this before authoring those elements; the evaluator's Phase S6 cross-source audit greps against the same sources at evaluator-time.

This is bcf-5-3's application of the `cross-source-schema-parity` lesson (sixth brand-spec application after bcf-1-3 / bcf-2-2 / bcf-3-2 / bcf-4-2 / bcf-5-2). The retrospective has bi-directional canonical-source pinning: Element 1 READS from one source (bcf-5-2 Element 3 + bcf-1-3 File 2), Element 3 MIRRORS another (bcf-1-3 File 3), Element 2 MUTATES three (bcf-1-3 File 5 + File 6 + File 7). All five canonical-source pins must hold byte-for-byte.

---

## Source 1 — bcf-5-2 Element 3 / bcf-1-3 File 2 (session-artefact YAML appendix schema — what Element 1 reads)

Both sources carry the same schema. The retrospective's Element 1 reads session artefacts written by bcf-5-2's runner, which writes the schema bcf-1-3 File 2 scaffolds.

The fenced YAML block (verbatim quote of bcf-1-3 File 2 lines ~379-397):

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

**Six top-level keys** (all hyphenated):

1. `questions-deployed`
2. `lenses-touched`
3. `logic-treatment-tags` **(brand-specific signal — Element 1 aggregates over this for Logic-Treatment tag inventory)**
4. `provenance-citations` **(brand-specific signal — Element 1 aggregates over this for provenance-citation coverage)**
5. `session-retrospective-notes`
6. `re-entry-markers`

Element 1's enumerated keys must match these six byte-for-byte. The brand-specific signals (`logic-treatment-tags`, `provenance-citations`) drive the brand-specific in-memory structures (Logic-Treatment tag inventory + provenance-citation coverage) beyond discovery's three structures (per-question usage profile + tension-candidate list + coverage-gap list).

---

## Source 2 — bcf-1-3 File 3 (category-synthesis template — what Element 3 mirrors)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 3 of 8, lines ~404-453.

The fenced markdown block (verbatim quote):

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

**Five H2 sections** (in this order):

1. `## Tensions held` — hold, not resolve
2. `## Cross-framework patterns` — recurring patterns
3. `## Weight-promotion candidates` — explicit corpus-mutation candidates **(brand-specific; not in discovery)**
4. `## Emerging questions` — new-question candidates **(brand-specific; not in discovery)**
5. `## Session citations` — per-session contribution notes

Plus the opening paragraph framing the "hold, not resolve" + "every claim cites" disciplines.

Element 3's enumerated synthesis sections MUST match these five byte-for-byte. Discovery's retrospective has THREE sections (Tensions held / Cross-session patterns / Session citations); brand has FIVE. The two new sections (Weight-promotion candidates + Emerging questions) capture explicit corpus-mutation candidates that propagate into Phase 2's dialogic review.

Note also the section naming variance: discovery uses `## Cross-session patterns`; brand uses `## Cross-framework patterns`. The brand framing emphasises cross-framework recurrence (the category groups multiple frameworks) where discovery's framing emphasises cross-session recurrence (within a single framework's repeated sessions OR across the category). Both are valid framings; brand chose the framework-centric one because the brand framework's signal-aggregation is dominantly cross-framework within a category.

---

## Source 3 — bcf-1-3 File 5 (questions-index template — what Element 2 mutates for weight / new / retire / merge operations)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 5 of 8, lines ~520-543.

The fenced YAML block (verbatim quote of lines ~524-543):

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

**Top-level keys**: `framework_id`, `framework_category`, `coverage_lenses`, `questions`. (Note: brand's questions-index does NOT carry a `total_questions` integer — discovery's does. Element 2's weight-change / new-question / retirement / merge mutations on this surface do NOT need to increment `total_questions`.)

**Per-question entry keys**: `id`, `weight`, `lens`, `status`, `summary`, `file`. Status enum: `active | retired`. (Note: brand's status enum is simpler than discovery's `active | draft | retired | merged-into`. Element 2's retire mutation sets `status: retired`; Element 2's merge mutation should follow discovery's pattern of `status: merged-into` even though it's not strictly enumerated in File 5 — the retrospective adds the status value as a mutation extension; the questions-index parser tolerates the additional value because nothing enforces a closed enum.)

Element 2's per-mutation-type sub-sections (weight change / new question / retirement / merge) must operate against this schema. The questions-index is the shared corpus across all subjects.

---

## Source 4 — bcf-1-3 File 6 (question-detail template — what Element 2 mutates for new-question writes and history appends)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 6 of 8, lines ~549-590.

The fenced markdown block (verbatim quote):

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
...
## Expectation
...
## Deployment hints
...
## History
- source: {primary-source citation — author + work — and a brief note on how
  the question came into the corpus}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
```

**Sections** (in order): H1 (question text) + `## Purpose` + `## Expectation` + `## Deployment hints` (optional) + `## History`.

Element 2's new-question mutation writes this shape for new questions. Element 2's history-append mutations (weight change, retire, merge, etc.) append to the `## History` section.

History entry shapes (per Element 2's per-mutation-type sub-sections):

- **Weight change**: `- {ISO-date}: weight changed from {old} to {new} — {reason}. Retrospective session for subject {subject-id}, category {category}. Usage signal: times-deployed={N}, times-user-depth-flagged={M}, confidence-distribution={high:X, medium:Y, low:Z}.`
- **New question** (initial history block, written on creation): `- created: {ISO-date}` / `- source: surfaced during retrospective for subject {subject-id}, category {category}. {Brief description}` / `- weight history: [initial: {N} at {ISO-date}]`
- **Retirement**: `- {ISO-date}: retired — {reason}. Retrospective session for subject {subject-id}, category {category}.`
- **Merge (retiring question)**: append `- {ISO-date}: merged into {surviving-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.`
- **Merge (surviving question)**: append `- {ISO-date}: merged in {retired-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.` followed by the concatenated history from the retiring question with `(from merged question {retired-id})` provenance prefix per discovery's pattern.

---

## Source 5 — bcf-1-3 File 7 (framework-detail template — what Element 2 mutates for framework-definition adjustments)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 7 of 8, lines ~594-640.

The fenced markdown block (verbatim quote):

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
...
## Coverage map
- `{lens-id}` — One-line description of what the lens surfaces
## Facilitator notes
...
## Primary sources
- {author, work, year — and a brief note on what this source contributes to the framework}
```

**Sections** (in order): H1 (framework name) + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`.

Element 2's framework-definition adjustment mutation edits the Coverage map (add a lens, clarify a lens description, rename a lens) or Facilitator notes (refine facilitation guidance). When renaming a lens, append a footer note on the framework file naming ISO date, old lens id, new lens id, and the retrospective session that surfaced the change.

---

## Cross-source parity audit table

The evaluator's Phase S6 runs paired-grep verification against the five canonical-source pins. Element 1, Element 2, and Element 3 must each align with their respective sources.

| Element | Canonical source | What to verify |
|---|---|---|
| Element 1 (Signal Aggregation) | Source 1 (bcf-1-3 File 2 / bcf-5-2 Element 3) | Six YAML appendix keys enumerated byte-for-byte; pin sentence present |
| Element 2 (mutation schemas) | Sources 3 + 4 + 5 (File 5/6/7) | Mutation history-entry shapes match per-mutation-type; questions-index entry keys + status enum; question-detail section headings; framework-detail section headings |
| Element 3 (Category Synthesis Format) | Source 2 (bcf-1-3 File 3) | Five synthesis H2 sections enumerated byte-for-byte; pin sentence present; opening paragraph "hold, not resolve" framing |

## Live-files-win override

If the live `.frameworks/brand/routes/init/SKILL.md` or `.frameworks/brand/routes/brand-framework/SKILL.md` disagrees with any of the briefing's quoted sources, the **live file wins**. Re-read at runtime via:

```
rg -n -A 30 'File 2 of 8|File 3 of 8|File 5 of 8|File 6 of 8|File 7 of 8' .frameworks/brand/routes/init/SKILL.md
rg -n -A 30 '### Element 3' .frameworks/brand/routes/brand-framework/SKILL.md
```

Align Element 1 / Element 2 / Element 3 to the live shapes and flag the divergence in your handoff.
