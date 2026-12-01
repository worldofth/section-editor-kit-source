# Context References — bcf-3-2

This briefing carries four content surfaces per `.context/praxis/templates/generator/context-references-conventions.md`: (1) predecessor-output runtime reads, (2) anchor facts + verbatim-quote anchors (including the load-bearing schema-parity briefing block), (3) the live-files-win override clause, (4) the per-deliverable structural contract.

Phase 2 review (`.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`) prompt-evolution recommendation 1 is applied here: **the Anchor Facts section (Surface 2) carries the load-bearing extracts verbatim, so the spec.md and project-plan.md reads are supplementary**. Both source files exceed the 25,000-token Read limit; the briefing pre-loads what the generator needs.

## Surface 1 — Predecessor-output runtime reads

These files are required reading before authoring the nine Visual question corpora under `.frameworks/brand/templates/questions/{framework-id}/`. The first eight are reading-list discovery context (the briefing's Anchor Facts already carry the load-bearing extracts; the source files are backup reads for fuller context); the last two are mandatory handoff templates.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Visual 9) and Data Models / Question corpus. The Data Models section is the canonical schema you mirror in your per-corpus `index.yaml` files (see Surface 2 schema-parity briefing block below). Token-count hint: this spec exceeds the 25,000-token Read limit; the briefing's Anchor Facts below carry the Data Models / Question corpus section verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 'Question corpus' .context/praxis/specs/brand-creation-framework/spec.md`) only if you need fuller context.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 3 / bcf-3-2 section names the per-framework targets (5–8 per framework with reference-gathering at 3–4), depth-surface discipline, and per-framework question-authoring affordances (semiotic-positioning four-corner articulation, reference-gathering aspirational/adjacent/anti coverage, pattern-surfacing cross-reference analysis guidance, distilled-principles principle-testability). Token-count hint: this plan also exceeds the Read limit; the briefing's Anchor Facts below carry the Phase 3 Gotchas verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 '^### Phase 3' .context/praxis/specs/brand-creation-framework/project-plan.md`) if you need fuller context.
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — Visual-identity section names per-framework method specifics that drive question authoring (Greimas semiotic square for semiotic-positioning, Aaker visual-translation mapping for aaker-visual-bridge, Wolff Olins tensions methodology for visual-spectra, COLLINS non-design adjacency for reference-gathering, Barthes denotation/connotation/myth for pattern-surfacing, Vignelli testable-rule format for distilled-principles, Hübner / MIT Media Lab for fixed-vs-variable-decomposition, Spence crossmodal for sensorial-coherence, Microsoft IDT for inclusive-inputs).
4. `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the nine Visual framework definitions landed at `.frameworks/brand/templates/frameworks/`. Each definition's Coverage map is the canonical source for that framework's question corpus's `coverage_lenses` array (see Surface 2 schema-parity briefing block).
5. `.frameworks/brand/templates/frameworks/{slug}.md` (each of the nine Visual framework definitions from bcf-3-1) — read each framework's Coverage map section directly. The lens ids you find there are the strings you copy verbatim into the corresponding corpus's `coverage_lenses[]` array. **This is the load-bearing cross-source read** — see the parity briefing block in Surface 2.
6. `.context/discovery/questions/ikigai/index.yaml` — canonical question-corpus index shape. Read end-to-end.
7. `.context/discovery/questions/ikigai/what-makes-time-disappear.md` — canonical question-detail shape. Read end-to-end.
8. `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md` — second question-detail example. Read end-to-end. These two examples plus index.yaml together fix the per-corpus shape.
9. `.frameworks/brand/templates/questions/{verbal-slug}/` (each of the nine Verbal corpora from bcf-2-2) — nearest-neighbour brand-shape precedent. Read at least three corpora end-to-end (suggested: `aaker-dimensions/`, `voice-system/`, `ai-voice/`) to see how discovery's question-corpus shape was carried into the brand framework with framework_category: verbal and the cross-source coverage_lenses pinning. Your Visual corpora mirror this shape exactly with framework_category: visual substituted.
10. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
11. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

If a predecessor file from item 5 records different lens ids than the briefing's Anchor Facts (Surface 2) indicate, the predecessor's actual output wins; reflect the predecessor's lens ids verbatim in the corresponding corpus's `coverage_lenses` array and flag the divergence in your handoff.

## Surface 2 — Anchor facts (verbatim-quote anchors)

### The nine Visual framework ids (from spec.md Requirements section)

The corpora to author are keyed by the nine Visual framework ids:

1. `semiotic-positioning`
2. `aaker-visual-bridge`
3. `visual-spectra`
4. `reference-gathering`
5. `pattern-surfacing`
6. `distilled-principles`
7. `fixed-vs-variable-decomposition`
8. `sensorial-coherence`
9. `inclusive-inputs`

Each corpus lives at `.frameworks/brand/templates/questions/{framework-id}/`. Each is a directory containing one `index.yaml` plus N per-question detail markdown files (where N is the question count for that framework).

### Cross-source schema-parity briefing block (load-bearing — `cross-source-schema-parity` lesson, weight 5)

This block follows the canonical shape from `templates/generator/cross-source-schema-parity-briefing.md`. The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte across the schema's key set, and each corpus's `coverage_lenses[]` array must mirror the corresponding bcf-3-1 framework definition's Coverage map lens ids byte-for-byte.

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

The spec's Data Models section also names supporting structural keys (`total_questions`, `weight_scale`, `framework_id`, `framework_category`) and the per-question detail file path convention (`.context/brand/questions/{framework-id}/{question-id}.md`). Discovery's `.context/discovery/questions/ikigai/index.yaml` carries the same supporting keys with the values `total_questions: N`, `weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`, `framework_id: {id}`, `framework_category: {category}`, plus `coverage_lenses` and `questions[]`. bcf-2-2's nine Verbal corpora carry the same shape with `framework_category: verbal`. The brand Visual corpus indexes mirror the same shape exactly with `framework_category: visual` substituted for the Phase 3 deliverables.

**Key enumeration table (index.yaml schema)**:

| Key | Type | Source | Notes |
|-----|------|--------|-------|
| `total_questions` | integer | discovery precedent + bcf-2-2 | matches count of `questions[]` entries |
| `weight_scale` | string | discovery precedent + bcf-2-2 | use the same canonical string verbatim |
| `framework_id` | string | spec Requirements | matches the framework slug |
| `framework_category` | string | spec Data Models | `visual` for all nine Phase 3 corpora |
| `coverage_lenses` | sequence | spec Data Models + bcf-3-1 predecessor | **load-bearing cross-source pin** — see below |
| `questions[].id` | string | spec Data Models | kebab-case slug; matches the detail-file filename minus `.md` |
| `questions[].weight` | integer | spec Data Models | initial calibration: 2 (repeated), 3 (established) for foundational |
| `questions[].lens` | string | spec Data Models | MUST be a member of `coverage_lenses` |
| `questions[].status` | string | spec Data Models | `active` (initial); `retired` after retire-via-review-questions |
| `questions[].summary` | string | spec Data Models | one-line description |
| `questions[].file` | string | spec Data Models | the per-question detail-file filename (`{id}.md`) |

Pin sentence (one-line, carry verbatim in the handoff's Acceptance Reasoning):

> This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

**Canonical source 2 — coverage_lenses parity**: for each of the nine corpora, the `coverage_lenses[]` array must mirror the corresponding bcf-3-1 framework definition's Coverage map lens ids byte-for-byte. The framework definitions ship at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-3-1 deliverables). For each framework, run:

```
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/{slug}.md
```

Extract the kebab-case lens ids from each bullet (the backtick-quoted strings). Those exact strings are the `coverage_lenses[]` array for `{slug}/index.yaml`.

Pin sentence per corpus:

> coverage_lenses mirrors `.frameworks/brand/templates/frameworks/{slug}.md`'s Coverage map lens ids; any drift is a finding.

**Paired-grep self-check** (run after authoring each corpus): for each lens id in `coverage_lenses[]`, run `rg -F '{lens-id}' .frameworks/brand/templates/frameworks/{slug}.md` and confirm at least one hit. The opposite direction: for each backtick-quoted lens id under the framework's Coverage map heading, confirm at least one hit in `{slug}/index.yaml`. The two greps together verify byte-for-byte parity.

### Per-question detail file schema

The per-question detail file lives at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`. Its shape mirrors discovery's `.context/discovery/questions/ikigai/what-makes-time-disappear.md` and bcf-2-2's Verbal detail files:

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

### Question-count target per framework (load-bearing — verbatim from `project-plan.md` Phase 3)

The project plan's Phase 3 section sets the per-framework targets:

- **Eight standard Visual frameworks** (`semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`): 5–8 questions per framework. Target ≈45–60 questions across these eight.
- **`reference-gathering`**: 3–4 questions only. Verbatim quote from `project-plan.md` Phase 3 Gotchas:

> `reference-gathering` is the highest-volume framework — minimum 8 aspirational + 5 adjacent + 5 anti-references per the prior brief. Its question corpus is structurally simpler than other Visual frameworks (~3–4 questions, mostly prompting for the reference categorisation and reasoning), but its session artefacts grow the largest because they include the reference list itself.

The smaller-scope is intentional: reference-gathering's session-artefact volume lives in the reference inventory itself (aspirational + adjacent + anti reference lists with reasoning), not in the question count. Question authoring focuses on the categorisation, the COLLINS non-design adjacency requirement, and the per-category reasoning prompt.

### Visual-category per-framework question-authoring affordances

Per the project-plan Phase 3 patterning and the Visual category's session-artefact embedding patterns:

- **`semiotic-positioning`**: questions deploying this framework must surface the not-A and B axes explicitly, not just A. The four-corner square (A / not-A / B / not-B) is the framework's load-bearing shape; the square-articulation lens-keyed question prompts the user to articulate all four corners as part of the answer (this is the foundational weight-3 question for the framework — see Initial-weight calibration below).
- **`aaker-visual-bridge`**: questions surface the dimensional translation per Aaker dimension. The framework recruits `aaker-dimensions` from Phase 2; questions can reference the user's Phase 2 outputs as anchoring.
- **`visual-spectra`**: questions surface the % position on each axis with anchoring rationale, not just a value. The 5–7 axes are the framework's structural shape; questions can split per axis or treat the axis set as a unified positioning surface.
- **`reference-gathering`**: questions cover aspirational, adjacent, and anti-references as separate concerns. The COLLINS non-design adjacency requirement applies to the adjacent category. Questions focus on categorisation discipline + per-category reasoning, not on naming the references themselves (the references go into the session artefact's reference list).
- **`pattern-surfacing`**: questions guide the AI's cross-reference analysis (the Barthes denotation / connotation / myth grammar). Questions ask the user to articulate recurring qualities, tensions, and surprising connections across the reference collection — they prompt the analytical work, not just collect raw references.
- **`distilled-principles`**: questions test principle quality. The Vignelli-style discipline asks: is each principle testable as a rule? The principle-testability lens is the framework's foundational weight-3 question (see Initial-weight calibration below).
- **`fixed-vs-variable-decomposition`**: questions surface the invariant-vs-parameterised tag per principle. Questions focus on the parameterisation discipline + AI-applicability implications.
- **`sensorial-coherence`**: questions stay digital-only (visual + motion; sonic deferred). The Spence crossmodal framing applies to visual-motion coherence. Sonic-flavoured questions are findings — the corpus does not assume sonic deliverables.
- **`inclusive-inputs`**: questions surface IDT constraints alongside the visual-direction work, not after it. The framework feeds inputs at the principles stage (not at QA). Questions cover the three IDT principles (recognise exclusion / learn from diversity / solve for one, extend to many) as visual-direction constraints.

### Initial-weight calibration

Per the project plan and the cross-task pattern bcf-2-2 established, default initial weight is 2 (repeated). Two foundational questions warrant weight 3 (established):

- **`semiotic-positioning`**: the question that prompts the four-corner square articulation (A / not-A / B / not-B with axes) warrants weight 3 — it is the depth-anchor of the framework. Without articulating all four corners, the framework's semiotic rigour collapses to a single-axis positioning exercise.
- **`distilled-principles`**: the question that tests principle quality (is this principle testable as a rule? does it survive Vignelli's discipline?) warrants weight 3 — it is the depth-anchor of the framework's testability requirement.

All other questions across all nine Visual corpora start at weight 2. Category-retrospective (Phase 5) promotes to 3+ once usage signal accumulates.

### Depth-surface question discipline (load-bearing — same as bcf-2-2's pattern)

Verbatim quote from `project-plan.md` Phase 2 Gotchas (the canonical definition; Phase 3 inherits this discipline):

> Question authoring is intellectual work — each question must surface depth on its target lens. Don't ship surface-level questions ("what's your voice?"); aim for the depth surface ("when you look at your reference collection, what's the colour quality that keeps recurring?" pattern from the prior brief). Weight calibration starts at 2 (repeated); category-retrospective promotes to 3+ once usage signal accumulates.

Pin sentence:

> Depth-surface anchoring mirrors `project-plan.md` Phase 2 Gotchas; any drift from "anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint" is a finding.

Operational shape — depth-surface questions anchor in one of four concrete surfaces:

1. **A specific observable phenomenon** (e.g., the customer's recurring colour quality across their reference collection — surfaces pattern recognition rather than abstract preference).
2. **A recent moment** (e.g., a specific recent customer interaction where the brand's voice felt most itself — surfaces voice-by-context rather than rehearsed narrative).
3. **A concrete artefact** (e.g., the most recent piece of long-form content the brand published — surfaces verbosity or grammar discipline through real material).
4. **A productive constraint** (e.g., "which Aaker dimension would you double down on if you had to drop two?" — surfaces hierarchy through forced trade-off).

Visual-category illustrative examples (illustrative, not prescriptive):

- For `semiotic-positioning` / square-articulation lens: "Name your primary positioning axis as A. What is not-A — the position your brand actively rejects? What's the orthogonal axis B (and not-B) that holds tension with A vs not-A?" (anchors in productive constraint, surfaces the four-corner discipline)
- For `reference-gathering` / aspirational lens: "When you scan your aspirational reference collection, what's the visual quality that keeps recurring across the collection — not in any single reference, but across all of them?" (anchors in observable phenomenon, surfaces pattern recognition)
- For `distilled-principles` / principle-testability lens: "Take your draft principle. Could a junior designer apply it tomorrow to a layout decision and know whether they did or didn't follow it? If not, what makes it untestable?" (anchors in concrete artefact + productive constraint, surfaces testability discipline)
- For `aaker-visual-bridge` / dimensional-translation lens: "Your primary Aaker dimension is X. Pick a recent piece of visual work you reject as off-brand. Where specifically does it fail to express X visually?" (anchors in concrete artefact, surfaces the translation discipline)

Surface-level questions ("what's your visual identity?", "describe your visual style", "what's your brand's look and feel" — generic abstract prompts with no anchoring) are findings at evaluator-time Phase Q.

### Per-question source citations

Each per-question detail file's History block names a source — typically a citation from `research-summary.md`'s visual-identity section, or a structural citation back to the spec's Requirements description of the framework. Avoid generic attribution ("visual design practice", "the standard discipline"); cite specific authors and works (matching the citation discipline established in bcf-2-1 + bcf-2-2 + bcf-3-1). Per-framework citation pins:

- `semiotic-positioning`: Greimas, *Semiotic Square* (1966); Semprini *Marche e mondi possibili* (1992)
- `aaker-visual-bridge`: Aaker, *Brand Personality* (JMR 1997); contemporary visual-translation work (IBM Carbon expression axes; Material 3 HCT role-derivation)
- `visual-spectra`: Wolff Olins (canonical late-20th-century practice); Vignelli, *The Vignelli Canon* (2010)
- `reference-gathering`: COLLINS non-design adjacency requirement (agency writing); contemporary visual-research practice
- `pattern-surfacing`: Barthes, *Mythologies* (1957); Bonsiepe (visual rhetoric, 1965 onward)
- `distilled-principles`: Vignelli, *The Vignelli Canon* (2010); Paula Scher Pentagram principle-writing
- `fixed-vs-variable-decomposition`: Hübner Dynamic Brand Identities (web); Pentagram MIT Media Lab (2014); Casa da Música identity (precedent)
- `sensorial-coherence`: Spence, *Multisensory Experiences* (Springer 2018); Oxford Crossmodal Research Lab
- `inclusive-inputs`: Microsoft *Inclusive Design Toolkit* (2016+; 2022 cognition extension)

## Surface 3 — Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. The three most consequential live-files-win surfaces:

- If `spec.md`'s Data Models / Question corpus section has been edited since this briefing was written, the live spec wins for the `index.yaml` schema.
- If any of the nine Visual framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-3-1 deliverables) has different Coverage map lens ids than this briefing's Anchor Facts indicate, the live framework definition wins for the corresponding corpus's `coverage_lenses` array.
- If `project-plan.md`'s Phase 3 Gotchas section has been edited since this briefing was written, the live plan wins for the per-framework question-authoring affordances and the reference-gathering smaller-scope target.

The cross-source-schema-parity lesson explicitly names live-files-win as a Layer 2 override — the briefing-side authoring discipline tries to keep the briefing accurate, but the live file is always the authoritative source at generator runtime.

## Surface 4 — Per-deliverable structural contract

### Common shape (all nine corpora)

Each corpus is a directory containing one `index.yaml` and N per-question detail markdown files. The directory path is `.frameworks/brand/templates/questions/{framework-id}/` where `{framework-id}` is one of the nine Visual framework ids.

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/questions/{framework-id}/{filename}` — NOT `.frameworks/brand/tasks/...`, NOT `.context/brand/questions/...` (the latter is init-route runtime scaffold, not a template source). The path-error friction class observed once in bcf-2-2 (a stray write to `.frameworks/brand/tasks/...`) is preventable with this one-line check before each Write.

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order:

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: visual
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map

questions:
  - id: {question-id}
    weight: {2 or 3}
    lens: {lens-id from coverage_lenses}
    status: active
    summary: "{one-line description}"
    file: {question-id}.md
  # ... N entries
```

`total_questions` matches the count of `questions[]` entries. `framework_id` matches the directory name. `framework_category` is `visual` for all nine Phase 3 corpora. `coverage_lenses` mirrors the framework definition's Coverage map lens ids. Each `questions[].lens` is a member of `coverage_lenses`.

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file with the shape named in Surface 2's "Per-question detail file schema" section. H1 is the literal question text (with the question mark). Four sections: Purpose, Expectation, optional Deployment hints, History. History carries `created`, `source`, `weight history`.

### What the new deliverables must NOT contain

- No corpora for Verbal or System frameworks (Phase 2 already authored; Phase 4 upcoming).
- No `coverage_lenses` entries that do not appear in the corresponding framework definition's Coverage map.
- No `questions[].lens` entries that do not appear in this corpus's own `coverage_lenses` array.
- No question detail files referenced by `questions[].file` that do not exist on disk.
- No surface-level questions ("what's your visual identity?" pattern). Depth-surface anchoring is the discipline.
- No generic-attribution citations in History blocks. Each cites a specific source.
- No initial weights of 1 (emerging is a retrospective-promotion floor, not a starting weight) or 4+ (foundational is established by usage signal via category-retrospective, not by initial authoring).
- No sonic-flavoured questions in `sensorial-coherence` (digital-only v1 per the framework definition's scope).
- No accessibility-QA-framed questions in `inclusive-inputs` (the framework feeds constraints into visual direction at the principles stage, not at QA).
- No `framework_category: verbal` anywhere in the Visual corpora (a copy-paste slip from bcf-2-2 would produce silent runtime mis-routing).
