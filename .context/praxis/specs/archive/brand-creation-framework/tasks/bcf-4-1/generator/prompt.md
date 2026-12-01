# Generator Prompt — bcf-4-1: Author 6 System framework definition files

You are a generator authoring six framework definition files for the System category of the brand framework. Each file is a reference document naming a single framework's purpose, intellectual lineage, coverage lenses, facilitator guidance, and primary sources. The files feed two consumers downstream: the `init` route copies them into `.context/brand/frameworks/` at scaffold time (via the second of three recursive copy operations bcf-1-3 documented), and the brand orchestrator + per-framework runner (Phase 5) read the definitions at runtime to surface coverage maps and recruit sibling frameworks.

The System category is the third of three (Verbal completed in Phase 2; Visual completed in Phase 3; System runs third in workshop order). System sessions consume Verbal's voice + Visual's principles and produce token-level decisions that compile into the synthesis bundle (Phase 6). System sessions are **structured workshops with a form-fill bias** — closer to capturing token-decision values + rationale than open exploration; the Facilitator notes paragraph for each framework names this category-wide cue. After this task lands, the framework-definition surface reaches 24/24 (Verbal 9 + Visual 9 + System 6), matching the framework registry already shipped in bcf-1-3.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). The briefing's Anchor Facts (Surface 2) carry the load-bearing spec and project-plan extracts verbatim, so the spec.md and project-plan.md reads are supplementary. At minimum:

- `generator/context-references.md` — the four-surface briefing. The Anchor Facts section pre-loads the System-6 enumeration, the four per-framework Gotchas (token-architecture runs-first, colour-system Material-3-algorithmic + ~4 questions, spacing-shape-motion three-lens combined, components-and-rules largest-deliverable + ~3–4 questions), the System-category structured-form-fill bias cue, the per-framework visual-artefact-embedding affordances, the per-framework sibling Verbal + Visual recruitment, and the per-framework primary-source citation pins.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — design-system research section names primary authors and works per framework. Read the design-system section end-to-end.
- `.frameworks/discovery/templates/frameworks/ikigai.md`, `storybrand.md`, `three-word-brief.md` — canonical framework-definition shape references. Read all three end-to-end; they together fix the five-section spine, the Coverage map bulleted-list shape, and the citation density expected in Primary sources.
- Three of the eighteen prior brand framework definitions: one Verbal (suggested: `.frameworks/brand/templates/frameworks/aaker-dimensions.md`), one Visual (suggested: `aaker-visual-bridge.md`), one Visual structurally adjacent to System (suggested: `distilled-principles.md` — System frameworks implement Logic-tagged principles as token constraints). Each follows the canonical five-section spine; the citation density and prose register are the precedent for your System deliverables.
- `.frameworks/brand/templates/categories/system.md` — predecessor file. Its Default ordering paragraph is the canonical System framework-id sequence.
- `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md` and `.frameworks/brand/templates/frameworks/distilled-principles.md` — the two upstream Visual framework definitions whose outputs feed downstream System frameworks. Read both end-to-end so your sibling-recruitment notes are accurate.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

The spec.md (`.context/praxis/specs/brand-creation-framework/spec.md`) and project-plan.md (`.context/praxis/specs/brand-creation-framework/project-plan.md`) are backup reads — the briefing's Anchor Facts carry their load-bearing content. If you need a wider read for context, use `rg`-scoped extraction:

```
rg -n -B0 -A40 'System \(6\)' .context/praxis/specs/brand-creation-framework/spec.md
rg -n -B0 -A30 '^### Phase 4' .context/praxis/specs/brand-creation-framework/project-plan.md
```

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-1-2` authored `.frameworks/brand/templates/categories/system.md`. Read it directly:

```
ls .frameworks/brand/templates/categories/system.md
```

If the file is missing, the predecessor handoff is the authoritative source. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

The System category template's Default ordering paragraph names the six framework ids in their default sequence (`token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules`). Each of your deliverables uses one of those ids as its file slug. If the predecessor file's id sequence differs from this prompt's enumeration, the predecessor wins; reflect the predecessor's slug in the deliverable and flag the divergence in your handoff.

Also read three of the eighteen prior brand framework definitions before writing your System files:

```
ls .frameworks/brand/templates/frameworks/
cat .frameworks/brand/templates/frameworks/aaker-dimensions.md
cat .frameworks/brand/templates/frameworks/aaker-visual-bridge.md
cat .frameworks/brand/templates/frameworks/distilled-principles.md
```

Use these as nearest-neighbour brand-shape precedent — they demonstrate how discovery's five-section spine carried into the brand framework with citation density and prose register tuned to the brand context. Treat them as shape exemplars, not as content sources — your System content is sourced from `research-summary.md`'s design-system section, not from the Verbal or Visual definitions.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/frameworks/
```

The directory was created by bcf-1-1 and is populated with the eighteen prior brand framework definitions from bcf-2-1 (Verbal nine) and bcf-3-1 (Visual nine). If it is missing, document the recovery in your handoff's Deviations section before creating any new file.

## Step 3 — Deliverables

Write six new files. The slug for each file must match the framework id from the System category template's Default ordering paragraph (and from the spec's Requirements enumeration):

1. `.frameworks/brand/templates/frameworks/token-architecture.md`
2. `.frameworks/brand/templates/frameworks/colour-system.md`
3. `.frameworks/brand/templates/frameworks/typography-system.md`
4. `.frameworks/brand/templates/frameworks/spacing-shape-motion.md`
5. `.frameworks/brand/templates/frameworks/imagery-iconography.md`
6. `.frameworks/brand/templates/frameworks/components-and-rules.md`

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/frameworks/{slug}.md`. The path-error friction class observed once in Phase 2 (a stray write to `.frameworks/brand/tasks/...` instead of `.frameworks/brand/templates/...`) is preventable with this one-line check before each Write.

Do not create any other files. Do not modify any existing file — particularly the eighteen prior brand framework definitions (`.frameworks/brand/templates/frameworks/{verbal-or-visual-slug}.md`) and the three category templates from bcf-1-2 (`.frameworks/brand/templates/categories/*.md`).

## Step 4 — Required Structure (per deliverable)

### Common shape

Each of the six files has exactly five structural elements:

1. **H1** — the framework name in Title Case. Examples: `# Token Architecture`, `# Colour System`, `# Typography System`, `# Spacing, Shape, Motion`, `# Imagery and Iconography`, `# Components and Rules`.
2. **`## Purpose`** — two to three paragraphs. The first paragraph names what the framework does and where it sits in the System category (which Verbal + Visual frameworks it recruits per the briefing's recruitment notes; which downstream System frameworks consume from it; for `token-architecture`, that it runs first within System and establishes the substrate all downstream System tokens conform to). The second and optional third paragraph name the intellectual lineage — the primary authors, their key works, what each contributes to this framework's method. Honour the prose-over-lists convention: flowing sentences, no bulleted internal lists.
3. **`## Coverage map`** — three to five bulleted entries. Each entry is `` - `{lens-id}` — {one-line description} ``. The lens-id is kebab-case and stable (bcf-4-2 will key its `coverage_lenses` array against your lens ids verbatim; drift forces a Layer 2 override downstream). The one-line description names what the lens captures inside this framework. **For `spacing-shape-motion`, the Coverage map MUST carry three lenses split as `spacing-scale`, `shape-radius`, `motion-easing-and-duration`** (the load-bearing three-lens Gotcha).
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance. Where the framework opens depth easily; where friction emerges; which sibling Verbal + Visual frameworks it recruits during a workshop (per the briefing's recruitment notes); which visual-artefact embedding affordances apply at session-close (per the briefing's embedding affordances). **For all six System frameworks, the Facilitator notes paragraph must name the structured-form-fill bias as a category-wide cue** — the workshop is closer to capturing token-decision values + rationale than open exploration; the runner deploys questions but expects concrete values + rationale rather than open reflection. For the four frameworks with specific Gotchas (token-architecture, colour-system, spacing-shape-motion, components-and-rules), the Facilitator notes paragraph names the Gotcha framing explicitly. Prose, not lists.
5. **`## Primary sources`** — bulleted citation list. Each bullet is `- {Author(s)} — "{Work title}" ({Year}, {publisher or URL}). {Optional one-sentence note}`. Avoid generic attribution.

### Per-framework subtleties (load-bearing — verbatim from briefing's Anchor Facts)

Four of the six frameworks carry per-framework subtleties that must land in the corresponding Facilitator notes paragraph. The Anchor Facts section of `generator/context-references.md` carries the verbatim Gotcha quotes; do not paraphrase the canonical framings.

**`token-architecture` runs first within System.** The framework establishes the substrate every downstream System framework's tokens conform to (naming grammar + tier model + lifecycle). The Facilitator notes paragraph names the runs-first-within-System discipline, names the orchestrator's default-ordering reliance on this position, and names the Curtis EightShapes + W3C DTCG v1 alignment as the discipline's substrate. The Coverage map should carry lenses for naming-grammar, tier-model, and lifecycle as separate dimensions.

**`colour-system` Material 3 algorithmic role generation + shorter corpus.** The framework uses Material 3's algorithmic role generation from seed colour (~26 roles derived from one seed). The Facilitator notes paragraph names the algorithmic-generation-from-seed discipline (the ~26 roles are derived, not authored question-by-question), names the four decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions), names that bcf-4-2 will author a structurally smaller corpus for this framework (~4 questions — not 5–8 like standard frameworks), and names the IBM Carbon expression-axis (productive↔expressive) as the second derivation surface alongside Material 3's roles.

**`spacing-shape-motion` three-lens combined framework.** The framework combines three distinct token categories. The Coverage map MUST carry three lenses corresponding to the three token categories — `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The Facilitator notes paragraph names that the three lenses are independent surfaces (not every session touches all three), names the Atlassian/Polaris cluster-vs-layout discipline for the spacing-scale lens, and names the cross-check against sensorial-coherence's motion-register for the motion-easing-and-duration lens.

**`components-and-rules` largest structured-data deliverable + smaller corpus.** The framework produces the largest structured-data deliverable in the System category (per-component metadata + brandWeight tagging + do/don't structured JSON). The Facilitator notes paragraph names the brandWeight tagging vocabulary (`substrate` / `functional` / `expressive`), names the do/don't structured-JSON shape of the deliverable, names that the bulk of the per-component metadata is generated at session-close from prior outputs (Verbal do-dont-pairs, Visual distilled-principles, all System tokens) rather than authored question-by-question, and names that bcf-4-2 will author a structurally smaller corpus for this framework (~3–4 questions).

### System-category structured-form-fill bias (load-bearing — category-wide cue)

The spec names System workshops as "structured workshop (form-fill bias) rather than fully open dialogue". Each of the six Facilitator notes paragraphs must name the form-fill bias as a category-wide cue — the workshop is closer to capturing token-decision values + rationale than open exploration. The phrasing can adapt per framework but the cue must be present in all six files. The runner's facilitation behaviour adapts via the framework definition's Facilitator notes, not via category-conditional branching in the runner body.

### Visual-artefact embedding affordances (load-bearing — System category embedding is heavy)

The System category template names visual-artefact embedding as a first-class feature of System sessions, with a heavier emphasis on tables than the Visual category. The Facilitator notes paragraph for each framework names the embedding affordances appropriate to that framework's session-close artefacts. The briefing's Surface 2 enumerates per-framework affordances; use those as the canonical pairing.

### Sibling Verbal + Visual framework recruitment (load-bearing — System consumes Verbal + Visual)

The System category consumes both Verbal and Visual category outputs. The Facilitator notes paragraph for each framework names which sibling Verbal + Visual framework(s) the framework recruits during a workshop. The briefing's Surface 2 enumerates per-framework recruitment; use those as the canonical pairing. `token-architecture` does not recruit specific upstream frameworks at session-time (it establishes the substrate) but consumes the discovery framework's three-words and brand-architecture context implicitly to inform the namespace slot in the naming grammar.

### Primary-sources citation discipline

Each framework's Primary sources block names specific authors and specific works. Generic attribution ("various authors", "the standard literature", "various design-system practitioners") is a Medium finding at evaluation. The Anchor Facts section of `generator/context-references.md` enumerates the load-bearing citation pins per framework; cross-reference `research-summary.md`'s design-system section for additional sources, URLs, and methodological notes.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array in the global tasks index is **empty** (`[]`). No lessons are prescribed for this task.

In your handoff's "Lessons applied" section, state explicitly that the `lessons` array is empty. Do NOT open with "No lessons were prescribed" — the canonical phrasing is to state the array is empty explicitly per the enumeration discipline in the handoff template.

The cross-source-schema-parity discipline (weight 5) is downstream of your work — bcf-4-2 will key its `coverage_lenses[]` arrays against your Coverage map lens ids. Choose lens ids that are stable kebab-case slugs capturing genuine method dimensions, not surface labels, so the downstream parity contract has clean anchors. The `spacing-shape-motion` three-lens split is the most critical anchor — bcf-4-2's corpus will distribute its questions across the three lenses, so the slugs `spacing-scale`, `shape-radius`, `motion-easing-and-duration` must be present verbatim in the Coverage map.

## Step 6 — Style and Self-Containment

- Honour the prose-over-lists convention. Purpose and Facilitator notes are prose paragraphs, not bulleted lists. Coverage map and Primary sources are intrinsically enumerable — bulleted lists are correct there.
- Each deliverable is self-contained. A future reader (the brand-framework runner reading the definition at runtime, the init route copying into `.context/brand/frameworks/`, the user opening the file standalone) needs no external context to understand the framework's purpose and method.
- Each file targets roughly 25 to 60 lines. Discovery's framework definitions land around 25 to 30 lines; brand definitions may run slightly longer due to citation richness and the Facilitator notes paragraph carrying the per-framework subtleties + embedding affordances + sibling recruitment + structured-form-fill cue. `components-and-rules` may sit at the upper end of the range due to the brandWeight vocabulary discussion (substrate / functional / expressive); a file over 70 lines is likely scope drift.
- After writing, re-read each file end-to-end. Confirm the H1 spells the framework's Title Case name, the Coverage map's lens-id slugs are kebab-case and stable (and that `spacing-shape-motion` carries exactly three lenses split as the three token categories), and the Primary sources block carries author + work + year + publisher / URL per entry.

## Step 7 — Verify Before Handing Off

Run the following structural greps and `wc -l` checks against your deliverables. Confirm the expected counts.

1. File presence and lengths:
   ```
   ls .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   wc -l .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   All six files must exist. Each file should be 25 to 70 lines.

2. H1 per file (exactly one):
   ```
   rg -n '^# ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Each of the six new files contributes exactly one H1 hit (six hits total in the combined output).

3. Four-H2 spine per file (exactly four `##` hits per file: Purpose, Coverage map, Facilitator notes, Primary sources):
   ```
   rg -n '^## ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Each new file contributes four H2 hits. Total expected hits: 24. The four H2 headings per file must be: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources` (in that order).

4. Token-architecture runs-first framing (verbatim grep — load-bearing):
   ```
   rg -F -e 'runs first' -e 'naming grammar' -e 'tier model' -e 'lifecycle' .frameworks/brand/templates/frameworks/token-architecture.md
   ```
   At least one hit each for "naming grammar", "tier model", "lifecycle"; the "runs first" phrase or equivalent (e.g., "first within System", "ordering surfaces token-architecture first") must appear. Missing the runs-first discipline is a Critical finding.

5. Colour-system Material-3-algorithmic + shorter-corpus framing (verbatim grep — load-bearing):
   ```
   rg -F -e 'Material 3' -e 'algorithmic' -e 'role' -e 'seed' .frameworks/brand/templates/frameworks/colour-system.md
   ```
   At least one hit each for "Material 3", "algorithmic" (or equivalent referring to derivation/generation), "role" (referring to the ~26 Material 3 roles), and "seed". The Facilitator notes paragraph must name the algorithmic-generation-from-seed discipline and the smaller-corpus shape (bcf-4-2 will author ~4 questions for this framework).

6. Spacing-shape-motion three-lens split (verbatim grep — load-bearing):
   ```
   rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
   ```
   All three lens-id slugs must appear in the file (most importantly in the Coverage map; reinforcement mentions in the Facilitator notes paragraph are fine). Missing any of the three is a Critical finding (the three-lens split is the framework's load-bearing structural shape; drift here breaks bcf-4-2's per-lens question distribution).

7. Components-and-rules brandWeight + largest-deliverable framing (verbatim grep — load-bearing):
   ```
   rg -F -e 'brandWeight' -e 'substrate' -e 'functional' -e 'expressive' .frameworks/brand/templates/frameworks/components-and-rules.md
   rg -F -e 'do/don' -e 'JSON' -e 'generated at session-close' -e 'session close' -e 'session-close' .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   First grep: all four strings expected (brandWeight + the three tag values). Second grep: at least one hit confirming the do/don't structured-JSON deliverable shape AND at least one hit confirming the bulk-generated-at-session-close framing. Missing brandWeight or any of the three tag values is a Critical finding. Missing the session-close-generation framing is a Medium finding (the framing distinguishes this framework's deliverable shape from authored-by-question).

8. Structured-form-fill bias mention sweep (each of the six System framework definitions' Facilitator notes paragraphs names the form-fill bias):
   ```
   rg -F -e 'form-fill' -e 'form fill' -e 'structured workshop' -e 'fill in' -e 'capture' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   At least one hit per file (six minimum across the combined output). The form-fill bias cue should be named in every System framework definition. The phrasing can adapt ("form-fill", "structured token-decision capture", "fill in this token category's values + rationale") but the cue must be present.

9. Coverage-map lens count per file (count `^- ` bullets within each Coverage map section; target 3–5 per file; `spacing-shape-motion` carries exactly 3):
   ```
   rg -n '^- ' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
   ```
   Manually verify the bullet count under each file's `## Coverage map` heading. Each System framework should have 3 to 5 Coverage map bullets, with `spacing-shape-motion` carrying exactly 3 (the three-lens split).

10. Primary-sources citation density:
    ```
    rg -n -B0 -A20 '^## Primary sources' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
    ```
    Re-read each Primary sources block. Each cites at least two named author + work + year entries (or named sources with URLs for sources that are agency / corpus-level practice rather than single-author works — e.g., Material Design 3, IBM Carbon, Atlassian Design System, Shopify Polaris, W3C DTCG, shadcn registry, Zeroheight).

11. Anti-pattern grep — generic attribution is a Medium finding:
    ```
    rg -F -e 'various authors' -e 'the standard literature' -e 'various design-system practitioners' -e 'various practitioners' .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/colour-system.md .frameworks/brand/templates/frameworks/typography-system.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/imagery-iconography.md .frameworks/brand/templates/frameworks/components-and-rules.md
    ```
    Zero hits expected. Any hit is a Medium finding.

12. Framework-id slug match against the System category template (load-bearing reverse-reference check):
    ```
    rg -F 'token-architecture' .frameworks/brand/templates/categories/system.md
    rg -F 'colour-system' .frameworks/brand/templates/categories/system.md
    rg -F 'typography-system' .frameworks/brand/templates/categories/system.md
    rg -F 'spacing-shape-motion' .frameworks/brand/templates/categories/system.md
    rg -F 'imagery-iconography' .frameworks/brand/templates/categories/system.md
    rg -F 'components-and-rules' .frameworks/brand/templates/categories/system.md
    ```
    Each grep must return at least one hit in the predecessor. A deliverable slug that has no matching id in the predecessor's Default ordering is a Critical finding.

13. Predecessor-artefact existence:
    ```
    ls .frameworks/brand/templates/categories/system.md .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/three-word-brief.md
    ls .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/aaker-visual-bridge.md .frameworks/brand/templates/frameworks/distilled-principles.md
    ```
    All seven reference files must exist (predecessor + three discovery references + three Verbal/Visual precedents).

14. Scope containment:
    ```
    git status
    ```
    The only modified/new files must be the six declared deliverables and task-folder bookkeeping (handoffs, process reflections). Source code files (`.ts`, `.tsx`, `.php`) must NOT appear. The eighteen prior brand framework definitions from bcf-2-1 and bcf-3-1 (under `.frameworks/brand/templates/frameworks/`) must remain untouched — `git diff` of any of those files is a Critical finding. The three category templates (under `.frameworks/brand/templates/categories/`) must remain untouched.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the six System deliverable files, the structural shape per file, the four per-framework Gotcha framings (token-architecture runs-first, colour-system Material-3-algorithmic + ~4 questions, spacing-shape-motion three-lens combined, components-and-rules largest-deliverable + ~3–4 questions), the structured-form-fill bias cue landed in all six Facilitator notes paragraphs, and the per-framework sibling Verbal + Visual recruitment + visual-artefact embedding affordances landed in Facilitator notes.
2. **Files changed** — six entries, one per deliverable (all new). Confirm no modifications to the eighteen prior brand framework definitions (bcf-2-1 nine Verbal + bcf-3-1 nine Visual) or bcf-1-2's three category templates.
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any framework's Coverage map ran fewer than three lenses or more than five, document why (especially if `spacing-shape-motion` deviates from the three-lens split — the briefing's Anchor Facts name three lenses verbatim); if any Gotcha framing required adapting (e.g., the canonical runs-first framing did not fit the token-architecture file's prose register), document the adaptation.
4. **Lessons applied** — state explicitly that the `lessons` array in `tasks/index.yaml` for this task is empty. Do not paraphrase as "no lessons were prescribed" — name the empty-array state.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches, enumerate per file: AC9 partial closure (18/24 → 24/24 framework definitions authored for Verbal + Visual + System at Phase 4 close — full closure of the framework-definition surface across the entire spec); the System-6 enumeration matches the spec verbatim; the four per-framework Gotcha framings landed in Facilitator notes; the structured-form-fill bias cue landed in all six Facilitator notes paragraphs; the per-framework Coverage map lens ids are stable kebab-case slugs ready for bcf-4-2 to mirror (especially the `spacing-shape-motion` three-lens split — `spacing-scale`, `shape-radius`, `motion-easing-and-duration`); the visual-artefact embedding affordances and sibling Verbal + Visual recruitments are named per framework. Pre-publish: run `rg -c` for the numeric claims (six files, four H2 sections per file = 24 total) and confirm.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate, briefing-vs-live divergence if any surfaced (live-files-win override invocation). Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the six named deliverables. The category templates (bcf-1-2) and the init SKILL (bcf-1-3) are Phase 1 work and must not be edited. The nine Verbal framework definitions and nine Verbal question corpora (Phase 2; bcf-2-1 and bcf-2-2) must remain untouched. The nine Visual framework definitions and nine Visual question corpora (Phase 3; bcf-3-1 and bcf-3-2) must remain untouched. The System question corpora (bcf-4-2; the immediate successor task) are out of scope.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
