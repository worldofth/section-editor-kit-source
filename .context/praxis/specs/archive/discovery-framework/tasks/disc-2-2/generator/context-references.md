# Context References for disc-2-2

These files are **runtime reads** — open them with the Read tool before beginning authoring. The list is grouped by purpose.

## Task specification (read first)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-2/generator/category-2-specification.md` — the per-framework coverage maps, primary source citations to pursue, question-schema skeleton, filesystem layout, and the three-word-brief-vs-three-word-brief-voice scoping note. This is your authoring specification; prompt.md names the discipline, this file names the content.

## Predecessor handoff (critical runtime read)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-{N}.md` — read the latest iteration's generator-result handoff from disc-2-1 (the highest-numbered file). This tells you:
  - Which frameworks disc-2-1 actually produced (expected: ikigai, dharma, golden-circle, archetypes)
  - Per-framework question counts actually landed (may differ from plan target if disc-2-1 flagged under-delivery due to source availability)
  - Any deviations flagged (citation adaptations, `.gitkeep` removal, schema variants)
  - The exact index.yaml and detail-file shape disc-2-1 used — your output must match this shape

If this handoff does not exist (disc-2-1 has not run yet), stop and flag — disc-2-2 cannot author parallel-shape content without an authoritative precedent.

## Predecessor output inspection (runtime ls + read)

- `ls .frameworks/discovery/templates/questions/` — confirm Category 1's four framework subdirectories exist (ikigai, dharma, golden-circle, archetypes).
- `ls .frameworks/discovery/templates/frameworks/` — confirm the four framework-definition files exist.
- Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` — this is your canonical index-shape reference. Your three category-2 index.yaml files must match the structure (top-level fields, questions-array shape, field-name spellings).
- Read one ikigai question detail file (pick whichever one has the most typical shape) — this is your canonical detail-file reference. Your category-2 detail files must match the section-heading structure (`## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`).
- Read `.frameworks/discovery/templates/frameworks/ikigai.md` — canonical framework-definition shape reference.

Mirror disc-2-1's shape even if you would have made different choices. Consistency across the corpus is more valuable than per-category shape refinement; if refinement is warranted, it is the phase 2 review's call, not disc-2-2's.

## Authoritative source

- `.context/praxis/specs/discovery-framework/spec.md` — Requirements, Data Models, and Architecture Overview sections. Four categories (identity, positioning, audience, messaging); the question-corpus schema; weight scale 1-5 matching praxis's scale.

- `.context/praxis/specs/discovery-framework/project-plan.md` — Phase 2 entry, with disc-2-2's specific scope (three frameworks: dunford-positioning, three-word-brief, jobs-to-be-done; 2hr target including research). Note the plan flags three-word-brief as "Category 2" (positioning-scoped); three-word-brief-voice is "Category 4" (voice-scoped) and is deferred to disc-2-4's human-review gate — you do NOT author three-word-brief-voice here.

- `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` — research artefact documenting metadata-field prior art. Section "What discovery will carry in v1" is the authoritative metadata surface.

## Prescribed lessons (read and internalise all four)

- `.context/praxis/lessons/spec-assumption-verification.md` — every question must trace to a specific source verified by reading, not by recalling.

- `.context/praxis/lessons/three-layered-portability-discipline.md` — questions must be generic, no `wp-component-editor` / WordPress / npm / Docker / project-domain references. Layer 1 (prompt directive) is stated in prompt.md; layer 3 (evaluator grep) runs at evaluation time.

- `.context/praxis/lessons/acceptance-criteria.md` — a task can "pass" on checklist items while the underlying goal goes unmet. For a multi-file enumerable deliverable, verify acceptance at the contract level.

- `.context/praxis/lessons/two-pass-acceptance-audit.md` — the evaluator runs a two-pass audit (handoff + independent re-read). Your Acceptance Reasoning section must map each framework → coverage map → question count in a way the evaluator can independently verify against the files.

## Handoff templates (always required)

- `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-N.md` output. The Acceptance Reasoning section is central.
- `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output.

## Portability discipline (layer 1)

The `.frameworks/discovery/templates/` tree must be portable across projects. No question, purpose, expectation, deployment hint, or facilitator note may reference:

- `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`
- The authoring project's domain, repository, or branded terminology

When you need a generic subject example, use domain-neutral phrasing ("a craft furniture studio", "a B2B SaaS company", "a community non-profit", "an independent practitioner"). Vary the examples. The evaluator will run a confirmatory grep; hits are findings.

## Source-citation discipline (layer 1 for spec-assumption-verification)

Every question detail file must carry a history entry naming the source — a specific work by a named author. Generic attributions are not acceptable. If research on a framework surfaces fewer than 5 viable questions from specific primary sources, broaden the search rather than fabricating.

Primary sources to pursue for Category 2 frameworks:

- **dunford-positioning** — April Dunford, "Obviously Awesome: How to Nail Product Positioning so Customers Get It, Buy It, Love It" (2019). The book's five positioning components: competitive alternatives, unique attributes, value, target customers, market category. Dunford's worksheet templates are also published on her site with excerpted adaptations in reviews and talks.

- **three-word-brief** — This is the narrowest of the three in terms of canonical sources. Trace through: Matthew Luhn's storytelling three-word approach (Pixar-adjacent, cited in "The Best Story Wins"), Ze Frank's "the three-word brand" framing, Marty Neumeier's positioning-word practice ("Zag"), and Frank Luntz on messaging compression ("Words That Work"). If none produce sufficient primary-source material, consider this framework as candidate for under-delivery and flag in the deviations section — better to land 4-5 well-cited questions than to pad with fabrications.

- **jobs-to-be-done** — Clayton Christensen + Bob Moesta + Taddy Hall; "Competing Against Luck" (2016) is the canonical JTBD book. The formal JTBD statement structure ("When [situation], I want to [motivation], so I can [outcome]") is widely cited but originates with the Jobs-to-be-Done community (Alan Klement, Tony Ulwick for the "Outcome-Driven Innovation" variant). Ulwick's "What Customers Want" is also primary. Cite the specific person whose framing a question draws from.
