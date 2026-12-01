# Feature: Brand Creation Framework

## Problem Statement

The discovery framework produces a brand foundation document — purpose, positioning, audience, core message, brand narrative, three-words (positioning + voice) — but the bridge from that strategic foundation to working brand-and-design-system artefacts is unowned. A maker today has to take `foundation.md` and improvise the verbal identity, the visual direction, the codified design system, and the AI-applicable output bundle by hand. There is no framework-shaped process, no question corpus, no per-framework re-entry discipline, no lazy-context-loading mechanism, and no synthesis route that emits artefacts AI agents can consume without ambiguity.

This spec authors a sibling-to-discovery framework at `.frameworks/brand/` (portable) plus `.context/brand/` (project state) that runs the brand-creation work end-to-end: 24 workshop sub-frameworks across three categories (Verbal, Visual, System), one shared per-framework runner from day one, two ad-hoc routes (`check`, `foundation-impact`), and a synthesis route that emits a multi-file bundle for designers, copywriters, and AI agents producing brand-conformant work. The framework is **explicitly designed for reuse across projects and client work** — WPCE is the first real use, not the only one. Scope is **external customer-facing brand creation only**; internal-governance machinery (BDRs, audit cadence, distinctive-asset register) is out.

The architectural anchor is the discovery v1→v2 collapse closed 2026-06-05: four near-duplicate category SKILLs were merged into one shared per-framework runner. Brand framework ships the shared runner from day one and does not repeat the duplication.

> **Post-completion amendment (2026-07-01) — `init` decoupled from the discovery foundation.**
> As originally shipped, the `init` route carried its own foundation pre-init refusal: it took a `{subject-id}` and refused if `.context/discovery/subjects/{subject-id}/foundation.md` was absent. That wrongly coupled a once-per-project scaffold to one particular subject's foundation, and blocked scaffolding the tree for a project intended to host multiple subjects. `init` is now **project-scoped and subject-agnostic**: it takes no subject id and refuses only on idempotence (`.context/brand/` already exists and is non-empty). The discovery foundation remains a hard prerequisite for brand work, but it is a **per-subject** prerequisite enforced by the six subject-scoped routes (`brand`, `brand-framework`, `category-retrospective`, `synthesise-system`, `check`, `foundation-impact`), each of which refuses when the handed subject's `foundation.md` is absent — exactly as `review-questions` (the other subject-agnostic route) was already authored. Passages below that describe `init`'s foundation refusal are superseded by this note; the per-route foundation refusals in the subject-scoped routes are unchanged and remain accurate.

## Epistemic Humility

### What We Know (HIGH confidence)

- Sibling framework architecture pattern is proven (praxis → discovery, both shipping at `.frameworks/`)
- Per-framework commit + lazy context loading + shared per-framework runner are the correct shapes (discovery v1→v2 evidence, closed 2026-06-05)
- Pre-init refusal on missing prerequisite (discovery foundation in this case) is a proven pattern
- Main-thread conversational behavioural validation is the correct test shape for this deliverable type (`conversational-skill-validation-discipline`, weight 3)
- Slash-command dispatch is the established dispatch surface (`/brand <route>`, mirroring `/praxis` and `/discovery`)
- Markdown sources + HTML synthesis output is a well-understood pattern (static-site generators); GitHub renders markdown + mermaid + embedded HTML natively
- Question-corpus-driven facilitation with weighted entries and coverage maps works at scale (discovery's 13 frameworks, ~130 questions)
- Per-framework artefact at `sessions/{framework-id}-v{n}.md` with prose + YAML appendix is a proven shape

### What We're Assuming (MEDIUM confidence)

- 24 workshop frameworks is the right count (likely ±5 after first real use on WPCE)
- Logic-vs-Treatment Option A (tagging at framework-close) is sufficient for v1; Option C (in-composition tagging) is the v2 upgrade trigger when at-close feels mechanical
- The voice-system consolidation (Podmajersky chart + NN/G 4-spectra + tone-by-context merged into one framework) holds up in real workshop facilitation
- The 5 visual frameworks' embedded-artefact pattern (mermaid + inline HTML + SVG + image refs) covers the visual-exploration need; image generation is out of scope
- `foundation-impact`'s "scoped to cited sections" granularity is cleanly implementable — each session artefact's YAML appendix records which foundation sections it cited, and the route compares against current foundation
- `check` route is single-shot conversational (5-min interaction, no required commit unless user wants the note); commits when the artefact is produced
- Question-corpus seed payload (~150 questions across 24 frameworks) is authorable in Phase 1 without splitting into its own phase
- Cross-subject template-reuse means: default question corpus is inheritable by every new subject (via init seeding); subjects deviate per-subject via `review-questions`; NOT artefact-import-between-subjects

### What We Don't Know (Questions to resolve)

- Will the System category's structured-form shape work in a conversational facilitator's hands, or does System need a different route shape (more form-fill, less open dialogue)?
- Will WPCE-specifically need brand-architecture standalone, or is it overkill for a single-product brand? (First real use will tell us; the framework keeps it because client work will need it.)
- Should `sensorial-coherence` include sonic for a digital-only brand, or only motion?
- How does WordPress `theme.json` emission stay aligned with WP-side conventions as WP evolves? (v1 ships theme.json behind a target flag; alignment is a Review Trigger.)
- Will the per-framework runner's coverage map need lens-set adjustments per category, or does the v1 manual-tracking approach handle all 24 frameworks uniformly?

### How We'll Learn

- **First-run on WPCE itself** — exercises naming/architecture immediately (WPCE's component↔section conflict surfaces in the naming framework on first use) and stress-tests every Verbal framework against a thick foundation
- **Phase 6 behavioural validation** replicates discovery-framework-v2 Phase 6's main-thread scenarios — fresh subject + populated subject + synthesis output
- **Logic-Treatment Option A → C upgrade trigger** — when at-close tagging starts feeling mechanical or principles drift between session and bundle, promote to in-composition
- **Question-corpus retrospective signal** — `category-retrospective` aggregates per-framework usage signal; weight-promotion candidates become weight upgrades; new questions emerge from dialogue

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | 24 workshop frameworks is the right count for v1 | Assumed (medium confidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 1 + Scenario 2: registry at `.context/brand/frameworks/index.yaml` carries 24 entries scaffolded by init (9 verbal + 9 visual + 6 system per Scenario 1 observation #3); orchestrator surfaces 24 frameworks via lazy-walk navigation in Scenarios 1 + 2A; runner exercises both Verbal (`brand-architecture`) and Visual (`aaker-visual-bridge`) frameworks against the same registry without count-mismatch friction | The 24-framework count holds in practice at v1 corpus depth. The registry shape (9+9+6) was scaffolded cleanly by init, surfaced cleanly by the orchestrator, and consumed cleanly by the runner across two distinct framework categories. Phase 7's behavioural validation exercised 2 of 24 frameworks substantively; a full v1 corpus rollout will surface whether 24 holds or whether category-internal pressure (e.g., a Verbal split between voice + messaging) emerges. No Phase 7 evidence pressures the count downward. |
| A2 | One shared `brand-framework` SKILL handles all 24 frameworks with no category-conditional branching | Assumed (high confidence — discovery v2 precedent) | Confirmed | Phase 7 (bcf-7-1) | Scenario 1 ran the runner against a Verbal framework (`brand-architecture`); Scenario 2B ran the same runner against a Visual framework (`aaker-visual-bridge`) including embedded mermaid + inline HTML swatch + cross-reference table authoring. The runner adapted via the per-framework definition's Facilitator notes (Context Loading step 6) rather than via category branching. Logic-Treatment tagging, provenance-citation capture, Phase 3 close gates, and YAML appendix shape were identical across both categories — no runner-internal category logic surfaced | The one-shared-runner discipline holds in practice. The runner's framework-definition-read-driven adaptation produced category-appropriate facilitation behaviour (Verbal workshop without artefact embedding; Visual workshop with mermaid + swatch + table embedding) without any branch in the runner body. The discipline scales across the two categories exercised in Phase 7; System category was not exercised behaviourally but the same mechanism (definition-driven facilitation) applies. |
| A3 | Logic-vs-Treatment tagging at framework-close (Option A) is sufficient for v1 | Assumed (medium confidence) | Refined | Phase 7 (bcf-7-1) | Scenario 1 (brand-architecture-v1) and Scenario 2B (aaker-visual-bridge-v1) both exercised Option A at-close tagging. Both produced grounded logic + treatment classifications: Scenario 1 produced 1 logic ("Monolithic master brand commitment") + 1 treatment ("Adjacent-tool naming"); Scenario 2B produced 2 logic ("Slate-green primary", "Subtle 4-6px rounding") + 2 treatment ("Humanist + transitional pairing", "Muted gold accent"). Scenario 3 verified Logic-Treatment carry-through to `rules.json` (logic → `do`/`dont`; treatment → `caution`). **Refinement signal**: in the Visual session (aaker-visual-bridge-v1), the at-close prompt surfaced four artefacts but the workshop had been authoring decisions continuously throughout Phase 2; tagging at close meant the user (simulated) had to recall the rationale for each across the whole session rather than recording it at the point of emergence. The discipline produced a usable result but felt mechanical at higher artefact density | Option A holds for thin-artefact frameworks (brand-architecture's 2 artefacts felt natural); it shows strain at denser-artefact frameworks (aaker-visual-bridge's 4 artefacts felt mechanical at close). **Recommendation**: leave Option A as the v1 default but document the strain threshold (~3+ artefacts in one workshop) as the upgrade trigger toward Option C (`logic-treatment-prompt-style: in-composition`). Phase 7's evidence suggests the upgrade target should activate before Visual + System category workshops scale up artefact production. The structural mechanism (`logic-treatment-prompt-style` preference key) is in place; the empirical trigger is now grounded in Phase 7 observation. |
| A4 | The voice-system consolidation (chart + spectra + tone-by-context merged) holds up in real facilitation | Assumed (medium confidence) | Pending (structurally realised) | Phase 7 (bcf-7-1) | The voice-system framework was NOT exercised through a workshop session in Phase 7's scenarios — the Verbal corpus depth was limited to brand-architecture-v1. Scenario 2D (check route on "should our voice ever be playful?") indirectly stressed the voice-system framing by drawing on foundation-derived voice direction (The three words SOUNDS-axis) plus framework registry summaries for voice-system, ai-voice, terminology-bank as proxy context; the Adjustable verdict held the three-merged-surface framing (chart-equivalent + spectra-equivalent direction + per-surface tone-by-context) coherently, but this is proxy evidence at the foundation level rather than substantive workshop evidence at the framework level | Phase 7 did not exercise voice-system substantively; the AVL Outcome must reflect this honestly. The check route's Adjustable verdict gives weak positive signal that the three-merged surfaces (chart / spectra / tone-by-context) read coherently to a downstream consumer when drawn from foundation-derived direction, but confirmed validation requires running `/brand brand-framework wp-component-editor voice-system` in a future session. **Status remains Pending** by design — A4's confirmation comes from a later real workshop run rather than from bcf-7-1's intentionally-shallow scenario coverage. The structural mechanism (merged-surface YAML schema in voice.yaml) is in place; the empirical validation awaits real-workshop evidence. |
| A5 | Visual + System workshops can embed mermaid/HTML/SVG/image-refs in markdown sessions without friction | Assumed (medium confidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 2B authored a Visual workshop (`aaker-visual-bridge-v1`) that embedded three artefact types within a single session's prose: (1) a mermaid flowchart mapping Aaker dimensions to visual qualities; (2) an inline HTML colour swatch panel with four `<div>` elements styled with background hex codes; (3) a structured cross-reference table. All three embeds survived in the session artefact's prose section; Scenario 3 verified that the mermaid block + swatches + table carried through to `index.html` in the bundle (rendered as a code-substitute block + actual rendered swatches + HTML table). No friction encountered during authoring or during synthesise-system's Transform-Not-Author bundle composition | Visual + System embedding works in practice at v1. The session artefact's markdown prose accommodates mermaid + HTML + structured tables without parser conflict; the bundle's index.html renders the embeds (or substitutes them) without loss of authored content. System category embedding (spacing matrices, token-grid renderings, etc.) was not exercised behaviourally but the same mechanism applies. **Recommendation**: A5 is Confirmed at Visual category depth; System category exercise would strengthen the verdict but the structural mechanism (per-framework Facilitator-notes-documented embedding affordances + main-prose embedding + bundle carry-through) is empirically grounded. |
| A6 | `foundation-impact` scoped-to-cited-sections granularity is cleanly implementable | Assumed (medium confidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 2C ran `/brand foundation-impact wp-component-editor` against the populated subject (2 session artefacts: brand-architecture-v1, aaker-visual-bridge-v1). The route's Phase 1 load identified 2 citable artefacts and 0 uncitable; Phase 2 compared each cited foundation H2 section (Brand purpose, Positioning statement, Audience, The three words, Brand narrative) against current foundation state via git history retrieval (foundation last committed at `fece62e7`); Phase 3 wrote the report at `.context/brand/subjects/wp-component-editor/foundation-impact/2026-06-06.md` with all four required sections (`## Summary`, `## Per-artefact verdicts`, `## Uncitable artefacts`, `## Comparison method note`). Both per-artefact verdicts: `accept-as-is` with grounded enumeration of cited-section Unchanged classifications | Scoped-to-cited-sections granularity works cleanly at Phase 7 corpus depth. The provenance-citations array consumption, git-history retrieval, and three-classification rubric all functioned as specified. **Note**: this Phase 7 run exercised the "no foundation drift" path (both verdicts accept-as-is); the light-edit and full-workshop-rerun paths were not exercised because no foundation changes had occurred. Confirming those paths requires a future foundation-edit + foundation-impact rerun cycle. The mechanism is empirically validated; the foundation-drift response paths are mechanism-trusted but not behaviourally tested. |
| A7 | `check` route as single-shot conversational with optional note artefact is the right shape | Assumed (medium confidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 2D ran `/brand check wp-component-editor "should our voice ever be playful?"`. The route identified 2-4 relevant frameworks (voice-system, ai-voice, terminology-bank — none with session artefacts yet, plus brand-architecture-v1 as proxy substantive artefact); ran a short conversational evaluation (~6 exchanges); produced an **Adjustable** verdict with grounded rationale citing foundation sections + brand-architecture-v1 + framework registry summaries; named specific edits (define playfulness-permitted and playfulness-prohibited surfaces); offered the optional note artefact prompt; wrote the artefact at `check/2026-06-06-should-our-voice-ever-be-playful.md`. The route honoured the three-outcome shape (no fourth verdict) and named the brand-framework recovery path in the rationale | Single-shot conversational shape holds at Phase 7. The route's brevity (no phase gates, no "Wait for user to explicitly approve moving forward" sentences) matched the lightweight purpose. The relevance-heuristic worked even at a thin corpus (used framework-registry summaries as proxy context for unrun frameworks). The Adjustable verdict surfaced concrete edits rather than vague concern. **Note**: the Misaligned path was not exercised in Phase 7 (the test idea resolved cleanly to Adjustable); the brand-framework-recovery routing prose remains exercised only through the prose's text-level discipline, not through a Misaligned-verdict-triggered dispatch. |
| A8 | Question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out | Assumed (medium confidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 1 init route's recursive copy operation 3 (`cp -r .frameworks/brand/templates/questions/* .context/brand/questions/`) successfully populated 24 framework-id subdirectories under `.context/brand/questions/`, each containing an index.yaml and per-question detail files authored across Phases 2-4 (bcf-2-2 verbal corpora, bcf-3-2 visual corpora, bcf-4-2 system corpora). The copy succeeded cleanly; the 24 corpora were all in place at init time per the registry's `total_frameworks: 24` declaration | The Phase 1 capacity assumption (24 frameworks authorable without carve-out) holds at the structural level: all 24 corpora exist as templates and were copied cleanly by init. Phase 7 did not exercise question deployment depth for any framework substantively (each workshop session deployed 4 questions; the corpora at their full size carry more); the corpus-shape validation is therefore "the corpora exist + are copyable + are read-discoverable by the runner" rather than "every question deploys productively in a session." That deeper validation requires multi-session use of each framework across multiple subjects over time. The existence + copy semantics — what A8 was scoped to — are Confirmed. |
| A9 | Markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption | Assumed (high confidence — static-site precedent) | Confirmed | Phase 7 (bcf-7-1) | Scenario 3 ran `synthesise-system wp-component-editor` after producing the 3 category syntheses (verbal + visual + system-minimal-stub) per the route's insufficient-syntheses refusal recovery. The route's three-phase flow (Load → Draft Proposal → Human Acceptance + Write) executed cleanly. All 9 required bundle files landed at correct paths: `index.html` (rendered, visual-rich, standalone, 14k), `index.md` (markdown mirror, AI-consumable, 9k), `tokens.json` (DTCG v1 valid JSON, 5.4k), `voice.yaml` (valid YAML after one fix per `test-failures-never-out-of-scope` — sequence-vs-mapping conflict, fixed in scope), `rules.json` (Zeroheight pattern valid JSON, 6.8k), `prompts/system-prompt.md` + 6 content-type prompts (hero-headline, button, error-message, onboarding, social-post, blog-opener), `llms.txt` (~4k under-budget AI crawler index), `llms-full.txt` (16k complete context). Optional `theme.json` correctly absent (no `target=wp` arg). Logic-Treatment carry-through verified: aaker-visual-bridge-v1 logic tags ("Slate-green primary", "Subtle rounding") appear as `do` rules in rules.json; treatment tags ("Humanist + transitional pairing", "Muted gold") appear as `caution` rules. Visual artefact embeds (mermaid + HTML swatch + table) carried through to index.html | Dual-format synthesis works in practice. Markdown sources (session artefacts, syntheses) remained unmodified; the bundle is derived. Transform-Not-Author discipline held: gap-marked sections name workshops to run rather than fabricating content. The mechanism works at thin-corpus depth (2 sessions + 1 minimal-stub synthesis); full-corpus depth would produce a substantive bundle, but the architectural validation — that the route can compose 9 cohesive files spanning HTML/markdown/JSON/YAML formats from source artefacts — is confirmed. |
| A10 | Lazy context loading (orchestrator reads registry + state + 1 content excerpt; runner reads only its framework definition + question index) holds at 24-framework scale | Assumed (high confidence — discovery v2 evidence) | Confirmed | Phase 7 (bcf-7-1) | Scenario 2A's orchestrator dispatch loaded the registry (24 entries), the state surface (sessions/syntheses/check/foundation-impact directory listings), and one content-surface excerpt (the most-recently-modified artefact's top prose paragraph — `brand-architecture-v1.md`'s opening sentence) per the lazy-walk discipline. Scenario 2B's runner dispatch for `aaker-visual-bridge` loaded only that framework's definition file + question index — not sibling Visual frameworks, not Verbal or System frameworks. The check route (Scenario 2D) capped the load at 4 framework-relevant surfaces (foundation sections + brand-architecture-v1 + registry summaries for 3 unrun frameworks) rather than reading all 24. The foundation-impact route (Scenario 2C) read each session artefact's YAML appendix `provenance-citations` field only (not full artefact prose) and the foundation; bounded per-artefact reads | Lazy context loading holds at 24-framework scale in practice. The orchestrator's bounded read scope (registry + state surface + 1 content excerpt) produced a coherent state summary + suggestion without pre-loading framework definitions. The runner's per-framework scope (1 framework definition + 1 question index) drove a substantive workshop without sibling-framework awareness. The ad-hoc routes (check, foundation-impact) maintained their respective lazy bounds. Phase 7's stress test confirms the discipline scales from 5 (discovery v2) to 24 (brand v1) frameworks without modification. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Scaffold + corpus + dispatch | Author `init` route + `.claude/skills/brand.md` dispatch SKILL + `.frameworks/brand/` tree (routes/, templates/, references/, docs/) + 3 category templates + 24 framework definition files + question-corpus seed for all 24 frameworks (praxis skill authoring; lightweight evaluation — markdown/YAML changes) | pending | - | - |
| 2 | Orchestrator | Author `brand` state-aware orchestrator SKILL (state-summary + content-surface + suggested-next + registry-shape validator + foundation-impact awareness in state read) (praxis skill authoring; lightweight evaluation) | pending | 1 | - |
| 3 | Per-framework runner | Author shared `brand-framework` SKILL handling all 24 frameworks (re-entry detection, phase gates, manual coverage tracking, Logic-vs-Treatment tagging at framework-close, per-framework commit, visual-artefact authoring permission for Visual + System categories) (praxis skill authoring; lightweight evaluation) | pending | 1 | - |
| 4 | Retrospective + corpus maintenance | Author `category-retrospective` (per-category aggregation with tensions and weight-promotion candidates) + `review-questions` (deliberate corpus work outside session rhythm) (praxis skill authoring; lightweight evaluation) | pending | 3 | - |
| 5 | Synthesis + ad-hoc routes | Author `synthesise-system` (multi-file bundle transform: index.html + index.md + tokens.json + voice.yaml + rules.json + prompts/ + llms.txt + llms-full.txt + optional theme.json) + `check` (idea-vs-brand) + `foundation-impact` (on-demand cited-section comparison) (praxis skill authoring + possibly small bundle-transform code; lightweight evaluation) | pending | 3, 4 | - |
| 6 | Behavioural validation | Main-thread conversational validation per `conversational-skill-validation-discipline` (weight 3) — three scenarios: fresh subject (init refusal + scaffold + first workshop + commit), populated subject (state-aware orchestrator + re-entry + foundation-impact), synthesis output (all bundle files + Logic-Treatment carry-through + visual-artefact embed) (main-thread generator + evaluator independent re-read; mirror discovery-framework-v2 Phase 6) | pending | 5 | - |

## Requirements

### Workshop categories and sub-frameworks (24 total)

**Verbal (9)** — runs first since downstream Visual and System decisions reference verbal positioning.

1. `brand-architecture` — Aaker/Olins monolithic↔branded-house spectrum; prerequisite when sub-brands exist
2. `naming` — Lexicon diamond brief + sound symbolism + descriptive↔abstract × real↔coined taxonomy grid
3. `aaker-dimensions` — Aaker's 5 personality dimensions (sincerity / excitement / competence / sophistication / ruggedness) with primary + secondary; bridge to Visual
4. `archetype-expression` — Mark/Pearson 12 archetypes with pair-allowance (per JBR 2022 critique); applies discovery's archetype reading to voice and behaviour
5. `voice-system` — merged Podmajersky 5-row Voice Chart (Concepts / Vocabulary / Verbosity / Grammar / Punctuation+Caps) + NN/G 4-dim voice spectra with % positions + per-channel tone-by-context map
6. `terminology-bank` — Colman-style managed taxonomy (preferred terms / banned terms / synonyms / disambiguation)
7. `do-dont-pairs` — minimum 10 side-by-side on-brand vs off-brand pairs as structured JSON-emittable data
8. `messaging-hierarchy` — Purpose → Values → Key Messages → Proof Points → CTAs, with Raskin strategic-narrative (undeniable change → winners/losers → promised land → obstacles → magic gift) as a sub-section when applicable
9. `ai-voice` — YAML voice schema + compiled system-prompt template + content-type prompt library (hero headline, button copy, error message, onboarding, etc.) + llms.txt generator + eval cases with on-brand/off-brand expected outputs

**Visual (9)** — runs second; consumes Verbal's Aaker dimensions, archetype, three-words.

1. `semiotic-positioning` — Greimas/Semprini square (A / not-A / B / not-B with axes); rigour underneath three-words
2. `aaker-visual-bridge` — translates Aaker dimensions to visual qualities (sincerity → natural colours + rounded shapes; competence → structured grids + geometric sans; etc.) per research-backed mapping
3. `visual-spectra` — 5–7 axes with % positions (minimal↔maximal / geometric↔organic / restrained↔expressive / classical↔contemporary / warm↔cool / soft↔sharp / dense↔spacious)
4. `reference-gathering` — aspirational / adjacent (with COLLINS non-design adjacency requirement) / anti-references; each tagged by category (typography / colour / layout / photography / motion / density / hierarchy) and with articulated reasoning
5. `pattern-surfacing` — cross-reference AI pattern recognition; outputs recurring qualities, tensions, surprising connections; uses Barthes 3-layer decode (denotation / connotation / myth) as analysis grammar
6. `distilled-principles` — 3–5 Vignelli-style testable rules with reasoning and examples; Logic-vs-Treatment tag per principle at close
7. `fixed-vs-variable-decomposition` — Hübner / MIT Media Lab pattern; every visual principle tagged invariant or parameterised; bridge to AI-applicability
8. `sensorial-coherence` — Spence crossmodal research applied; visual decisions checked against motion behaviour (sonic out of scope for v1 digital brand)
9. `inclusive-inputs` — Microsoft Inclusive Design Toolkit principles fed in as visual-direction constraints (not bolt-on accessibility QA)

**System (6)** — runs third; consumes Verbal voice + Visual principles. Each is a structured workshop (form-fill bias) rather than fully open dialogue.

1. `token-architecture` — Curtis 6-slot naming grammar (namespace.category.concept.property.variant.scale) + tier model (primitive / semantic / component) + lifecycle (active / deprecated / sunset + replacedBy) + DTCG v1 alignment
2. `colour-system` — Material 3 algorithmic role generation from seed (~26 roles) + light/dark schemes + WCAG-compliant pairings + per-colour usage rules + expression axes (productive↔expressive Carbon-style)
3. `typography-system` — pairings with rationale + modular scale + weights + line-heights + letter-spacing + hierarchy rules
4. `spacing-shape-motion` — spacing scales (cluster vs layout, Atlassian/Polaris pattern) + radius scale + motion easings + duration scale + "this brand moves like X" qualitative principle
5. `imagery-iconography` — photographic/illustration style with rationale + tone + treatment + anti-direction; icon stroke style + grid + when used / not used
6. `components-and-rules` — atomic vocabulary + per-component metadata (`brandWeight: substrate | functional | expressive`) + do/don't as structured JSON

### Routes (8 total)

1. `init` — scaffolds `.context/brand/` tree with framework registry, question corpus seeded for all 24 frameworks, category templates, and an empty subjects directory. Project-scoped and subject-agnostic (takes no subject id); refuses only on idempotence (`.context/brand/` already exists and is non-empty). Carries no foundation gate — the discovery-foundation prerequisite is enforced per-subject by the subject-scoped routes. *(See post-completion amendment 2026-07-01.)*
2. `brand` — state-aware orchestrator. Loads framework registry + per-subject state + one most-recent-artefact content excerpt in a single read. Presents state summary + content surface + suggested-next in one response, no acknowledge-gate. Dispatches to `brand-framework` on user acceptance, or to `category-retrospective` / `synthesise-system` / `check` / `foundation-impact` when their preconditions are met.
3. `brand-framework {subject-id} {framework-id}` — shared per-framework runner. Three-phase gated flow (load + re-entry probe / conversational workshop loop with manual coverage tracking / artefact close with Logic-Treatment tagging + per-framework commit). Loads only its one framework definition + question index + optional prior artefact. No category-conditional branching.
4. `category-retrospective {subject-id} {category}` — aggregates session artefacts per category, produces category synthesis with cross-framework tensions, weight-promotion candidates, and emerging questions. Updates question corpus weights under human approval.
5. `review-questions {subject-id} {framework-id}` — deliberate corpus work outside session rhythm (add / update / retire / merge questions; adjust coverage maps).
6. `synthesise-system {subject-id}` — transforms session artefacts + syntheses into the multi-file bundle. Bundle output:
   - `system/index.html` (rendered, visual-rich)
   - `system/index.md` (markdown mirror for AI consumption)
   - `system/tokens.json` (DTCG v1 format)
   - `system/voice.yaml` (Voice Chart + spectra + terminology bank + persona)
   - `system/rules.json` (do/don't/caution as structured data)
   - `system/prompts/` (content-type prompt library)
   - `system/llms.txt` (AI crawler index)
   - `system/llms-full.txt` (complete implementation context)
   - `system/theme.json` (optional, behind target=WP flag)
7. `check {subject-id} {idea}` — ad-hoc conversational idea-vs-brand test. Reads relevant framework artefacts on demand (not pre-loaded), runs a short evaluation conversation, optionally writes a note artefact at user's discretion. Commits when artefact is produced.
8. `foundation-impact {subject-id}` — on-demand discovery-foundation-change analysis. Reads current `foundation.md`, compares against each brand artefact's provenance citations (recorded in YAML appendix), surfaces per-artefact suggested action (accept-as-is / light edit / full workshop rerun). Commits the analysis report when produced.

### Cross-cutting framework requirements

- **Per-framework commit discipline** for workshop sessions; ad-hoc routes (`check`, `foundation-impact`) commit when they produce artefacts.
- **Logic-vs-Treatment tagging** in every workshop artefact's YAML appendix at session close. Tag schema: `{artefact-name, tag: "logic" | "treatment", rationale}`.
- **Per-subject foundation refusal** — every subject-scoped route (`brand`, `brand-framework`, `category-retrospective`, `synthesise-system`, `check`, `foundation-impact`) refuses cleanly when the handed subject's `.context/discovery/subjects/{subject-id}/foundation.md` is absent. Refusal message names the missing file path and points at running discovery + `synthesise-foundation` first. `init` and `review-questions` are subject-agnostic and carry no foundation gate — `init` refuses only on idempotence. *(See post-completion amendment 2026-07-01.)*
- **Lazy context loading.** Orchestrator reads framework registry + per-subject state surface + one most-recent-artefact content excerpt. Per-framework runner reads only its one framework definition + question index + optional prior artefact. No route pre-loads all 24 framework definitions or all 150+ questions.
- **Markdown sources + HTML synthesis output.** All session artefacts and syntheses are markdown. Visual + System sessions embed mermaid / inline HTML / SVG / image references for visual exploration; assets land in `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`. `synthesise-system` emits dual `index.html` (rendered) + `index.md` (mirror) for the bundle.
- **Provenance citations** in every artefact's YAML appendix naming which `foundation.md` sections it draws from (enables `foundation-impact` scoped analysis).
- **Slash-command dispatch.** `.claude/skills/brand.md` dispatches `/brand <route> [args]` to `.frameworks/brand/routes/<route>/SKILL.md`. Empty arg presents route catalogue; unknown route presents catalogue and reports not found.

## Architecture Overview

The brand framework follows the established framework-context split pattern:

- **Portable infrastructure** at `.frameworks/brand/` — routes, templates, references, docs. Copyable to any project unchanged.
- **Project-specific state** at `.context/brand/` — populated question corpus, framework registry, subject sessions, category syntheses, generated bundle. Written by `init` on first adoption.
- **Slash-command dispatch** at `.claude/skills/brand.md` — thin dispatch SKILL resolving `/brand <route>` to the route file.

The architectural anchor is the **one-shared-per-framework-runner-from-day-one** discipline. The shared `brand-framework` SKILL handles all 24 workshop frameworks by reading the dispatched framework's definition file at runtime. No category-conditional branching lives in the SKILL body. The discipline is validated by `rg "if category" / "category ==" / "switch.*category"` returning zero matches in the SKILL.

**Lazy context loading is load-bearing**, not a nice-to-have:

- `brand` orchestrator load scope: framework registry (`index.yaml`, ~24 entries) + per-subject state surface (filesystem glob over `sessions/`, `syntheses/`) + ONE content-surface excerpt from the most-recently-modified artefact. ~3 file reads regardless of corpus size.
- `brand-framework` runner load scope: one framework definition (`frameworks/{id}.md`) + one question index (`questions/{id}/index.yaml`) + optionally one prior artefact for re-entry. ~2–3 file reads per session.
- `check`, `foundation-impact`, `category-retrospective` load only the artefacts in their direct scope.
- No route pre-loads all 24 framework definitions or the full question corpus. The framework scales to 24 (and beyond) without context-window pressure.

**Route shape mirroring discovery** — workshop routes follow the three-phase gated flow (load + re-entry / workshop loop / artefact close with commit). The two ad-hoc routes (`check`, `foundation-impact`) follow a lighter shape (load relevant context on demand, short conversation, optional artefact + commit).

**Question-corpus-driven facilitation** — each workshop framework has a `coverage_lenses` array and a weighted question index. The per-framework runner deploys questions iteratively, tracks coverage manually (v1; CAT-style algorithmic selection deferred to v2 per discovery's same deferral reasoning), surfaces gaps at break points.

**Logic-vs-Treatment tagging at framework-close** (Option A) — the runner's Phase 3 close prompts the user to tag each principle/asset/rule as Logic (invariant, AI-enforceable as hard constraint) or Treatment (variable, AI-enforceable as soft preference). Tags land in the YAML appendix and propagate to the bundle.

**Provenance discipline** — every workshop artefact's YAML appendix records which `foundation.md` sections it cited. This is the substrate `foundation-impact` reads to scope its analysis. Citations are explicit, not implied.

**Dual-format synthesis** — `synthesise-system` is a transform: it does not author original content. It reads session artefacts + syntheses + foundation, emits the bundle. Markdown source remains the source of truth; bundle is derived. Drift between sources and bundle is corrected by re-running `synthesise-system`.

**Cross-subject template-reuse** — at `init` time, the framework's default question corpus (authored in Phase 1) is copied into the new subject's `.context/brand/`. The subject can then deviate via `review-questions`. No artefact-import-between-subjects in v1.

**Alternatives considered:**

- **Per-category SKILLs** (4 separate runners) — rejected on the discovery v1→v2 evidence; recreates the ~95% duplication problem.
- **Cadence-driven Practice routes** (log-decision, log-refusal, log-drift, quarterly-review, annual-audit, distinctive-asset register) — rejected on user feedback; brand is published reference work, not live operational system at this scale.
- **Single-bundle output file** — rejected; different consumption purposes need different files (humans want index.html, AI wants llms.txt + tokens.json + voice.yaml, designers want tokens + components).
- **HTML throughout** (workshop sessions and bundle) — rejected; HTML in conversational workshop loop creates friction, diff noise, and AI-consumption noise.
- **Two sub-orchestrators (workshop + ad-hoc)** — rejected; only 8 routes total, sub-orchestrator overhead doesn't pay off; the single `brand` orchestrator's state read includes `check`/`foundation-impact` history alongside workshop state.
- **Eager bundle synthesis** (workshop-close re-emits affected bundle slices) — rejected; lazy is simpler, the user runs `synthesise-system` when they want a fresh bundle, and bundle staleness is recoverable.
- **Auto-flag on foundation change** — rejected; replaced by on-demand `foundation-impact` route. User runs it when they care.

> *(Standard spec-template note about recursive descent contract for section-scoped features does not apply — brand framework outputs are markdown/YAML/JSON/HTML files consumed by AI agents and humans, not by the WP plugin runtime. The framework reads `foundation.md` but does not consume section data.)*

## Data Models

### Framework registry

`.context/brand/frameworks/index.yaml`:

```yaml
frameworks:
  - id: brand-architecture
    category: verbal
    status: active        # active | deprecated
    weight: 3             # 1-5, used for default ordering within category
    summary: "Aaker/Olins monolithic↔branded-house spectrum"
    file: brand-architecture.md
  # ... 23 more entries
```

### Framework definition

`.context/brand/frameworks/{framework-id}.md` (mirroring discovery's framework-definition shape):

```markdown
# {Framework Name}

## Purpose
{paragraph: what the framework does, when it surfaces depth, what evidence supports it}

## Coverage map
- `{lens-id}` — {what this lens captures}
- ...

## Facilitator notes
{paragraph: tactical moves, cautions, where this framework recruits sibling frameworks}

## Primary sources
- {citation}
```

### Question corpus

`.context/brand/questions/{framework-id}/index.yaml`:

```yaml
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}

questions:
  - id: q1
    weight: 4
    lens: {lens-id-1}
    status: active        # active | retired
    summary: "{one-line}"
    file: q1.md
```

Per-question file at `.context/brand/questions/{framework-id}/{question-id}.md` carries the full question text, follow-ups, and rationale.

### Session artefact

`.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`:

```markdown
# Session: {framework-id} — {subject-id} — v{n}

{prose reasoning trail as flowing paragraphs; optional H2 sub-lens groupings}

---

\`\`\`yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
logic-treatment-tags:
  - artefact-name: "{name of principle/asset/rule}"
    tag: logic            # logic | treatment
    rationale: "{string}"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
\`\`\`
```

### Category synthesis

`.context/brand/subjects/{subject-id}/syntheses/{category}.md`:

```markdown
# Synthesis: {category} — {subject-id}

{prose: patterns across sessions, cross-framework tensions, weight-promotion candidates, emerging questions}

## Session citations
- {framework-id}-v{n}.md
- ...
```

### Bundle outputs (synthesise-system)

- `system/index.html` — rendered visual-rich HTML; embeds swatches, type samples, diagrams
- `system/index.md` — markdown mirror; AI-consumable source
- `system/tokens.json` — DTCG v1 format
- `system/voice.yaml` — `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`
- `system/rules.json` — `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`
- `system/prompts/system-prompt.md`, `system/prompts/{content-type}.md` (one per content type)
- `system/llms.txt`, `system/llms-full.txt`
- `system/theme.json` (optional, target=WP)

### Assets directory

```
.context/brand/subjects/{subject-id}/assets/
├── references/
│   ├── aspirational/
│   ├── adjacent/
│   └── anti/
├── working/
│   └── {session-id}/
└── system/                  (generated by synthesise-system)
```

## Testing Strategy

**Main-thread conversational behavioural validation** per `conversational-skill-validation-discipline` (weight 3 lesson, authored from discovery-framework-v2 Phase 6). No subagent dispatch for SKILL validation — the validation generator IS the SKILL's runtime.

**Three scenarios mirror discovery-framework-v2 Phase 6:**

- **Scenario 1 — Fresh subject.** Verify the per-subject foundation refusal works when `foundation.md` is absent (fired by the subject-scoped routes; `init` itself is subject-agnostic and refuses only on idempotence). Then verify `init` scaffolds the `.context/brand/` tree correctly (framework registry seeded with 24 entries; question corpus seeded for all 24 frameworks; category templates present; subject directory created). Verify the `brand` orchestrator's state summary on a fresh subject. Verify dispatch to `brand-framework` for first workshop session. Verify per-framework commit fires at session close. Verify Logic-Treatment tags land in YAML appendix.
- **Scenario 2 — Populated subject** (e.g., WPCE post-discovery with some workshop sessions completed). Verify orchestrator's three-options shape (deepen a framework via re-entry / new framework / synthesise) when partial corpus exists. Verify re-entry probe with prior session (Continue / Fresh v{n+1} / Switch routing). Verify `foundation-impact` route reads current `foundation.md`, compares against artefact provenance citations, surfaces per-artefact suggested action.
- **Scenario 3 — Synthesis output.** Verify `synthesise-system` produces all bundle files. Verify Logic-Treatment tags carry through to the bundle's `rules.json` and `index.html`. Verify markdown sources remain readable as standalone documents. Verify Visual + System workshop session artefacts successfully embed mermaid/HTML/SVG/image references.

**Three-layer cross-check** per the conversational-skill-validation-discipline lesson:
1. Generator records SKILL interactions verbatim from SKILL prose (sentence-bound extraction from real source files)
2. Evaluator independently re-reads source files and verifies the recording against the actually-most-recently-modified files
3. Reviewer's Appendix A reconciles the three layers (quote-source verbatim, content-surface source-artefact verbatim, re-entry sort verified against glob result, recording-vs-execution drift spot-check, cross-layer count parity)

**Validation gate is main-thread conversational sessions** — no agent-browser, no Playwright. Mirrors discovery-framework-v2 closure pattern.

**No Vitest/runtime test suites required.** Framework is markdown / YAML / skill prose / SVG / HTML files, not runtime code. Per `test-failures-never-out-of-scope` (weight 5), the project's standing validation gates (type-check, lint, test, build) still apply — any breakage in those is in-scope to fix even though this spec doesn't add runtime code.

## Acceptance Criteria

- **AC1.** All 24 workshop frameworks run end-to-end through one shared `brand-framework` SKILL with no category-conditional branching in the SKILL body. Verification: `rg "if category" / "category ==" / "switch.*category"` returns zero matches in `.frameworks/brand/routes/brand-framework/SKILL.md`.
- **AC2.** Slash-command dispatch via `/brand <route>` works for all 8 routes: `init`, `brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`.
- **AC3.** Per-subject foundation refusal fires in every subject-scoped route when `.context/discovery/subjects/{subject-id}/foundation.md` is absent for the handed subject. No artefact written on refusal. Refusal message names the missing file and the recovery path (run discovery + `synthesise-foundation` first). `init` is subject-agnostic and exempt — it refuses only on idempotence. *(See post-completion amendment 2026-07-01.)*
- **AC4.** Per-framework commit discipline operative for workshop sessions (one workshop session = one artefact = one commit). `check` and `foundation-impact` commit their artefacts when they produce them.
- **AC5.** Logic-vs-Treatment tagging present in every workshop artefact's YAML appendix at session close, using the `{artefact-name, tag, rationale}` schema.
- **AC6.** `synthesise-system` produces all required bundle files for a populated subject: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/*`, `llms.txt`, `llms-full.txt`. `theme.json` produced when target=WP.
- **AC7.** `check` route conducts ad-hoc idea-vs-brand conversation; optional note artefact written and committed at user's discretion.
- **AC8.** `foundation-impact` reads current `foundation.md`, compares against each brand artefact's provenance citations, surfaces per-artefact suggested action (accept / light edit / workshop rerun); analysis report written and committed.
- **AC9.** Question corpus seeded for all 24 workshop frameworks at `init`, with `coverage_lenses` arrays and weighted entries per framework.
- **AC10.** Visual + System workshop session artefacts successfully embed mermaid diagrams, inline HTML swatches, SVG, and image references. Working assets land in `assets/working/{session-id}/`.
- **AC11.** Lazy context loading verified: `brand` orchestrator reads ≤ 3 files per invocation regardless of corpus size; `brand-framework` runner reads ≤ 3 files per session (its framework definition + question index + optional prior artefact).
- **AC12.** Main-thread conversational behavioural validation passes for all three scenarios (fresh subject, populated subject, synthesis output) per `conversational-skill-validation-discipline`.
- **AC13.** Framework copies cleanly to another project: `.frameworks/brand/` tree transplants without modification; `.context/brand/` tree is scaffolded fresh on `init` in the new project.

## Review Triggers

- Discovery framework `foundation.md` schema change (would affect `foundation-impact` analysis logic)
- DTCG token format spec evolution past v1.x (would affect `token-architecture` framework definition)
- New AI design-system consumption patterns mature (MCP for design systems standardises; llms.txt schema converges) (would affect synthesis bundle's AI-readable surface)
- First client-engagement use of the framework after WPCE — cross-subject template-reuse stress-test
- After first implementation (reality-test all 10 assumptions in the AVL)
- When 3+ tasks deviate from plan
- Every parent phase completed
