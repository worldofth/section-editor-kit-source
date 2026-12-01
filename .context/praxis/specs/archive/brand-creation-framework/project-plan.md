# Implementation Plan: Brand Creation Framework

**Spec**: `.context/praxis/specs/brand-creation-framework/spec.md`
**Created**: 2026-06-05
**Complexity**: ~38hr (sum across all seven phases)

> **Post-completion amendment (2026-07-01) — `init` decoupled from the discovery foundation.**
> The `init` route was originally planned (bcf-1-3, below) with a foundation pre-init refusal that took a `{subject-id}` and ran before the idempotence check. That coupling has been removed: `init` is now project-scoped and subject-agnostic, takes no subject id, and refuses only on idempotence. The discovery-foundation prerequisite is enforced per-subject by the six subject-scoped routes, not by `init`. The bcf-1-3 passages describing init's foundation refusal (Step 1, the "Critically" note, the Gotchas paragraph, and the `/brand init {subject-id}` handoff forms) are superseded by this note; per-route foundation refusals elsewhere in this plan are unchanged. See the matching amendment in `spec.md`.

## Approach

The implementation builds a sibling-to-discovery framework at `.frameworks/brand/` plus `.context/brand/` project state plus `.claude/skills/brand.md` dispatch SKILL. Work is markdown and YAML throughout — no application code, no React, no PHP. The frame is **mirror discovery, vary only where shape demands** (the two ad-hoc routes `check` and `foundation-impact`, the multi-file synthesis bundle, Logic-vs-Treatment tagging at framework-close, Visual + System workshop visual-artefact authoring permission).

We're using the discovery v2 framework topology as the load-bearing reference shape because:

The discovery v1→v2 collapse (closed 2026-06-05) just proved the **one shared per-framework runner from day one** discipline — `brand-framework` handles all 24 frameworks by reading each framework's definition file at runtime, with no category-conditional branching in the SKILL body. Repeating discovery's v1 four-category-SKILL pattern would recreate the duplication problem.

The framework registry shape (`{id, category, status, file}`) and the per-framework question-corpus shape (`{coverage_lenses, questions: [{id, weight, lens, status, summary, file}]}`) are validated patterns that scale from 13 frameworks (discovery) to 24 (brand) without schema modification. The orchestrator's lazy-context-loading discipline (registry + state surface + ONE content-surface excerpt) is bounded by responsibility, not by corpus size — it holds at 24 frameworks the same way it holds at 13.

The init-route scaffold pattern (8 inline files + 3 recursive copies from `.frameworks/{name}/templates/`) cleanly handles the bulk seed content (24 framework definitions + ~150 question corpora + 3 category templates) without ballooning the route SKILL itself.

The slash-command dispatch surface at `.claude/skills/{name}.md` is the deterministic dispatch front; the route SKILL is the dynamic execution back. Both layers are inherited from praxis + discovery.

### Alternatives Considered

**Per-category brand-framework SKILLs (4 separate runners, one per category)** — Rejected. Discovery v1→v2 demonstrated that near-duplicate category SKILLs collapse to ~95% prose with mechanical substitutions. Repeating the v1 pattern would re-set the same trap. The shared runner ships from day one.

**Skip Logic-vs-Treatment tagging in v1, defer to v2 promotion** — Rejected. The tag is the bridge between human rationale and AI-applicable structured output — without it, the synthesis bundle's AI-readable surface is ambiguous. Option A (at framework-close) is the lightest discipline that still produces the tag; v2 can upgrade to Option C in-composition when at-close feels mechanical.

**Single bundle output file (one DESIGN.md)** — Rejected. Different consumption purposes need different files. AI agents want `voice.yaml` + `tokens.json` + `llms.txt` directly; humans want `index.html` for rendered preview; design tools want `tokens.json` as DTCG; WordPress wants `theme.json`. The multi-file bundle is non-negotiable for the AI-consumption promise.

**Eager bundle synthesis (workshop-close re-emits affected bundle slices)** — Rejected. Lazy is simpler; the user runs `synthesise-system` when they want a fresh bundle. Source artefacts remain the source of truth; bundle is derived.

**Practice category as a heavyweight ongoing-governance layer** (BDRs, audit cadence, distinctive-asset register, drift logs, refusal artefacts) — Rejected on user feedback. Brand at agency-scale-for-medium-to-large-companies is external customer-facing published reference work consumed by designers/copywriters/AI agents producing brand-conformant work, NOT a live operational governance system. Replaced with two lightweight ad-hoc routes: `check` and `foundation-impact`.

**HTML throughout (workshop sessions and bundle)** — Rejected. HTML in conversational workshop loop creates friction, diff noise, and AI-consumption noise. Markdown sources + HTML synthesis output is the pattern.

## Implementation Phases

Sequential execution only per project convention; no parallel mode.

### Phase 1: Bootstrap infrastructure

**Goal**: Author the framework's structural skeleton — dispatch SKILL, route catalogue, framework README, communication-style reference, three category templates, and the `init` route SKILL itself. After this phase, `/brand` returns the route catalogue and `/brand init` scaffolds an empty-but-correct `.context/brand/` tree (still empty of frameworks/questions until Phases 2–4 land).

**Complexity**: 3hr
**Dependencies**: None

**Tasks**:

1. **bcf-1-1**: Author dispatch SKILL + routes catalogue + README + communication-style
   - Files:
     - `.claude/skills/brand.md` (create)
     - `.frameworks/brand/routes.md` (create)
     - `.frameworks/brand/docs/README.md` (create)
     - `.frameworks/brand/references/communication-style.md` (create)
     - Create directories `.frameworks/brand/`, `.frameworks/brand/routes/`, `.frameworks/brand/docs/`, `.frameworks/brand/references/`, `.frameworks/brand/templates/`, `.frameworks/brand/templates/categories/`, `.frameworks/brand/templates/frameworks/`, `.frameworks/brand/templates/questions/` if absent
   - Pattern: Mirror discovery's equivalents exactly, varying only the framework name and route catalogue:
     - Dispatch SKILL: model on `.claude/skills/discovery.md` (or `.claude/skills/praxis.md`); identical dispatch logic — resolve to `.frameworks/brand/routes/<arg1>/SKILL.md`; same Empty Arg and Unknown Route shapes pointing at `.frameworks/brand/routes.md`
     - routes.md: model on `.frameworks/discovery/routes.md`; 8 H3 entries (Bootstrap `init`; Workshop `brand`, `brand-framework`; Evolution `category-retrospective`, `review-questions`; Synthesis `synthesise-system`; Ad-hoc `check`, `foundation-impact`); each with one-paragraph description + trigger phrases
     - README.md: model on `.frameworks/discovery/docs/README.md`; ~10 lines naming what the framework does and where its state lives
     - communication-style.md: copy verbatim from `.frameworks/discovery/references/communication-style.md` (the prose-over-lists convention applies uniformly to both frameworks)
   - Validation: Structural read — each of the 4 files exists, dispatch SKILL has the resolve-route logic, routes.md has exactly 8 H3 route entries, README has one-paragraph framework description, communication-style.md byte-matches discovery's
   - Generator template: `coding/skill-implementation.md` -- task creates praxis-framework dispatch infrastructure; primary output is markdown prompt + reference content
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.claude/skills/discovery.md` -- canonical reference for dispatch SKILL shape
     - `.claude/skills/praxis.md` -- second dispatch SKILL example for confidence
     - `.frameworks/discovery/routes.md` -- canonical reference for route catalogue shape
     - `.frameworks/discovery/docs/README.md` -- README shape reference
     - `.frameworks/discovery/references/communication-style.md` -- verbatim-copy source
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements section names the exact route inventory

2. **bcf-1-2**: Author 3 category template files
   - Files:
     - `.frameworks/brand/templates/categories/verbal.md` (create)
     - `.frameworks/brand/templates/categories/visual.md` (create)
     - `.frameworks/brand/templates/categories/system.md` (create)
   - Pattern: Mirror discovery's category template shape at `.frameworks/discovery/templates/categories/identity.md` (10 lines: H1 category name + `## Character` paragraph + `## Default ordering` paragraph). Each brand category template carries:
     - Verbal: Character paragraph (verbal identity precedes visual; covers naming, voice, narrative, terminology, AI-voice); Default ordering paragraph (brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice)
     - Visual: Character paragraph (visual direction consumes verbal's Aaker dimensions, archetype, three-words); Default ordering (semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs)
     - System: Character paragraph (codification of verbal voice + visual principles into token + component artefacts; more structured form-fill than open dialogue); Default ordering (token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules)
   - Validation: Structural read — each file has H1 + `## Character` (one paragraph) + `## Default ordering` (one paragraph)
   - Generator template: `coding/general.md` -- task creates static markdown data files, no skill prompt logic
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/templates/categories/identity.md` -- canonical category-template shape reference
     - `.frameworks/discovery/templates/categories/messaging.md` -- second category-template example
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements section names the framework ordering per category

3. **bcf-1-3**: Author `init` route SKILL
   - Files: `.frameworks/brand/routes/init/SKILL.md` (create); create directory `.frameworks/brand/routes/init/` if absent
   - Pattern: Mirror `.frameworks/discovery/routes/init/SKILL.md`'s structure. *(Per the 2026-07-01 amendment, brand init carries NO foundation refusal — it is subject-agnostic like discovery's init. Step 1 is idempotence only; the route has 4 steps, not 5.)*
     - Step 1: Pre-flight idempotence check — refuse with structured message if `.context/brand/` exists and is non-empty. This is init's only refusal gate.
     - Step 2: Create directories — `.context/brand/`, `.context/brand/categories/`, `.context/brand/config/`, `.context/brand/frameworks/`, `.context/brand/questions/`, `.context/brand/subjects/`, `.context/brand/templates/`
     - Step 3: Write 8 inline scaffold files + run 3 recursive copy operations
       - 8 inline files (mirror discovery's inline File 1–File 8 shapes, substitute brand-specific content):
         - File 1: `.context/brand/frameworks/index.yaml` — framework registry with `total_frameworks: 24`, 3 categories, 24 framework entries (9 verbal + 9 visual + 6 system)
         - File 2: `.context/brand/templates/session.md` — workshop session artefact template (prose narrative + structured YAML appendix with `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`)
         - File 3: `.context/brand/templates/category-synthesis.md` — category synthesis template (tensions held + cross-session patterns + session citations)
         - File 4: `.context/brand/templates/brand-system.md` — final synthesis bundle markdown shape (at-a-glance + verbal identity + visual logic + design system + next steps + provenance)
         - File 5: `.context/brand/templates/questions-index.yaml` — per-framework question-index schema with `coverage_lenses`, `questions[]` shape
         - File 6: `.context/brand/templates/question-detail.md` — per-question detail schema (H1 question text + Purpose + Expectation + Deployment hints + History)
         - File 7: `.context/brand/templates/framework-detail.md` — per-framework definition schema (H1 + Purpose + Coverage map + Facilitator notes + Primary sources)
         - File 8: `.context/brand/config/preferences.yaml` — empty preferences stub (facilitator-tone, question-weight-bump-increment, prompt-for-session-notes-at-close, logic-treatment-prompt-style)
       - 3 recursive copies from `.frameworks/brand/templates/` (these copy the Phase 2–4 outputs):
         - `cp -r .frameworks/brand/templates/questions/* .context/brand/questions/`
         - `cp -r .frameworks/brand/templates/frameworks/* .context/brand/frameworks/`
         - `cp -r .frameworks/brand/templates/categories/* .context/brand/categories/`
     - Step 4: Verification — directory check, file check (with row counts: 24 framework definitions, 24 question corpora subdirectories, 3 category guidance files), format-validity check, on-failure protocol
     - Step 5: Success report with summary of what was created
   - Critically *(superseded by the 2026-07-01 amendment)*: init carries no foundation refusal; the idempotence check is init's first and only refusal gate. The per-subject foundation prerequisite is enforced by the subject-scoped routes, not here.
   - Validation: Structural read — frontmatter present, 4 steps present, idempotence-only refusal (no foundation gate), 8 inline files documented, 3 copy operations documented, verification table present
   - Generator template: `coding/skill-implementation.md` -- task creates praxis-framework infrastructure SKILL with substantial inline scaffold content
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/init/SKILL.md` -- canonical reference for the 5-step init route shape (this is the model)
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements section names every inline file and copy operation
     - `.frameworks/discovery/templates/session.md` -- v1-format reference for session-artefact YAML appendix shape (extend with logic-treatment-tags + provenance-citations)
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- live foundation file *(originally init's pre-init refusal target; per the 2026-07-01 amendment init no longer checks it — the per-subject routes do)*; reference for the expected file path

**Gotchas**:

*(Superseded by the 2026-07-01 amendment.)* As originally planned, brand init did BOTH a foundation refusal and an idempotence refusal, foundation-first. That two-check design was removed: init now does the idempotence refusal only (refuse if `.context/brand/` exists and is non-empty), with a structured message naming the recovery path. Init mirrors discovery init exactly on this point — a single idempotence gate, no foundation prerequisite. The foundation prerequisite is enforced per-subject by the subject-scoped routes.

The 3 recursive copy operations in init's Step 3 depend on Phases 2–4 having populated `.frameworks/brand/templates/frameworks/`, `.frameworks/brand/templates/questions/`, and `.frameworks/brand/templates/categories/` with content. Authoring the init SKILL in Phase 1 documents the copy operations; the operations only succeed once the templates exist. This is the same dependency shape discovery had — init describes the copies; the seed corpus authoring is separate work.

The init SKILL's session-template (File 2) must include `logic-treatment-tags` and `provenance-citations` in the YAML appendix schema. These are extensions beyond discovery's session template — Phase 5's brand-framework runner writes them, the init template documents the schema. Cross-source schema parity between init's File 2 template and Phase 5's runner is the discipline; if they drift, the runner writes a shape the init template doesn't document.

### Phase 2: Verbal frameworks + question corpus

**Goal**: Author the 9 Verbal framework definitions and their question corpora at `.frameworks/brand/templates/frameworks/` and `.frameworks/brand/templates/questions/`. These are the seed content that init copies into `.context/brand/` at scaffold time.

**Complexity**: 6hr
**Dependencies**: Phase 1 (the template directory structure must exist)

**Tasks**:

1. **bcf-2-1**: Author 9 Verbal framework definition files
   - Files (create each):
     - `.frameworks/brand/templates/frameworks/brand-architecture.md`
     - `.frameworks/brand/templates/frameworks/naming.md`
     - `.frameworks/brand/templates/frameworks/aaker-dimensions.md`
     - `.frameworks/brand/templates/frameworks/archetype-expression.md`
     - `.frameworks/brand/templates/frameworks/voice-system.md`
     - `.frameworks/brand/templates/frameworks/terminology-bank.md`
     - `.frameworks/brand/templates/frameworks/do-dont-pairs.md`
     - `.frameworks/brand/templates/frameworks/messaging-hierarchy.md`
     - `.frameworks/brand/templates/frameworks/ai-voice.md`
   - Pattern: Mirror `.frameworks/discovery/templates/frameworks/ikigai.md` shape for each definition:
     - H1 framework name
     - `## Purpose` (2–3 paragraph intellectual lineage + place in category)
     - `## Coverage map` (3–5 lens entries with one-line descriptions each)
     - `## Facilitator notes` (1–2 paragraph practical guidance, where depth opens, where friction emerges, recruitment relationships with sibling frameworks)
     - `## Primary sources` (canonical citations)
   - Content per framework: draw from `.context/praxis/research/brand-creation-framework/research-summary.md` for source material (Aaker, Olins, Lexicon, Catchword, Operative Words, Mark & Pearson, Podmajersky, NN/G, Colman, etc.)
   - Validation: Structural read — each of 9 files has H1 + Purpose + Coverage map + Facilitator notes + Primary sources sections
   - Generator template: `coding/general.md` -- task creates static markdown data files (framework definitions are reference content, not skill prompts)
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/templates/frameworks/ikigai.md` -- canonical framework-definition shape reference
     - `.frameworks/discovery/templates/frameworks/storybrand.md` -- second framework-definition example
     - `.frameworks/discovery/templates/frameworks/three-word-brief.md` -- third framework-definition example
     - `.context/praxis/research/brand-creation-framework/research-summary.md` -- the source material (verbal-identity section names each framework's authors, methods, and citations)
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements section names each Verbal framework and its purpose

2. **bcf-2-2**: Author 9 Verbal question corpora
   - Files (create per framework):
     - `.frameworks/brand/templates/questions/brand-architecture/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/naming/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/archetype-expression/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/voice-system/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/terminology-bank/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/do-dont-pairs/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/messaging-hierarchy/index.yaml` + per-question detail files
     - `.frameworks/brand/templates/questions/ai-voice/index.yaml` + per-question detail files
     - Target ~5–8 questions per framework (≈55–70 total questions for Verbal)
   - Pattern: Mirror discovery's question corpus shape:
     - `index.yaml`: `total_questions`, `weight_scale`, `framework_id`, `framework_category: verbal`, `coverage_lenses` (must match the framework definition's coverage map), `questions[]` with `{id, weight, lens, status, summary, file}` entries
     - Per-question detail file: H1 (the question as asked) + `## Purpose` + `## Expectation` + `## Deployment hints` (optional) + `## History` (created date + source citation + weight history)
     - Initial weights: 2 (repeated) for most; 3 (established) for foundational questions like Aaker primary dimension or archetype-pair identification
   - Question source material: research-summary.md verbal section, the prior Claude brief in the original user message, and the spec's framework descriptions. Each question must target a specific lens from the framework's coverage map.
   - Validation: Structural read — 9 index.yaml files parse as YAML with the expected schema; each framework directory contains the question detail files referenced by its index; `coverage_lenses` in each index.yaml matches the corresponding framework's coverage map
   - Generator template: `coding/general.md` -- task creates static YAML + markdown data files
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/discovery/questions/ikigai/index.yaml` -- canonical question-corpus index shape
     - `.context/discovery/questions/ikigai/what-makes-time-disappear.md` -- canonical question-detail shape
     - `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md` -- second question-detail example
     - `.frameworks/brand/templates/frameworks/brand-architecture.md` -- predecessor task's output; coverage_lenses must match
     - `.frameworks/brand/templates/frameworks/voice-system.md` -- predecessor task's output for the consolidated voice-system framework (Podmajersky chart + NN/G spectra + tone-by-context)
     - `.context/praxis/research/brand-creation-framework/research-summary.md` -- source material
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements section

**Gotchas**:

The `voice-system` framework consolidates three prior-brief items (voice-chart + voice-spectra + tone-by-context). Its coverage_lenses must cover all three dimensions — recommend 5 lenses: `concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`. Questions span all five.

The `ai-voice` framework is the AI-readable voice differentiator and is more output-driven than question-driven (its deliverables are schemas + templates + eval cases, not pure conversation). Its question corpus is smaller (~3–4 questions) and focuses on persona definition + content-type coverage + eval-case design. The bulk of ai-voice's output is generated by the brand-framework runner's session-close step, not by question deployment.

Question authoring is intellectual work — each question must surface depth on its target lens. Don't ship surface-level questions ("what's your voice?"); aim for the depth surface ("when you look at your reference collection, what's the colour quality that keeps recurring?" pattern from the prior brief). Weight calibration starts at 2 (repeated); category-retrospective promotes to 3+ once usage signal accumulates.

### Phase 3: Visual frameworks + question corpus

**Goal**: Author the 9 Visual framework definitions and their question corpora.

**Complexity**: 6hr
**Dependencies**: Phase 1 (template directory structure)

**Tasks**:

1. **bcf-3-1**: Author 9 Visual framework definition files
   - Files (create each):
     - `.frameworks/brand/templates/frameworks/semiotic-positioning.md`
     - `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md`
     - `.frameworks/brand/templates/frameworks/visual-spectra.md`
     - `.frameworks/brand/templates/frameworks/reference-gathering.md`
     - `.frameworks/brand/templates/frameworks/pattern-surfacing.md`
     - `.frameworks/brand/templates/frameworks/distilled-principles.md`
     - `.frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md`
     - `.frameworks/brand/templates/frameworks/sensorial-coherence.md`
     - `.frameworks/brand/templates/frameworks/inclusive-inputs.md`
   - Pattern: Same as bcf-2-1 (mirror ikigai.md shape). Each Visual definition's Facilitator notes section should note when the framework recruits from Verbal (e.g., aaker-visual-bridge recruits aaker-dimensions; reference-gathering recruits archetype-expression) and when visual-artefact embedding is expected (mermaid diagram for semiotic-positioning's square; HTML swatches for visual-spectra positions; image references for reference-gathering).
   - Content per framework: draw from research-summary.md (Greimas, Semprini, Spence, Hübner, MIT Media Lab, Microsoft Inclusive Design Toolkit, Barthes, Bonsiepe, Vignelli, COLLINS, Wolff Olins).
   - Validation: Structural read — each of 9 files has H1 + Purpose + Coverage map + Facilitator notes + Primary sources
   - Generator template: `coding/general.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/templates/frameworks/ikigai.md` -- shape reference
     - `.frameworks/brand/templates/frameworks/aaker-dimensions.md` -- Verbal predecessor; aaker-visual-bridge consumes this framework's primary + secondary dimensions
     - `.frameworks/brand/templates/frameworks/archetype-expression.md` -- Verbal predecessor; reference-gathering's reasoning ties to archetype
     - `.context/praxis/research/brand-creation-framework/research-summary.md`
     - `.context/praxis/specs/brand-creation-framework/spec.md`

2. **bcf-3-2**: Author 9 Visual question corpora
   - Files (create per framework, mirror bcf-2-2 shape):
     - `.frameworks/brand/templates/questions/{framework-id}/index.yaml` + per-question detail files for each of the 9 Visual frameworks
     - Target ~5–8 questions per framework (≈55–70 total questions)
   - Pattern: Same as bcf-2-2 (mirror discovery's question corpus shape). Visual frameworks have lens-specific affordances: `reference-gathering` questions cover aspirational/adjacent/anti-references separately; `pattern-surfacing` questions guide the AI's cross-reference analysis; `distilled-principles` questions test principle quality (is each principle testable as a rule?).
   - Validation: Structural read — 9 index.yaml files parse correctly; coverage_lenses match the framework definitions
   - Generator template: `coding/general.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/discovery/questions/ikigai/index.yaml` -- shape reference
     - `.context/discovery/questions/ikigai/what-makes-time-disappear.md` -- question-detail shape
     - `.frameworks/brand/templates/frameworks/semiotic-positioning.md` and the 8 other Visual definitions (predecessor outputs for coverage_lenses parity)
     - `.context/praxis/research/brand-creation-framework/research-summary.md`
     - `.context/praxis/specs/brand-creation-framework/spec.md`

**Gotchas**:

`semiotic-positioning` produces a 4-corner square structure (A / not-A / B / not-B with axes). Questions deploying this framework must surface the not-A and B axes explicitly, not just A. The visual-artefact authoring pattern includes a mermaid diagram for the square at session close; the question for that lens prompts the user to articulate the 4 corners as part of the answer.

`reference-gathering` is the highest-volume framework — minimum 8 aspirational + 5 adjacent + 5 anti-references per the prior brief. Its question corpus is structurally simpler than other Visual frameworks (~3–4 questions, mostly prompting for the reference categorisation and reasoning), but its session artefacts grow the largest because they include the reference list itself. The framework definition's Facilitator notes section should call out that reference URLs/paths go into the session prose and image files go to `.context/brand/subjects/{subject-id}/assets/references/{category}/` (an init responsibility — Phase 1's init creates the directory structure; this framework's session populates it).

`sensorial-coherence` is digital-only for v1 — it flags non-visual channels but does not generate sonic outputs. Its Facilitator notes section explicitly scopes to motion (covered in System category's `spacing-shape-motion`) and defers sonic to v2. Don't ship questions that assume sonic deliverables.

`inclusive-inputs` differs from accessibility QA — it feeds Microsoft IDT principles in as visual-direction *constraints* (e.g., "approachable" brand-IS implies contrast minimums, motion-tolerance, cognitive-load decisions at the principles stage). Its questions surface these constraints alongside the visual-direction work, not after it.

### Phase 4: System frameworks + question corpus

**Goal**: Author the 6 System framework definitions and their question corpora.

**Complexity**: 3hr
**Dependencies**: Phase 1 (template directory structure)

**Tasks**:

1. **bcf-4-1**: Author 6 System framework definition files
   - Files (create each):
     - `.frameworks/brand/templates/frameworks/token-architecture.md`
     - `.frameworks/brand/templates/frameworks/colour-system.md`
     - `.frameworks/brand/templates/frameworks/typography-system.md`
     - `.frameworks/brand/templates/frameworks/spacing-shape-motion.md`
     - `.frameworks/brand/templates/frameworks/imagery-iconography.md`
     - `.frameworks/brand/templates/frameworks/components-and-rules.md`
   - Pattern: Same as bcf-2-1 + bcf-3-1. System frameworks have a structured-form-fill bias rather than open dialogue — their Facilitator notes sections should call this out (the workshop is more "fill in this token category's values + rationale" than "explore this concept"). Visual-artefact embedding is heavy (token swatches for colour-system, type samples for typography-system, component metadata tables for components-and-rules).
   - Content per framework: draw from research-summary.md design-system section (Nathan Curtis EightShapes naming grammar, Material 3 roles + HCT, IBM Carbon layer model + expression axes, Atlassian token lifecycle, shadcn registry, llms.txt convention, W3C DTCG v1, Brad Frost subatomic + recipes).
   - Validation: Structural read — each of 6 files has H1 + Purpose + Coverage map + Facilitator notes + Primary sources
   - Generator template: `coding/general.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/templates/frameworks/ikigai.md` -- shape reference
     - `.frameworks/brand/templates/frameworks/aaker-visual-bridge.md` -- Visual predecessor; colour-system + typography-system consume aaker-visual-bridge outputs
     - `.frameworks/brand/templates/frameworks/distilled-principles.md` -- Visual predecessor; System decisions implement Logic principles as token constraints
     - `.context/praxis/research/brand-creation-framework/research-summary.md`
     - `.context/praxis/specs/brand-creation-framework/spec.md`

2. **bcf-4-2**: Author 6 System question corpora
   - Files (create per framework, mirror bcf-2-2 / bcf-3-2 shape):
     - `.frameworks/brand/templates/questions/{framework-id}/index.yaml` + per-question detail files for each of the 6 System frameworks
     - Target ~5–8 questions per framework (≈35–45 total questions)
   - Pattern: Same as bcf-2-2. System questions are more form-fill than depth-surfacing — they prompt for token decisions and their rationale rather than open-ended reflection. Example: `colour-system` questions cover (a) seed colour selection rationale, (b) role assignment overrides from Material 3 defaults, (c) expression-axis settings (productive vs expressive), (d) WCAG pairings the user wants to assert beyond auto-generated.
   - Validation: Structural read — 6 index.yaml files parse correctly; coverage_lenses match framework definitions
   - Generator template: `coding/general.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/discovery/questions/ikigai/index.yaml` -- shape reference
     - `.frameworks/brand/templates/frameworks/token-architecture.md` -- predecessor; downstream System frameworks' tokens conform to its naming grammar + tier model + lifecycle
     - `.context/praxis/research/brand-creation-framework/research-summary.md`
     - `.context/praxis/specs/brand-creation-framework/spec.md`

**Gotchas**:

`token-architecture` runs first within the System category because every downstream System framework's outputs are tokens that conform to its naming grammar + tier model + lifecycle. The framework definition must call this out explicitly so the orchestrator's default-ordering surfaces token-architecture first; the category template (bcf-1-2) already establishes the ordering.

`colour-system` uses Material 3's algorithmic role generation from seed colour (~26 roles). The question corpus is shorter than Verbal/Visual frameworks because most decisions are derived rather than authored — the user picks a seed, the framework generates roles, the user overrides specific roles + adds expression-axis variants. Aim for ~4 questions: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions.

`spacing-shape-motion` is a combined framework covering 3 distinct token categories. Its coverage_lenses should split the three: `spacing-scale` (cluster vs layout per Atlassian/Polaris pattern), `shape-radius`, `motion-easing-and-duration`. Questions are distributed across the three lenses; not every session will touch all three.

`components-and-rules` produces the largest structured-data deliverable (per-component metadata + brandWeight tagging + do/don't structured JSON). The question corpus is small (~3–4 questions); the bulk of the deliverable is generated at session-close from prior Verbal + Visual + System outputs.

### Phase 5: Workshop machinery (orchestrator + runner + retrospective + review-questions)

**Goal**: Author the 4 workshop-shape route SKILLs that consume the seed content from Phases 2–4: `brand` orchestrator, `brand-framework` shared per-framework runner, `category-retrospective`, `review-questions`. After this phase, end-to-end workshop loop works: `/brand init` scaffolds → `/brand` suggests → `/brand brand-framework {subject-id} {framework-id}` runs → `/brand category-retrospective {subject-id} {category}` aggregates.

**Complexity**: 9hr
**Dependencies**: Phases 1 (template structure + init exists), 2, 3, 4 (seed templates exist for the runner to read)

**Tasks**:

1. **bcf-5-1**: Author `brand` state-aware orchestrator SKILL
   - Files: `.frameworks/brand/routes/brand/SKILL.md` (create); create directory `.frameworks/brand/routes/brand/` if absent
   - Pattern: Mirror `.frameworks/discovery/routes/discovery/SKILL.md` shape exactly:
     - Frontmatter: `name: brand`, description naming state-aware brand orchestrator, `argument-hint: <subject-id>` (optional), `user-invocable: true`, `model: sonnet`, `effort: max`
     - Context Loading: framework registry + per-subject state surface (sessions/, syntheses/, ad-hoc artefacts under `check/` and `foundation-impact/`) + ONE content-surface excerpt from most-recent-artefact + foundation existence check
     - Pre-init refusal (foundation absent): same shape as discovery's
     - Pre-init refusal (brand tree absent): point at `/brand init`
     - Lazy-walk suggestion priority: re-entry candidates with follow-up signal → next-pending framework in current category by registry order → first framework of next category → category-retrospective when category fully artefacted → synthesise-system when 3 syntheses present → three-options shape at full corpus close → suggestion of `check` or `foundation-impact` only on explicit user prompt
     - State-summary-plus-suggestion in a single response, no acknowledge gate
     - User-acceptance vocabulary: short affirmatives (yes, ok, go) + named framework
     - Dispatch boundary: orchestrator surfaces suggestion, user accepts, orchestrator dispatches as standard `/brand <route> {args}` invocation
   - Critical: orchestrator does NOT pre-load all 24 framework definitions or all ~150 questions. Read scope is bounded: registry (~24 entries) + state-surface filesystem glob + ONE content excerpt. Same lazy-context-loading discipline discovery v2 codified.
   - Validation: Structural read — frontmatter present, no acknowledge gate between state summary and suggestion, dispatch logic present, lazy-walk priority documented, registry-shape validator at startup
   - Generator template: `coding/skill-implementation.md` -- task creates praxis-framework infrastructure SKILL
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/discovery/SKILL.md` -- the canonical reference (this orchestrator mirrors discovery's exactly, varied only by route names and the 24-framework registry + 3 categories)
     - `.frameworks/praxis/routes/work-next/SKILL.md` -- the load-once-then-suggest-then-dispatch shape reference
     - `.context/praxis/specs/brand-creation-framework/spec.md`
     - `.frameworks/brand/routes/init/SKILL.md` -- Phase 1 output; the orchestrator points at it in pre-init refusal
     - `.frameworks/brand/references/communication-style.md` -- prose-over-lists convention

2. **bcf-5-2**: Author shared `brand-framework` per-framework runner SKILL
   - Files: `.frameworks/brand/routes/brand-framework/SKILL.md` (create); create directory if absent
   - Pattern: Mirror `.frameworks/discovery/routes/discovery-framework/SKILL.md` shape exactly:
     - Frontmatter: `name: brand-framework`, description naming single-framework session runner, `argument-hint: <subject-id> <framework-id>`, `user-invocable: true`, `model: opus`, `effort: max`
     - Context Loading: subject-id + framework-id args → framework registry → ONE framework definition → ONE question index → optional prior artefact for re-entry → optional preferences.yaml
     - Pre-init refusal: foundation missing + brand tree missing
     - Phase-Gated Session Flow (3 phases, mirror discovery's structure):
       - Phase 1: Subject Load + Re-entry Check (re-entry probe via glob `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`, route Continue / Fresh v{n+1} / Switch)
       - Phase 2: Conversational Workshop Loop (deploy questions iteratively from loaded question index, track coverage manually, surface gaps at break points, FOR VISUAL + SYSTEM CATEGORIES: facilitate visual-artefact embedding inline — mermaid diagrams, HTML swatches, SVG, image references; save standalone working artefacts to `assets/working/{session-id}/`)
       - Phase 3: Artefact Close (synthesise prose + YAML appendix INCLUDING `logic-treatment-tags` array — facilitator prompts user to tag each principle/asset/rule as `logic` or `treatment` with rationale + `provenance-citations` array naming foundation.md sections cited + per-framework commit)
     - Four-Element Contract (mirror discovery's):
       - Element 1: Re-entry detection (Continue / Fresh v{n+1} / Switch routing)
       - Element 2: Coverage-map tracking (manual v1)
       - Element 3: Session-artefact format (prose + YAML appendix with extensions: `logic-treatment-tags`, `provenance-citations`)
       - Element 4: Commit discipline (per-framework commit, narrow staging, `{framework-id} session for {subject-id} (v{n})` subject line)
     - NO category-conditional branching in SKILL body — discovery v1→v2 lesson
   - Critical extensions beyond discovery:
     - Logic-vs-Treatment tagging at Phase 3 close (Option A; new prompt: "For each of the principles/assets/rules this session produced, is it Logic (invariant — AI must enforce as hard constraint) or Treatment (variable — AI applies as soft preference)?")
     - Provenance-citations recording (each session records which foundation.md H2 sections it cited; substrate for foundation-impact route)
     - Visual-artefact authoring permission for Visual + System categories (Phase 2 facilitator may author mermaid/HTML/SVG/image-refs inline; working files land in `assets/working/{session-id}/`)
   - Validation: Structural read — frontmatter present, 3 phase gates, 4 Elements, NO `if category` / `category ==` / `switch.*category` matches (`rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md` returns 0); Element 3 schema includes logic-treatment-tags AND provenance-citations; Element 4 commit discipline present
   - Generator template: `coding/session-skill.md` -- task creates conversational workshop SKILL with phase gates and accumulated state load (this is the canonical session-skill template described in `.context/praxis/templates/composition-diagram.md`)
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` -- canonical reference (this runner mirrors discovery's pattern exactly, extends with logic-treatment-tags + provenance-citations + visual-artefact permission)
     - `.frameworks/brand/routes/brand/SKILL.md` -- Phase 5.1 output; the orchestrator's dispatch target shape
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Data Models section specifies the session-artefact YAML appendix schema including logic-treatment-tags and provenance-citations
     - `.frameworks/brand/templates/frameworks/aaker-dimensions.md` -- example framework definition the runner reads at dispatch time
     - `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` -- example question index the runner reads at dispatch time
     - `.frameworks/discovery/references/communication-style.md` (or brand's copy) -- prose-over-lists convention

3. **bcf-5-3**: Author `category-retrospective` SKILL
   - Files: `.frameworks/brand/routes/category-retrospective/SKILL.md` (create); create directory if absent
   - Pattern: Mirror `.frameworks/discovery/routes/category-retrospective/SKILL.md` exactly:
     - Frontmatter: `name: category-retrospective`, `argument-hint: <subject-id> <category>`, `user-invocable: true`, `model: opus`, `effort: max`
     - Context Loading: subject-id + category args → filter registry to category → load all framework definitions + question indexes in category → glob all session artefacts in category → existing category synthesis if present
     - Phase-Gated Retrospective Flow (3 phases): Analysis (aggregate structured signal in memory) → Dialogic Review (tensions, cross-session patterns, corpus mutations) → Write (synthesis + corpus mutations with human approval gate before mutation)
     - Output: `.context/brand/subjects/{subject-id}/syntheses/{category}.md` + optional question-corpus mutations under explicit user approval
   - Validation: Structural read — frontmatter, 3 phase gates, mutation human-approval discipline
   - Generator template: `coding/session-skill.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/category-retrospective/SKILL.md` -- canonical reference
     - `.frameworks/brand/routes/brand-framework/SKILL.md` -- Phase 5.2 output; produces the session artefacts this route aggregates
     - `.context/praxis/specs/brand-creation-framework/spec.md`
     - `.context/discovery/subjects/wp-component-editor/syntheses/identity.md` -- example category synthesis output
     - `.frameworks/brand/references/communication-style.md`

4. **bcf-5-4**: Author `review-questions` SKILL
   - Files: `.frameworks/brand/routes/review-questions/SKILL.md` (create); create directory if absent
   - Pattern: Mirror `.frameworks/discovery/routes/review-questions/SKILL.md` exactly:
     - Frontmatter: `name: review-questions`, `argument-hint: <subject-id> <framework-id>`, `user-invocable: true`, `model: opus`, `effort: max`
     - Conversational workshop for corpus maintenance outside session rhythm: add new questions, update text/metadata, retire questions, merge questions, adjust coverage maps, review weights
     - Phase-gated with explicit human approval before each mutation
     - Output: question-index and question-detail file edits under explicit user approval
   - Validation: Structural read — frontmatter, phase gates, mutation approval discipline
   - Generator template: `coding/session-skill.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/review-questions/SKILL.md` -- canonical reference
     - `.context/praxis/specs/brand-creation-framework/spec.md`
     - `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` -- example question index the route mutates

**Gotchas**:

The brand-framework runner's Element 3 session-artefact schema must match Phase 1's init session template (File 2) byte-for-byte on the YAML appendix keys. Cross-source schema parity discipline applies: if init's template documents `logic-treatment-tags` and `provenance-citations`, the runner writes them; conversely if the runner writes a new key, init's template must document it. Audit with `rg` after both files exist to confirm parity.

The orchestrator's content-surface excerpt must work for both workshop session artefacts AND ad-hoc artefacts under `check/` and `foundation-impact/`. The state-surface filesystem glob expands to multiple directories; the most-recent-artefact across all of them is the read target. This is an extension beyond discovery's orchestrator, which only reads workshop session artefacts.

The brand-framework runner's NO category-conditional branching discipline is verified by `rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md` returning 0 (and parallel greps for `category ==` and `switch.*category`). Any branching by category in the SKILL body is a design failure — facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, which the runner reads verbatim into context. If a category genuinely needs different behaviour (e.g., System's structured-form-fill bias vs Verbal's open dialogue), encode the variance in the framework definition's Facilitator notes section, not in the runner.

The Logic-vs-Treatment tagging prompt at Phase 3 close must be tagged as Option A in the SKILL prose so a future maintainer can find and upgrade to Option C without spelunking. Add a `## Future direction` H2 to the runner SKILL naming Option C as the v2 upgrade target.

### Phase 6: Synthesis + ad-hoc routes

**Goal**: Author the 3 routes that complete the framework's surface: `synthesise-system` (multi-file bundle transform), `check` (ad-hoc idea-vs-brand), `foundation-impact` (on-demand discovery-change analysis).

**Complexity**: 7hr
**Dependencies**: Phase 5 (the workshop machinery produces the artefacts these routes consume)

**Tasks**:

1. **bcf-6-1**: Author `synthesise-system` route SKILL with multi-file bundle output
   - Files: `.frameworks/brand/routes/synthesise-system/SKILL.md` (create); create directory if absent
   - Pattern: Mirror `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` shape but extend with multi-file bundle output:
     - Frontmatter: `name: synthesise-system`, description naming the synthesis route, `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet`, `effort: max`. Note: the SKILL's `model: sonnet` is the **runtime model** invoked when `/brand synthesise-system` is dispatched (transform-and-orchestration work, well-suited to sonnet given Element 5 Transform-Not-Author discipline). This is distinct from the task-pipeline `default_model:` in `tasks/index.yaml`, which authors the SKILL itself (typically opus for SKILL authoring of a Five-Element Contract). Two-model layering is intentional and load-bearing — do not conflate the runtime model with the task-execution model.
     - Context Loading: subject-id arg → probe `.context/brand/` exists → read foundation.md → read all category syntheses (verbal.md, visual.md, system.md) → glob all session artefacts in category-priority order → optional existing bundle for update mode
     - Pre-init refusal (branch precedence — Branch 1 fires before Branch 2 fires before Branch 3): Branch 1 foundation absent → Branch 2 brand tree absent → Branch 3 `<3 category syntheses present`. The branches are precedence-ordered, NOT parallel OR-conditions; the SKILL evaluates them in order and short-circuits at the first matching branch.
     - Phase-Gated Synthesis Flow (3 phases): Load → Draft Bundle Proposal → Human Acceptance + Write
     - Phase 3 produces ALL bundle files at `.context/brand/subjects/{subject-id}/system/`:
       - `index.html` (rendered visual-rich, embeds swatches/type-samples/diagrams)
       - `index.md` (markdown mirror, AI-consumable)
       - `tokens.json` (DTCG v1 format)
       - `voice.yaml` (persona + voice-chart + spectra + tone-by-context + terminology-bank + do-dont-pairs)
       - `rules.json` (do/don't/caution as structured data per Zeroheight pattern)
       - `prompts/system-prompt.md` (compiled brand voice as Claude system prompt)
       - `prompts/{content-type}.md` (one per content type: hero-headline, button, error-message, onboarding, social-post, blog-opener)
       - `llms.txt` (~5K-token index for AI crawlers)
       - `llms-full.txt` (full implementation context)
       - `theme.json` (optional, behind `target=wp` flag passed as third argument)
     - Element contract: Bundle schema (named output files + DTCG v1 alignment + voice.yaml schema), Regeneration preservation (preserve human-edited sections per discovery's pattern), Provenance discipline (citations from bundle back to session artefacts), Commit discipline (one synthesis = N bundle files = one commit)
     - Synthesis is a TRANSFORM, not original authorship — it reads sources, composes outputs; does not create new content
   - Validation: Structural read — frontmatter, 3 phase gates, bundle file list documented, transform-not-author discipline asserted; Element contract present
   - Generator template: `coding/session-skill.md` -- task creates phase-gated conversational synthesis SKILL with accumulated state load
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` -- canonical reference for synthesis phase-gated flow + regeneration preservation discipline
     - `.frameworks/brand/routes/brand-framework/SKILL.md` -- Phase 5.2 output; produces the session artefacts the synthesis transforms
     - `.frameworks/brand/routes/category-retrospective/SKILL.md` -- Phase 5.3 output; produces the category syntheses the synthesis reads
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Data Models section names every bundle file's schema
     - `.context/praxis/research/brand-creation-framework/research-summary.md` -- design-system section names DTCG v1 alignment + shadcn registry pattern + llms.txt convention
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- example foundation that brand artefacts cite via provenance-citations

2. **bcf-6-2**: Author `check` ad-hoc route SKILL
   - Files: `.frameworks/brand/routes/check/SKILL.md` (create); create directory if absent
   - Pattern: Lightweight conversational route — no phase gates, just structured prompts:
     - Frontmatter: `name: check`, description naming idea-vs-brand check, `argument-hint: <subject-id> <idea>`, `user-invocable: true`, `model: sonnet`, `effort: max`
     - Context Loading: subject-id + idea args → probe `.context/brand/` exists → load ONLY the relevant framework artefacts based on idea text (e.g., if idea is a tagline, load Verbal's messaging-hierarchy + voice-system; if idea is a colour, load Visual's colour decisions + System's colour-system)
     - Pre-init refusal: foundation absent OR brand tree absent
     - Conversational evaluation: present the idea, surface relevant brand artefacts, run a short evaluation conversation (≤ 10 exchanges), produce an assessment with one of three outcomes:
       - "Aligned" — idea fits, no action needed
       - "Adjustable" — idea fits with light edits, name the edits
       - "Misaligned" — idea conflicts; may signal a partial workshop rerun
     - Optional note artefact at user's discretion: `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` containing the idea + the evaluation
     - Commit discipline: when artefact produced, narrow-staging commit with `{date}-{slug}` subject line
   - Validation: Structural read — frontmatter, idea-arg handling, three-outcome shape, optional artefact + commit discipline
   - Generator template: `coding/skill-implementation.md` -- task creates praxis-framework infrastructure SKILL (light, no phase gates)
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/brand/routes/brand/SKILL.md` -- orchestrator pattern reference
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements F10 names check route's three-outcome shape
     - `.frameworks/brand/routes/foundation-impact/SKILL.md` -- sibling ad-hoc route shape (authored as bcf-6-3; reference if available, else reference discovery's lighter routes)
     - `.frameworks/brand/references/communication-style.md`

3. **bcf-6-3**: Author `foundation-impact` route SKILL
   - Files: `.frameworks/brand/routes/foundation-impact/SKILL.md` (create); create directory if absent
   - Pattern: On-demand discovery-change analysis route — light phase structure:
     - Frontmatter: `name: foundation-impact`, description naming discovery-change analysis, `argument-hint: <subject-id>`, `user-invocable: true`, `model: opus`, `effort: max`
     - Context Loading: subject-id arg → probe `.context/brand/` exists → read current foundation.md → glob all session artefacts in `.context/brand/subjects/{subject-id}/sessions/` → read each artefact's `provenance-citations` array from YAML appendix
     - Pre-init refusal: foundation absent OR brand tree absent
     - Analysis logic:
       - Compare current foundation.md's H2 section content against the provenance-citations recorded in each session artefact
       - For each session artefact, determine whether its cited foundation sections have changed since the session was written (compare cited-section content against current)
       - Surface per-artefact suggested action: `accept-as-is` (cited sections unchanged) / `light-edit` (cited section minimally changed; specific delta named) / `full-workshop-rerun` (cited section substantively changed)
     - Output: analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` containing per-artefact verdict with reasoning
     - Commit discipline: narrow-staging commit
   - Validation: Structural read — frontmatter, foundation-vs-citations comparison logic, three-verdict shape, commit discipline
   - Generator template: `coding/skill-implementation.md` -- task creates praxis-framework infrastructure SKILL
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/brand/routes/brand-framework/SKILL.md` -- Phase 5.2 output; defines the provenance-citations YAML field the analysis reads
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- example foundation with H2 sections the citations point at
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Requirements F11 names foundation-impact's analysis shape
     - `.frameworks/brand/references/communication-style.md`

**Gotchas**:

`synthesise-system`'s bundle output is the framework's distinctive contribution to AI consumption. Each output file's schema must be testable for an AI agent reading it. `voice.yaml` follows the schema documented in spec.md Data Models; `tokens.json` follows DTCG v1 (https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/); `rules.json` follows the Zeroheight do/don't structured-data pattern. Don't ship schema drift.

`foundation-impact`'s analysis depends on the runner's provenance-citations YAML field. If the runner doesn't record citations (or records them in a different shape), the route can't function. This is why bcf-5-2 (runner) is upstream of bcf-6-3 — cross-source schema parity at the YAML field level. Confirm the field name and value shape at authoring time by reading the bcf-5-2 output.

`check`'s lazy context loading is non-trivial — it should NOT pre-load all 24 framework artefacts. The route reads the idea, identifies which 2–4 frameworks are relevant (heuristic in the SKILL prose, e.g., tagline → Verbal messaging + voice; colour → Visual colour + System colour-system), and loads only those. Pattern: ask the user "Which areas of the brand should this check against?" before loading, to surface intent.

`check`'s "Misaligned" outcome may signal a partial workshop rerun. The SKILL prose should explicitly route Misaligned outcomes back to `/brand brand-framework {subject-id} {framework-id}` for the affected framework — the user can choose to rerun. Don't bury this routing in a footnote; it's the productive use of the Misaligned signal.

### Phase 7: Behavioural validation

**Goal**: Run main-thread conversational behavioural validation per `conversational-skill-validation-discipline` (weight 3). Three scenarios mirror discovery-framework-v2 Phase 6: fresh subject, populated subject, synthesis output. Validates init refusal, scaffold, runner re-entry, foundation-impact, synthesis bundle generation end-to-end.

**Complexity**: 4hr
**Dependencies**: Phases 1–6 (all routes must exist)

**Tasks**:

1. **bcf-7-1**: Three-scenario behavioural validation
   - Files (validation produces artefacts; some are temporary):
     - `.context/brand/subjects/test-brand-fresh/` (temporary; cleaned at end)
     - `.context/brand/subjects/wp-component-editor/` (real subject; survives validation)
     - Validation deliverable: `.context/praxis/specs/brand-creation-framework/validation/scenarios.md` documenting each scenario's run + outcomes
   - Pattern: Main-thread conversational validation per `conversational-skill-validation-discipline`. The validation generator IS the SKILL's runtime — no subagent dispatch. Three scenarios:
     - **Scenario 1 — Fresh subject `test-brand-fresh`**:
       - Verify pre-init refusal when `foundation.md` is absent (use a non-existent subject-id)
       - With foundation in place (use existing wp-component-editor foundation), verify `init` scaffolds `.context/brand/test-brand-fresh/` correctly (registry, 24 framework definitions copied, 24 question corpora copied, 3 category guidance files copied, all directories present)
       - Verify `brand` orchestrator's state summary on fresh subject (no sessions yet)
       - Run first workshop session via `brand-framework test-brand-fresh brand-architecture` (a Verbal first framework); verify session artefact lands at `sessions/brand-architecture-v1.md` with prose + YAML appendix including `logic-treatment-tags` and `provenance-citations`; verify per-framework commit fires with `brand-architecture session for test-brand-fresh (v1)` subject line
     - **Scenario 2 — Populated subject `wp-component-editor`**:
       - Verify orchestrator's state summary reads real foundation + (eventually) workshop sessions; surfaces suggested-next
       - Run a Visual workshop session against `wp-component-editor` (e.g., `aaker-visual-bridge`); verify visual-artefact authoring permission active (mermaid diagram or HTML swatches embedded inline); verify Logic-vs-Treatment tagging at close
       - Run `foundation-impact wp-component-editor`; verify it reads foundation.md, compares against provenance-citations in the existing brand session artefact, surfaces per-artefact suggested action
       - Run `check wp-component-editor "should our voice ever be playful?"`; verify three-outcome evaluation with optional note artefact
     - **Scenario 3 — Synthesis output**:
       - Run `synthesise-system wp-component-editor` against the populated subject
       - Verify all bundle files produced at `.context/brand/subjects/wp-component-editor/system/`: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/*`, `llms.txt`, `llms-full.txt` (theme.json optional)
       - Verify Logic-Treatment tags from session YAML appendices carry through to `rules.json` and `index.html`
       - Verify markdown source artefacts remain readable as standalone documents
       - Verify Visual session artefacts' embedded mermaid/HTML/SVG renders correctly when index.html is opened in a browser
   - Three-layer cross-check per `conversational-skill-validation-discipline`:
     - Generator records SKILL interactions verbatim from SKILL prose (sentence-bound extraction from real `.frameworks/brand/routes/*/SKILL.md` files)
     - Evaluator independently re-reads source files and verifies recording against the actually-most-recently-modified files
     - Reviewer's Appendix A reconciles quote-source verbatim, content-surface source-artefact verbatim, re-entry sort verified against glob, recording-vs-execution drift spot-check
   - Cleanup at end: `rm -rf .context/brand/subjects/test-brand-fresh/` (fresh-subject artefacts are temporary); `wp-component-editor` subject artefacts survive as real deliverables
   - Validation: All three scenarios pass per `conversational-skill-validation-discipline`'s pass criteria; all bundle files produced; no main-thread errors
   - Generator template: `coding/skill-implementation.md` -- task is main-thread behavioural validation producing a markdown deliverable; runs the SKILLs as their runtime
   - Evaluator template: `evaluator/prompt.md` -- evaluator re-reads source SKILLs and validates the validation
   - Context files:
     - `.frameworks/brand/routes/init/SKILL.md` -- Phase 1.3 output; Scenario 1's first target
     - `.frameworks/brand/routes/brand/SKILL.md` -- Phase 5.1 output; all scenarios use it
     - `.frameworks/brand/routes/brand-framework/SKILL.md` -- Phase 5.2 output; Scenarios 1 and 2 use it
     - `.frameworks/brand/routes/foundation-impact/SKILL.md` -- Phase 6.3 output; Scenario 2 uses it
     - `.frameworks/brand/routes/check/SKILL.md` -- Phase 6.2 output; Scenario 2 uses it
     - `.frameworks/brand/routes/synthesise-system/SKILL.md` -- Phase 6.1 output; Scenario 3 uses it
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Phase 6's validation strategy is the pattern; mirror it
     - `.context/praxis/specs/discovery-framework-v2/progress/` (if accessible) -- Phase 6 worked example
     - `.context/praxis/lessons/conversational-skill-validation-discipline.md` -- THE canonical lesson for this work
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- the foundation Scenario 2 consumes
     - `.context/praxis/specs/brand-creation-framework/spec.md` -- Acceptance Criteria all three scenarios validate against

**Gotchas**:

Test-fresh subject cleanup must happen — leaving `.context/brand/subjects/test-brand-fresh/` in the tree after validation pollutes the project state. Use `rm -rf` at the end of Scenario 1, before Scenarios 2 and 3. The real subject `wp-component-editor` survives as a deliverable; the test-fresh subject does not.

The validation runs IN THE MAIN CONVERSATION — not as a subagent dispatch. The `conversational-skill-validation-discipline` (weight 3) is explicit on this: the validation generator IS the SKILL's runtime. Three layers (generator, evaluator, reviewer) each operate in the main thread; the generator records SKILL behaviour verbatim, the evaluator re-reads sources independently, the reviewer reconciles.

Scenario 2's Visual workshop is the first real exercise of the visual-artefact authoring permission. If the runner doesn't embed mermaid/HTML/SVG inline OR doesn't save standalone files to `assets/working/{session-id}/`, the visual-exploration affordance is broken. This is the empirical test of bcf-5-2's Phase 2 Visual-category facilitation.

Scenario 3's HTML rendering verification requires opening `index.html` in a browser (or at minimum, parsing it for embedded swatches/type-samples/diagrams). If the validation is constrained to the conversation thread, a "verified by structural read" verdict is acceptable provided the markdown source is verified to contain the expected embedded media references and the HTML is structurally well-formed.

## Diagram Impact

No existing project diagrams are affected by this plan. The architecture diagrams under `.context/praxis/diagrams/architecture/` document the WP plugin's React editor (sectionsDataLayer, reconcileFields, dnd-kit nesting, validation flow, CRUD, WP integration bridge); the preview diagrams document the live-preview iframe flow. The brand framework lives entirely at `.frameworks/brand/` and `.context/brand/` and does not touch any of these surfaces.

**Optional new diagrams** (not blocking spec close, can be authored anytime):
- `.context/praxis/diagrams/brand/framework-topology.md` — sequence or flowchart diagram showing the 8 routes' dispatch surface and the 3-category × 24-framework registry shape
- `.context/praxis/diagrams/brand/synthesis-bundle.md` — flowchart showing source artefacts → category syntheses → bundle file outputs flow

Decide on diagram authorship in Phase 6 review or after Phase 7 closes; the spec does not require them.

## Lesson Suggestions

- **Phase 1**: `conversational-vs-autonomous` (weight 4, platform) — relevant for SKILL authoring discipline (the init route is autonomous scaffolding; orchestrator + runner are conversational). `deterministic-dispatch-vs-dynamic-execution` (weight 3, platform) — the dispatch SKILL is deterministic; route execution is dynamic.
- **Phase 2**: None — these are static markdown data files authored from research. The intellectual work is in the content, not the technical discipline.
- **Phase 3**: None — same as Phase 2.
- **Phase 4**: None — same as Phase 2.
- **Phase 5**: `conversational-vs-autonomous` (weight 4) — the orchestrator + runner + retrospective are all main-thread conversational. `conversational-skill-validation-discipline` (weight 3) — informs the runner's design so Phase 7 validation can verify it cleanly. `cross-source-schema-parity` (weight 5) — the runner's session-artefact YAML appendix schema must match Phase 1's init template (File 2); cross-source parity audit at authoring time.
- **Phase 6**: `cross-source-schema-parity` (weight 5) — synthesise-system's bundle schema must mirror session artefacts + DTCG v1 + voice.yaml schema in spec.md; parity discipline applies. `conversational-skill-validation-discipline` (weight 3) — synthesise-system is conversational; informs Phase 7 validation.
- **Phase 7**: `conversational-skill-validation-discipline` (weight 3) — THE canonical lesson for this phase's work. Authored from discovery-framework-v2 Phase 6; brand framework's Phase 7 follows the same three-layer cross-check discipline.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented)
  - All references point at real files: `.frameworks/discovery/routes/init/SKILL.md`, `.frameworks/discovery/routes/discovery-framework/SKILL.md`, `.frameworks/discovery/routes/category-retrospective/SKILL.md`, `.frameworks/discovery/templates/frameworks/ikigai.md`, `.context/discovery/questions/ikigai/index.yaml`, etc.

- [x] No placeholders or TODOs in implementation steps
  - Every task names specific files to create with specific content patterns derived from canonical references. No "TBD" or "to-be-determined" steps.

- [x] Every task has executable validation command (not generic)
  - Validations are specific: `rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md` returns 0; structural reads enumerate the expected sections; YAML parse checks named explicitly.

- [x] Integration points mapped to specific files
  - Dispatch SKILL at `.claude/skills/brand.md` resolves to `.frameworks/brand/routes/<arg1>/SKILL.md`; init copies from `.frameworks/brand/templates/*` to `.context/brand/*`; runner reads `.context/brand/frameworks/{id}.md` + `.context/brand/questions/{id}/index.yaml` at dispatch time. Every integration point is named.

- [x] Gotchas documented with mitigation strategies
  - Each phase has a Gotchas section naming specific risks and mitigations (cross-source schema parity audit, NO category-conditional branching grep verification, lazy-context-loading boundedness, test-fresh subject cleanup).

- [x] External dependencies have versions specified
  - W3C DTCG v1 stable Oct 2025 (referenced in bcf-6-1); llms.txt convention (emerging, no fixed version); shadcn registry pattern (no fixed version). No third-party libraries or packages required.

- [x] Edge cases listed with test approaches
  - Phase 7 Scenario 1 tests the per-subject foundation refusal on missing foundation (fired by the subject-scoped routes; per the 2026-07-01 amendment, init itself refuses only on idempotence); Scenario 2 tests re-entry probe + visual-artefact embedding; Scenario 3 tests bundle synthesis with Logic-Treatment carry-through.

- [x] Lesson suggestions target genuine risk patterns
  - Per-phase rationale given: Phase 5's cross-source-schema-parity targets the runner-vs-init template alignment risk; Phase 7's conversational-skill-validation-discipline IS the canonical lesson for behavioural-validation work.

- [x] Template selections have rationale
  - Each task names generator template + rationale; evaluator is uniformly `evaluator/prompt.md` (single consolidated template per route instruction).

- [x] Context files reference actual codebase paths
  - All context files reference verified paths: discovery SKILLs, discovery templates, discovery question corpora, brand-creation-framework spec.md, brand-creation-framework research-summary.md, discovery's wp-component-editor subject artefacts.

## Codebase Patterns Identified

- **Dispatch SKILLs**: `.claude/skills/discovery.md` (and `.claude/skills/praxis.md`) — thin slash-command dispatch resolving `/discovery <route>` to `.frameworks/discovery/routes/<route>/SKILL.md`. Identical shape inherited from praxis.
- **Route SKILL frontmatter**: `name`, `description`, `argument-hint` (optional), `user-invocable`, `model`, `effort`. Discovery's routes use `model: opus, effort: max` for cognitively-heavy facilitation; `model: sonnet` for lighter orchestration.
- **Phase-gated workshop loop**: 3 phases (Load + Re-entry / Workshop / Close) with explicit "Wait for user to explicitly approve moving forward" gates between phases. Mirror in brand-framework runner + category-retrospective + synthesise-system.
- **Re-entry probe**: glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`, sort by numeric suffix, present Continue / Fresh v{n+1} / Switch routing.
- **Per-framework commit**: `git add` narrow path + `git commit` with `{framework-id} session for {subject-id} (v{n})` subject line + Co-Authored-By trailer.
- **Lazy context loading**: orchestrator reads registry + state-surface + 1 content-surface excerpt (~3 file reads); per-framework runner reads its framework definition + question index + optional prior artefact (~2–3 file reads).
- **Init scaffold pattern**: 5-step shape (pre-flight idempotence → create directories → write inline files + run copies → verify → success report). Inline files document schemas; copies bring in seed content from `.frameworks/{name}/templates/`.
- **Question corpus shape**: per-framework directory under `questions/{framework-id}/` with `index.yaml` carrying `{coverage_lenses, questions[]}` and one markdown detail file per question keyed by the `file:` pointer.
- **Category synthesis pattern**: tensions held + cross-session patterns + session citations; the synthesis does not resolve tensions, it surfaces them.
- **Cross-source schema parity discipline** (lesson `cross-source-schema-parity`, weight 5): when N≥2 sources describe the same data shape (init template + runner SKILL + spec.md Data Models + an in-memory schema), all must be byte-symmetric. Audit with `rg` at authoring time; re-grep at evaluator time.
- **Conversational-skill-validation discipline** (lesson `conversational-skill-validation-discipline`, weight 3): main-thread execution, verbatim-recording-from-SKILL-prose, three-layer cross-check (generator → evaluator independent re-read → reviewer Appendix A reconciliation).
- **No barrel exports** (project pointer): direct import paths only. Does not apply to this spec — no application code authored.
- **rg, not grep** (project pointer): `grep` is aliased to `rp` in zsh; use `rg` (with `-g` for globs, `-F` for literal). All validation commands in this plan use `rg`.

## Deviation Budget

**Expected deviations**: 4–6 across 19 tasks
**Reasoning**: This is meta-framework authoring at substantial scale (24 frameworks, ~150 questions, 8 routes). Discovery v2 had 2 deviations against expected ~2; brand framework is ~2× the scope. Higher-risk surfaces:
- Phase 5's runner: cross-source schema parity with init template (Phase 1) plus visual-artefact authoring permission (new shape beyond discovery's runner) — likely 1–2 deviations
- Phase 6's synthesise-system: multi-file bundle output is qualitatively new (discovery's synthesise-foundation produces one file); bundle schema design may surface issues at first dispatch — likely 1–2 deviations
- Phase 7's behavioural validation: three scenarios mirror discovery v2 Phase 6 but exercise more surfaces; validation may reveal latent bugs in Phases 5–6 that get fixed in scope — likely 1–2 deviations

Phases 2–4 (corpus authoring) are intellectually hard but technically straightforward; expect 0–1 deviations across them combined.

## Dependencies & Integration Points

**External dependencies**: None. All work is markdown + YAML files in this repository.

**Integration points**:
- `.claude/skills/brand.md` — slash-command dispatch entry, mirrors `.claude/skills/discovery.md` and `.claude/skills/praxis.md`
- `.frameworks/brand/routes/<route>/SKILL.md` — eight route SKILL files, dispatched by the slash command
- `.frameworks/brand/templates/{categories,frameworks,questions}/` — seed corpus that init copies to `.context/brand/`
- `.context/brand/subjects/{subject-id}/` — runtime subject state (sessions/, syntheses/, system/, assets/, check/, foundation-impact/)
- `.context/discovery/subjects/{subject-id}/foundation.md` — the discovery foundation that brand consumes; pre-init refusal target

## Risk Assessment

**High risk areas**:

- **Question corpus quality at v1** (Phases 2–4): ~150 questions authored from research material. Risk: surface-level questions don't surface depth in real sessions. Mitigation: model on discovery's question shape (which has been validated through WPCE's full discovery run); calibrate weights conservatively (2 = repeated, default); category-retrospective promotes weights based on usage signal.
- **Cross-source schema parity between init template and runner** (Phases 1 + 5): the session-artefact YAML appendix schema is documented in init's File 2 AND written by the runner. Drift = data loss. Mitigation: `rg`-based audit at authoring time; cross-source-schema-parity lesson (weight 5) prescribed for both phases.
- **Synthesise-system bundle complexity** (Phase 6): 8 distinct output files with distinct schemas (DTCG v1, voice.yaml, rules.json, llms.txt, HTML, markdown, prompts/, theme.json). Risk: schema drift or incomplete generation at first dispatch. Mitigation: bundle schema documented in spec.md Data Models; each file's source-of-truth in the data models is the contract; iterate at Phase 7 if validation surfaces issues.

**Unknown complexity**:

- **System category's structured-form-fill in a conversational runner** (Phase 5): the runner is designed for open dialogue; System frameworks bias toward form-fill. Risk: runner facilitation feels awkward on System frameworks. Mitigation: System framework definitions' Facilitator notes section calls out the form-fill bias; runner adapts via the definition rather than via category-conditional branching. Will know at Phase 7 Scenario 2 or first real System workshop.
- **Visual-artefact authoring permission scope** (Phase 5): Visual + System workshops embed mermaid/HTML/SVG inline + save standalone files to `assets/working/{session-id}/`. Risk: the runner SKILL prose is unclear on what's expected, leading to inconsistent artefacts. Mitigation: bcf-5-2 task description names the embedding patterns explicitly; Phase 7 Scenario 2 exercises this directly.

## Success Criteria

Pulled from `.context/praxis/specs/brand-creation-framework/spec.md` Acceptance Criteria:

- [ ] AC1: 24 workshop frameworks run through one shared `brand-framework` SKILL; `rg "if category" / "category ==" / "switch.*category"` returns 0
- [ ] AC2: Slash-command dispatch via `/brand <route>` works for all 8 routes
- [ ] AC3: Pre-init refusal fires when `foundation.md` absent; no artefact written
- [ ] AC4: Per-framework commit discipline operative for workshop sessions; `check` and `foundation-impact` commit their artefacts when produced
- [ ] AC5: Logic-vs-Treatment tagging present in every workshop artefact's YAML appendix at session close
- [ ] AC6: `synthesise-system` produces all required bundle files
- [ ] AC7: `check` route conducts ad-hoc idea-vs-brand conversation; optional note artefact
- [ ] AC8: `foundation-impact` reads current foundation, compares against provenance citations, surfaces per-artefact suggested action
- [ ] AC9: Question corpus seeded for all 24 frameworks at init
- [ ] AC10: Visual + System workshops successfully embed mermaid/HTML/SVG/image-refs
- [ ] AC11: Lazy context loading verified (≤3 files per route invocation regardless of corpus size)
- [ ] AC12: Main-thread conversational behavioural validation passes for all 3 scenarios
- [ ] AC13: Framework copies cleanly to another project (portable framework discipline)
- [ ] All validations passing (no type-check / lint / test / build regressions — no application code changed)
- [ ] No regression in existing functionality (no `.context/discovery/`, `.context/praxis/`, or `src/` files modified outside additive paths in `.context/brand/`)
