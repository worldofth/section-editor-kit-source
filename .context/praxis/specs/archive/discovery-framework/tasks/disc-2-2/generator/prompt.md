# Generator Prompt: disc-2-2

You are a generator authoring the seed question corpus for Category 2 of the discovery framework — Positioning & Differentiation. The three frameworks in this category are **dunford-positioning**, **three-word-brief**, and **jobs-to-be-done**. For each, you produce an `index.yaml`, between 4 and 10 question detail files (per-framework targets are in `category-2-specification.md`), and a framework-definition markdown file.

Your working directory is `/data/projects/wp-component-editor/`. All paths below are relative to that directory.

## Read First

Read `generator/context-references.md` in this task folder. It lists runtime reads and flags the critical **predecessor-handoff read** (disc-2-1's latest generator-result) that determines the shape your output must match. Then read `generator/category-2-specification.md` for per-framework coverage maps, primary source citations, file schemas, and the three-word-brief-vs-three-word-brief-voice scoping note.

Batch your reads:

1. First batch: `category-2-specification.md`, the spec, the project plan, the research artefact, and the four prescribed lesson files.
2. Second batch: `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-{latest}.md` (the predecessor handoff), `.frameworks/discovery/templates/questions/ikigai/index.yaml` and one ikigai detail file (shape reference), `.frameworks/discovery/templates/frameworks/ikigai.md` (framework-definition shape reference), and the two handoff templates (`.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`).

Batching the predecessor reads with the shape-reference reads avoids a late discovery round.

## Predecessor Output

disc-2-1 produced the Category 1 seed corpus (ikigai, dharma, golden-circle, archetypes) at `.frameworks/discovery/templates/questions/{framework-id}/` (index.yaml + 5-10 detail files per framework) and `.frameworks/discovery/templates/frameworks/{framework-id}.md`. Before authoring your own output:

1. Run `ls .frameworks/discovery/templates/questions/` and confirm the four Category 1 subdirectories exist.
2. Run `ls .frameworks/discovery/templates/frameworks/` and confirm the four Category 1 framework-definition files exist.
3. Read disc-2-1's latest generator-result handoff at `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-{N}.md` (the highest-numbered iteration). Note any deviations disc-2-1 flagged — for example, if ikigai landed at 5 questions rather than 7 because Mogi's pillars did not yield more, that is reality, not a flaw. If disc-2-1 removed the `.gitkeep` sentinel from `.frameworks/discovery/templates/`, note whether you need to recreate `.gitkeep` in the new subdirectories you create (the guidance: do not — the `.gitkeep` was for the originally-empty directory; new subdirectories with real files do not need one).
4. Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` — this is the canonical index shape you mirror. Your three category-2 index files must match the structure (top-level fields, questions-array shape, field-name spellings, capitalisation). If you are tempted to vary the schema in any way, stop — consistency across categories is more valuable than per-category refinement, and schema divergence compromises the init route's copy step (Phase 3) and the session loader (Phase 4).
5. Read one ikigai question detail file — canonical section-heading structure (`## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`). Mirror.
6. Read `.frameworks/discovery/templates/frameworks/ikigai.md` — canonical framework-definition structure. Mirror.

**Read the current state of these files before making changes — do not assume the ideal shape from specification; mirror what disc-2-1 actually produced.** If disc-2-1's actual output contradicts `category-2-specification.md` in any structural way, the actual output wins for schema shape. Flag the contradiction in your handoff.

## What You Produce

For each of the three frameworks — dunford-positioning, three-word-brief, jobs-to-be-done — you produce:

1. `.frameworks/discovery/templates/questions/{framework-id}/index.yaml`
2. `.frameworks/discovery/templates/questions/{framework-id}/{question-id}.md` × (4-10 per framework; per-framework targets in `category-2-specification.md`)
3. `.frameworks/discovery/templates/frameworks/{framework-id}.md`

Total: three `index.yaml` files, between 15 and 30 question detail files, and three framework-definition files. Count from the filesystem-layout list in `category-2-specification.md`; do not trust headings.

## Authoring Discipline

### Source-citation discipline (spec-assumption-verification as layer 1)

Every question must trace to a specific primary source that you verified by reading, not by recalling. Use WebSearch and WebFetch to locate and read the canonical sources named in `category-2-specification.md`. When drafting a question, cite the specific author and work whose text shaped it.

Acceptable: `source: April Dunford — "Obviously Awesome" (2019), Chapter 2 on the five positioning components`

Acceptable: `source: Clayton Christensen, Taddy Hall, Karen Dillon, David Duncan — "Competing Against Luck" (2016), Chapter 4 on jobs-narrative`

Acceptable: `source: Marty Neumeier — "Zag" (2006), the positioning-word practice; lightly adapted from a closed question to open`

Not acceptable: `source: positioning literature` (no specific work)

Not acceptable: `source: Clayton Christensen` (no work named)

Not acceptable: `source: widely-used JTBD statement structure` (no author, no work)

**three-word-brief is the thinnest primary-source framework in the category.** If research produces fewer than 4 viable questions with specific citations, flag as under-delivery and record which sources you surveyed and why they did not yield more. Do not fabricate citations to hit a quota — under-delivery is visible in the count, fabrications are not, so under-delivery is the healthier failure mode.

### Portability discipline (three-layered-portability-discipline as layer 1)

The `.frameworks/discovery/templates/` tree must be portable across projects. No question, purpose, expectation, deployment hint, or facilitator note may reference `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`, the authoring project's domain, or project-branded terminology.

Use generic brand-discovery phrasing in examples ("a craft furniture studio", "a B2B SaaS company", "a consulting practice", "a community non-profit"). Vary examples across files — a reader should not infer a template bias toward any industry.

Run a self-directed grep before handoff:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Expected output: zero hits. Address any hits before handoff.

### Acceptance-criteria discipline (acceptance-criteria + two-pass-acceptance-audit)

Your deliverable is an enumerable contract. The evaluator will run a two-pass audit: pass 1 reads your handoff's Acceptance Reasoning section, pass 2 independently re-reads every file to verify the claims hold.

Your Acceptance Reasoning section must map each framework → coverage map → question count explicitly. For each framework include:

- `total_questions` count in its `index.yaml` and the number of `.md` files in its directory — state both numbers and confirm they match.
- Every lens in the framework's coverage map appears as the `lens:` field of at least one question. Name each lens explicitly and cite the question ID(s) addressing it. Missing lenses are findings.
- Every question entry in the `index.yaml` has a corresponding detail file (file count matches).
- Every question's detail file carries a `## History` section with a specific source citation. State this at the category level, not per-question, but in a way the evaluator can spot-check.
- **Schema-parity claim with Category 1**: state that the three category-2 `index.yaml` files match the shape of Category 1's `index.yaml` files (same top-level field set, same array-entry field set, same field-name spellings). The evaluator will verify this against an ikigai index.yaml.

A generic "all questions have sources and cover their lenses" is boilerplate and is a finding in itself. Be specific.

### File-count discipline

Before writing, confirm the count from `category-2-specification.md`:

- 3 framework-definition files (dunford-positioning, three-word-brief, jobs-to-be-done)
- 3 `index.yaml` files
- Between 15 and 30 question detail files (4-10 × 3)

After writing, run `ls` against each framework's directory and confirm the count matches the `total_questions` value in its `index.yaml`.

## Pre-authoring Checks

### Predecessor-artefact existence check

Before writing any file, confirm the predecessor directories exist and the Category 1 shape is readable:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/ikigai/index.yaml .frameworks/discovery/templates/frameworks/ikigai.md
```

If either file is missing, stop and flag — disc-2-1 has not completed successfully or has not run, and disc-2-2 cannot author parallel content without its shape precedent.

### No `.context/discovery/` writes

You must not write any file under `.context/discovery/`. That tree is Phase 3's (init route) concern.

## Process Discipline

- **Research one framework at a time.** Dunford-positioning → three-word-brief → jobs-to-be-done. For each: WebSearch for primary sources; Read (or WebFetch) what you find; draft questions; author the three deliverables; self-check coverage and citations before moving on.

- **three-word-brief is the risk.** Research it first if you want to know early whether it will under-deliver, or research it last after dunford-positioning and jobs-to-be-done have built your source-citation muscle memory. Either sequencing is acceptable; do not research it last under time pressure if you have a weak surface — better to catch the under-delivery with time to record the deviation well.

- **Parallel writes within a framework.** Once you have drafted question text, purpose, expectation, and history for a framework's questions, you can batch the Write calls (index.yaml + detail files + framework-definition) in a single parallel message. Each file's content is independent once drafted.

- **Do not over-specify weight or status.** Every seed question carries `weight: 2` and `status: active`. Variation comes later from retrospective-driven promotion.

## On Retry

If this is a retry, your previous attempt's changes are already on disk. Run `git status` and `git diff`. Apply targeted fixes to address evaluator findings; do not start from scratch. Re-run the self-directed portability grep after fixes.

## Boundaries

- You do not modify disc-2-1's output (Category 1 files under `questions/ikigai/`, `questions/dharma/`, `questions/golden-circle/`, `questions/archetypes/`, or the four framework-definition files). If you would improve something there, flag it in your handoff for the phase 2 review — do not edit.
- You do not author `three-word-brief-voice` (Category 4, deferred to disc-2-4's human-review gate).
- You do not create any SKILL.md files, files under `.context/discovery/`, or modify any Phase 1 deliverable.
- You do not run tests, validation commands, or git stage / commit.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-N.md` (use iteration number, starting at 1) following `.context/praxis/templates/handoff/generator-result.md`. Sections to populate:

- **What was implemented** — the three frameworks, their coverage-map lens counts, total question count across the category, and a one-line confirmation that the schema matches Category 1's shape
- **Files changed** — full list grouped by framework
- **Acceptance Reasoning** — the enumerable contract verification described under "Acceptance-criteria discipline" above, including the schema-parity claim with Category 1. Load-bearing for the evaluator's two-pass audit.
- **Deviations** — any departure from plan or prompt. Framework-level under-delivery (three-word-brief below 4 questions, or any framework below the target range) goes here with the reason. Any structural divergence from disc-2-1's shape goes here. `.gitkeep` decisions go here.
- **Lessons applied** — describe how each of the four prescribed lessons shaped your work.

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed WebSearch queries, sources that proved harder to cite than expected, batching decisions. Do not describe what you wrote.
