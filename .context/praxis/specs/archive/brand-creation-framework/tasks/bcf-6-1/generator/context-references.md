# Context References — bcf-6-1

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/synthesise-system/SKILL.md`. The first eight are reading-list discovery / brand context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `synthesise-system` description; Data Models / Bundle outputs (synthesise-system) names every bundle file's schema; Architecture Overview ("Dual-format synthesis" paragraph on transform-not-author discipline); Acceptance Criteria (AC6 bundle completeness; AC11 lazy context loading).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-1 section names the nine bundle files explicitly + the Element Contract surfaces + the transform-not-author discipline + the Gotchas paragraph (DTCG v1 / Zeroheight / llms.txt schema-drift risks).
3. `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — **canonical reference** for the synthesis-route shape. The brand synthesise-system mirrors this file's three-phase gated flow + four-element contract structure, extending the contract to five elements and the single-file output to a nine-file bundle.
4. `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
5. `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the session-template schema (File 2) the route's provenance citations consume.
6. `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. Confirms the runner's session-artefact YAML appendix schema (the substrate synthesise-system reads to produce voice.yaml, rules.json, tokens.json) and the provenance-citations field shape.
7. `.frameworks/brand/routes/category-retrospective/SKILL.md` — bcf-5-3's output. Confirms the category synthesis five-H2-section shape the route consumes (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations).
8. `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output. Confirms the orchestrator's lazy-walk priority that surfaces synthesise-system when all three syntheses are present + the slash-command dispatch shape + the between-framework handoff that reads `system/index.md`'s top paragraph after synthesise-system writes.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read the four Phase 5 brand SKILLs (items 5, 6, 7, 8) and the canonical discovery synthesise-foundation (item 3) before authoring. The synthesise-system SKILL's content depends on:

- The session-artefact YAML appendix schema bcf-5-2 (the runner) actually produces (six keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` + nested subfield shapes). synthesise-system consumes this schema as its input — drift means broken consumption. Cross-verify with `rg` against the shipped runner SKILL.
- The category synthesis five-H2-section shape bcf-5-3 actually produces (`## Tensions held`, `## Cross-framework patterns`, `## Weight-promotion candidates`, `## Emerging questions`, `## Session citations`). synthesise-system reads each category synthesis and extracts content from these sections to compose the bundle.
- The brand tree shape bcf-1-3 actually scaffolds (the existence of `.context/brand/`, `categories/`, `frameworks/`, `questions/`, `subjects/`, `templates/`, `config/`). synthesise-system's pre-init refusal Branch 2 points at this tree; the structure must align with what init scaffolds.
- The orchestrator's lazy-walk priority bcf-5-1 actually implements (synthesise-system surfaced when all three syntheses present; not surfaced when foundation absent or brand tree absent). The orchestrator's pre-init refusal pattern (two-branch shape) is the precedent synthesise-system extends to three branches.

If any predecessor SKILL records a deviation that changes a path, file name, or schema shape, the predecessor's actual shipped output wins; reflect the divergence in the synthesise-system SKILL prose and flag the divergence in your handoff.

## What the predecessor reads tell you (anchor facts)

### The canonical pattern: discovery's synthesise-foundation (209 lines, shipped)

Discovery's synthesise-foundation has this structural spine: YAML frontmatter + opening role-statement paragraph + `## Philosophy and Lifecycle Role` + `## Context Loading on Startup` (5-step numbered list) + `## Pre-init / Insufficient-syntheses Refusal` (2 branches A and B) + `## Phase-Gated Synthesis Flow` (3 phases: Load → Draft Proposal → Human Acceptance and Write, each with a canonical "Wait for user..." gate) + `## The Four-Element Contract` (Element 1 Foundation Schema / Element 2 Regeneration Preservation / Element 3 Provenance Discipline / Element 4 Commit Discipline) + `## Per-Section Drafting Notes` + `## Boundaries` + `## What This Route Does NOT Do`.

The brand synthesise-system mirrors this spine, extends Context Loading from 5 to 9 numbered loads (adding target-flag parsing at step 2; adding sessions glob at step 7; adding existing bundle read at step 8), extends Refusal from 2 branches to 3 (Branch 1 foundation absent takes precedence; Branch 2 brand tree absent; Branch 3 insufficient syntheses), extends the Four-Element Contract to a Five-Element Contract by adding Element 5 Transform-Not-Author, and extends the single-file output to a nine-file bundle.

### The brand session-artefact YAML appendix schema (bcf-5-2, shipped)

Six required keys in order — must mirror bcf-1-3 File 2 byte-for-byte and appear in `.frameworks/brand/routes/brand-framework/SKILL.md`:

- `questions-deployed` — array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` entries
- `lenses-touched` — array of lens-id strings
- `logic-treatment-tags` — array of `{artefact-name, tag: logic | treatment, rationale}` entries
- `provenance-citations` — array of `{foundation-section: "H2-title-string"}` entries naming foundation.md H2 section titles (e.g., "Brand purpose", "Audience"). **This is the substrate `foundation-impact` reads for its analysis; synthesise-system reads this for its bundle provenance back-citations.**
- `session-retrospective-notes` — string; empty when user had nothing to add
- `re-entry-markers` — null (for fresh sessions) or `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}` (for continuations)

### The brand category synthesis five-H2-section shape (bcf-5-3, shipped)

Five required H2 sections per category synthesis file at `.context/brand/subjects/{subject-id}/syntheses/{category}.md`:

- `## Tensions held` — unresolved tensions between frameworks, including Logic-Treatment tag inconsistencies
- `## Cross-framework patterns` — recurrent language, lenses that deepened, lenses that fell flat, follow-ups that emerged multiple times, Logic-Treatment patterns, provenance-citation coverage patterns
- `## Weight-promotion candidates` — questions/lenses whose usage signal warrants weight increase (question id, current weight, proposed weight, usage signal supporting change)
- `## Emerging questions` — questions surfaced in session dialogue but not yet in corpus (draft text, target lens, session evidence)
- `## Session citations` — every session artefact this synthesis draws from with one-line contribution note

### The five brand-extensions beyond discovery's synthesise-foundation

1. **Multi-file bundle output**. discovery writes one file (`foundation.md`); synthesise-system writes nine files at `.context/brand/subjects/{subject-id}/system/`: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/system-prompt.md` + `prompts/{content-type}.md` per content type, `llms.txt`, `llms-full.txt`. Plus optional `theme.json` behind `target=wp` flag.

2. **Three-branch pre-init refusal**. discovery has two branches (Branch A: tree absent; Branch B: <4 syntheses present). Brand has three: foundation absent (Branch 1, takes precedence); brand tree absent (Branch 2); fewer than three category syntheses present (Branch 3).

3. **Five-Element Contract**. discovery's contract has four elements (Schema / Regeneration / Provenance / Commit). Brand adds Element 5 Transform-Not-Author — load-bearing because synthesise-system has more authoring latitude than synthesise-foundation, and the discipline that the route composes rather than authors is what keeps it idempotent under regeneration.

4. **Cross-source schema alignment with external standards**. tokens.json must follow DTCG v1 (W3C Design Tokens Format Module — stable Oct 2025); rules.json must follow the Zeroheight do/don't/caution structured-data pattern; llms.txt + llms-full.txt follow the emerging AI-crawler convention; voice.yaml schema mirrors spec.md Data Models / Bundle outputs section byte-for-byte.

5. **Optional theme.json behind target=wp flag**. When the user passes `target=wp` as a third positional argument, the bundle additionally emits `theme.json` aligned with WordPress block-theme conventions. When the flag is absent, `theme.json` is not produced.

### The lazy-context-loading bound (AC11)

The route's read scope: three category syntheses + one foundation + one framework registry + up to 24 session artefacts (one per framework that produced one — the highest-version artefact per framework) + optionally one preferences.yaml + optionally one existing bundle directory. The route does NOT pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md` and does NOT pre-load the question corpus at `.context/brand/questions/{framework-id}/`. The bound is bounded by corpus content, not by registry size — even at v2's 30+ framework scale, the bound holds because each framework contributes at most one session artefact per session run.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/synthesise-system/SKILL.md`

YAML frontmatter:

- `name: synthesise-system`
- `description:` — names what the route does + trigger phrases ("synthesise system", "generate brand bundle", "produce design system", "run synthesise-system", "create the system bundle")
- `argument-hint: <subject-id> [target=wp]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Body sections (H2 in order, with H3 sub-sections under Phase-Gated Synthesis Flow and The Five-Element Contract):

1. Opening role-statement paragraph (no heading; sits between frontmatter and Philosophy section)
2. `## Philosophy and Lifecycle Role` — prose; transform-not-author, portable bundle for multi-consumer audiences, single-voice no-subagent, prose-over-lists communication style
3. `## Context Loading on Startup` — numbered list, 9 loads (foundation check at step 3, brand-tree check at step 4, syntheses check at step 5, lazy-context-loading bound named at end)
4. `## Pre-init / Insufficient-Syntheses Refusal` — three branches (foundation absent; brand tree absent; insufficient syntheses); Branch 1 takes precedence
5. `## Phase-Gated Synthesis Flow` — H2 with three H3 sub-sections (Phase 1 Load / Phase 2 Draft Bundle Proposal / Phase 3 Human Acceptance and Write), each with the canonical "Wait for user to explicitly approve moving forward" gate
6. `## The Five-Element Contract` — H2 with five H3 sub-sections (Element 1 Bundle Schema / Element 2 Regeneration Preservation / Element 3 Provenance Discipline / Element 4 Commit Discipline / Element 5 Transform-Not-Author)
7. `## Boundaries` — required statements as a prose section
8. `## What This Route Does NOT Do` — required negative-scope statements as a prose section

Length expectation: ~280-380 lines. Discovery's synthesise-foundation is 209 lines; the brand bundle expands Element 1 substantially (nine bundle files + the optional theme.json + per-file schemas) and adds Element 5 Transform-Not-Author. A file under 250 lines is a finding (under-specified — likely missing one or more bundle files or missing Element 5). A file over 450 lines is a finding (scope drift — likely pulling in content that belongs to source artefacts or rendering instructions that should live in implementation guides).

## What the new deliverable must NOT contain

- No fourth or sixth element in the contract. The Five-Element Contract is the load-bearing shape; collapsing Element 5 back into Element 1 (or splitting it into a sixth element) breaks the contract's symmetry with the audit grep.
- No autonomous Phase 2 → Phase 3 transition. The human-acceptance-before-write gate is the regeneration-preservation discipline's structural anchor; collapsing it breaks the discipline.
- No category-conditional branching in the SKILL body. The bundle composes from category syntheses, but the composition logic is not category-branched — it reads each synthesis verbatim and assembles the bundle.
- No `target=` value handling beyond `target=wp`. Unrecognised target values trigger a pause-and-clarify response, not silent ignore.
- No pre-loading of all 24 framework definition files or the full question corpus at startup. Lazy-context-loading discipline (AC11).
- No invention of content the source artefacts did not produce. Per Element 5 (Transform-Not-Author).
- No write operations outside `.context/brand/subjects/{subject-id}/system/`. The bundle subdirectory is the route's only write surface.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` has been edited since this briefing was written, that file's current structure wins for shape mirroring.
- If `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (session-artefact schema) has a different shape than this briefing describes, the live runner SKILL wins and the synthesise-system route's provenance-citations consumption must align with it.
- If `.frameworks/brand/routes/category-retrospective/SKILL.md` Element 3 (category synthesis five-section schema) has different H2 names, the live retrospective SKILL wins and the synthesise-system route's category-synthesis-reading logic must align with it.
- If `.context/praxis/specs/brand-creation-framework/spec.md` Data Models / Bundle outputs section has been edited (different bundle file list, different schemas), the spec wins.
