# Generator Prompt — bcf-2-1: Author 9 Verbal framework definition files

You are a generator authoring nine framework definition files for the Verbal category of the brand framework. Each file is a reference document naming a single framework's purpose, intellectual lineage, coverage lenses, facilitator guidance, and primary sources. The files feed two consumers downstream: the `init` route copies them into `.context/brand/frameworks/` at scaffold time (via the second of three recursive copy operations bcf-1-3 documented), and the brand orchestrator + per-framework runner (Phase 5) read the definitions at runtime to surface coverage maps and recruit sibling frameworks.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Verbal 9). If the Read tool refuses the whole file due to the 25,000-token limit, fall back to `rg`-scoped reads for the Verbal-9 enumeration.
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 2 / bcf-2-1 section for the per-file deliverable list and the five-section structural shape.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — Verbal-identity research section names primary authors and works per framework.
- `.frameworks/discovery/templates/frameworks/ikigai.md`, `storybrand.md`, `three-word-brief.md` — canonical framework-definition shape references. Read all three end-to-end; they together fix the five-section spine, the Coverage map bulleted-list shape, and the citation density expected in Primary sources.
- `.frameworks/brand/templates/categories/verbal.md` — predecessor file. Its Default ordering paragraph is the canonical framework-id sequence.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-1-2` authored `.frameworks/brand/templates/categories/verbal.md`. Read it directly:

```
ls .frameworks/brand/templates/categories/verbal.md
```

If the file is missing, the predecessor handoff is the authoritative source. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

The Verbal category template's Default ordering paragraph names the nine framework ids in their default sequence. Each of your deliverables uses one of those ids as its file slug. If the predecessor file's id sequence differs from this prompt's enumeration, the predecessor wins; reflect the predecessor's slug in the deliverable and flag the divergence in your handoff.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/frameworks/
```

The directory was created by bcf-1-1. If it is missing, document the recovery in your handoff's Deviations section before creating it.

## Step 3 — Deliverables

Write nine new files. The slug for each file must match the framework id from the Verbal category template's Default ordering paragraph (and from the spec's Requirements enumeration):

1. `.frameworks/brand/templates/frameworks/brand-architecture.md`
2. `.frameworks/brand/templates/frameworks/naming.md`
3. `.frameworks/brand/templates/frameworks/aaker-dimensions.md`
4. `.frameworks/brand/templates/frameworks/archetype-expression.md`
5. `.frameworks/brand/templates/frameworks/voice-system.md`
6. `.frameworks/brand/templates/frameworks/terminology-bank.md`
7. `.frameworks/brand/templates/frameworks/do-dont-pairs.md`
8. `.frameworks/brand/templates/frameworks/messaging-hierarchy.md`
9. `.frameworks/brand/templates/frameworks/ai-voice.md`

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure (per deliverable)

### Common shape

Each of the nine files has exactly five structural elements:

1. **H1** — the framework name in Title Case. Examples: `# Brand Architecture`, `# AI Voice`, `# Do/Don't Pairs`. Slash-separated identifiers in the H1 are acceptable where the slug uses a hyphen-substitute (`Do/Don't Pairs` for `do-dont-pairs`).
2. **`## Purpose`** — two to three paragraphs. The first paragraph names what the framework does and where it sits in the brand-creation process (what it consumes from earlier Verbal frameworks, what downstream frameworks consume from it). The second and optional third paragraph name the intellectual lineage — the primary authors, their key works, what each contributes to this framework's method. Honour the prose-over-lists convention: flowing sentences, no bulleted internal lists.
3. **`## Coverage map`** — three to five bulleted entries. Each entry is `` - `{lens-id}` — {one-line description} ``. The lens-id is kebab-case and stable (bcf-2-2 will key its `coverage_lenses` array against your lens ids verbatim; drift forces a Layer 2 override downstream). The one-line description names what the lens captures inside this framework.
4. **`## Facilitator notes`** — one to two paragraphs of practical guidance. Where the framework opens depth easily; where friction emerges; what sibling frameworks it recruits during a workshop. Prose, not lists.
5. **`## Primary sources`** — bulleted citation list. Each bullet is `- {Author(s)} — "{Work title}" ({Year}, {publisher or URL}). {Optional one-sentence note}`. Avoid generic attribution.

### Voice-system five-lens consolidation (load-bearing)

The `voice-system` framework consolidates Podmajersky's Voice Chart + NN/G voice spectra + tone-by-context map into one framework. Use these five lens ids verbatim in `voice-system.md`'s Coverage map:

- `concepts-vocabulary` — the conceptual register and word choice; what concepts the brand foregrounds and what vocabulary range it uses
- `verbosity-rhythm` — sentence-length tendencies, line-by-line rhythm, paragraph density
- `grammar-punctuation` — sentence shape, punctuation conventions, capitalisation rules
- `spectra-positions` — % positions on the NN/G four spectra (funny↔serious, formal↔casual, respectful↔irreverent, enthusiastic↔matter-of-fact)
- `context-tone-map` — per-channel tone overlay (e.g., onboarding vs error vs marketing)

Do not invent alternative lens ids. Bcf-2-2's question corpus indexes against these five strings exactly.

### Ai-voice smaller scope (load-bearing)

`ai-voice` is more output-driven than question-driven. Its Coverage map carries three lenses (target):

- `persona-definition` — the YAML voice persona schema that downstream AI prompts consume
- `content-type-coverage` — the content-type prompt library (hero headline, button copy, error message, onboarding, etc.) and the eval-case set per type
- `eval-case-design` — on-brand/off-brand expected outputs as eval fixtures

The Facilitator notes paragraph must explicitly call out the output-driven framing: ai-voice's deliverable mass lives in the brand-framework runner's session-close generated artefacts (Phase 5 work, bcf-5-2), not in the conversation. The question corpus is intentionally small.

### Primary-sources citation discipline

Each framework's Primary sources block names specific authors and specific works. Generic attribution ("various brand strategists", "the standard literature") is a Medium finding at evaluation. The Anchor Facts section of `generator/context-references.md` enumerates the load-bearing citation pins per framework; cross-reference `research-summary.md`'s verbal-identity section for additional sources, URLs, and methodological notes.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array in the global tasks index is **empty** (`[]`). No lessons are prescribed for this task.

In your handoff's "Lessons applied" section, state explicitly that the `lessons` array is empty. Do NOT open with "No lessons were prescribed" — the canonical phrasing is to state the array is empty explicitly per the enumeration discipline in the handoff template.

## Step 6 — Style and Self-Containment

- Honour the prose-over-lists convention. Purpose and Facilitator notes are prose paragraphs, not bulleted lists. Coverage map and Primary sources are intrinsically enumerable — bulleted lists are correct there.
- Each deliverable is self-contained. A future reader (the brand-framework runner reading the definition at runtime, the init route copying into `.context/brand/frameworks/`, the user opening the file standalone) needs no external context to understand the framework's purpose and method.
- Each file targets roughly 25 to 60 lines. Discovery's framework definitions land around 25 to 30 lines; brand definitions may run slightly longer due to citation richness.
- After writing, re-read each file end-to-end. Confirm the H1 spells the framework's Title Case name, the Coverage map's lens-id slugs are kebab-case and stable, and the Primary sources block carries author + work + year + publisher / URL per entry.

## Step 7 — Verify Before Handing Off

Run the following structural greps and `wc -l` checks against your deliverables. Confirm the expected counts.

1. File presence and lengths:
   ```
   ls .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/naming.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/archetype-expression.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/terminology-bank.md .frameworks/brand/templates/frameworks/do-dont-pairs.md .frameworks/brand/templates/frameworks/messaging-hierarchy.md .frameworks/brand/templates/frameworks/ai-voice.md
   wc -l .frameworks/brand/templates/frameworks/*.md
   ```
   All nine files must exist. Each file should be 25 to 60 lines.

2. H1 per file (exactly one):
   ```
   rg -n '^# ' .frameworks/brand/templates/frameworks/*.md
   ```
   Each of the nine files contributes exactly one H1 hit (nine hits total in the combined output).

3. Five-section H2 spine per file (exactly four `##` hits per file: Purpose, Coverage map, Facilitator notes, Primary sources):
   ```
   rg -n '^## ' .frameworks/brand/templates/frameworks/*.md
   ```
   Each file contributes four H2 hits. Total expected hits: 36. The four H2 headings per file must be: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources` (in that order).

4. Voice-system five-lens consolidation (verbatim grep — absence is a finding):
   ```
   rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md
   rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md
   rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md
   rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md
   rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md
   ```
   Each grep must return at least one hit.

5. Coverage-map lens count per file (count `^- ` bullets within each Coverage map section; target 3–5 per file, with ai-voice at 3):
   ```
   rg -n '^- ' .frameworks/brand/templates/frameworks/*.md
   ```
   Manually verify the bullet count under each file's `## Coverage map` heading. ai-voice.md should have exactly three Coverage map bullets; voice-system.md should have exactly five; the remaining seven should each have three to five.

6. Primary-sources citation density (each file should have at least two `- ` bullets under Primary sources naming author + work + year):
   ```
   rg -n -B0 -A20 '^## Primary sources' .frameworks/brand/templates/frameworks/*.md
   ```
   Re-read each Primary sources block. Each cites at least two named author(s) + work + year entries (ai-voice is an exception — its emerging-practice nature means it may cite URLs without traditional author-work-year, but at least two named sources must appear).

7. Predecessor-artefact existence:
   ```
   ls .frameworks/brand/templates/categories/verbal.md .frameworks/discovery/templates/frameworks/ikigai.md
   ```
   Both files must exist (predecessor + pattern reference).

8. Scope containment:
   ```
   git status
   ```
   The only modified/new files must be the nine declared deliverables and task-folder bookkeeping (handoffs, process reflections). Source code files (`.ts`, `.tsx`, `.php`) must NOT appear.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the nine deliverable files, the structural shape per file, voice-system's five-lens consolidation, and ai-voice's three-lens output-driven shape.
2. **Files changed** — nine entries, one per deliverable (all new).
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any framework's Coverage map ran fewer than three lenses or more than five (other than the codified exceptions: voice-system at five, ai-voice at three), document why.
4. **Lessons applied** — state explicitly that the `lessons` array in `tasks/index.yaml` for this task is empty. Do not paraphrase as "no lessons were prescribed" — name the empty-array state.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches, enumerate per file: AC9 partial closure (9/24 framework definitions authored for Verbal at Phase 2 close); the Verbal-9 enumeration matches the spec verbatim; voice-system's five-lens consolidation realised; ai-voice's three-lens output-driven shape realised. Pre-publish: run `rg -c` for the numeric claims (nine files, four H2 sections per file = 36 total) and confirm.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate, spec.md token-limit fallback if it surfaced. Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the nine named deliverables. The category templates and the init SKILL are Phase 1 work and must not be edited. The question corpora (bcf-2-2) and the Visual / System framework definitions (Phases 3 and 4) are out of scope.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
