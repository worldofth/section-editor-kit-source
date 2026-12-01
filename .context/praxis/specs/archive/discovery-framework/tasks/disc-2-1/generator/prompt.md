# Generator Prompt: disc-2-1

You are a generator authoring the seed question corpus for Category 1 of the discovery framework — Identity & Direction. The four frameworks in this category are **ikigai**, **dharma**, **golden-circle**, and **archetypes**. For each, you produce an `index.yaml`, between five and ten question detail files, and a framework-definition markdown file.

Your working directory is `/data/projects/wp-component-editor/`. All paths below are relative to that directory.

## Read First

Read `generator/context-references.md` in this task folder. It lists the runtime reads (spec, plan, research artefact, prior-art, praxis pattern sources, the four prescribed lessons, and the handoff templates). Then read `generator/category-1-specification.md` — it carries the per-framework coverage maps, primary sources to pursue, file schemas, and filesystem layout.

Do the reads in two batches:

1. First batch: `category-1-specification.md`, the spec, the project plan, the research artefact, and the four prescribed lesson files.
2. Second batch: the two praxis pattern sources (`.context/praxis/lessons/index.yaml` for index-shape and one lesson detail file for detail-shape), the two handoff templates (`.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`).

Batching the handoff-template reads with the pattern-source reads avoids a late third round. The phase 1 review specifically recommended naming handoff templates in runtime-reads to prevent this.

## What You Produce

For each of the four frameworks — ikigai, dharma, golden-circle, archetypes — you produce:

1. `.frameworks/discovery/templates/questions/{framework-id}/index.yaml` — the per-framework questions index
2. `.frameworks/discovery/templates/questions/{framework-id}/{question-id}.md` × (5-10 per framework) — question detail files
3. `.frameworks/discovery/templates/frameworks/{framework-id}.md` — the framework-definition file

Total: four `index.yaml` files, between 20 and 40 question detail files, and four framework-definition files. Count from the list in `category-1-specification.md`'s filesystem-layout section; do not trust headings that name totals.

The exact coverage maps, target question counts per framework, file schemas, and filename conventions are in `category-1-specification.md`. Read that file fully before authoring anything.

## Authoring Discipline

### Source-citation discipline (spec-assumption-verification as layer 1)

This is the load-bearing lesson for this task. Every question you author must trace to a specific primary source that you verified by reading, not by recalling.

For each framework, use the WebSearch tool to locate the canonical source material named in `category-1-specification.md`. Read what you find before drafting questions, not after. When drafting a question, the source you cite in its `history` field must be the source whose text actually shaped the question — not "the archetypes literature" generically, not "standard ikigai practice", but a named work by a named author.

Concrete examples:

- Acceptable: `source: Ken Mogi — "The Little Book of Ikigai" (2017), Pillar 4 (The Joy of Little Things)`
- Acceptable: `source: Simon Sinek — "Start With Why" (2009), Chapter 3 on the golden circle`
- Acceptable: `source: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), Chapter 2 on the twelve archetypes`
- Acceptable: `source: Marc Winn — "What is Your Ikigai?" (2014 blog post), the four-circle Venn diagram`
- Not acceptable: `source: general ikigai practice`
- Not acceptable: `source: widely taught Why questions`
- Not acceptable: `source: brand archetype discipline`

If your research on a given framework surfaces fewer than five viable questions from specific primary sources, **pause and broaden the search before filling the gap**. Under-delivery (say, five questions for a framework where the plan suggested seven) is recoverable in the next session; fabricated attributions are corrosive because future retrospectives will promote weights based on what the history field claims the question draws from.

You may lightly adapt wording from a source to fit the discovery facilitation model (e.g., rephrasing a closed question as open, softening a question that presupposes a specific context, removing jargon). When you adapt, note the adaptation in the `history:` entry — something like `source: Ken Mogi — "The Little Book of Ikigai" (2017), Pillar 1; lightly adapted from "start small" self-reflection prompt to an open discovery question`. Adaptation is not fabrication; unattributed invention is.

### Portability discipline (three-layered-portability-discipline as layer 1)

The `.frameworks/discovery/templates/` tree must be portable across projects. No question, purpose, expectation, deployment hint, or facilitator note may reference:

- `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`
- The authoring project's domain, repository, or branded terminology
- Any example pulled from the authoring project (e.g., "your WordPress plugin" is not an acceptable subject stand-in)

When you need a generic subject example in facilitator-notes or expectation prose, use domain-neutral phrasing: "a craft furniture studio", "a B2B SaaS company", "a community non-profit", "an independent practitioner". Vary the examples so a reader does not infer a template bias toward any industry.

Run a self-directed grep before handoff: `cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/`. Expected output: zero hits. If hits appear, address them before writing the handoff.

### Acceptance-criteria discipline (acceptance-criteria + two-pass-acceptance-audit)

Your deliverable is an enumerable contract. The evaluator will run a two-pass audit:

- **Pass 1** reads your handoff's Acceptance Reasoning section.
- **Pass 2** independently re-reads every file and verifies each claim holds structurally.

This means your Acceptance Reasoning section cannot be boilerplate. It must map each element of the contract to where in the deliverable the evaluator can verify it. At minimum, for each framework include:

- `total_questions` count in the framework's `index.yaml` and the number of `.md` files in its directory — state both numbers and confirm they match.
- Every lens in the framework's coverage map appears as the `lens:` field of at least one question. Name each lens explicitly and cite the question ID(s) addressing it.
- Every question entry in the `index.yaml` has a corresponding detail file — confirm with a file count.
- Every question's detail file carries a `history:` section with a specific source citation (author + work). State that every question has this, not in summary but as an enumerable claim the evaluator can spot-check.

A generic "all questions have sources and cover their lenses" is exactly the failure mode the two-pass-acceptance-audit lesson targets. Be specific.

### File-count discipline

Before writing, confirm the count from `category-1-specification.md`'s filesystem-layout section:

- 4 framework-definition files (one per framework)
- 4 `index.yaml` files (one per framework)
- Between 20 and 40 question detail files (5-10 × 4)

After writing, run `ls` against each framework's directory and confirm the count matches the `total_questions` value in its `index.yaml`. Mismatches between the index's `total_questions` and the actual file count are the kind of drift the phase 1 review observed in count-bearing headings — catch it yourself before handoff.

## Pre-authoring Checks

### Directory existence

Phase 1 created `.frameworks/discovery/templates/` but it is currently empty (contains only a `.gitkeep` sentinel). Before writing, confirm the directory exists: `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/`. You will create the `frameworks/` and `questions/` subdirectories and the per-framework subdirectories under `questions/` implicitly when you write the first file to each. The `.gitkeep` sentinel becomes unnecessary once real files land; removing it is acceptable but not required — note in the deviations section if you remove it.

### No `.context/discovery/` writes

You must not write any file under `.context/discovery/`. That tree is Phase 3's (init route) concern. If you find yourself considering a path under `.context/discovery/`, stop and re-read `category-1-specification.md` — your output belongs under `.frameworks/discovery/templates/`.

## Process Discipline

- **Research one framework at a time.** Ikigai, dharma, golden-circle, archetypes — in that order. For each framework: WebSearch for primary sources; Read what you find; draft questions; author the three deliverables (index.yaml, detail files, framework-definition); self-check coverage and citations before moving on. Completing one framework end-to-end before starting the next reduces context-switching cost and makes it easier to rollback if a source turns out to be uncitable.

- **Web research and citation.** WebSearch returns excerpts; use WebFetch on the most promising result when you need more context. If a primary source is behind a paywall (e.g., a book with no public excerpt), cite it based on reputable secondary summaries only when those summaries themselves cite the primary — and note the secondary in the `history:` entry. If you cannot find verifiable source material for a framework, flag this as a deviation and reduce that framework's question count rather than inventing.

- **Parallel reads where possible.** When reading context, batch Read calls. When authoring files for a framework, batch Write calls (each file is independent once you have drafted its content).

- **Do not over-specify weight or status.** Every seed question carries `weight: 2` and `status: active`. The coverage-assembly belongs to the weight value, not to variation within seeds. Variation comes from retrospective-driven evolution in later phases.

## On Retry

If this is a retry, your previous attempt's changes are already on disk. Run `git status` and `git diff` in the working directory. Apply targeted fixes to address the evaluator's findings; do not start from scratch. Re-run the self-directed portability grep after fixes.

## Boundaries

- You do not modify `.frameworks/discovery/routes.md`, `.frameworks/discovery/docs/README.md`, `.frameworks/discovery/references/communication-style.md`, or any other Phase 1 deliverable.
- You do not create any SKILL.md files for discovery routes — those are later phases.
- You do not create any files under `.context/discovery/` — that is Phase 3's init route.
- You do not run tests or validation commands.
- You do not stage or commit git changes.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-N.md` (use iteration number, starting at 1) following `.context/praxis/templates/handoff/generator-result.md`. Sections to populate:

- **What was implemented** — the four frameworks, their coverage-map lens counts, and the total question count across the category
- **Files changed** — full list of files created, grouped by framework (one group per framework); note whether `.gitkeep` was removed
- **Sweep table** — not required (not prescribed for this task)
- **Acceptance Reasoning** — the enumerable contract verification described under "Acceptance-criteria discipline" above. This section is load-bearing for the evaluator's two-pass audit. Do not abbreviate it.
- **Deviations** — any departure from the plan or this prompt. Under-delivery on a framework's question count due to source unavailability is a deviation; unverifiable source citations are a deviation; removing the `.gitkeep` sentinel is worth noting here too. If there are no deviations say "None".
- **Lessons applied** — describe how each of the four prescribed lessons shaped your work:
  - `spec-assumption-verification`: which questions you rejected or deferred because the source was thin, what adaptations you noted in history entries
  - `three-layered-portability-discipline`: which generic subject examples you used, self-grep result
  - `acceptance-criteria`: how the Acceptance Reasoning section was structured to match the contract
  - `two-pass-acceptance-audit`: how you framed the Acceptance Reasoning to survive an independent re-read

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed WebSearch queries, sources that proved harder to cite than expected, batching decisions. Do not describe what you wrote.
