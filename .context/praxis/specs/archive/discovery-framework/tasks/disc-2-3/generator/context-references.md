# Context References for disc-2-3

These files are **runtime reads** — open them with the Read tool before beginning authoring.

## Task specification (read first)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-3/generator/category-3-specification.md` — per-framework coverage maps for ideal-client, empathy-map, cx-journey; primary source citations to pursue; file schemas; filesystem layout; the cx-journey facilitator-notes depth directive.

## Predecessor handoffs (critical runtime reads)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-{N}.md` — the latest iteration of disc-2-1's generator-result handoff. Notes the Category 1 output actually landed (ikigai, dharma, golden-circle, archetypes counts + deviations + any schema decisions).

- `.context/praxis/specs/discovery-framework/tasks/disc-2-2/handoffs/generator-result-{N}.md` — the latest iteration of disc-2-2's generator-result handoff. Notes Category 2 output (dunford-positioning, three-word-brief, jobs-to-be-done) and any deviations — particularly whether three-word-brief under-delivered and any schema decisions made in response to disc-2-1's precedent.

If either handoff is missing, stop and flag — disc-2-3 cannot author parallel content without both predecessors' schema precedents.

## Predecessor output inspection (runtime ls + read)

- `ls .frameworks/discovery/templates/questions/` — confirm the seven existing framework subdirectories (four from disc-2-1, three from disc-2-2).
- `ls .frameworks/discovery/templates/frameworks/` — confirm seven framework-definition files.
- Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` AND `.frameworks/discovery/templates/questions/dunford-positioning/index.yaml` — your Category 3 index.yamls must match the shape both of these produced (schema consistency across three categories is stronger signal than consistency with one).
- Read one ikigai question detail file and one dunford-positioning question detail file — section-heading structure must match.
- Read `.frameworks/discovery/templates/frameworks/ikigai.md` AND `.frameworks/discovery/templates/frameworks/dunford-positioning.md` — framework-definition structure.

If the two predecessor categories differ structurally (e.g., disc-2-2 added a field disc-2-1 did not have), the disc-2-2 pattern wins as the more recent precedent — but flag the Category 1 / Category 2 divergence in your handoff so the phase 2 review can decide whether to backport or standardise.

## Authoritative source

- `.context/praxis/specs/discovery-framework/spec.md` — Requirements, Data Models, Architecture Overview. Four categories (identity, positioning, audience, messaging); question-corpus schema; weight scale 1-5.

- `.context/praxis/specs/discovery-framework/project-plan.md` — Phase 2 entry, disc-2-3's specific scope. Note the plan's cx-journey directive: the user has UX/CX background, so cx-journey's facilitator-notes section can push deeper than the other frameworks' defaults.

- `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` — research artefact documenting metadata-field prior art.

## Prescribed lessons (read and internalise all four)

- `.context/praxis/lessons/spec-assumption-verification.md` — every question must trace to a specific source verified by reading.
- `.context/praxis/lessons/three-layered-portability-discipline.md` — no authoring-project identifiers.
- `.context/praxis/lessons/acceptance-criteria.md` — verify acceptance at the contract level.
- `.context/praxis/lessons/two-pass-acceptance-audit.md` — the evaluator runs handoff + independent re-read.

## Handoff templates (always required)

- `.context/praxis/templates/handoff/generator-result.md`
- `.context/praxis/templates/handoff/process-reflection.md`

## Portability discipline (layer 1)

The `.frameworks/discovery/templates/` tree must be portable. No question, purpose, expectation, deployment hint, or facilitator note may reference `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`, the authoring project's domain, or project-branded terminology.

Use generic brand-discovery phrasing ("a craft furniture studio", "a B2B SaaS company", "a consulting practice", "a community non-profit"). Vary examples; no industry bias. The evaluator will run a confirmatory grep.

## Source-citation discipline (layer 1 for spec-assumption-verification)

Every question detail file must carry a history entry naming a specific author and work. Generic attributions ("customer research practice", "standard journey-map templates") are not acceptable.

Primary sources to pursue for Category 3:

- **ideal-client** — Bryan Harris (Growth Tools / VideoFruit; his ICP-interview methodology is widely-cited and his own writing attributes it to Adrienne Barnes). Lincoln Murphy (customer-success-focused ICP work, "Customer Success" co-author). Tony Ulwick — "What Customers Want" (2005) for psychographic-over-demographic segmentation from the outcome-driven innovation tradition. Adele Revella — "Buyer Personas" (2015) for persona-research discipline.

- **empathy-map** — Dave Gray + Sunni Brown + James Macanufo — "Gamestorming: A Playbook for Innovators, Rulebreakers, and Changemakers" (2010; the canonical empathy-map canvas and six-quadrant structure). XPLANE's original empathy-map canvas (Gray was XPLANE's CEO; early versions of the canvas are attributable to XPLANE's facilitation practice).

- **cx-journey** — Adam Richardson, "Using Customer Journey Maps to Improve Customer Experience" (Harvard Business Review, 2010). Kerry Bodine & Harley Manning — "Outside In: The Power of Putting Customers at the Center of Your Business" (2012). Nielsen Norman Group's customer-journey-mapping publications (authored by Kate Kaplan; widely cited). Jim Kalbach — "Mapping Experiences" (2016) as a more contemporary comprehensive reference.

If research on a framework surfaces fewer than 5 viable questions with specific citations, broaden the search. Do not fabricate.
