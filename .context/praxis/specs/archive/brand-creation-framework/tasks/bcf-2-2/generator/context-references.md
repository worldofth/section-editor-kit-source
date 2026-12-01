# Context References — bcf-2-2

This briefing carries four content surfaces per `.context/praxis/templates/generator/context-references-conventions.md`: (1) predecessor-output runtime reads, (2) anchor facts + verbatim-quote anchors (including the load-bearing schema-parity briefing block), (3) the live-files-win override clause, (4) the per-deliverable structural contract.

## Surface 1 — Predecessor-output runtime reads

These files are required reading before authoring the nine Verbal question corpora under `.frameworks/brand/templates/questions/{framework-id}/`. The first six are reading-list discovery context; the last two are mandatory handoff templates.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Verbal 9) and Data Models / Question corpus section. The Data Models section is the canonical schema you mirror in your per-corpus `index.yaml` files (see Surface 2 schema-parity briefing block below). Token-count hint: this spec exceeds the 25,000-token Read limit; if the Read tool refuses the whole file, use `rg`-scoped reads for "Data Models" and "Question corpus" headings to extract the canonical schema and Requirements verbatim.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 2 / bcf-2-2 section names the per-framework file targets, the question-count target (5–8 per framework; ai-voice at 3–4), the initial-weight calibration (2 for repeated, 3 for foundational like Aaker primary dimension or archetype-pair identification), and the source-material expectations.
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — Verbal-identity section names per-framework method specifics that drive question authoring (Lexicon diamond brief for naming, Aaker's five-dimension scale-rating for aaker-dimensions, Mark/Pearson archetype-pair identification for archetype-expression, Podmajersky 5-row chart deployment for voice-system, etc.).
4. `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the nine framework definitions landed at `.frameworks/brand/templates/frameworks/`. Each definition's Coverage map is the canonical source for that framework's question corpus's `coverage_lenses` array (see Surface 2 schema-parity briefing block).
5. `.frameworks/brand/templates/frameworks/{slug}.md` (each of the nine framework definitions) — read each framework's Coverage map section directly. The lens ids you find there are the strings you copy verbatim into the corresponding corpus's `coverage_lenses[]` array. **This is the load-bearing cross-source read** — see the parity briefing block in Surface 2.
6. `.context/discovery/questions/ikigai/index.yaml` — canonical question-corpus index shape. Read end-to-end.
7. `.context/discovery/questions/ikigai/what-makes-time-disappear.md` — canonical question-detail shape. Read end-to-end.
8. `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md` — second question-detail example. Read end-to-end. These two examples plus index.yaml together fix the per-corpus shape.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

If a predecessor file from item 5 records different lens ids than the briefing's Anchor Facts (Surface 2) indicate, the predecessor's actual output wins; reflect the predecessor's lens ids verbatim in the corresponding corpus's `coverage_lenses` array and flag the divergence in your handoff.

## Surface 2 — Anchor facts (verbatim-quote anchors)

### The nine Verbal framework ids (from spec.md Requirements section)

The corpora to author are keyed by the nine Verbal framework ids:

1. `brand-architecture`
2. `naming`
3. `aaker-dimensions`
4. `archetype-expression`
5. `voice-system`
6. `terminology-bank`
7. `do-dont-pairs`
8. `messaging-hierarchy`
9. `ai-voice`

Each corpus lives at `.frameworks/brand/templates/questions/{framework-id}/`. Each is a directory containing one `index.yaml` plus N per-question detail markdown files (where N is the question count for that framework).

### Cross-source schema-parity briefing block (load-bearing — `cross-source-schema-parity` lesson, weight 5)

This block follows the canonical shape from `templates/generator/cross-source-schema-parity-briefing.md`. The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte across the schema's key set, and each corpus's `coverage_lenses[]` array must mirror the corresponding framework definition's Coverage map lens ids byte-for-byte.

**Canonical source 1 — index.yaml schema**: the spec's Data Models / Question corpus section. Verbatim quote from `spec.md`:

```yaml
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}

questions:
  - id: q1
    weight: 4
    lens: {lens-id-1}
    status: active        # active | retired
    summary: "{one-line}"
    file: q1.md
```

The spec's Data Models section also names supporting structural keys (`total_questions`, `weight_scale`, `framework_id`, `framework_category`) and the per-question detail file path convention (`.context/brand/questions/{framework-id}/{question-id}.md`). Discovery's `.context/discovery/questions/ikigai/index.yaml` carries the same supporting keys with the values `total_questions: N`, `weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`, `framework_id: {id}`, `framework_category: {category}`, plus `coverage_lenses` and `questions[]`. The brand corpus indexes mirror discovery's shape exactly with `framework_category: verbal` substituted for the Phase 2 deliverables.

**Key enumeration table (index.yaml schema)**:

| Key | Type | Source | Notes |
|-----|------|--------|-------|
| `total_questions` | integer | discovery precedent | matches count of `questions[]` entries |
| `weight_scale` | string | discovery precedent | use the same canonical string verbatim |
| `framework_id` | string | spec Requirements | matches the framework slug |
| `framework_category` | string | spec Data Models | `verbal` for all nine Phase 2 corpora |
| `coverage_lenses` | sequence | spec Data Models + bcf-2-1 predecessor | **load-bearing cross-source pin** — see below |
| `questions[].id` | string | spec Data Models | kebab-case slug; matches the detail-file filename minus `.md` |
| `questions[].weight` | integer | spec Data Models | initial calibration: 2 (repeated), 3 (established) for foundational |
| `questions[].lens` | string | spec Data Models | MUST be a member of `coverage_lenses` |
| `questions[].status` | string | spec Data Models | `active` (initial); `retired` after retire-via-review-questions |
| `questions[].summary` | string | spec Data Models | one-line description |
| `questions[].file` | string | spec Data Models | the per-question detail-file filename (`{id}.md`) |

Pin sentence (one-line, place at the top of every `index.yaml` as a comment OR carry verbatim in the handoff's Acceptance Reasoning):

> This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

**Canonical source 2 — coverage_lenses parity**: for each of the nine corpora, the `coverage_lenses[]` array must mirror the corresponding framework definition's Coverage map lens ids byte-for-byte. The framework definitions ship at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-2-1 deliverables). For each framework, run:

```
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/{slug}.md
```

Extract the kebab-case lens ids from each bullet (the backtick-quoted strings). Those exact strings are the `coverage_lenses[]` array for `{slug}/index.yaml`.

Pin sentence per corpus:

> coverage_lenses mirrors `.frameworks/brand/templates/frameworks/{slug}.md`'s Coverage map lens ids; any drift is a finding.

**Paired-grep self-check** (run after authoring each corpus): for each lens id in `coverage_lenses[]`, run `rg -F '{lens-id}' .frameworks/brand/templates/frameworks/{slug}.md` and confirm at least one hit. The opposite direction: for each backtick-quoted lens id under the framework's Coverage map heading, confirm at least one hit in `{slug}/index.yaml`. The two greps together verify byte-for-byte parity.

### Per-question detail file schema

The per-question detail file lives at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`. Its shape mirrors discovery's `.context/discovery/questions/ikigai/what-makes-time-disappear.md`:

```markdown
# {The question, as asked}

## Purpose

{1–2 paragraph: what this question opens, what it surfaces, what depth-surface signal it produces}

## Expectation

{1 paragraph: what a good answer looks like, what to listen for, what generative follow-ups it tends to open}

## Deployment hints

{Optional 1 paragraph: when to deploy this question in a session, what context it lands well in, what other lens or framework it recruits}

## History

- created: {YYYY-MM-DD}
- source: {citation; named source from research-summary.md or the spec's Requirements section}
- weight history: [initial: {N} at {YYYY-MM-DD}; no prior changes]
```

The H1 carries the literal question text (the question as asked, including the question mark). The Deployment hints section is optional but recommended for foundational questions. The History block carries a `weight history` array; on initial authoring, the array carries one entry naming the initial weight and creation date.

### Question-count target per framework

Per the project plan Gotchas section:

- **Eight standard Verbal frameworks** (`brand-architecture`, `naming`, `aaker-dimensions`, `archetype-expression`, `voice-system`, `terminology-bank`, `do-dont-pairs`, `messaging-hierarchy`): 5–8 questions per framework. Target ≈55–70 questions total across these eight.
- **`ai-voice`**: 3–4 questions only. Output-driven framing — bulk of ai-voice's output is the Phase 5 runner's session-close generated artefacts (YAML voice schema, system-prompt template, content-type prompt library, llms.txt). Question corpus focuses on persona definition + content-type coverage + eval-case design.

### Initial-weight calibration

Per the project plan Gotchas section, default initial weight is 2 (repeated). Foundational questions warrant weight 3 (established):

- `aaker-dimensions`: the question that surfaces the primary Aaker dimension (the first-among-five) warrants weight 3 — it is the depth-anchor of the framework.
- `archetype-expression`: the question that surfaces the archetype pair (primary + secondary per JBR 2022) warrants weight 3 — it is the depth-anchor of the framework.

Other questions across all nine frameworks start at weight 2. Category-retrospective (Phase 5) promotes to 3+ once usage signal accumulates.

### Depth-surface question discipline (load-bearing — per project plan Gotchas)

Verbatim quote from `project-plan.md` Phase 2 Gotchas (line 199 — the canonical definition):

> Question authoring is intellectual work — each question must surface depth on its target lens. Don't ship surface-level questions ("what's your voice?"); aim for the depth surface ("when you look at your reference collection, what's the colour quality that keeps recurring?" pattern from the prior brief). Weight calibration starts at 2 (repeated); category-retrospective promotes to 3+ once usage signal accumulates.

Pin sentence:

> Depth-surface anchoring mirrors `project-plan.md` Phase 2 Gotchas line 199; any drift from "anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint" is a finding.

Operational shape — depth-surface questions anchor in one of four concrete surfaces:

1. **A specific observable phenomenon** (e.g., the customer's recurring colour quality across their reference collection — surfaces pattern recognition rather than abstract preference).
2. **A recent moment** (e.g., a specific recent customer interaction where the brand's voice felt most itself — surfaces voice-by-context rather than rehearsed narrative).
3. **A concrete artefact** (e.g., the most recent piece of long-form content the brand published — surfaces verbosity or grammar discipline through real material).
4. **A productive constraint** (e.g., "which Aaker dimension would you double down on if you had to drop two?" — surfaces hierarchy through forced trade-off).

Examples illustrating the four surfaces (illustrative, not prescriptive):

- "When you look at your reference collection, what's the colour quality that keeps recurring?" (anchors in observable phenomenon, surfaces pattern recognition)
- "Describe a recent customer interaction where your brand's voice felt most itself." (anchors in recent moment, surfaces voice-by-context)
- "Pick the most recent piece of long-form content your brand published. How would you cut its length by 30% without losing meaning, and what would you keep?" (anchors in concrete artefact, surfaces verbosity discipline)
- "Which Aaker dimension would you double down on if you had to drop two?" (anchors in productive constraint, surfaces hierarchy)

Surface-level questions ("what's your voice?", "what's your brand about?", "describe your audience" — generic abstract prompts with no anchoring) are findings at evaluator-time Phase Q.

### Per-question source citations

Each per-question detail file's History block names a source — typically a citation from `research-summary.md`'s verbal-identity section, or a structural citation back to the spec's Requirements description of the framework. Avoid generic attribution ("brand strategy practice", "the standard discipline"); cite specific authors and works (matching the citation discipline established in bcf-2-1's framework definitions).

## Surface 3 — Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. The two most consequential live-files-win surfaces:

- If `spec.md`'s Data Models / Question corpus section has been edited since this briefing was written, the live spec wins for the `index.yaml` schema.
- If any of the nine framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-2-1 deliverables) has different Coverage map lens ids than this briefing's Anchor Facts indicate, the live framework definition wins for the corresponding corpus's `coverage_lenses` array.

The cross-source-schema-parity lesson explicitly names live-files-win as a Layer 2 override — the briefing-side authoring discipline tries to keep the briefing accurate, but the live file is always the authoritative source at generator runtime.

## Surface 4 — Per-deliverable structural contract

### Common shape (all nine corpora)

Each corpus is a directory containing one `index.yaml` and N per-question detail markdown files. The directory path is `.frameworks/brand/templates/questions/{framework-id}/` where `{framework-id}` is one of the nine Verbal framework ids.

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order:

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: verbal
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map

questions:
  - id: {question-id}
    weight: {1-5}
    lens: {lens-id from coverage_lenses}
    status: active
    summary: "{one-line description}"
    file: {question-id}.md
  # ... N entries
```

`total_questions` matches the count of `questions[]` entries. `framework_id` matches the directory name. `framework_category` is `verbal` for all nine Phase 2 corpora. `coverage_lenses` mirrors the framework definition's Coverage map lens ids. Each `questions[].lens` is a member of `coverage_lenses`.

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file with the shape named in Surface 2's "Per-question detail file schema" section. H1 is the literal question text (with the question mark). Four sections: Purpose, Expectation, optional Deployment hints, History. History carries `created`, `source`, `weight history`.

### What the new deliverables must NOT contain

- No corpora for Visual or System frameworks (Phases 3 and 4).
- No `coverage_lenses` entries that do not appear in the corresponding framework definition's Coverage map.
- No `questions[].lens` entries that do not appear in this corpus's own `coverage_lenses` array.
- No question detail files referenced by `questions[].file` that do not exist on disk.
- No surface-level questions ("what's your voice?" pattern). Depth-surface anchoring is the discipline.
- No generic-attribution citations in History blocks. Each cites a specific source.
- No initial weights of 1 (emerging is a retrospective-promotion floor, not a starting weight) or 4+ (foundational is established by usage signal via category-retrospective, not by initial authoring).
