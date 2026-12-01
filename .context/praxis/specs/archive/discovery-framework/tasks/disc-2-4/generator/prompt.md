# Generator Prompt: disc-2-4

You are a generator authoring the seed question corpus for Category 4 of the discovery framework — Messaging & Communication. The three frameworks in this category are **storybrand**, **value-proposition**, and **three-word-brief-voice**. For each, you produce an `index.yaml`, between 4 and 10 question detail files (per-framework targets in `category-4-specification.md`), and a framework-definition markdown file.

**This task also produces a Framework-Count Recommendation** as a dedicated handoff section — the phase 2 review's human-decision gate uses it to lock the 12-vs-13 framework count.

Your working directory is `/data/projects/wp-component-editor/`. All paths relative to that directory.

## Read First

Read `generator/context-references.md`. It lists runtime reads including the three predecessor handoffs. Then read `generator/category-4-specification.md` for per-framework coverage maps, primary sources, file schemas, and the Framework-Count Recommendation section specification.

Batch your reads:

1. First batch: `category-4-specification.md`, the spec, the project plan, the research artefact, and the four prescribed lesson files.
2. Second batch: three predecessor handoffs (disc-2-1, disc-2-2, disc-2-3 generator-results), one index.yaml + detail file + framework-definition from each of the three prior categories (e.g., ikigai, dunford-positioning, empathy-map trios), the full three-word-brief directory (index.yaml + all detail files) and framework-definition, and the two handoff templates.

The three-word-brief directory read is load-bearing for the Framework-Count Recommendation — you must assess whether three-word-brief-voice is genuinely distinct from three-word-brief's existing coverage or overlaps with it.

## Predecessor Output

disc-2-1, disc-2-2, and disc-2-3 produced ten frameworks across three categories. Before authoring Category 4:

1. Run `ls .frameworks/discovery/templates/questions/` and `ls .frameworks/discovery/templates/frameworks/` — confirm ten of each exist.
2. Read the three predecessor handoffs. Note deviations each flagged. Record any Category 1 vs Category 2 vs Category 3 schema divergences in your own reading.
3. Read at least one index.yaml per category (ikigai, dunford-positioning, empathy-map) — confirm consistent shape across three categories. If not consistent, pick the schema that appears most consistently (majority wins) or follow disc-2-3's choice if it explicitly noted one.
4. Read one detail file per category for section-structure reference.
5. Read one framework-definition file per category.
6. **Read the entire three-word-brief directory** — all question detail files and the framework-definition file. This informs the Framework-Count Recommendation.

**If Category 1, Category 2, and Category 3 diverge structurally, disc-2-3's pattern is the most recent precedent and wins; flag the three-way divergence in your handoff for phase 2 review.**

## What You Produce

1. Three framework files at `.frameworks/discovery/templates/frameworks/storybrand.md`, `.frameworks/discovery/templates/frameworks/value-proposition.md`, `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`
2. Three `index.yaml` files under `.frameworks/discovery/templates/questions/{framework-id}/`
3. 4-10 question detail files per framework under the same directories
4. A Framework-Count Recommendation section in your generator-result handoff

Total file output: 3 framework-definition files, 3 `index.yaml` files, between 17 and 27 question detail files.

## Authoring Discipline

### Source-citation discipline (spec-assumption-verification as layer 1)

Every question must trace to a specific primary source verified by reading. Acceptable citations:

- `source: Donald Miller — "Building a StoryBrand" (2017), Chapter 3 on the SB7 character element`
- `source: Alex Osterwalder, Yves Pigneur, Greg Bernarda, Alan Smith — "Value Proposition Design" (2014), the customer-profile side of the canvas`
- `source: Kate Moran — "The Four Dimensions of Tone of Voice" (Nielsen Norman Group, 2016), the formal-vs-casual dimension`
- `source: Ann Handley — "Everybody Writes" (2014), Chapter 14 on brand voice`

Not acceptable: `source: StoryBrand framework`, `source: value-proposition canvas literature`, `source: tone-of-voice best practices`.

**three-word-brief-voice is the risk**. Its primary-source base is thin. If you cannot find 4 viable questions citing specific authors and works, flag as under-delivery — this under-delivery is itself evidence informing the Framework-Count Recommendation (thin source base suggests collapse or retirement rather than keeping as distinct framework).

### Portability discipline (three-layered-portability-discipline as layer 1)

No `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`, or project-branded terminology. Use generic brand-discovery examples ("a craft furniture studio", "a B2B SaaS company", "a consulting practice", "a community non-profit"). Vary examples.

Run self-directed grep before handoff:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/ .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/value-proposition.md .frameworks/discovery/templates/frameworks/three-word-brief-voice.md
```

Expected: zero hits.

### Acceptance-criteria discipline (acceptance-criteria + two-pass-acceptance-audit)

Two-pass audit. Your Acceptance Reasoning must map each framework → coverage map → question count:

- storybrand: seven SB7 elements (character, problem, guide, plan, call-to-action, avoiding-failure, achieving-success) — every element has at least one question
- value-proposition: six canvas lenses (customer-jobs, customer-pains, customer-gains, products-services, pain-relievers, gain-creators) — every lens has at least one question
- three-word-brief-voice: three lenses (tone-dimensions, voice-words, application-in-practice) — every lens has at least one question

Make an explicit schema-parity claim with Categories 1, 2, and 3. Evaluator verifies.

### Framework-Count Recommendation

Your handoff must include a `## Framework-Count Recommendation` section with four sub-parts (detailed in `category-4-specification.md`):

1. **Research summary** — what primary sources say about three-word-brief vs three-word-brief-voice, with evidence
2. **Three options with impact** — Option A (keep 13), Option B (merge into 12), Option C (retire voice variant); concrete corpus impact for each
3. **Your recommendation** — unambiguous with reasoning tied to research evidence and authoring experience
4. **Implementation notes** — specific remediation actions disc-2-review's review-fix step would take for each option

This section informs the human-decision gate in disc-2-review. Evidence-based > opinion. Be concrete.

### Do NOT conditionalise output on your recommendation

Regardless of which option you recommend, you **produce all three Category 4 frameworks as if distinct**. If the human-decision gate later selects Option B (merge) or Option C (retire), disc-2-review's review-fix step handles the remediation — it is cleaner than you reasoning about conditional output mid-flow.

### File-count discipline

- 3 framework-definition files (storybrand, value-proposition, three-word-brief-voice)
- 3 `index.yaml` files
- 17-27 question detail files (storybrand 7-10, value-proposition 6-10, three-word-brief-voice 4-7)

## Pre-authoring Checks

### Predecessor-artefact existence check

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/ikigai/index.yaml .frameworks/discovery/templates/questions/dunford-positioning/index.yaml .frameworks/discovery/templates/questions/empathy-map/index.yaml .frameworks/discovery/templates/questions/three-word-brief/index.yaml
```

All four files must exist. If any is missing, stop and flag.

### No `.context/discovery/` writes

Not permitted.

## Process Discipline

- **Research one framework at a time.** storybrand → value-proposition → three-word-brief-voice. For each: WebSearch / WebFetch for primary sources; draft questions; author deliverables.
- **three-word-brief-voice research is where the Framework-Count Recommendation evidence comes from.** Research it with the recommendation in mind — what does the voice literature actually say? Is it distinguished from positioning three-word practice?
- **Batch writes within a framework.** Once drafted, batch the Write calls.
- **Every seed: `weight: 2`, `status: active`.**

## On Retry

If retry, previous changes are on disk. `git status` + `git diff`. Targeted fixes only. Re-run self-directed grep.

## Boundaries

- No modifications to disc-2-1, disc-2-2, disc-2-3 output.
- No conditionalising Category 4 output on the Framework-Count Recommendation.
- No SKILL.md, no `.context/discovery/`, no Phase 1 modifications.
- No tests, no validations, no git stage/commit.

## Output Format

Write to `handoffs/generator-result-N.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — three frameworks, lens counts, total question count, schema-parity confirmation across all four categories
- **Files changed** — full list grouped by framework
- **Acceptance Reasoning** — per-framework lens → question enumeration, file counts, schema-parity claims with all three predecessor categories
- **Framework-Count Recommendation** — the four sub-parts (research summary, three options with impact, your recommendation, implementation notes). Load-bearing for disc-2-review's human-decision gate.
- **Deviations** — framework-level under-delivery, schema divergences, any other flags
- **Lessons applied** — describe how each of the four prescribed lessons shaped your work

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md`. Focus on tool-call friction.
