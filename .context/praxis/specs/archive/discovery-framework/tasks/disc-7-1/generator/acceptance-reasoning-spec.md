# Acceptance Reasoning Enumeration Spec

This file specifies the enumerable contract the generator's `handoffs/generator-result-1.md` Acceptance Reasoning section must cover. The evaluator runs a two-pass audit (Pass 1 reads this section; Pass 2 independently re-reads the SKILL.md and verifies your claims). A boilerplate or short Acceptance Reasoning section forces the evaluator into Pass 2 blind, which surfaces findings that would not have arisen against an enumerable Pass 1.

For each contract element below, your Acceptance Reasoning section must state:

1. **The specific criterion** as phrased here.
2. **Where in the deliverable** the criterion is verifiable (file path, section heading, frontmatter field, line numbers when stable).
3. **The exact state on disk** — quote section headings, name H2 / H3 sections by their actual text, cite the canonical-source pin sentence verbatim if Element 1 is being audited.

State each as an enumerable claim, not a summary. "All elements present" is exactly the failure mode the two-pass audit targets.

## Contract Elements

### 1. Frontmatter Shape

The SKILL.md opens with YAML frontmatter between `---` delimiters. Required fields:

- `name: synthesise-foundation`
- `description:` — one-line description ending with "Triggers on '{phrase}', '{phrase}', ..." in the convention used by Phase 6 siblings. Trigger phrases must include at least: "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis" (per the existing routes.md entry).
- `argument-hint: <subject-id>` — single positional argument, no `<category>` (foundation is per-subject across all four categories, not per-category).
- `user-invocable: true`
- `model: sonnet` — matches `default_model: sonnet` in the global tasks index for disc-7-1.
- `effort: max` — matches the Phase 6 sibling convention.

State each field's presence and the trigger-phrase set in your Acceptance Reasoning.

### 2. Eight H2 Element Sections

Confirm all eight H2 sections appear in the named order and that no ninth standalone H2 is present:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init / Insufficient-syntheses Refusal`
4. `## Phase-Gated Synthesis Flow`
5. `## The Three-Element Contract`
6. `## Per-Section Drafting Notes`
7. `## Boundaries`
8. `## What This Route Does NOT Do`

State the H2 count (must be exactly 8) and that no ninth H2 appears between Boundaries and the end of the file. The Phase 6 disc-6-1 iteration-1 drift was a ninth standalone H2; this is a known trap. Confirm the count.

### 3. Three-Phase Structure Under Element 4

Confirm the three H3 subsections under Phase-Gated Synthesis Flow are named and ordered:

- `### Phase 1 — Load`
- `### Phase 2 — Draft Proposal`
- `### Phase 3 — Human Acceptance and Write`

Confirm each phase's closing carries the explicit user-approval gate sentence using the exact form *"Wait for user to explicitly approve moving forward..."*. State the gate count (minimum 3, one per phase boundary; up to 4 if the closing gate after Phase 3 is also explicit) and that the Phase 2 → Phase 3 gate precedes any prose describing the write step (the human-acceptance-before-write discipline's structural anchor).

### 4. Three-Element Contract H3 Subsections

Confirm three H3 subsections beneath Element 5:

- `### Element 1 — Foundation Schema`
- `### Element 2 — Regeneration Preservation`
- `### Element 3 — Provenance Discipline`

Confirm Element 1 carries the canonical-source pin sentence verbatim: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."* Quote the sentence as it appears in the deliverable. The pin sentence is the cross-source schema parity discipline's authoring-time layer.

Confirm Element 1 names all eight H2 section names of the foundation document (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) and the two H3 subsections under "The three words" (Positioning, Voice). The IS-vs-SOUNDS contrast must be preserved as two distinct H3 subsections, not collapsed.

Confirm Element 2 states the three regeneration-preservation rules: (i) propose changes-only against the existing file rather than full replacement; (ii) preserve any section the user has edited unless the source category synthesis has demonstrably moved; (iii) pause for explicit human adjudication on conflict. State each rule's location in the SKILL.md.

Confirm Element 3 states that every foundation section carries a provenance link to its source synthesis, that citations are walkable (foundation → synthesis → session), and that free-floating assertions without provenance links are findings. State the location of each claim.

### 5. Pre-init / Insufficient-syntheses Refusal

Confirm the H2 contains two refusal branches:

- **Branch A**: `.context/discovery/` is missing or empty.
- **Branch B**: the tree exists but fewer than four category syntheses are present for the subject.

Each branch must contain the three structural message elements: explanation of what is missing on disk, concrete recovery path, explicit assertion that no artefact was written. State each element's presence per branch.

Confirm the refusal runs before Phase 1's user-approval gate (i.e., the H2 sits before the Phase-Gated Synthesis Flow H2 in the file order).

### 6. Per-Section Drafting Notes

Confirm Element 6 contains one drafting paragraph per foundation H2 section — eight paragraphs total. Name each paragraph by which foundation section it draws guidance for: Brand purpose (identity), Positioning statement (positioning), Audience (audience), Core message (messaging), Brand narrative (integrative), The three words (positioning + messaging, IS-vs-SOUNDS contrast preserved), Next steps (open ledger questions and downstream readiness), Provenance (citation enumeration).

State that the paragraphs are section-specific, not generic — would the paragraph still make sense if the foundation section name were swapped? If yes, the paragraph is a finding.

### 7. Boundaries Write-Scope

Confirm the Boundaries H2 names exactly one write path:

- `.context/discovery/subjects/{subject-id}/foundation.md`

Confirm Boundaries explicitly excludes: session artefacts, category syntheses, the question corpus, the framework registry, the question ledger, `.frameworks/`, `.claude/`. State each exclusion's presence.

Confirm Boundaries states the route does not invoke other skills, does not run init, and does not spawn sub-agents.

### 8. Cross-Source Schema Parity Pin

Confirm Element 1's canonical-source pin sentence references init File 4 of 9 explicitly. The pin's exact form was specified above (Section 4 of this spec). Quote the line verbatim as it appears in the deliverable, with the file path inside backticks and the "any drift is a finding" tail.

This pin is the cross-source schema parity discipline's authoring-time layer (layer 1). The static context file `predecessor-output.md` quoting init File 4 verbatim is layer 2. The evaluator's confirmatory grep against init File 4's section names is layer 3.

### 9. Three-Layered Portability Discipline — Confirmatory Grep Clean

Run a grep against the deliverable for the authoring-project's identifiers:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make ps|docker|site/web/app" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

Expected: zero matches. State the grep result in your Acceptance Reasoning. A single match is a portability leak and the layer-3 (evaluator) confirmatory grep would catch it; calling out the clean grep in the Acceptance Reasoning makes the layer-1 (prompt directive) compliance auditable from the handoff alone.

### 10. Self-Containment

Confirm the SKILL.md does not depend on context that would not be present at runtime. Specifically: every file path it references is either a discovery-framework file (under `.frameworks/discovery/` or `.context/discovery/`) or a praxis-framework file (under `.frameworks/praxis/`); references to those files include either an `ls` instruction at the relevant point in the flow OR a "read at runtime" marker. State each external reference and its accompanying runtime-load instruction.

### 11. Communication-Style Adherence

Confirm the SKILL.md follows the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`: prose paragraphs dominate, lists appear only for genuinely discrete items (the three regeneration-preservation rules, the file-path enumerations in Boundaries, the H2 / H3 enumerations in Element 1). State that the routine flow content is prose rather than bullet lists.

## Final Note

The Acceptance Reasoning section should organise these eleven contract elements as eleven explicit subsections (or as eleven bullet clusters under a single section heading), each carrying the criterion + location + on-disk state triple specified above. The evaluator's Pass 1 reads each subsection; Pass 2 independently verifies it. Boilerplate or single-paragraph "all elements present" prose is exactly the failure mode the two-pass audit targets and is itself a finding regardless of whether the underlying SKILL.md is correct.
