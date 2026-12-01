# Task Creation Result — bcf-6-1

## Task Overview

- **ID**: bcf-6-1
- **Phase**: 6 (Synthesis + ad-hoc routes)
- **Title**: Author synthesise-system SKILL with multi-file bundle output (DESIGN.html/md + tokens.json + voice.yaml + rules.json + prompts/ + llms.txt)
- **Complexity**: 4hr
- **Default model**: opus

**Position in spec.** Phase 6's first task. Authors the brand framework's terminal synthesis route — the route that transforms a populated subject's session artefacts and category syntheses into a multi-file bundle for designers, copywriters, and AI agents. Closes AC6 (bundle file completeness) and structurally advances A9 (markdown-sources + HTML-synthesis dual-format pattern). Critical predecessor of bcf-7-1 Scenario 3 (synthesis output behavioural validation).

## Template Catalogue Patterns Referenced

**Generator template — `templates/generator/session-skill.md` (adapted).** The session-skill template's canonical session-skill shape (conversational workshop with phase gates + accumulated state load + named artefact contract) applies cleanly. The synthesise-system runs a three-phase gated synthesis (Load → Draft Bundle Proposal → Human Acceptance and Write) with explicit "Wait for user to explicitly approve moving forward" gates per phase. The Four-Element Contract from session-skill expands to a Five-Element Contract for this route (adding Element 5 Transform-Not-Author) — load-bearing because synthesise-system's bundle composition has more authoring latitude than discovery's synthesise-foundation, and the discipline that the route composes rather than authors is what keeps it idempotent under regeneration.

**Pattern source — `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (canonical reference).** The brand synthesise-system mirrors discovery's synthesise-foundation shape verbatim at the structural level (frontmatter + opening role-statement + Philosophy + Context Loading + Pre-init/Insufficient-syntheses Refusal + Phase-Gated Synthesis Flow + Element Contract + Boundaries + What-Route-NOT-Do). Five documented brand-extensions: (1) multi-file bundle output (nine files vs single foundation.md); (2) three-branch refusal (foundation absent / brand tree absent / insufficient syntheses) vs discovery's two-branch refusal; (3) Five-Element Contract vs Four-Element; (4) external-standard alignments (DTCG v1 / Zeroheight / llms.txt); (5) optional theme.json behind target=wp flag.

**Evaluator template — `templates/evaluator/prompt-markdown-only.md` (adapted).** validations array is empty; deliverable is one SKILL.md file. Phase Po is skipped with codified rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow — eighteen-consecutive-precedent default-skip per templates/evaluator/prompt-markdown-only.md Phase Po codification applies). Phase A (Two-Pass Acceptance Audit) runs because the generator prompt prescribes Acceptance Reasoning Enumeration. Phase R does not apply.

Evaluator's Phase S extends the markdown-only template with EIGHT structural sub-checks specific to this task: S1 file presence + length (280-380 lines reflecting the multi-file extension); S2 frontmatter shape (argument-hint with [target=wp] optional slot); S3 seven-section H2 spine; S4 three-phase H3 spine + canonical gate sentence verbatim grep; S5 Five-Element Contract H3 spine + Element 1 nine-file enumeration + Element 5 four "does NOT" bullets; S6 cross-source schema parity verbatim greps (DTCG v1, Zeroheight, llms.txt, llms-full.txt, persona, voice-chart, tone-by-context, terminology-bank, do-dont-pairs, target=wp, theme.json, provenance-citations, logic-treatment-tags); S7 three-branch refusal shape + verbatim recovery-path strings per branch; S8 Boundaries + What-Route-NOT-Do required statements (lazy-context-loading AC11; one-subject-per-invocation; write-scope-is-bundle-only; transform-not-author cross-reference).

Evaluator's Phase P (Pattern-Parity) compares H2 / H3 / frontmatter shapes against discovery's canonical synthesise-foundation — variance expected only at the five documented brand-extensions. Phases P3/P4/P5 separately audit cross-source schema parity against spec.md Data Models, bcf-5-2 runner Element 3, and bcf-5-3 retrospective Element 3.

Evaluator's Phase Q (Qualitative Review) has EIGHT sub-checks tuning review criteria toward this task's domain: bundle file completeness; transform-not-author operationalised; regeneration-preservation discipline; provenance citations walkability; schema parity with external standards; lazy-context-loading preservation; single-voice main-thread; visual-rich HTML rendering description.

**Documentation template — `templates/documentation/deviation.md` (the deviation variant).** Selected because synthesise-system's bundle composition involves authoring latitude (HTML rendering shape; per-content-type prompt library entries; llms.txt structure; cross-cutting bundle-level integrations) that the plan describes at the schema level but does not specify at the rendering level. Deviations are expected and the documentation step must capture them with rationale. The likely deviations are `pre_approved: true` + `budget_counted: false` (authoring-latitude surfaces named in the plan); the documentation step is prepared to handle them without inflating the deviation budget.

## Validations Rationale

`validations: []`. The deliverable is one SKILL.md file (markdown). No type-check, lint, test, or build automation applies. Validation runs structurally via the evaluator's Phase S + P + Q + A. Per `.context/praxis/config/commands.json`, the project has TypeScript validations (`type-check`, `lint`, `test`, `build`) but none apply to markdown deliverables.

## Prompt Design Choices

**Generator prompt is optimised for**: (a) byte-for-byte schema parity with spec.md Data Models / Bundle outputs (the voice.yaml + rules.json + tokens.json schemas are the load-bearing canonical sources); (b) the session-skill phase-gated discipline (three explicit phase gates with the canonical "Wait for user..." sentence); (c) the Five-Element Contract spine with Element 5 Transform-Not-Author as the load-bearing brand-extension beyond discovery's four-element contract; (d) the three-branch pre-init refusal (foundation absent takes precedence — mirroring bcf-5-1 orchestrator's two-branch precedent and extending it).

**Context files chosen**:

- `generator/context-references.md` — the four-surface briefing: (Surface 1) pattern-source pointer at discovery's synthesise-foundation as the canonical reference; (Surface 2) anchor facts naming the five brand-extensions and the lazy-context-loading bound; (Surface 3) predecessor runtime-reads naming the schemas to mirror (bcf-5-2 runner Element 3 session-artefact schema; bcf-5-3 retrospective Element 3 category-synthesis five-section schema); (Surface 4) live-files-win override.
- `generator/canonical-sources.md` — the cross-source-schema-parity-briefing pattern. Carries verbatim quotes of (1) spec.md Data Models / Session artefact YAML appendix schema; (2) spec.md Data Models / Bundle outputs (the nine bundle files + per-file schemas); (3) spec.md Architecture Overview / Dual-format synthesis paragraph (the canonical text for Element 5 Transform-Not-Author); (4) the category synthesis five H2 section names; (5) DTCG v1 + Zeroheight + llms.txt convention pointers. Includes a verbatim `rg -F` self-check list for the generator to run after authoring Element 1 to pre-empt evaluator iterate rounds on schema-drift findings.

**Predecessor deviations reflected**:

- bcf-5-1 (orchestrator) — Context Loading step 10 added mtime tie-breaking by directory priority. Not relevant to bcf-6-1 directly; reflected only insofar as the synthesise-system route follows the same two-branch pre-init refusal precedent the orchestrator established and extends it to three branches.
- bcf-5-2 (runner) — Confirmed Element 3 YAML appendix schema byte-for-byte against bcf-1-3 File 2. This is the schema synthesise-system consumes for its provenance back-citations. canonical-sources.md quotes the schema verbatim and the generator prompt verifies with `rg -n` at Step 2.
- bcf-5-3 (retrospective) — Extended category synthesis from discovery's 3 sections to brand's 5 sections (added Weight-promotion candidates + Emerging questions). synthesise-system reads the five-section synthesis; canonical-sources.md quotes the five H2 section names verbatim. The Phase 1 Load step in the SKILL describes content extraction from each section.

## Lessons Applied

Two prescribed lessons (from `tasks/index.yaml` bcf-6-1 entry):

1. **`cross-source-schema-parity`** (weight 5, brand-spec's sixth application). The three-layer defence: (Layer 1) generator prompt's Step 5 names the schema parity contract explicitly and prescribes a verbatim `rg -F` self-check; (Layer 2) canonical-sources.md quotes the canonical text verbatim from spec.md Data Models / Session artefact + Data Models / Bundle outputs + Architecture Overview / Dual-format synthesis; (Layer 3) evaluator Phase S6 runs the confirmatory `rg -F` greps for thirteen identifiers (DTCG v1, Zeroheight, llms.txt, llms-full.txt, persona, voice-chart, tone-by-context, terminology-bank, do-dont-pairs, target=wp, theme.json, provenance-citations, logic-treatment-tags). Drift on any identifier produces an iterate-rollback before the SKILL ships.

2. **`conversational-skill-validation-discipline`** (weight 3). The synthesise-system runner IS the SKILL's runtime; its prose detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose. The generator prompt's Step 4 prescribes the three phase gates' canonical "Wait for user to explicitly approve moving forward" sentence verbatim; the three Refusal branch messages are quoted as code blocks for verbatim recording. The Element 5 four "does NOT" bullets are auditable units the evaluator and Phase 7 validation can spot-check independently.

## Concerns and Risks

**Scope**: nine bundle files + optional theme.json + three external-standard alignments + Five-Element Contract — this is the densest single SKILL in the brand framework. The 280-380 line range may be tight; the SKILL could legitimately land at 380+ lines if the bundle file schemas need fuller per-file description. The evaluator's S1 line-range threshold is conservative; if the actual file lands at 390-420 lines, observation-only rather than finding.

**External-standard drift**: DTCG v1 was stable as of Oct 2025; the spec's Gotchas paragraph names the stable-version URL. If DTCG v1.1 ships before Phase 7, the tokens.json schema is forward-debt; the SKILL prose names "DTCG v1" specifically (not "DTCG latest") so the version pin is auditable. Similar forward-debt for the emerging llms.txt convention — if the convention standardises differently before Phase 7, re-run synthesise-system after updating the SKILL's llms.txt description.

**Authoring-latitude vs runtime divergence**: the documentation template variant choice (deviation) anticipates HTML rendering / per-content-type prompts / llms.txt structure as authoring-latitude surfaces. If the generator instead chooses to omit a required bundle file or add a tenth required file beyond the spec's nine, that crosses into runtime divergence and must be `pre_approved: false` + `budget_counted: true`. The deviation template's mechanical verification (`rg '^\s*deviations: \[\]'` to confirm the task-level array is populated) catches the documentation gap.

**bcf-6-3 dependency**: foundation-impact (bcf-6-3) reads the `provenance-citations` YAML field that bcf-5-2's runner writes. synthesise-system also reads `provenance-citations` for its bundle's back-citations. The two routes consume the same schema; the cross-source-schema-parity discipline at authoring time keeps them aligned. Drift on this field between bcf-5-2, bcf-6-1, and bcf-6-3 cascades into broken downstream consumption — the canonical-sources.md briefing quotes the schema verbatim and the evaluator's P4 phase audits it.

## Files Produced

- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/index.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/manifest.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/handoffs/index.yaml` (empty entries)
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/generator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/generator/context-references.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/generator/canonical-sources.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/evaluator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/documentation/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/handoffs/task-creation-result.md` (this file)

The generator's deliverable, when bcf-6-1 runs through work-next, will be:

- `.frameworks/brand/routes/synthesise-system/SKILL.md` (new file, ~280-380 lines)
