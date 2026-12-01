# Context References — bcf-4-2

This briefing carries four content surfaces per `.context/praxis/templates/generator/context-references-conventions.md`: (1) predecessor-output runtime reads, (2) anchor facts + verbatim-quote anchors (including the load-bearing schema-parity briefing block), (3) the live-files-win override clause, (4) the per-deliverable structural contract.

Phase 2 review (`.context/praxis/specs/brand-creation-framework/reviews/phase-2-review.md`) prompt-evolution recommendation 1 is applied here: **the Anchor Facts section (Surface 2) carries the load-bearing extracts verbatim, so the spec.md and project-plan.md reads are supplementary**. Both source files exceed the 25,000-token Read limit; the briefing pre-loads what the generator needs.

## Surface 1 — Predecessor-output runtime reads

These files are required reading before authoring the six System question corpora under `.frameworks/brand/templates/questions/{framework-id}/`. The first nine are reading-list discovery context (the briefing's Anchor Facts already carry the load-bearing extracts; the source files are backup reads for fuller context); the last two are mandatory handoff templates.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (System 6) and Data Models / Question corpus. The Data Models section is the canonical schema you mirror in your per-corpus `index.yaml` files (see Surface 2 schema-parity briefing block below). Token-count hint: this spec exceeds the 25,000-token Read limit; the briefing's Anchor Facts below carry the Data Models / Question corpus section verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 'Question corpus' .context/praxis/specs/brand-creation-framework/spec.md`) only if you need fuller context.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 4 / bcf-4-2 section names the per-framework targets (5–8 per framework with colour-system at ~4 and components-and-rules at ~3–4), the structured-form-fill bias question-shape cue, and per-framework question-authoring affordances (colour-system four decision surfaces — seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairings; spacing-shape-motion three-lens distribution; components-and-rules brandWeight + session-close-generation framing). Token-count hint: this plan also exceeds the Read limit; the briefing's Anchor Facts below carry the Phase 4 Gotchas verbatim. Fall back to `rg`-scoped reads (`rg -n -B0 -A30 '^### Phase 4' .context/praxis/specs/brand-creation-framework/project-plan.md`) if you need fuller context.
3. `.context/praxis/research/brand-creation-framework/research-summary.md` — design-system section names per-framework method specifics that drive question authoring (Curtis EightShapes naming grammar for token-architecture; Material 3 HCT + IBM Carbon expression axes for colour-system; modular-scale + typographic-pairing for typography-system; Atlassian/Polaris cluster-vs-layout for spacing-shape-motion; Brad Frost atomic-design for imagery-iconography; shadcn registry + Zeroheight do/don't for components-and-rules).
4. `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the six System framework definitions landed at `.frameworks/brand/templates/frameworks/`. Each definition's Coverage map is the canonical source for that framework's question corpus's `coverage_lenses` array (see Surface 2 schema-parity briefing block).
5. `.frameworks/brand/templates/frameworks/{slug}.md` (each of the six System framework definitions from bcf-4-1) — read each framework's Coverage map section directly. The lens ids you find there are the strings you copy verbatim into the corresponding corpus's `coverage_lenses[]` array. **This is the load-bearing cross-source read** — see the parity briefing block in Surface 2. Particular attention to `spacing-shape-motion.md`: its Coverage map carries three lens ids (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) which the corpus must mirror byte-for-byte.
6. `.context/discovery/questions/ikigai/index.yaml` — canonical question-corpus index shape. Read end-to-end.
7. `.context/discovery/questions/ikigai/what-makes-time-disappear.md` — canonical question-detail shape. Read end-to-end.
8. `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md` — second question-detail example. Read end-to-end. These two examples plus index.yaml together fix the per-corpus shape.
9. `.frameworks/brand/templates/questions/{verbal-or-visual-slug}/` (the eighteen prior brand corpora from bcf-2-2 and bcf-3-2) — nearest-neighbour brand-shape precedent. Read at least three corpora end-to-end (suggested: one Verbal — `aaker-dimensions/` — and two Visual — `aaker-visual-bridge/` and `distilled-principles/` — the latter two because System frameworks consume distilled-principles' Logic-tagged principles and the aaker-visual-bridge bridges to colour-system + typography-system). Your System corpora mirror the same shape exactly with `framework_category: system` substituted.
10. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
11. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

If a predecessor file from item 5 records different lens ids than the briefing's Anchor Facts (Surface 2) indicate, the predecessor's actual output wins; reflect the predecessor's lens ids verbatim in the corresponding corpus's `coverage_lenses` array and flag the divergence in your handoff.

## Surface 2 — Anchor facts (verbatim-quote anchors)

### The six System framework ids (from spec.md Requirements section)

The corpora to author are keyed by the six System framework ids:

1. `token-architecture`
2. `colour-system`
3. `typography-system`
4. `spacing-shape-motion`
5. `imagery-iconography`
6. `components-and-rules`

Each corpus lives at `.frameworks/brand/templates/questions/{framework-id}/`. Each is a directory containing one `index.yaml` plus N per-question detail markdown files (where N is the question count for that framework).

### Cross-source schema-parity briefing block (load-bearing — `cross-source-schema-parity` lesson, weight 5)

This block follows the canonical shape from `templates/generator/cross-source-schema-parity-briefing.md`. The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte across the schema's key set, and each corpus's `coverage_lenses[]` array must mirror the corresponding bcf-4-1 framework definition's Coverage map lens ids byte-for-byte.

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

The spec's Data Models section also names supporting structural keys (`total_questions`, `weight_scale`, `framework_id`, `framework_category`) and the per-question detail file path convention (`.context/brand/questions/{framework-id}/{question-id}.md`). Discovery's `.context/discovery/questions/ikigai/index.yaml` carries the same supporting keys with the values `total_questions: N`, `weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`, `framework_id: {id}`, `framework_category: {category}`, plus `coverage_lenses` and `questions[]`. bcf-2-2's nine Verbal corpora carry the same shape with `framework_category: verbal`; bcf-3-2's nine Visual corpora carry the same shape with `framework_category: visual`. The brand System corpus indexes mirror the same shape exactly with `framework_category: system` substituted for the Phase 4 deliverables.

**Key enumeration table (index.yaml schema)**:

| Key | Type | Source | Notes |
|-----|------|--------|-------|
| `total_questions` | integer | discovery precedent + bcf-2-2 + bcf-3-2 | matches count of `questions[]` entries |
| `weight_scale` | string | discovery precedent + bcf-2-2 + bcf-3-2 | use the same canonical string verbatim |
| `framework_id` | string | spec Requirements | matches the framework slug |
| `framework_category` | string | spec Data Models | `system` for all six Phase 4 corpora |
| `coverage_lenses` | sequence | spec Data Models + bcf-4-1 predecessor | **load-bearing cross-source pin** — see below |
| `questions[].id` | string | spec Data Models | kebab-case slug; matches the detail-file filename minus `.md` |
| `questions[].weight` | integer | spec Data Models | initial calibration: 2 (repeated) — no foundational weight-3 for Phase 4 System unless explicitly justified |
| `questions[].lens` | string | spec Data Models | MUST be a member of `coverage_lenses` |
| `questions[].status` | string | spec Data Models | `active` (initial); `retired` after retire-via-review-questions |
| `questions[].summary` | string | spec Data Models | one-line description |
| `questions[].file` | string | spec Data Models | the per-question detail-file filename (`{id}.md`) |

Pin sentence (one-line, carry verbatim in the handoff's Acceptance Reasoning):

> This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

**Canonical source 2 — coverage_lenses parity**: for each of the six corpora, the `coverage_lenses[]` array must mirror the corresponding bcf-4-1 framework definition's Coverage map lens ids byte-for-byte. The framework definitions ship at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-4-1 deliverables). For each framework, run:

```
rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/{slug}.md
```

Extract the kebab-case lens ids from each bullet (the backtick-quoted strings). Those exact strings are the `coverage_lenses[]` array for `{slug}/index.yaml`.

Pin sentence per corpus:

> coverage_lenses mirrors `.frameworks/brand/templates/frameworks/{slug}.md`'s Coverage map lens ids; any drift is a finding.

**Spacing-shape-motion three-lens load-bearing pin**: the `spacing-shape-motion` framework definition's Coverage map carries three lens ids in canonical kebab-case form: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The corpus's `coverage_lenses[]` array MUST mirror these three strings byte-for-byte (same order, same spelling, no abbreviation). The corpus's questions MUST distribute across the three lenses (each lens carries at least one question; not every session will touch all three but every lens has corpus representation). Drift here is a Critical finding — the framework's load-bearing three-lens structural shape collapses if the corpus side flattens or renames.

**Paired-grep self-check** (run after authoring each corpus): for each lens id in `coverage_lenses[]`, run `rg -F '{lens-id}' .frameworks/brand/templates/frameworks/{slug}.md` and confirm at least one hit. The opposite direction: for each backtick-quoted lens id under the framework's Coverage map heading, confirm at least one hit in `{slug}/index.yaml`. The two greps together verify byte-for-byte parity.

### Per-question detail file schema

The per-question detail file lives at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`. Its shape mirrors discovery's `.context/discovery/questions/ikigai/what-makes-time-disappear.md` and the eighteen prior brand detail files:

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

The H1 carries the literal question text (the question as asked, including the question mark). The Deployment hints section is optional. The History block carries a `weight history` array; on initial authoring, the array carries one entry naming the initial weight and creation date.

### Question-count target per framework (load-bearing — verbatim from `project-plan.md` Phase 4)

The project plan's Phase 4 section sets the per-framework targets:

- **Four standard System frameworks** (`token-architecture`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`): 5–8 questions per framework. Target ≈20–32 questions across these four.
- **`colour-system`**: ~4 questions only. Verbatim quote from `project-plan.md` Phase 4 Gotchas:

> `colour-system` uses Material 3's algorithmic role generation from seed colour (~26 roles). The question corpus is shorter than Verbal/Visual frameworks because most decisions are derived rather than authored — the user picks a seed, the framework generates roles, the user overrides specific roles + adds expression-axis variants. Aim for ~4 questions: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions.

The smaller-scope is intentional: most colour decisions are derived algorithmically, not authored question-by-question. The four canonical decision surfaces (one question per surface) are:
1. Seed colour + brand-relevance grounding
2. Role-override rationale (which of the ~26 derived roles need override and why)
3. Expression-axis settings (productive↔expressive Carbon-style variants)
4. WCAG pairing assertions (which contrast pairings the user wants to assert beyond the auto-generated)

- **`components-and-rules`**: ~3–4 questions only. Verbatim quote from `project-plan.md` Phase 4 Gotchas:

> `components-and-rules` produces the largest structured-data deliverable (per-component metadata + brandWeight tagging + do/don't structured JSON). The question corpus is small (~3–4 questions); the bulk of the deliverable is generated at session-close from prior Verbal + Visual + System outputs.

The smaller-scope is intentional: the bulk of the deliverable is generated at session-close from prior outputs (Verbal do-dont-pairs, Visual distilled-principles, all System tokens). The 3–4 questions anchor the brandWeight tagging discipline + prompt for the session-close-generation context rather than authoring per-component metadata question-by-question. Suggested anchor topics: brandWeight discipline (when does a component carry `substrate` vs `functional` vs `expressive`?), session-close-generation invariants (what carries over verbatim from prior frameworks vs requires component-specific adaptation?), do/don't structured-JSON authoring discipline.

### System-category structured-form-fill question-shape cue (load-bearing — category-wide)

The spec names System workshops as "structured workshop (form-fill bias) rather than fully open dialogue". The corresponding question authoring shape: token-decision-capture questions prompt for concrete values + rationale, anchored in specific observable phenomena, recent moments, concrete artefacts, or productive constraints (the depth-surface discipline still applies — surface-level questions like "what's your colour system?" are still findings — but the answer shape is token-decision + rationale rather than open reflection).

Worked examples per framework:

- For `token-architecture` / namespace-lens: "Name your namespace value at the top of the naming grammar (typically your brand or product slug) and the brand-positioning rationale that anchors why this namespace rather than any alternative." (anchors in concrete artefact + productive constraint; answer shape is value + rationale)
- For `colour-system` / seed-lens: "What seed colour grounds your colour system, and what brand-positioning anchors the choice — the Aaker dimension, the archetype, or a specific competitor distinction?" (anchors in concrete artefact + recent moment; answer shape is seed value + multi-source rationale)
- For `colour-system` / role-override-lens: "Of the ~26 Material 3 derived roles for your seed, which three or four warrant override (e.g., `primary` shifted toward `secondary`, `surface-variant` adjusted for the brand's density)? Name the role and the rationale per override." (anchors in concrete artefact + productive constraint; answer shape is per-role override + rationale)
- For `typography-system` / pairing-rationale-lens: "What typeface pairing did you choose and what does each typeface do in the system — heading vs body vs auxiliary? What about the pairing supports the brand's voice register from voice-system?" (anchors in concrete artefact + sibling recruitment; answer shape is pairing + per-typeface role + voice-system anchor)
- For `spacing-shape-motion` / spacing-scale-lens: "What spacing-scale values did you settle on for cluster (within a component) vs layout (between components) per the Atlassian/Polaris pattern? Name the cluster scale steps and the layout scale steps separately." (anchors in concrete artefact + productive constraint; answer shape is per-scale-tier values)
- For `spacing-shape-motion` / motion-easing-and-duration-lens: "What ease curves and duration values define your motion vocabulary — for example, micro-interactions vs transitions vs entrances/exits? How do these check against sensorial-coherence's visual-to-motion mapping?" (anchors in concrete artefact + sibling recruitment; answer shape is per-motion-type curve + duration + cross-check rationale)
- For `imagery-iconography` / icon-stroke-style-lens: "What icon stroke style did you settle on — stroke weight, stroke cap, stroke join, grid size — and how does it express the Aaker dimension from aaker-visual-bridge?" (anchors in concrete artefact + sibling recruitment; answer shape is stroke specs + Aaker-bridge rationale)
- For `components-and-rules` / brandWeight-discipline-lens: "Pick a representative component (e.g., a button, a card, a header). Name its brandWeight tag (substrate / functional / expressive) and the rationale grounded in distilled-principles' Logic/Treatment tagging. Why this weight and not the others?" (anchors in concrete artefact + sibling recruitment + productive constraint; answer shape is per-component weight + multi-source rationale)

### Initial-weight calibration

Default initial weight: 2 (repeated). **No foundational weight-3 questions for Phase 4 System corpora** unless the generator's authoring surfaces a clear depth-anchor candidate that warrants justification in the handoff. Rationale: the System category's structured-form-fill bias means the depth-anchor surface is less obvious than in Verbal (voice-system's voice-register) or Visual (semiotic-positioning's four-corner square; distilled-principles' testability); waiting for usage signal via category-retrospective (Phase 5) to promote calibrates better than authoring-time pre-emption.

If the generator does identify a clear depth-anchor for a particular System corpus, the weight-3 placement is acceptable but must be justified in the Deviations section of the handoff.

### Depth-surface question discipline (load-bearing — same as bcf-2-2 + bcf-3-2's pattern, adapted for System form-fill)

Verbatim quote from `project-plan.md` Phase 2 Gotchas (the canonical definition; Phase 4 inherits this discipline with the structured-form-fill adaptation):

> Question authoring is intellectual work — each question must surface depth on its target lens. Don't ship surface-level questions ("what's your voice?"); aim for the depth surface ("when you look at your reference collection, what's the colour quality that keeps recurring?" pattern from the prior brief). Weight calibration starts at 2 (repeated); category-retrospective promotes to 3+ once usage signal accumulates.

Pin sentence (Phase 4 adaptation):

> Depth-surface anchoring mirrors `project-plan.md` Phase 2 Gotchas; the System adaptation is that the answer shape is token-decision + rationale rather than open reflection, but the question still anchors in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint. Surface-level form-fill ("what's your colour system?") is still a finding.

Operational shape — depth-surface questions anchor in one of four concrete surfaces (same as Verbal and Visual; the answer shape differs):

1. **A specific observable phenomenon** (e.g., the brand's recurring colour quality across recent published work — surfaces seed colour rationale).
2. **A recent moment** (e.g., a specific recent product decision where the typography hierarchy felt brittle — surfaces hierarchy rule rationale).
3. **A concrete artefact** (e.g., the most recent component the brand built and which other components it referenced for spacing — surfaces cluster-vs-layout spacing rationale).
4. **A productive constraint** (e.g., "If you had to ship the brand with only three token tiers — primitive, semantic, component — name two scenarios where you'd reach for which tier" — surfaces tier-model rationale).

Surface-level questions ("what's your colour system?", "describe your typography", "what are your tokens" — generic abstract prompts with no anchoring) are findings at evaluator-time Phase Q.

### Per-question source citations

Each per-question detail file's History block names a source — typically a citation from `research-summary.md`'s design-system section, or a structural citation back to the spec's Requirements description of the framework. Avoid generic attribution ("design-system practice", "the standard discipline"); cite specific authors and works (matching the citation discipline established in bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 + bcf-4-1). Per-framework citation pins:

- `token-architecture`: Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+; six-slot naming grammar); W3C Design Tokens Community Group — *Design Tokens Specification* v1 (2025); Atlassian — *Token Lifecycle* (Atlassian Design System practice writing)
- `colour-system`: Material Design 3 — *Color System* (Google, 2021+; HCT colour space + algorithmic role generation); IBM Carbon Design System — *Color and the Expression Axes* (productive↔expressive); WCAG 2.2 — *Contrast (Minimum)* (W3C, 2023)
- `typography-system`: Robert Bringhurst — *The Elements of Typographic Style* (Hartley & Marks, 1992+); Tim Brown — *More Perfect Typography* / *Universal Typography* (modular-scale practice); Ellen Lupton — *Thinking with Type* (2010+)
- `spacing-shape-motion`: Atlassian Design System — *Spacing (cluster vs layout)*; Shopify Polaris — *Spacing*; Material Motion — *Easing and Duration* (Google, 2018+; physically-modelled motion curves)
- `imagery-iconography`: Brad Frost — *Atomic Design* (2016; subatomic + recipes); contemporary illustration practice (agency case studies); icon-grid practice (Material Symbols, Lucide, Phosphor icon-set documentation)
- `components-and-rules`: Brad Frost — *Atomic Design* (component-metadata vocabulary); shadcn — *Registry Schema* (2023+); Zeroheight — *Do/Don't structured data pattern*

## Surface 3 — Live-files-win override

If any quoted fact in this briefing disagrees with the live source when you read it, the live source is authoritative. Flag the divergence in your handoff. The three most consequential live-files-win surfaces:

- If `spec.md`'s Data Models / Question corpus section has been edited since this briefing was written, the live spec wins for the `index.yaml` schema.
- If any of the six System framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md` (bcf-4-1 deliverables) has different Coverage map lens ids than this briefing's Anchor Facts indicate, the live framework definition wins for the corresponding corpus's `coverage_lenses` array. **Particular attention to spacing-shape-motion**: if the live framework definition's Coverage map carries different lens ids than `spacing-scale` / `shape-radius` / `motion-easing-and-duration`, use the live ids verbatim and flag the divergence as a Critical-finding-grade Deviations entry (the three-lens split was the load-bearing structural pin for bcf-4-1's framework definition, and divergence at the corpus side means bcf-4-1's evaluator missed something).
- If `project-plan.md`'s Phase 4 Gotchas section has been edited since this briefing was written, the live plan wins for the per-framework question-authoring affordances and the smaller-scope targets for colour-system and components-and-rules.

The cross-source-schema-parity lesson explicitly names live-files-win as a Layer 2 override — the briefing-side authoring discipline tries to keep the briefing accurate, but the live file is always the authoritative source at generator runtime.

## Surface 4 — Per-deliverable structural contract

### Common shape (all six corpora)

Each corpus is a directory containing one `index.yaml` and N per-question detail markdown files. The directory path is `.frameworks/brand/templates/questions/{framework-id}/` where `{framework-id}` is one of the six System framework ids.

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/questions/{framework-id}/{filename}` — NOT `.frameworks/brand/tasks/...`, NOT `.context/brand/questions/...` (the latter is init-route runtime scaffold, not a template source). The path-error friction class observed once in bcf-2-2 (a stray write to `.frameworks/brand/tasks/...`) is preventable with this one-line check before each Write.

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order:

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: system
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map

questions:
  - id: {question-id}
    weight: 2
    lens: {lens-id from coverage_lenses}
    status: active
    summary: "{one-line description}"
    file: {question-id}.md
  # ... N entries
```

`total_questions` matches the count of `questions[]` entries. `framework_id` matches the directory name. `framework_category` is `system` for all six Phase 4 corpora. `coverage_lenses` mirrors the framework definition's Coverage map lens ids. Each `questions[].lens` is a member of `coverage_lenses`. Initial weights are 2 across all questions (no foundational weight-3 unless justified in handoff).

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file with the shape named in Surface 2's "Per-question detail file schema" section. H1 is the literal question text (with the question mark). Four sections: Purpose, Expectation, optional Deployment hints, History. History carries `created`, `source`, `weight history`.

### What the new deliverables must NOT contain

- No corpora for Verbal, Visual, or any non-System framework (Phase 2 + 3 already authored).
- No `coverage_lenses` entries that do not appear in the corresponding framework definition's Coverage map.
- No `questions[].lens` entries that do not appear in this corpus's own `coverage_lenses` array.
- No question detail files referenced by `questions[].file` that do not exist on disk.
- No surface-level questions ("what's your colour system?" pattern). Depth-surface anchoring with token-decision-capture answer shape is the discipline.
- No generic-attribution citations in History blocks. Each cites a specific source.
- No initial weights of 1 (emerging is a retrospective-promotion floor, not a starting weight) or 4+ (foundational is established by usage signal via category-retrospective, not by initial authoring). Initial weight is 2 across all Phase 4 System questions unless a clear depth-anchor justifies weight 3 (which must then be justified in the handoff's Deviations section).
- No `framework_category: verbal` or `framework_category: visual` slips into the System corpora (a copy-paste hazard from bcf-2-2 or bcf-3-2 — silent runtime mis-routing).
- No `spacing-shape-motion/index.yaml` whose `coverage_lenses[]` carries fewer or differently-named lenses than the three canonical `spacing-scale` / `shape-radius` / `motion-easing-and-duration` (the load-bearing three-lens pin).
- No `colour-system/index.yaml` whose `total_questions` exceeds 5 without rationale in the Deviations section (the smaller-scope target is ~4; one extra question may be acceptable if a clear depth-anchor surfaces, but six or more breaks the algorithmic-derivation discipline that anchors the smaller-scope decision).
- No `components-and-rules/index.yaml` whose `total_questions` exceeds 5 without rationale (the smaller-scope target is ~3–4).
- No `colour-system` questions that assume the user manually authors all ~26 roles (the Material 3 algorithmic derivation is the framework's distinguishing feature; questions cover seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairings).
- No `components-and-rules` questions that frame the deliverable as authored-by-question rather than bulk-generated-at-session-close-from-prior-outputs.
