# Context References for disc-2-1

These files are **runtime reads** — open them with the Read tool before beginning authoring. The list is grouped by purpose.

## Task specification (read first)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-1/generator/category-1-specification.md` — the per-framework coverage maps, primary source citations to pursue, the full question-detail schema, and the filesystem layout you will produce. This is your authoring specification; the prompt.md names the discipline, this file names the content.

## Authoritative source

- `.context/praxis/specs/discovery-framework/spec.md` — Requirements, Data Models, and Architecture Overview sections. Defines the four categories, the question-corpus schema (id, text, purpose, expectation, deployment hints, history), the weight scale (1-5 matching praxis's scale), and the framework-registry structure.

- `.context/praxis/specs/discovery-framework/project-plan.md` — read Phase 2's entry (disc-2-1 specifically) for the scope of this task, the 5-10-question-per-framework target, and the weight-2 initial-weight rationale.

- `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` — research artefact documenting metadata-field prior art (item banks, Maze, coaching taxonomies, CAT). The section "What discovery will carry in v1" is the authoritative metadata surface you are encoding.

## Pattern sources (for index.yaml + detail-file shape)

- `.context/praxis/lessons/index.yaml` — shape source for the per-framework `index.yaml` you will produce. Note `total_lessons`, `weight_scale`, `categories`, and the entries array with `id`, `weight`, `category`, `summary`, `file` fields. Your per-framework questions-index will mirror this shape (total_questions, weight_scale, questions array with id/weight/lens/status/summary/file).

- `.context/praxis/lessons/conversational-vs-autonomous.md` — shape source for the detail-file shape (markdown file without frontmatter, sections organised by semantic purpose not YAML). Your question detail files will follow this plain-markdown-without-frontmatter convention, adapted to the question schema (text, purpose, expectation, deployment hints, history).

## Prescribed lessons (read and internalise all four)

- `.context/praxis/lessons/spec-assumption-verification.md` — **load-bearing for this task**. Every question must trace to a specific source, verified by reading the source rather than recalling what the source says. This lesson's discipline is what keeps the corpus honest.

- `.context/praxis/lessons/three-layered-portability-discipline.md` — questions must be generic, no `wp-component-editor` / WordPress / npm / Docker / project-domain references. Layer 1 (prompt directive) is stated in prompt.md; layer 2 (canonical source) is the primary-discipline sources you cite, not project examples; layer 3 (evaluator grep) runs at evaluation time.

- `.context/praxis/lessons/acceptance-criteria.md` — a task can "pass" on checklist items while the underlying goal goes unmet. For a multi-file enumerable deliverable, verify acceptance at the contract level (every coverage-map lens has at least one question; every question has source attribution) not just at the "files exist" level.

- `.context/praxis/lessons/two-pass-acceptance-audit.md` — relevant because the evaluator will run the two-pass audit. Your generator-result handoff's Acceptance Reasoning section must map each framework → coverage map → question count in a way the evaluator can independently verify against the files. Boilerplate prose will be caught.

## Handoff templates (always required)

- `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output. The Acceptance Reasoning section is central for this task.
- `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Portability discipline (layer 1)

The `.frameworks/discovery/templates/` tree must be portable across projects — it will be copied into other projects that adopt discovery, and init (Phase 3) will copy these files into those projects' `.context/discovery/` trees. No question text, no purpose statement, no expectation clause, no deployment hint, no facilitator-notes paragraph may reference:

- `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`
- The authoring-project domain, repository name, or branded terminology
- Any authoring-project example that would leak into a brand-discovery question (e.g., "How does your WordPress plugin...")

When you need an example to illustrate deployment guidance, use generic brand-discovery phrasing ("a craft furniture studio", "a B2B SaaS company", "a community non-profit"). The evaluator will run a confirmatory grep for authoring-project identifiers; hits are findings.

## Source-citation discipline (layer 1 for spec-assumption-verification)

Every question detail file must carry a history entry naming the source you drew from — a specific book, paper, talk, canvas, or worksheet by a named author. Generic attributions ("common ikigai practice", "standard Why questions") are not acceptable. If your research on a framework surfaces fewer than 5 viable questions from specific primary sources, broaden the search rather than fabricating to hit a quota. Under-delivery is recoverable; fabricated attributions are corrosive to the corpus's purpose.

When using WebSearch for a framework, look for the discipline's canonical author and the canonical text:

- **ikigai** — Ken Mogi ("The Little Book of Ikigai"), Héctor García & Francesc Miralles ("Ikigai: The Japanese Secret to a Long and Happy Life"), Marc Winn's four-circle Venn-diagram popularisation (note provenance — the four-circle diagram is a 2014 adaptation, not the original ikigai concept)
- **dharma** — the primary texts (Bhagavad Gita translations with reliable commentary), modern dharma-at-work writers (Stephen Cope, Jay Shetty), values-work adjacent to dharma discipline
- **golden-circle** — Simon Sinek ("Start With Why" book, 2009 TED talk transcript)
- **archetypes** — Margaret Mark and Carol Pearson ("The Hero and the Outlaw", 2001), Carl Jung's original archetype work where directly applicable

When in doubt, cite the more specific source. A question drawn from Ken Mogi's five pillars is attributable to Mogi; a question drawn from the four-circle Venn diagram is attributable to Winn.
