# Generator Prompt — bcf-1-2: Author 3 category template files (verbal/visual/system)

You are a generator authoring three category template files for the brand framework. Each file is a thin reference document naming the category's character and its default framework ordering. The category templates feed two consumers downstream: the `init` route copies them into `.context/brand/categories/` at scaffold time (bcf-1-3 authors that route), and the `brand` orchestrator (Phase 5) reads the default-ordering paragraph to surface the right framework first when the user enters a category for the first time.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (the canonical framework ordering per category).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 / bcf-1-2 section names the Character framing and default-ordering rationale.
- `.frameworks/discovery/templates/categories/identity.md` — canonical category-template shape reference.
- `.frameworks/discovery/templates/categories/positioning.md` — second example.
- `.frameworks/discovery/templates/categories/audience.md` — third example.
- `.frameworks/discovery/templates/categories/messaging.md` — fourth example.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

Read all four discovery category templates in full — they are short (around 10 lines each) and they together establish the two-section shape and the prose tone the brand category templates must mirror. The canonical directory to inspect for shape reference is `.frameworks/discovery/templates/categories/` — list its contents (`ls .frameworks/discovery/templates/categories/`) and open all four files at once to confirm the H1 + Character + Default ordering shape is byte-stable across discovery's set before writing the brand equivalents.

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-1-1` created the directory `.frameworks/brand/templates/categories/`. Confirm the directory exists before writing into it:

```
ls .frameworks/brand/templates/categories/
```

If the directory is missing, the predecessor handoff is the authoritative source for what bcf-1-1 actually produced. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile. Do not create the directory yourself unless the predecessor handoff explicitly says it should have been created and was not — in that case, document the recovery in your handoff's Deviations section.

## Step 3 — Deliverables

Write three new files:

1. **`.frameworks/brand/templates/categories/verbal.md`** — the Verbal category template.
2. **`.frameworks/brand/templates/categories/visual.md`** — the Visual category template.
3. **`.frameworks/brand/templates/categories/system.md`** — the System category template.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure (per deliverable)

### Common shape

Each of the three files has exactly three structural elements:

1. **H1** — the category name: `# Verbal` / `# Visual` / `# System`.
2. **`## Character`** — one paragraph framing the category's role in the brand-creation process. The paragraph names what the category produces, what (if anything) it consumes from earlier categories, and any character-specific notes (e.g., System's structured form-fill bias). Honour the prose-over-lists convention: flowing sentences, no bulleted internal lists.
3. **`## Default ordering`** — one paragraph naming the framework sequence verbatim plus the rationale for that sequence. The paragraph ends with a clause naming that this is a default, not a prescription — the user's preference overrides it.

The two-section shape is byte-stable across discovery's four category templates; the brand category templates mirror it exactly. No additional H2 sections; no H3 subsections.

### Deliverable 1 — `verbal.md`

H1: `# Verbal`.

`## Character` (one paragraph) — frame Verbal as the foundational category that downstream Visual and System decisions reference. Name the surface (naming, voice, narrative, terminology, AI-voice). Name that Verbal sessions produce session artefacts with a prose reasoning trail and a structured YAML appendix carrying Logic-vs-Treatment tags and provenance citations. The paragraph is one prose unit, not a list.

`## Default ordering` (one paragraph) — name the nine-framework default sequence verbatim: brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice. Explain the rationale in the same paragraph: brand-architecture sets the monolithic↔branded-house spectrum that affects all subsequent verbal decisions; naming establishes the concrete identity; aaker-dimensions and archetype-expression set personality; voice-system and terminology-bank codify the voice; do-dont-pairs and messaging-hierarchy operationalise it; ai-voice produces the AI-applicable artefacts at the end. End with: "This is a default, not a prescription — the user's preference overrides it."

### Deliverable 2 — `visual.md`

H1: `# Visual`.

`## Character` (one paragraph) — frame Visual as the category that consumes Verbal's Aaker dimensions, archetype, and three-words. Name the surface (semiotic positioning, visual spectra, references, pattern surfacing, distilled principles, fixed-vs-variable decomposition). Name that visual sessions embed mermaid diagrams, inline HTML swatches, SVG, and image references for visual exploration, with working assets landing in `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`. The paragraph is one prose unit.

`## Default ordering` (one paragraph) — name the nine-framework default sequence verbatim: semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs. Explain the rationale: semiotic-positioning anchors the rigour underneath three-words; aaker-visual-bridge translates personality into visual qualities; visual-spectra and reference-gathering set the directional space; pattern-surfacing aggregates AI signal; distilled-principles produces testable rules; fixed-vs-variable-decomposition tags AI-applicability; sensorial-coherence and inclusive-inputs are cross-cutting checks. End with the default-not-prescription clause.

### Deliverable 3 — `system.md`

H1: `# System`.

`## Character` (one paragraph) — frame System as the codification of Verbal voice and Visual principles into token and component artefacts. **Name explicitly** that System has a structured form-fill bias rather than fully open dialogue — System sessions are more form-fill than the conversational shape Verbal and Visual sessions take, because the deliverables are tokens, scales, and per-component metadata rather than principles or reference judgements. Name the surface (token architecture, colour, typography, spacing-shape-motion, imagery-iconography, components-and-rules). Note that System sessions also embed mermaid, inline HTML, SVG, and image references where useful for token visualisation. The paragraph is one prose unit.

`## Default ordering` (one paragraph) — name the six-framework default sequence verbatim: token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules. **The load-bearing rationale**: token-architecture runs first because every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle. Without token-architecture as the spectrum-setter, the per-token frameworks would produce incompatible shapes. Explain the remaining sequence: colour-system and typography-system as the primary tokens (most concrete, most directly consumed by component authoring); spacing-shape-motion as the secondary scale tokens; imagery-iconography as the asset surface; components-and-rules as the composition layer that consumes everything before it. End with the default-not-prescription clause.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array in the global tasks index is **empty** (`[]`). No lessons are prescribed for this task.

In your handoff's "Lessons applied" section, state explicitly that the `lessons` array is empty. Do NOT open with "No lessons were prescribed" — the canonical phrasing is to state the array is empty explicitly per the enumeration discipline in the handoff template.

## Step 6 — Style and Self-Containment

- Honour the prose-over-lists convention. The Character paragraph and the Default ordering paragraph are each one prose unit; the framework names inside the Default ordering paragraph are inline (separated by `→` or commas), not vertical bullets.
- Each deliverable is self-contained: a future reader (the `init` route copying into `.context/brand/categories/`, the `brand` orchestrator reading default-ordering at runtime) needs no external context to extract the framework sequence.
- After writing, re-read each file end-to-end and confirm the framework ordering matches the spec verbatim.

## Step 7 — Verify Before Handing Off

Before writing your handoff, run the following structural greps against your deliverables and confirm the expected counts.

1. File presence and lengths:
   ```
   ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
   wc -l .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
   ```
   Each file should be roughly 9 to 15 lines (matching discovery's category templates' length).

2. H1 per file:
   ```
   rg -n '^# ' .frameworks/brand/templates/categories/verbal.md
   rg -n '^# ' .frameworks/brand/templates/categories/visual.md
   rg -n '^# ' .frameworks/brand/templates/categories/system.md
   ```
   Each file should have exactly one H1 — `# Verbal` / `# Visual` / `# System`.

3. H2 per file:
   ```
   rg -n '^## ' .frameworks/brand/templates/categories/verbal.md
   rg -n '^## ' .frameworks/brand/templates/categories/visual.md
   rg -n '^## ' .frameworks/brand/templates/categories/system.md
   ```
   Each file should have exactly two H2 hits: `## Character` followed by `## Default ordering`.

4. Default-ordering framework presence per file (verbatim grep — absence is a finding):
   ```
   rg -F 'brand-architecture' .frameworks/brand/templates/categories/verbal.md
   rg -F 'naming' .frameworks/brand/templates/categories/verbal.md
   rg -F 'aaker-dimensions' .frameworks/brand/templates/categories/verbal.md
   rg -F 'archetype-expression' .frameworks/brand/templates/categories/verbal.md
   rg -F 'voice-system' .frameworks/brand/templates/categories/verbal.md
   rg -F 'terminology-bank' .frameworks/brand/templates/categories/verbal.md
   rg -F 'do-dont-pairs' .frameworks/brand/templates/categories/verbal.md
   rg -F 'messaging-hierarchy' .frameworks/brand/templates/categories/verbal.md
   rg -F 'ai-voice' .frameworks/brand/templates/categories/verbal.md

   rg -F 'semiotic-positioning' .frameworks/brand/templates/categories/visual.md
   rg -F 'aaker-visual-bridge' .frameworks/brand/templates/categories/visual.md
   rg -F 'visual-spectra' .frameworks/brand/templates/categories/visual.md
   rg -F 'reference-gathering' .frameworks/brand/templates/categories/visual.md
   rg -F 'pattern-surfacing' .frameworks/brand/templates/categories/visual.md
   rg -F 'distilled-principles' .frameworks/brand/templates/categories/visual.md
   rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/templates/categories/visual.md
   rg -F 'sensorial-coherence' .frameworks/brand/templates/categories/visual.md
   rg -F 'inclusive-inputs' .frameworks/brand/templates/categories/visual.md

   rg -F 'token-architecture' .frameworks/brand/templates/categories/system.md
   rg -F 'colour-system' .frameworks/brand/templates/categories/system.md
   rg -F 'typography-system' .frameworks/brand/templates/categories/system.md
   rg -F 'spacing-shape-motion' .frameworks/brand/templates/categories/system.md
   rg -F 'imagery-iconography' .frameworks/brand/templates/categories/system.md
   rg -F 'components-and-rules' .frameworks/brand/templates/categories/system.md
   ```
   Each grep should return at least one hit. Zero hits indicates a missing framework id from the default ordering, which is a structural failure.

5. Default-not-prescription clause per file (verbatim grep):
   ```
   rg -F 'default, not a prescription' .frameworks/brand/templates/categories/verbal.md
   rg -F 'default, not a prescription' .frameworks/brand/templates/categories/visual.md
   rg -F 'default, not a prescription' .frameworks/brand/templates/categories/system.md
   ```
   Each grep should return exactly one hit.

6. Predecessor-artefact existence:
   ```
   ls .frameworks/discovery/templates/categories/identity.md .frameworks/brand/templates/categories/
   ```
   The discovery reference exists; the brand categories directory exists (created by bcf-1-1).

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the three deliverable files, the structural shape per file, and a note that each file's default-ordering paragraph contains the spec-verbatim framework sequence for its category.
2. **Files changed** — three entries, one per deliverable (all new).
3. **Deviations** — any deviation from this prompt's structure, with rationale.
4. **Lessons applied** — state explicitly that the `lessons` array in `tasks/index.yaml` for this task is empty. Do not paraphrase as "no lessons were prescribed" — name the empty-array state.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches (the workshop categories and their default orderings being represented), enumerate per category: the verbal category template names nine frameworks in the order specified in the spec; the visual category template names nine frameworks in the order specified; the system category template names six frameworks in the order specified, with token-architecture first. Pre-publish: run `rg -c` for each numeric claim (number of frameworks per category) and confirm the file's count matches your prose.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate. Do not describe what you implemented.

## Boundaries

You do not run tests or validation checks beyond the per-deliverable greps named in Step 7. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand state.

You do not modify any file other than the three named deliverables. Phases 2 through 4 author the per-framework definition files and question corpora; Phase 5 authors the orchestrator and per-framework runner; none of those surfaces are in scope for this task.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
