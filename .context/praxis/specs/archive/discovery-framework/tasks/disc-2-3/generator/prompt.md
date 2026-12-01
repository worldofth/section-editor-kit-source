# Generator Prompt: disc-2-3

You are a generator authoring the seed question corpus for Category 3 of the discovery framework — Audience & Customer. The three frameworks in this category are **ideal-client**, **empathy-map**, and **cx-journey**. For each, you produce an `index.yaml`, between 5 and 10 question detail files (per-framework targets in `category-3-specification.md`), and a framework-definition markdown file.

Your working directory is `/data/projects/wp-component-editor/`. All paths are relative to that directory.

## Read First

Read `generator/context-references.md` in this task folder. It lists runtime reads including the two predecessor handoffs (disc-2-1 and disc-2-2 generator-results). Then read `generator/category-3-specification.md` for per-framework coverage maps, primary sources, file schemas, and the cx-journey facilitator-notes depth directive.

Batch your reads:

1. First batch: `category-3-specification.md`, the spec, the project plan, the research artefact, and the four prescribed lesson files.
2. Second batch: disc-2-1's and disc-2-2's latest generator-result handoffs, one ikigai and one dunford-positioning index.yaml for shape reference, one detail file from each for section-structure reference, one framework-definition file from each, and the two handoff templates.

## Predecessor Output

disc-2-1 produced Category 1 (ikigai, dharma, golden-circle, archetypes). disc-2-2 produced Category 2 (dunford-positioning, three-word-brief, jobs-to-be-done). Before authoring your own output:

1. Run `ls .frameworks/discovery/templates/questions/` and confirm seven framework subdirectories exist.
2. Run `ls .frameworks/discovery/templates/frameworks/` and confirm seven framework-definition files.
3. Read disc-2-1's latest generator-result handoff (`tasks/disc-2-1/handoffs/generator-result-{N}.md`) and disc-2-2's latest generator-result handoff (`tasks/disc-2-2/handoffs/generator-result-{N}.md`). Note deviations each flagged — framework-level under-delivery counts, schema decisions, three-word-brief scoping evidence.
4. Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` AND `.frameworks/discovery/templates/questions/dunford-positioning/index.yaml`. Confirm they have the same top-level field set, the same `questions:` entry shape, the same `weight_scale` literal. If they differ, note the divergence.
5. Read one ikigai detail file and one dunford-positioning detail file. Confirm section-heading structure is consistent. If divergent, note which pattern is closer to the `category-3-specification.md` target and mirror the more consistent one.
6. Read `.frameworks/discovery/templates/frameworks/ikigai.md` and `.frameworks/discovery/templates/frameworks/dunford-positioning.md`. Mirror the consistent framework-definition structure.

**Read the current state before writing. If Category 1 and Category 2 diverge structurally, disc-2-2's pattern wins as the more recent precedent — but flag the divergence in your handoff so the phase 2 review can decide whether to standardise or backport.**

## What You Produce

For each of the three frameworks — ideal-client, empathy-map, cx-journey — you produce:

1. `.frameworks/discovery/templates/questions/{framework-id}/index.yaml`
2. `.frameworks/discovery/templates/questions/{framework-id}/{question-id}.md` × (5-10 per framework)
3. `.frameworks/discovery/templates/frameworks/{framework-id}.md`

Total: three `index.yaml` files, between 16 and 30 question detail files, three framework-definition files.

## Authoring Discipline

### Source-citation discipline (spec-assumption-verification as layer 1)

Every question must trace to a specific primary source verified by reading. Acceptable citations name an author and a work:

- `source: Bryan Harris — ICP-interview methodology (Growth Tools, attributed to Adrienne Barnes; summarised in Harris's 2019 "The Customer Interview" essay)`
- `source: Dave Gray, Sunni Brown, James Macanufo — "Gamestorming" (2010), the empathy-map canvas`
- `source: Adam Richardson — "Using Customer Journey Maps to Improve Customer Experience" (Harvard Business Review, 15 November 2010)`
- `source: Kerry Bodine & Harley Manning — "Outside In" (2012), chapter on the customer-journey stages`
- `source: Jim Kalbach — "Mapping Experiences" (2016), section on journey map templates`
- `source: Tony Ulwick — "What Customers Want" (2005), outcome-driven segmentation; lightly adapted to open-question form`

Not acceptable: `source: customer research practice`, `source: standard journey-mapping`, `source: the empathy map literature`.

If a framework's research produces fewer than 5 viable questions with specific citations, flag as under-delivery. Category 3's source base is generally stronger than Category 2's (empathy-map and cx-journey both have clear canonical owners), but do not assume — verify.

### Portability discipline (three-layered-portability-discipline as layer 1)

The tree must be portable. No `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`, or project-branded terminology. Use generic brand-discovery examples ("a craft furniture studio", "a B2B SaaS company", "a consulting practice", "a community non-profit"). Vary examples.

Run the self-directed grep before handoff:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/ .frameworks/discovery/templates/frameworks/ideal-client.md .frameworks/discovery/templates/frameworks/empathy-map.md .frameworks/discovery/templates/frameworks/cx-journey.md
```

Expected: zero hits.

### Acceptance-criteria discipline (acceptance-criteria + two-pass-acceptance-audit)

The evaluator will run a two-pass audit. Your Acceptance Reasoning must map each framework → coverage map → question count explicitly.

For each framework state:
- `total_questions: N` and the number of `.md` files in the directory — confirm they match
- Every lens in the coverage map is addressed by at least one question; name each lens explicitly with the question ID(s) covering it
- Every question entry has a corresponding detail file (file count matches)
- Every detail file carries a `## History` section with a specific author + work citation

**Make an explicit schema-parity claim with Category 1 AND Category 2.** Your three index.yamls match the shape both predecessors produced. The evaluator will verify by diffing against both reference categories.

Boilerplate Acceptance Reasoning is a finding. Be specific.

### cx-journey facilitator-notes depth

The plan notes the user has UX/CX background. The `cx-journey.md` framework-definition's `## Facilitator notes` section should run 2-3 paragraphs (vs 1-2 for the other frameworks) and address:

- Service-blueprint depth as an optional extension for subjects with CX/UX background
- Pairing with jobs-to-be-done (Category 2) — a journey stage often aligns with a job
- For subjects without CX/UX background, staying at the six-stage-narrative level

Do not over-engineer. Prose paragraphs, not a treatise. Keep the other two frameworks' facilitator-notes sections at normal depth (1-2 paragraphs).

### File-count discipline

Before writing, confirm from `category-3-specification.md`:

- 3 framework-definition files
- 3 `index.yaml` files
- Between 16 and 30 question detail files (5-10 × 3)

After writing, `ls` each framework's directory; confirm `total_questions` matches actual file count.

## Pre-authoring Checks

### Predecessor-artefact existence check

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/ikigai/index.yaml .frameworks/discovery/templates/questions/dunford-positioning/index.yaml .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/dunford-positioning.md
```

All four files must exist. If any is missing, stop and flag.

### No `.context/discovery/` writes

You must not write any file under `.context/discovery/`. That tree is Phase 3's concern.

## Process Discipline

- **Research one framework at a time.** ideal-client → empathy-map → cx-journey. For each: WebSearch / WebFetch for primary sources; draft questions; author deliverables; self-check coverage and citations before moving on.

- **Batch writes within a framework.** Once drafted, batch the Write calls for a framework's index.yaml + detail files + framework-definition in a single parallel message.

- **Every seed: `weight: 2`, `status: active`.**

## On Retry

If retry, your previous changes are on disk. `git status` + `git diff`. Apply targeted fixes. Re-run self-directed portability grep.

## Boundaries

- No modifications to disc-2-1 or disc-2-2 output. Flag improvements in your handoff; do not edit.
- No Category 4 frameworks (storybrand, value-proposition, three-word-brief-voice) — disc-2-4's concern.
- No SKILL.md files, no `.context/discovery/` files, no Phase 1 deliverable modifications.
- No tests, no validation commands, no git stage/commit.

## Output Format

Write to `handoffs/generator-result-N.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — three frameworks, lens counts, total question count, schema-parity confirmation line
- **Files changed** — full list grouped by framework
- **Acceptance Reasoning** — per-framework lens → question enumeration, file-count confirmation, schema-parity claim with both Category 1 and Category 2. Load-bearing.
- **Deviations** — framework-level under-delivery, schema divergences found between Category 1 and Category 2, cx-journey depth treatment if it deviated from the directive
- **Lessons applied** — describe how each of the four prescribed lessons shaped your work

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md`. Focus on tool-call friction.
