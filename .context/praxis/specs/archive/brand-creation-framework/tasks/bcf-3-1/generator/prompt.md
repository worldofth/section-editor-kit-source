# Generator Prompt — bcf-3-1: Author 9 Visual framework definition files

You are a generator authoring nine framework definition files for the Visual category of the brand framework. Each file is a reference document naming a single framework's purpose, intellectual lineage, coverage lenses, facilitator guidance, and primary sources. The files feed two consumers downstream: the `init` route copies them into `.context/brand/frameworks/` at scaffold time (via the second of three recursive copy operations bcf-1-3 documented), and the brand orchestrator + per-framework runner (Phase 5) read the definitions at runtime to surface coverage maps and recruit sibling frameworks.

The Visual category is the second of three (Verbal completed in Phase 2, System upcoming in Phase 4). Visual sessions consume Verbal's `aaker-dimensions` + `archetype-expression` + the discovery framework's three-words and produce direction-setting and principle-establishing artefacts. Visual sessions embed mermaid diagrams, inline HTML swatches, SVG, and image references as a first-class affordance — the Facilitator notes paragraph for each framework names the embedding patterns that framework's session-close artefacts will use.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). The briefing's Anchor Facts (Surface 2) carry the load-bearing spec and project-plan extracts verbatim, so the spec.md and project-plan.md reads are supplementary. At minimum:

- `generator/context-references.md` — the four-surface briefing. The Anchor Facts section pre-loads the Visual-9 enumeration, the four per-framework Gotchas (semiotic-positioning square, reference-gathering volume, sensorial-coherence digital-only, inclusive-inputs as constraint), the per-framework visual-artefact-embedding affordances, the per-framework sibling-Verbal recruitment, and the per-framework primary-source citation pins.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — Visual-identity research section names primary authors and works per framework. Read the visual-identity section end-to-end (~30 lines).
- `.frameworks/discovery/templates/frameworks/ikigai.md`, `storybrand.md`, `three-word-brief.md` — canonical framework-definition shape references. Read all three end-to-end; they together fix the five-section spine, the Coverage map bulleted-list shape, and the citation density expected in Primary sources.
- Three of bcf-2-1's nine Verbal framework definitions (suggested: `.frameworks/brand/templates/frameworks/aaker-dimensions.md`, `voice-system.md`, `ai-voice.md`) — nearest-neighbour brand-shape precedent. Each follows the canonical five-section spine; the citation density and prose register are the precedent for your Visual deliverables.
- `.frameworks/brand/templates/categories/visual.md` — predecessor file. Its Default ordering paragraph is the canonical Visual framework-id sequence.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

The spec.md (`.context/praxis/specs/brand-creation-framework/spec.md`) and project-plan.md (`.context/praxis/specs/brand-creation-framework/project-plan.md`) are backup reads — the briefing's Anchor Facts carry their load-bearing content. If you need a wider read for context, use `rg`-scoped extraction:

```
rg -n -B0 -A40 'Visual \(9\)' .context/praxis/specs/brand-creation-framework/spec.md
rg -n -B0 -A30 '^### Phase 3' .context/praxis/specs/brand-creation-framework/project-plan.md
```

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-1-2` authored `.frameworks/brand/templates/categories/visual.md`. Read it directly:

```
ls .frameworks/brand/templates/categories/visual.md
```

If the file is missing, the predecessor handoff is the authoritative source. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

The Visual category template's Default ordering paragraph names the nine framework ids in their default sequence (`semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs`). Each of your deliverables uses one of those ids as its file slug. If the predecessor file's id sequence differs from this prompt's enumeration, the predecessor wins; reflect the predecessor's slug in the deliverable and flag the divergence in your handoff.

Also read three of bcf-2-1's nine Verbal framework definitions before writing your Visual files:

```
ls .frameworks/brand/templates/frameworks/
cat .frameworks/brand/templates/frameworks/aaker-dimensions.md
cat .frameworks/brand/templates/frameworks/voice-system.md
cat .frameworks/brand/templates/frameworks/ai-voice.md
```

Use these as nearest-neighbour brand-shape precedent — they demonstrate how discovery's five-section spine carried into the brand framework with citation density and prose register tuned to the brand context. Treat them as shape exemplars, not as content sources — your Visual content is sourced from `research-summary.md`'s visual-identity section, not from the Verbal definitions.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/frameworks/
```

The directory was created by bcf-1-1 and is populated with the nine Verbal framework definitions from bcf-2-1. If it is missing, document the recovery in your handoff's Deviations section before creating any new file.

## Step 3 — Deliverables

Write nine new files. The slug for each file must match the framework id from the Visual category template's Default ordering paragraph (and from the spec's Requirements enumeration):

1. `.frameworks/brand/templates/frameworks/semiotic-positioning.md`
2. `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md`
3. `.frameworks/brand/templates/frameworks/visual-spectra.md`
4. `.frameworks/brand/templates/frameworks/reference-gathering.md`
5. `.frameworks/brand/templates/frameworks/pattern-surfacing.md`
6. `.frameworks/brand/templates/frameworks/distilled-principles.md`
7. `.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md`
8. `.frameworks/brand/templates/frameworks/sensorial-coherence.md`
9. `.frameworks/brand/templates/frameworks/inclusive-inputs.md`

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/frameworks/{slug}.md`. The path-error friction class observed once in Phase 2 (a stray write to `.frameworks/brand/tasks/...` instead of `.frameworks/brand/templates/...`) is preventable with this one-line check before each Write.

Do not create any other files. Do not modify any existing file — particularly the nine Verbal framework definitions from bcf-2-1 (`.frameworks/brand/templates/frameworks/{verbal-slug}.md`) and the three category templates from bcf-1-2 (`.frameworks/brand/templates/categories/*.md`).

## Step 4 — Required Structure (per deliverable)

### Common shape

Each of the nine files has exactly five structural elements:

1. **H1** — the framework name in Title Case. Examples: `# Semiotic Positioning`, `# Aaker Visual Bridge`, `# Visual Spectra`, `# Reference Gathering`, `# Pattern Surfacing`, `# Distilled Principles`, `# Fixed-vs-Variable Decomposition`, `# Sensorial Coherence`, `# Inclusive Inputs`.
2. **`## Purpose`** — two to three paragraphs. The first paragraph names what the framework does and where it sits in the Visual category (which Verbal frameworks it recruits per the briefing's recruitment notes, what downstream Visual or System frameworks consume from it). The second and optional third paragraph name the intellectual lineage — the primary authors, their key works, what each contributes to this framework's method. Honour the prose-over-lists convention: flowing sentences, no bulleted internal lists.
3. **`## Coverage map`** — three to five bulleted entries. Each entry is `` - `{lens-id}` — {one-line description} ``. The lens-id is kebab-case and stable (bcf-3-2 will key its `coverage_lenses` array against your lens ids verbatim; drift forces a Layer 2 override downstream). The one-line description names what the lens captures inside this framework.
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance. Where the framework opens depth easily; where friction emerges; which sibling Verbal frameworks it recruits during a workshop (per the briefing's recruitment notes); which visual-artefact embedding affordances apply at session-close (per the briefing's embedding affordances). For the four frameworks with specific gotchas (semiotic-positioning, reference-gathering, sensorial-coherence, inclusive-inputs), the Facilitator notes paragraph names the gotcha framing explicitly. Prose, not lists.
5. **`## Primary sources`** — bulleted citation list. Each bullet is `- {Author(s)} — "{Work title}" ({Year}, {publisher or URL}). {Optional one-sentence note}`. Avoid generic attribution.

### Per-framework subtleties (load-bearing — verbatim from briefing's Anchor Facts)

Four of the nine frameworks carry per-framework subtleties that must land in the corresponding Facilitator notes paragraph. The Anchor Facts section of `generator/context-references.md` carries the verbatim Gotcha quotes; do not paraphrase the canonical framings.

**`semiotic-positioning` four-corner square.** The framework produces a 4-corner square structure (A / not-A / B / not-B with axes). The Facilitator notes paragraph names the four-corner structure, names the not-A axis as the discipline's productive constraint, and points at the mermaid diagram as the visual-artefact authoring affordance at session close. The Coverage map should carry a lens that captures the four-corner articulation explicitly (a `square-articulation` or similarly-named lens slug works — bcf-3-2's question for that lens will prompt the user to articulate the 4 corners as part of the answer).

**`reference-gathering` volume-via-references.** The framework's volume lives in the reference inventory (minimum 8 aspirational + 5 adjacent + 5 anti-references), not in the question corpus (which stays small at 3–4 questions in bcf-3-2). The Facilitator notes paragraph names this shape, names the assets-directory destination `.context/brand/subjects/{subject-id}/assets/references/{category}/` (with `{category}` ∈ {aspirational, adjacent, anti}), and names that bcf-3-2 will author a structurally simpler corpus for this framework. The Coverage map should split the three reference categories or carry a category-aware lens shape.

**`sensorial-coherence` digital-only v1 scope.** The framework is digital-only for v1: it flags non-visual channels but does not generate sonic outputs. The Facilitator notes paragraph explicitly scopes the framework to visual + motion (the latter cross-checks against System's `spacing-shape-motion` framework which Phase 4 will author), defers sonic to v2 with a one-sentence rationale, and names the motion-not-sonic boundary as a discipline. The Coverage map should not carry sonic-flavoured lens ids.

**`inclusive-inputs` as constraint not QA.** The framework feeds Microsoft IDT principles in as visual-direction constraints, not as bolt-on accessibility QA. The Facilitator notes paragraph names the as-constraint-not-as-QA framing explicitly, names Microsoft IDT's three principles (recognise exclusion / learn from diversity / solve for one, extend to many), and explicitly distinguishes the framework from accessibility QA (which happens at component implementation, not at brand direction).

### Visual-artefact embedding affordances (load-bearing — Visual category)

The Visual category template names visual-artefact embedding as a first-class feature of Visual sessions: mermaid diagrams, inline HTML swatches, SVG, and image references go inline in the session prose, with working assets landing in `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`. The Facilitator notes paragraph for each framework names the embedding affordances appropriate to that framework's session-close artefacts. The briefing's Surface 2 enumerates per-framework affordances; use those as the canonical pairing.

### Sibling Verbal framework recruitment (load-bearing — Visual consumes Verbal)

The Visual category consumes the Verbal category's outputs. The Facilitator notes paragraph for each framework names which sibling Verbal framework(s) the framework recruits during a workshop. The briefing's Surface 2 enumerates per-framework recruitment; use those as the canonical pairing. Frameworks with no direct Verbal recruitment (e.g., `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`) operate on prior Visual outputs; name those operating dependencies in their Facilitator notes paragraphs instead.

### Primary-sources citation discipline

Each framework's Primary sources block names specific authors and specific works. Generic attribution ("various authors", "the standard literature", "various visual strategists") is a Medium finding at evaluation. The Anchor Facts section of `generator/context-references.md` enumerates the load-bearing citation pins per framework; cross-reference `research-summary.md`'s visual-identity section for additional sources, URLs, and methodological notes.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array in the global tasks index is **empty** (`[]`). No lessons are prescribed for this task.

In your handoff's "Lessons applied" section, state explicitly that the `lessons` array is empty. Do NOT open with "No lessons were prescribed" — the canonical phrasing is to state the array is empty explicitly per the enumeration discipline in the handoff template.

The cross-source-schema-parity discipline (weight 5) is downstream of your work — bcf-3-2 will key its `coverage_lenses[]` arrays against your Coverage map lens ids. Choose lens ids that are stable kebab-case slugs capturing genuine method dimensions, not surface labels, so the downstream parity contract has clean anchors.

## Step 6 — Style and Self-Containment

- Honour the prose-over-lists convention. Purpose and Facilitator notes are prose paragraphs, not bulleted lists. Coverage map and Primary sources are intrinsically enumerable — bulleted lists are correct there.
- Each deliverable is self-contained. A future reader (the brand-framework runner reading the definition at runtime, the init route copying into `.context/brand/frameworks/`, the user opening the file standalone) needs no external context to understand the framework's purpose and method.
- Each file targets roughly 25 to 60 lines. Discovery's framework definitions land around 25 to 30 lines; brand definitions may run slightly longer due to citation richness and the Facilitator notes paragraph carrying the per-framework subtleties + embedding affordances + sibling recruitment.
- After writing, re-read each file end-to-end. Confirm the H1 spells the framework's Title Case name, the Coverage map's lens-id slugs are kebab-case and stable, and the Primary sources block carries author + work + year + publisher / URL per entry.

## Step 7 — Verify Before Handing Off

Run the following structural greps and `wc -l` checks against your deliverables. Confirm the expected counts.

1. File presence and lengths:
   ```
   ls .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   wc -l .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   All nine files must exist. Each file should be 25 to 60 lines.

2. H1 per file (exactly one):
   ```
   rg -n '^# ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Each of the nine new files contributes exactly one H1 hit (nine hits total in the combined output).

3. Four-H2 spine per file (exactly four `##` hits per file: Purpose, Coverage map, Facilitator notes, Primary sources):
   ```
   rg -n '^## ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Each new file contributes four H2 hits. Total expected hits: 36. The four H2 headings per file must be: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources` (in that order).

4. Semiotic-positioning four-corner square mention (verbatim grep — load-bearing):
   ```
   rg -F 'A / not-A / B / not-B' .frameworks/brand/templates/frameworks/semiotic-positioning.md
   ```
   At least one hit. Missing is a Critical finding (the four-corner square framing is the framework's load-bearing structural shape).

5. Sensorial-coherence digital-only-scope framing (verbatim grep — load-bearing):
   ```
   rg -F 'motion' .frameworks/brand/templates/frameworks/sensorial-coherence.md
   rg -F 'sonic' .frameworks/brand/templates/frameworks/sensorial-coherence.md
   ```
   Both greps return at least one hit. The Facilitator notes paragraph must name motion (in-scope) and sonic (out-of-scope v1) explicitly.

6. Inclusive-inputs as-constraint-not-QA framing (verbatim grep — load-bearing):
   ```
   rg -F 'constraint' .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   At least one hit. The Facilitator notes paragraph must name the as-constraint-not-as-QA framing.

7. Coverage-map lens count per file (count `^- ` bullets within each Coverage map section; target 3–5 per file):
   ```
   rg -n '^- ' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Manually verify the bullet count under each file's `## Coverage map` heading. Each Visual framework should have 3 to 5 Coverage map bullets.

8. Primary-sources citation density:
   ```
   rg -n -B0 -A20 '^## Primary sources' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Re-read each Primary sources block. Each cites at least two named author + work + year entries (or named sources with URLs for sources that are agency / corpus-level practice rather than single-author works).

9. Anti-pattern grep — generic attribution is a Medium finding:
   ```
   rg -F -e 'various authors' -e 'the standard literature' -e 'various visual strategists' -e 'various brand strategists' .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/visual-spectra.md .frameworks/brand/templates/frameworks/reference-gathering.md .frameworks/brand/templates/frameworks/pattern-surfacing.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md
   ```
   Zero hits expected. Any hit is a Medium finding.

10. Predecessor-artefact existence:
    ```
    ls .frameworks/brand/templates/categories/visual.md .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/three-word-brief.md
    ls .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/ai-voice.md
    ```
    All seven reference files must exist (predecessor + three discovery references + three Verbal precedents).

11. Scope containment:
    ```
    git status
    ```
    The only modified/new files must be the nine declared deliverables and task-folder bookkeeping (handoffs, process reflections). Source code files (`.ts`, `.tsx`, `.php`) must NOT appear. The nine Verbal framework definitions from bcf-2-1 (under `.frameworks/brand/templates/frameworks/`) must remain untouched — `git diff` of any verbal-slug file is a Critical finding. The three category templates (under `.frameworks/brand/templates/categories/`) must remain untouched.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the nine Visual deliverable files, the structural shape per file, the four per-framework Gotcha framings (semiotic-positioning square, reference-gathering volume, sensorial-coherence digital-only scope, inclusive-inputs as constraint), and the per-framework sibling-Verbal recruitment + visual-artefact embedding affordances landed in Facilitator notes.
2. **Files changed** — nine entries, one per deliverable (all new). Confirm no modifications to bcf-2-1's nine Verbal framework definitions or bcf-1-2's three category templates.
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any framework's Coverage map ran fewer than three lenses or more than five, document why; if any Gotcha framing required adapting (e.g., the canonical four-corner square framing did not fit the file's prose register), document the adaptation.
4. **Lessons applied** — state explicitly that the `lessons` array in `tasks/index.yaml` for this task is empty. Do not paraphrase as "no lessons were prescribed" — name the empty-array state.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches, enumerate per file: AC9 partial closure (9/24 → 18/24 framework definitions authored for Verbal + Visual at Phase 3 close; remaining 6 are Phase 4's System slot); the Visual-9 enumeration matches the spec verbatim; the four per-framework Gotcha framings landed in Facilitator notes; the per-framework Coverage map lens ids are stable kebab-case slugs ready for bcf-3-2 to mirror; the visual-artefact embedding affordances and sibling-Verbal recruitments are named per framework. Pre-publish: run `rg -c` for the numeric claims (nine files, four H2 sections per file = 36 total) and confirm.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate, briefing-vs-live divergence if any surfaced (live-files-win override invocation). Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the nine named deliverables. The category templates (bcf-1-2) and the init SKILL (bcf-1-3) are Phase 1 work and must not be edited. The nine Verbal framework definitions and nine Verbal question corpora (Phase 2; bcf-2-1 and bcf-2-2) must remain untouched. The Visual question corpora (bcf-3-2; the immediate successor task) and the System framework definitions and corpora (Phase 4) are out of scope.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
