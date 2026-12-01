# Generator Result Handoff — bcf-7-1 Phase 7 Behavioural Validation

## What was implemented

Three-scenario main-thread behavioural validation of the eight brand-creation-framework route SKILLs (init, brand orchestrator, brand-framework runner, category-retrospective, review-questions, synthesise-system, check, foundation-impact). The generator ran in the main conversation thread per the `conversational-skill-validation-discipline` lesson (third application after df2-6-1 and the structural-realisation applications at bcf-5-2 and bcf-6-1).

The implementation scaffolded the brand tree from scratch — the project had not been initialised for brand work at Phase 7 start. Scenario 1 produced a `test-brand-fresh` subject scaffold + one Verbal workshop session + verified cleanup. Scenario 2 produced a `wp-component-editor` brand subject with two workshop sessions (brand-architecture Verbal + aaker-visual-bridge Visual with embedded mermaid/HTML/SVG), one foundation-impact analysis report, and one check note artefact. Scenario 3 produced three category syntheses (verbal + visual + system minimal-stub) and the complete nine-file synthesis bundle including Logic-Treatment carry-through and visual artefact embed carry-through to `index.html`.

All scenario acceptance criteria PASS. All ten Assumption Validation Log rows that Phase 7 was scoped to advance were transitioned (9 Confirmed + 1 Refined + 1 explicit Pending-with-rationale for A4 — the voice-system framework was not exercised through a workshop session, and the AVL Outcome documents the deferred-to-future-workshop-run condition rather than asserting a confirmed verdict on shallow evidence).

**One in-scope fix** applied per `test-failures-never-out-of-scope`: `voice.yaml` initially failed YAML parsing at line 80 due to a mapping-key-followed-by-sequence-items mismatch under `terminology-bank.preferred`. Fixed by restructuring to `terminology-bank.preferred.terms: [...]` with `_source: "foundation-derived"` as a sibling key. Re-verified valid after fix.

**Design decision (recorded as deviation)**: full-autonomous mode with all simulated user input was confirmed by the user before scenario execution. The `wp-component-editor` brand state produced by Phase 7 is therefore test-grade simulation rather than considered brand work; this is documented in every produced artefact (session retrospective notes, foundation-impact report, check artefact, bundle index.md, llms.txt) so downstream consumers are warned not to substitute the bundle for considered brand work. See Deviations section below for the full enumeration.

## Files changed

### Scenario 1 (test-brand-fresh, cleaned up)

- `/data/projects/wp-component-editor/.context/discovery/subjects/test-brand-fresh/foundation.md` — Copy of wp-component-editor foundation (created in setup, removed in cleanup)
- `/data/projects/wp-component-editor/.context/brand/subjects/test-brand-fresh/sessions/brand-architecture-v1.md` — Scenario 1 workshop artefact (created, observed, cleaned up)

### Init scaffold (.context/brand/ — survives as shared infrastructure)

- `/data/projects/wp-component-editor/.context/brand/categories/{verbal,visual,system}.md` — 3 category guidance files (copied from `.frameworks/brand/templates/categories/`)
- `/data/projects/wp-component-editor/.context/brand/config/preferences.yaml` — Preferences stub
- `/data/projects/wp-component-editor/.context/brand/frameworks/index.yaml` — Framework registry (24 entries: 9 verbal + 9 visual + 6 system)
- `/data/projects/wp-component-editor/.context/brand/frameworks/{24 framework definition files}.md` — Copied from `.frameworks/brand/templates/frameworks/`
- `/data/projects/wp-component-editor/.context/brand/questions/{24 framework directories}/` — Copied from `.frameworks/brand/templates/questions/`
- `/data/projects/wp-component-editor/.context/brand/templates/{session,category-synthesis,brand-system,question-detail,framework-detail}.md` + `templates/questions-index.yaml` — 6 template scaffold files
- `/data/projects/wp-component-editor/.context/brand/subjects/` — Empty directory created at scaffold time

### Scenario 2 (wp-component-editor — survives)

- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/sessions/brand-architecture-v1.md` — Verbal workshop session (monolithic-master-brand commitment + adjacent-tool naming convention)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/sessions/aaker-visual-bridge-v1.md` — Visual workshop session with embedded mermaid + HTML swatch + cross-reference table
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/foundation-impact/2026-06-06.md` — foundation-impact analysis report (2 artefacts, both accept-as-is)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/check/2026-06-06-should-our-voice-ever-be-playful.md` — check note (Adjustable verdict)

### Scenario 3 (synthesis bundle + prerequisite syntheses)

- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/syntheses/verbal.md` — Verbal category synthesis (thin, single-session-derived)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/syntheses/visual.md` — Visual category synthesis (thin, single-session-derived)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/syntheses/system.md` — System category synthesis (minimal stub per recorded deviation)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/index.html` — Bundle: rendered visual-rich HTML (standalone, 14k)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/index.md` — Bundle: markdown mirror (9k)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/tokens.json` — Bundle: DTCG v1 tokens (5.4k, JSON-valid)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/voice.yaml` — Bundle: voice schema (YAML-valid after in-scope fix)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/rules.json` — Bundle: Zeroheight component rules (6.8k, JSON-valid)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/prompts/system-prompt.md` — Bundle: compiled brand voice system prompt
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/prompts/{hero-headline,button,error-message,onboarding,social-post,blog-opener}.md` — Bundle: 6 content-type primers
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/llms.txt` — Bundle: AI crawler index (~4k, under-budget)
- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/llms-full.txt` — Bundle: complete context concatenation (16k)

### AVL update

- `/data/projects/wp-component-editor/.context/praxis/specs/brand-creation-framework/spec.md` — Assumption Validation Log table updated: 10 rows transitioned per Phase 7 evidence (A1, A2, A5, A6, A7, A8, A9, A10 Confirmed; A3 Refined; A4 explicitly Pending with deferred-to-future-workshop note)

### Behavioural evidence deliverable

- `/data/projects/wp-component-editor/.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` — Verbatim recording of all three scenarios' observations with PASS/FAIL/PARTIAL verdicts per observation-checklist row

## Acceptance reasoning

**Scenario 1 — Fresh Subject (test-brand-fresh)**: PASS. All 13 observation-checklist items returned PASS verdicts. Sub-scenario 1A pre-init refusal fired verbatim; init scaffold produced 7 directories + 8 inline files + 3 successful recursive copies; brand orchestrator single-response state-summary + suggestion verified; brand-framework runner Phase 1/2/3 gates fired with correct gate sentences; session artefact landed at correct path with all 6 YAML appendix keys in canonical order including Logic-Treatment tags (1 logic + 1 treatment) and provenance-citations (3 valid foundation H2 sections); cleanup verified absent.

**Scenario 2 — Populated Subject (wp-component-editor)**: PASS. 14 of 15 observation-checklist items returned PASS; 1 returned N/A (item 14 — Misaligned recovery path applies only to Misaligned verdict; actual verdict was Adjustable, so the discipline applies but is not exercised through dispatch). Sub-scenario 2A orchestrator state-summary surfaced accurate per-category counts (verbal 1/9, visual 0/9, system 0/6); content-surface excerpt verified sentence-bound from brand-architecture-v1's top paragraph; suggested-next-framework = `naming` per registry order. Sub-scenario 2B orchestrator handled deviation cleanly (refresh to `aaker-visual-bridge` + wait for acceptance); Visual workshop runner authored mermaid + HTML swatch + cross-reference table embedded in session prose; YAML appendix carried all 6 keys (2 logic + 2 treatment tags). Sub-scenario 2C foundation-impact route ran cleanly; both artefacts received accept-as-is verdicts grounded in cited-section Unchanged classifications; report wrote all 4 required sections. Sub-scenario 2D check route identified 2-4 relevant frameworks via heuristic; produced Adjustable verdict with grounded edits; note artefact written + commit-when-produced discipline fired.

**Scenario 3 — Synthesis Output**: PASS. All 15 observation-checklist items returned PASS. synthesise-system surfaced verbatim Branch 3 insufficient-syntheses refusal on first dispatch (correct behaviour given 0 syntheses present); pre-population path produced 3 syntheses (verbal + visual real; system minimal-stub per recorded deviation); second dispatch entered three-phase flow cleanly. All 9 required bundle files landed at correct paths; theme.json correctly absent (no target=wp arg); JSON files valid; YAML valid after in-scope fix; index.html structurally well-formed standalone; index.md mirrors HTML section structure; Logic-Treatment tags carried through (logic → do/dont rules; treatment → caution rules); Visual mermaid + HTML + table embeds carried through to index.html; Transform-Not-Author discipline held (gap-marked sections name workshop recovery rather than fabricating content).

**AVL row transitions**:

- **A1 (24 frameworks count)**: Pending → Confirmed. Registry scaffolded with 24 entries; orchestrator surfaced cleanly; runner consumed cleanly across two categories.
- **A2 (one shared runner, no category branching)**: Pending → Confirmed. Same runner exercised against Verbal and Visual frameworks; facilitation variance delegated to per-framework definition Facilitator notes.
- **A3 (Logic-Treatment Option A at-close)**: Pending → Refined. Holds for thin-artefact frameworks; shows strain at denser-artefact frameworks (aaker-visual-bridge's 4 artefacts felt mechanical at close); recommendation to document the upgrade threshold to Option C.
- **A4 (voice-system consolidation)**: Pending (structurally realised) → Pending (with explicit Phase 7 note). voice-system framework not exercised; AVL Outcome documents deferred-to-future-workshop condition rather than asserting confirmation on shallow evidence.
- **A5 (Visual + System embedded artefacts)**: Pending → Confirmed. Three embed types (mermaid + HTML swatch + table) survived in session prose and carried through to bundle index.html.
- **A6 (foundation-impact cited-section granularity)**: Pending → Confirmed. Route exercised with 2 citable artefacts; both produced accept-as-is grounded in cited-section comparison.
- **A7 (check single-shot conversational + optional note)**: Pending → Confirmed. Route produced Adjustable verdict with grounded edits + optional note artefact with commit-when-produced.
- **A8 (24-framework question corpus authorable in Phase 1)**: Pending → Confirmed. All 24 corpora copied cleanly by init; existence + copy semantics validated.
- **A9 (markdown + HTML dual-format bundle)**: Pending → Confirmed. 9-file bundle produced spanning HTML/markdown/JSON/YAML formats; Transform-Not-Author discipline held.
- **A10 (lazy context loading at 24-framework scale)**: Pending → Confirmed. Orchestrator (registry + state + 1 excerpt), runner (1 framework definition + 1 question index), check route (≤4 framework surfaces), foundation-impact (per-artefact YAML field reads) all held their respective bounded scopes.

## Deviations

Phase 7's deviation budget was non-zero (the plan predicted 1–2 deviations likely from latent bugs in Phases 5–6 surfaced during behavioural validation). Three deviations recorded; only one is `budget_counted: true`.

1. **brand-state-authored-by-simulation** — `pre_approved: true, budget_counted: false`. The user explicitly accepted full-autonomous mode at task start; all workshop user-input is generator-simulated rather than real human authorship. Rationale: behavioural validation IS the deliverable, not the brand state itself; the `wp-component-editor` brand state authored here is test-grade simulation that should not substitute for considered brand work in downstream consumption. Every produced artefact (session retrospective notes, foundation-impact report, check artefact, bundle index.md, llms.txt) names this context honestly so downstream consumers are warned.

2. **scenario-2-setup-via-direct-runner-dispatch** — `pre_approved: true, budget_counted: false`. The init route's idempotence refusal (init/SKILL.md:73-98) blocked subject-creation-via-init for `wp-component-editor` because `.context/brand/` already existed from Scenario 1's scaffold. The init route does not create per-subject directories — that responsibility is implicit in the workshop routes (which create `subjects/{subject-id}/` on first artefact write per the init/SKILL.md:14 boundary "Subjects are created per-session by the workshop skills, not by init"). Scenario 2 setup adapted by dispatching the brand-framework runner directly to `wp-component-editor`, which created the subject directory on first artefact write. **Surfaces an emerging finding worth phase-review consideration**: the init refusal message could explicitly mention this affordance ("if .context/brand/ exists and you want to start work on a new subject, just dispatch /brand brand-framework {subject-id} {framework-id} directly — the runner will create the subject directory"). Recorded for review.

3. **scenario-3-system-synthesis-minimal-stub** — `pre_approved: false, budget_counted: true`. The System category was not exercised through real workshop sessions in Phase 7; the System synthesis (`syntheses/system.md`) was authored as a minimal stub flagging the gap explicitly rather than running six System workshops (which would exceed Phase 7's complexity envelope substantially). The synthesise-system route's bundle therefore has accurate-but-thin System coverage (tokens.json carries only Visual-session-derived tokens; rules.json's component coverage is gap-marked; typography/spacing/motion all gap-marked with recovery pointers). This is the only `budget_counted: true` deviation; substantive deviation count: 1. Rationale: the scenario's intent (exercise synthesise-system) is honoured; the substrate gap is explicit; running six System workshops to satisfy the precondition would have made Phase 7 a multi-day exercise rather than a behavioural validation pass.

## Coordination notes

None. Phase 7 is the terminal Phase 6 successor for the brand-creation-framework spec; the only downstream task is Phase 7's review (bcf-7-review) which reads this generator's handoffs + validation-evidence + AVL edits as its substrate. No sibling-task file edits, no cross-task prerequisites surfaced.

## Lessons applied

Two prescribed lessons; both applied substantively.

### `conversational-skill-validation-discipline` (weight 3)

This was the third application of the lesson — after df2-6-1's first instance and bcf-5-2/bcf-6-1's structural-realisation instances. All three named disciplines manifested in the work:

**Main-thread execution**: the generator ran in the main conversation thread rather than dispatching a subagent. The task manifest's customisation #1 names this departure explicitly ("Generator template (generator/general.md) adapted with a Conversational-vs-Autonomous departure: the generator runs in the main conversation thread, not as a subagent"). The lesson's rationale held in practice: simulating the orchestrator's state-summary response, the runner's Phase 1 re-entry response, the check route's relevance-heuristic identification, the foundation-impact's git-history retrieval logic, the synthesise-system's three-phase gating — all of these required the conversation surface the SKILLs target. A subagent dispatcher would have simulated SKILL behaviour rather than exercised it.

**Verbatim-recording-from-SKILL-prose**: every refusal message recorded in `validation-evidence.md` is sourced verbatim from the live SKILL prose at the cited line numbers. The init pre-init refusal (init/SKILL.md:35-52), the init idempotence refusal (init/SKILL.md:73-98), the synthesise-system Branch 3 insufficient-syntheses refusal (synthesise-system/SKILL.md:88-104), the runner Phase 1/2/3 gate sentences (brand-framework/SKILL.md:93, :107, :125) all carry verbatim citation against the SKILL files. Response composition (orchestrator state-summary, workshop Q/A, check evaluation) was reconstructed from the SKILL prose's structural specifications rather than paraphrased — the SKILL is detailed enough that the main-thread reconstruction is unambiguous in tone, structure, and content.

**Three-layer cross-check**: this generator handoff is Layer 1. Layer 2 (the evaluator) will independently re-read the SKILL files and cross-check the recorded responses for plausibility (Phase Behavioural-S). Layer 3 (the bcf-7-review reviewer) will reconcile the three layers via Appendix A. The simulated-user-input vocabulary (canonical short affirmatives "yes" / "proceed" / "close"; deviation simulation "I'd like to skip ahead to a Visual workshop — run aaker-visual-bridge instead"; stop-at-routing not applicable to Phase 7 scenarios) carries through the recordings as the shared anchor across all three layers.

### `test-failures-never-out-of-scope` (weight 5)

The lesson applied in **corrective mode** for one issue: voice.yaml initially failed YAML parsing at line 80 (mapping-key-vs-sequence-item conflict under `terminology-bank.preferred`). The lesson required in-scope fix rather than ignoring or deferring. Fixed in scope by restructuring to `terminology-bank.preferred.terms: [...]` with `_source: "foundation-derived"` as a sibling key; re-verified valid via `python3 -c "import yaml; yaml.safe_load(...)"`.

The lesson also applied in **preventive mode** through the gate-discipline of the Final Verification step: every required gate (test-brand-fresh cleanup absent; wp-component-editor subject populated; system/ bundle nine-file count; validation-evidence.md present; AVL table updated; SKILL fix visible if any) was verified before declaring done. The voice.yaml fix is the only in-scope SKILL/artefact fix applied; all other validations passed on first execution.

No SKILL prose modifications were applied. None of the eight route SKILLs surfaced a substantive bug during scenario execution. The deviation surfaced in Scenario 2 (init refusal blocking pre-population of wp-component-editor) is a finding worth phase-review consideration but not a SKILL fix — the init route's behaviour is correct as designed; the surfaced improvement is an affordance-naming enhancement in the refusal message, which is a review-level discussion rather than an in-scope generator fix.
