# Context References for disc-2-4

These files are **runtime reads** — open them with the Read tool before beginning authoring.

## Task specification (read first)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-4/generator/category-4-specification.md` — per-framework coverage maps for storybrand, value-proposition, three-word-brief-voice; primary source citations; file schemas; filesystem layout; AND the Framework-Count Recommendation handoff-section specification.

## Predecessor handoffs (critical runtime reads — three predecessors)

- `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-{N}.md` — Category 1 output (ikigai, dharma, golden-circle, archetypes) and any deviations.
- `.context/praxis/specs/discovery-framework/tasks/disc-2-2/handoffs/generator-result-{N}.md` — Category 2 output (dunford-positioning, three-word-brief, jobs-to-be-done) and any deviations. **Pay particular attention to anything disc-2-2 recorded about three-word-brief** — if disc-2-2 flagged source-material evidence about whether positioning-word practice and voice-word practice are treated as one or two practices by the primary sources, that evidence is foundational for your Framework-Count Recommendation.
- `.context/praxis/specs/discovery-framework/tasks/disc-2-3/handoffs/generator-result-{N}.md` — Category 3 output (ideal-client, empathy-map, cx-journey) and any deviations.

If any of the three handoffs is missing, stop and flag.

## Predecessor output inspection (runtime ls + read)

- `ls .frameworks/discovery/templates/questions/` — confirm ten framework subdirectories exist.
- `ls .frameworks/discovery/templates/frameworks/` — confirm ten framework-definition files.
- Read at least one index.yaml from each category (e.g., `questions/ikigai/index.yaml`, `questions/dunford-positioning/index.yaml`, `questions/empathy-map/index.yaml`). The three should be schema-consistent; if not, note the divergence. Mirror the schema that is most consistently used across the three (majority wins) unless disc-2-3's handoff explicitly noted a schema divergence and chose one predecessor's pattern — follow disc-2-3's choice for continuity.
- Read one detail file per category for section-structure reference.
- Read one framework-definition file per category (e.g., `frameworks/ikigai.md`, `frameworks/dunford-positioning.md`, `frameworks/empathy-map.md`) for the framework-definition structure.
- **Read `.frameworks/discovery/templates/questions/three-word-brief/index.yaml` and all three-word-brief question detail files** — these are load-bearing for your Framework-Count Recommendation because you must assess whether three-word-brief-voice (the framework you are about to author) is genuinely distinct from three-word-brief's positioning scope or is better treated as voice-lens within three-word-brief.

## Authoritative source

- `.context/praxis/specs/discovery-framework/spec.md` — Requirements, Data Models, Architecture Overview. Note the spec's language around "12 frameworks" across four categories — this is the count the Framework-Count Recommendation interacts with.

- `.context/praxis/specs/discovery-framework/project-plan.md` — Phase 2 entry including disc-2-4's specific scope and the 12-vs-13 decision gate. The plan's gotchas section explicitly names this decision as something to lock before Phase 3 authors init's framework registry.

- `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` — research artefact.

## Prescribed lessons (read and internalise all four)

- `.context/praxis/lessons/spec-assumption-verification.md` — every question traces to a specific source; every Framework-Count Recommendation claim traces to research evidence.
- `.context/praxis/lessons/three-layered-portability-discipline.md` — no authoring-project identifiers.
- `.context/praxis/lessons/acceptance-criteria.md` — verify acceptance at the contract level.
- `.context/praxis/lessons/two-pass-acceptance-audit.md` — the evaluator runs handoff + independent re-read.

## Handoff templates (always required)

- `.context/praxis/templates/handoff/generator-result.md`
- `.context/praxis/templates/handoff/process-reflection.md`

## Portability discipline (layer 1)

The tree must be portable. No `wp-component-editor`, `wce-config`, WordPress, `wp-admin`, npm, `make up`, Docker, `site/web/app/...`, or project-branded terminology. Use generic brand-discovery examples. The evaluator will run a confirmatory grep.

## Source-citation discipline (layer 1 for spec-assumption-verification)

Every question detail file must carry a history entry naming a specific author and work. Primary sources to pursue for Category 4:

- **storybrand** — Donald Miller, "Building a StoryBrand: Clarify Your Message So Customers Will Listen" (2017); the seven-element SB7 framework (character, problem, guide, plan, call-to-action, avoiding-failure, achieving-success). Miller's StoryBrand worksheets are widely published and his podcast summarises the framework frequently.

- **value-proposition** — Alex Osterwalder, Yves Pigneur, Greg Bernarda, Alan Smith — "Value Proposition Design: How to Create Products and Services Customers Want" (2014). The Value Proposition Canvas's two sides (Customer Profile: jobs, pains, gains; Value Map: products and services, pain relievers, gain creators) with fit between them.

- **three-word-brief-voice** — primary-source base is somewhat thin and adjacent to brand-voice discipline. Candidates:
  - Kate Moran — Nielsen Norman Group's "four dimensions of tone" framework (funny vs serious, formal vs casual, respectful vs irreverent, enthusiastic vs matter-of-fact); published in NN/g articles (2016 onward).
  - Ann Handley — "Everybody Writes: Your Go-To Guide to Creating Ridiculously Good Content" (2014); brand voice chapters.
  - Stephanie Schwab — "Brand Communication Handbook" and related voice-and-tone work.
  - Ryan Singer / Nicolas Cole on voice compression (if sourceable to specific writing).

The three-word-brief-voice framework's primary-source base is thin. This is the evidence your Framework-Count Recommendation must contend with: if the brand-voice literature does NOT treat "three-word voice brief" as a distinct practice from positioning three-word-brief, that is evidence for collapsing them. If it DOES treat them distinctly, that is evidence for keeping the 13 count.

## Framework-Count Recommendation discipline

The task's `requires_human_review: true` flag exists because of the 12-vs-13 framework count decision. Your handoff must include a Framework-Count Recommendation section based on research evidence. This section is separate from Deviations and is specific to disc-2-4. Details in `category-4-specification.md`.
