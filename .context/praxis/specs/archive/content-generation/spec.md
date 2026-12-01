# Feature: Content Generation (praxis co-authoring task shape)

## Problem Statement

Praxis's autonomous generator/evaluator loop is the wrong shape for content generation — marketing articles, social posts, and the log entries that go with them. Content needs a collaborative, human-in-the-loop co-authoring flow with a quality bar that cannot be auto-judged: the de-AI trust bar and the angle call. That bar exists because the audience is AI-skeptical (the Roots/Sage WordPress developer world) and detectable AI-authorship is a credibility hit, reinforced by platform algorithms that favour content which does not read as machine-extruded.

Rather than build a separate marketing-content framework, we expand praxis from within so all generation lives in one framework and every prose-producing consumer benefits, not just marketing. This is where the "AI skills" for generating content live. A content piece flows through the existing praxis spine — create-spec, create-plan, create-tasks, create-next-tasks, work-next — exactly like any other work; the only genuinely new primitive is an opt-in, per-step co-authoring/pause flag that work-next honours. The governing principle throughout is that AI is a tool and a critic while the human remains the author and the judge: empowered, not replaced.

## Epistemic Humility

### What We Know (HIGH confidence)

The altitude rule the flow depends on already exists and is ratified. `production-workflow-v1.md` in the marketing cycle records it almost verbatim — the article is pitched credible-to-the-target-dev but legible-to-a-junior, genuinely deep technical detail routes to the docs — and names `translate-to-angle` as a formal pipeline stage. translate-to-angle's job is therefore assembly and citation, not invention.

The corpus that drives the angle decision exists but must be assembled from several sources; there is no single audience-map artefact. The assembly bundle spans the discovery foundation and audience synthesis, the brand `voice.yaml` (which carries the hard em-dash / AI-tell ban and the banned-terms list), and the marketing cycle briefing and per-channel plans.

The co-authoring loop is not novel machinery — `create-next-tasks` already runs a main-thread conversational loop that spawns a blank-context review sub-agent, presents a decision gate, loops on request-changes, and exits on approval. It is roughly ninety percent of the draft-de-AI loop and is the pattern to adapt.

The emit-only boundary into the marketing framework is a load-bearing single-writer contract, confirmed against the marketing routes: content tasks emit point-in-time records and marketing's review machinery accretes, read-only over what was emitted. Content tasks never write reviews, never set cadence, never mutate cycle or KPI files.

Two structural guarantees hold. The review sub-agent can be made read-only by running it as an `Explore` agent, so it structurally cannot edit the draft. And content lives at `./content/` at the repository root — not under `.context/`, because this is generated content, not project context.

The angle is immutable within a piece. It is set once by translate-to-angle before any downstream task runs, and it does not change. If the angle needs to change, that is the signal to start a new content piece — pulling ideas across into a fresh spec — rather than continuing the current one. This makes translate-to-angle a true commit gate.

### What We're Assuming (MEDIUM confidence)

That the opt-in co-authoring/pause flag can be added to work-next, the task-folder schema, and the pipeline dialect without disturbing any existing pipeline — that it is genuinely inert by default. That the marketing cycle briefing is the right authoritative reconciliation of the three live corpus seams (the section-system-versus-editor noun, the dev-tier-only cycle scope, the "agency" and "page builder" term hazards). That facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering the slop category the anchor worked to escape. That the content phase-review adapts cleanly from `phase-review.md` to prose-production work. That a human-judgement stopping condition ("both happy") is workable as the acceptance signal for a co-authoring step that has no auto-evaluator.

### What We Don't Know (Questions to resolve)

The exact flag name and its schema semantics. How the loop's stopping condition is expressed as acceptance for a step with no auto-evaluator. How the change-rationale trail is stored — a draft appendix versus a separate file in the piece folder. Whether translate-to-angle persists an assembled audience-map artefact or reads its sources live on each run. The precise per-post-class weight of the lighter de-AI pass for derivatives (how light is light, per drive-to-article, native-value, and probe).

Resume across long gaps is explicitly not an open question: the human resumes the existing session rather than starting a new one, so from the model's view the loop never stopped and no restart-in-the-middle mechanism is needed.

### How We'll Learn

The enablement reality-test settles the inert-by-default assumption before anything is built on top of it — an existing standard pipeline must run unchanged while a flagged step pauses and loops. Driving a real short anchor article through the co-authoring loop settles the reviewer contract, the stopping condition, and the rationale-trail storage. The first real piece emitted into the marketing tree settles the seam and the cycle-tier shape verification.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | The opt-in co-authoring/pause flag is inert by default — existing pipelines are unaffected | Assumed (medium confidence) | Confirmed | cg-1-review (2026-08-03) | Two-leg control-flow reality-test against the edited work-next prose (Appendix A of `reviews/phase-1-review.md`): Leg 1 — an unflagged standard/flat-dialect pipeline (no `type` field) routes every step to E.1 autonomous dispatch with no main-thread pause; Leg 2 — a `type: co-authoring` step routes to E.2 (present → wait → act → loop-on-continue → resume-on-satisfied) and is excluded from the three-failures counter | MET. Inert-default holds by construction: absent-`type` steps are untouched (E.1 is the prior E content verbatim) and the flat-dialect templates set no `type`; the flagged pause-and-loop path behaves as specified. Cross-source flag parity PASS (Appendix B) |
| A2 | The marketing cycle briefing is the authoritative reconciliation of the noun / cycle-scope / term-hazard corpus seams | Assumed (medium confidence) | Confirmed | cg-2-review (2026-08-03) | phase-2-review Appendix A cross-source parity check: all three seams (category noun, cycle scope, term hazards) independently confirmed flagged and reconciled in `audience-positioning-inputs-v1.md`, and `translate-to-angle.md` routes each to that briefing as authoritative | MET as the cycle's reconciliation *venue*: the marketing cycle briefing is authoritative for the three seams. Qualification — the category-noun resolution it records carries a downstream market-validation flag (routed to `market-landscape-scan`) and an upstream `voice.yaml` reconciliation debt (`ddp-01` still "section system"); both are correctly propagated into the template as runtime re-verification instructions rather than silently dropped |
| A3 | Facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop | Assumed (medium confidence) | Pending | - | - | - |
| A4 | The content phase-review adapts cleanly from phase-review.md to prose-production work | Assumed (medium confidence) | Confirmed | cg-4-review (2026-08-03) | Appendix A structural-contract table (7 PASS) + cross-source artefact-parity re-grep | The adaptation preserves the three-section spine with the sanctioned Section-1 rename and carries the reporting-only guarantee, enabling lifecycle alignment with existing phase-review.md machinery for prose-production discovery work |
| A5 | A human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator | Assumed (medium confidence) | Pending | - | - | - |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Enablement | Add the opt-in co-authoring/pause step primitive: a step-type field in the task-folder schema, a content-pipeline YAML in the richer `type:`/`decisions:` dialect, and the main-thread execution branch in work-next that runs flagged steps inline with a per-turn human pause-loop (completing the human-decision mechanics work-next currently lacks). Inert by default; existing pipelines unchanged. (praxis skill-authoring + schema refactor; behavioural reality-test proving the no-pause default is preserved) | pending | - | project-plan.md |
| 2 | translate-to-angle + `./content` | Authoring template for the angle-assembly step, the fixed angle-artefact schema, the corpus bundle it reads, seam reconciliation via the marketing cycle briefing, and the `./content/{piece}/` convention. The angle is written once and is immutable for the life of the piece. (praxis skill-authoring; cross-source parity against the marketing and brand corpus) | pending | 1 | project-plan.md |
| 3 | draft-de-AI loop | The co-authoring core: draft template, the blank-context read-only `Explore` reviewer contract (curated bundle of draft + brand voice/tone + angle, with an explicit protect-voice instruction), human-chooses-the-path (hand-edit or surgical AI-delegate), the lighter inline highlight-and-ask mode, the change-rationale trail, and a de-AI tell-checklist reference. Bias toward hand-editing for credibility-critical passages; re-inspect delegated edits for re-flattening. (praxis skill-authoring; behavioural validation on a real draft) | pending | 1, 2 | project-plan.md |
| 4 | Content phase-review | A content-specific phase-review template on the three-section spine that consumes process-reflection and the `./content` artefacts to evolve content templates and lessons, and never edits the draft (the draft is already reviewed and complete via the co-authoring loop by this stage). A deliverable of this spec, reused by future content specs. (praxis skill-authoring; based on phase-review.md) | pending | 3 | project-plan.md |
| 5 | Derivative generation | Anchor to facet-differentiated derivatives per channel — never copy-paste reposts — across the three post classes (drive-to-article, native-value, probe), each through a lighter human-in-loop de-AI pass. (praxis skill-authoring; behavioural validation) | pending | 2, 3 | project-plan.md |
| 6 | Log-emit | Emit two coordinated point-in-time records into the existing marketing surfaces (a calendar-piece file plus a dated open-key log entry, coining `probe:` and `engagement:`), the structured part AI-generated and the engagement-quality read human-added, with cycle-tier shape verification at execution time and a strict emit-only boundary. (praxis skill-authoring; cross-source parity against the marketing log and calendar templates) | pending | 5 | project-plan.md |
| 7 | Cross-posting | Manual-assist: produce a "what to post, where" manifest pairing each derivative with its channel placement, so the human knows what and where to post. Not an automated poster. The lightest phase. (praxis skill-authoring) | pending | 5 | project-plan.md |

## Requirements

The praxis spine is unchanged and remains the only entry path. A content piece is a spec whose phases compose from the menu of content task types below; a given piece uses only the subset it needs. The reusable co-authoring core (translate-to-angle plus the draft-de-AI loop) is what any prose-producing consumer — docs, technical requirement documents, design writeups — can reuse; the marketing-content specialization (derivatives, the three post classes, log-emit, cross-posting manifest) is an opt-in layer on top.

The single new primitive is an opt-in, per-step co-authoring/pause flag. When a pipeline step carries it, work-next runs that step main-thread with the human present and loops until the human is satisfied, then resumes its normal march. When a step does not carry it — every step in every pipeline that exists today — work-next behaves exactly as it does now, fire-and-forget, never pausing. "Never pause" becomes "never pause unless the step says to."

translate-to-angle assembles the audience and altitude decision from the corpus bundle, cites the ratified altitude rule, resolves the three live corpus seams by treating the marketing cycle briefing as authoritative, and writes a fixed angle artefact to `./content/{piece}/`. The angle is immutable for the life of the piece; a needed angle change starts a new piece.

The draft-de-AI loop drafts against the fixed angle, lets the human rewrite in their own voice, and offers a blank-context read-only reviewer that critiques the current draft given draft plus brand voice/tone plus angle, instructed to protect voice markers rather than correct them. The human then chooses the path per point: hand-edit, or delegate a surgical fix to the AI. A lighter inline highlight-and-ask mode is a first-class option for immediate targeted questions without a full review. A change-rationale trail accretes alongside the draft. The loop biases toward hand-editing for credibility-critical passages and re-inspects any AI-delegated edit for re-flattening. The stopping condition is the human's judgement, not an auto-verdict.

Derivative generation turns the anchor into facet-differentiated derivatives per channel across the three post classes, each through a lighter human-in-loop de-AI pass. Log-emit drops the calendar-piece and dated log entry into the marketing tree in the shapes marketing already reads, verifies shape by cycle tier at execution time, and never accretes. Cross-posting produces a manual-assist manifest of what to post and where. The content phase-review consumes process-reflection and the `./content` artefacts to evolve content templates and lessons, and never edits the draft.

## Architecture Overview

The chosen approach is the opt-in in-work-next step flag. Two alternatives were considered and rejected. A separate sibling runner route (the lowest-code option — the way `audit` and `create-next-tasks` stand beside work-next) was rejected because it fragments the framework and defeats the one-flow principle: content work would then live next to praxis rather than inside it. A full rework of work-next's "never pause" philosophy was rejected because the flag is additive and inert-by-default, not a rewrite — unflagged steps are untouched. In practice the enablement work partly completes work-next rather than only extending it: work-next is meant to be able to run human-decision steps (the review pipeline is a first-class task type) yet does not currently implement the main-thread execution branch for them — those mechanics only really exist in the audit route today. The co-authoring step is a richer sibling of the human-decision step work-next should already handle.

The reviewer is a read-only `Explore` agent by structural guarantee: it cannot touch the draft, so "the review never edits the draft" is enforced by construction rather than convention. The heavier blank-context review and the lighter inline highlight-and-ask are both offered. Because the reviewer's value is precisely its lack of main-thread accretion, its context bundle is deliberately draft plus brand voice/tone plus angle, and deliberately excludes the change-rationale trail — the trail would contaminate the freshness that makes the pushback worth having.

The marketing emission writes into existing marketing surfaces in the open-key log grammar and the calendar-piece frontmatter, rather than inventing a new artefact type, because the marketing review pre-fill only reads the shapes it already owns; post class is inferred from `derivative-of` presence plus `race-stage`, not fielded. Persistence has three distinct homes: `./content/{piece}/` for the piece's working artefacts (the fixed angle, the versioned drafts, the change-rationale trail, and a `derivatives/` set); the marketing tree for the emission; and task handoff folders for results and process-reflection.

The whole design is contingent on the arena — an AI-skeptical developer audience and platform algorithms that penalize detectable machine authorship — which is what makes the trust bar un-automatable and forces the human to stay the judge. The essential parts (human judgement on the trust bar, angle-before-draft) live in the reusable core; the arena-specific tuning (the exact post classes, the em-dash rule) lives in the marketing specialization.

## Data Models

The co-authoring/pause flag is a new field on the task-folder step schema (name to be resolved during Phase 1), opt-in, with default-absent meaning autonomous — the current behaviour. Content pipelines use the richer `type:`/`decisions:` YAML dialect, which supports step types and decision maps; the flat `pipeline:` dialect that work-next reads today cannot express step types.

The `./content/{piece}/` folder holds the fixed angle artefact, the versioned draft files, the change-rationale trail, and a `derivatives/` set. The angle artefact carries the reader and audience, the altitude call, voice and tone pointers, the per-channel facet map, the resolved category noun and term-hazards, and citations back to the corpus sources it assembled from. The reviewer context bundle is draft plus brand voice/tone plus angle plus the protect-voice instruction, and excludes the rationale trail. The marketing emission is a calendar-piece file (frontmatter: title, status, publish, channel, race-stage, pillar, optional campaign and derivative-of) plus a dated open-key log entry (published, drafted, plus coined probe and engagement keys). A de-AI tell-checklist reference — lexicon, discourse, punctuation, burstiness, and the developer-specific "outsourced thinking" tell — is a standing template asset.

## Testing Strategy

This is markdown and YAML framework work, so validation is primarily main-thread behavioural validation in the style of discovery-framework-v2 Phase 6 and brand-creation-framework Phase 7 — running the new templates and the flag through real scenarios in the main conversation thread — not Vitest or browser testing.

The enablement phase needs an explicit reality-test proving the no-pause default is preserved: an existing standard pipeline runs unchanged while a flagged co-authoring step pauses and loops correctly, and the schema validates. The draft-de-AI loop is validated by driving a real short anchor draft end-to-end, confirming the reviewer is read-only and voice-protecting and that the change-rationale trail accretes. Cross-source schema parity applies to the angle artefact and the emission shapes, verified against the marketing and brand templates at authoring time. The log-emit phase verifies its emission is legible to the marketing review pre-fill.

## Acceptance Criteria

An existing standard-pipeline task runs through work-next with no behavioural change (no pause), while a task carrying a co-authoring/pause step pauses main-thread, spawns the read-only reviewer, loops on the human's path decisions, and resumes on satisfaction. translate-to-angle produces a fixed, immutable angle artefact in `./content/{piece}/` assembled and cited from the corpus bundle with the three seams reconciled via the marketing cycle briefing. A real anchor article can be co-authored end-to-end through the draft-de-AI loop, with the reviewer structurally unable to edit the draft and the rationale trail accreting alongside. Derivatives are produced per channel across the three post classes through a lighter de-AI pass. Log-emit lands a calendar-piece plus dated log entry in the marketing tree in shapes the marketing review pre-fill reads, without accreting. Cross-posting produces a manual-assist what-to-post-where manifest. The content phase-review evolves templates and lessons from process-reflection and `./content` without editing any draft. All five Assumption Validation Log rows reach a terminal status by spec close.

## Review Triggers

- After Phase 1 (reality-test the inert-by-default assumption before building on it)
- After the first real anchor article is co-authored (reality-test the reviewer contract and stopping condition)
- When 3+ tasks deviate from plan
- Every parent phase completed
- User request

## Closure Disposition

The spec closed on 2026-08-04 following `cg-review-full`'s APPROVE verdict (`reviews/full-spec-review.md`). The full-spec review found the machinery-plus-template-catalogue deliverable coherent and complete, with a single load-bearing tension it deliberately routed to the human-decision gate rather than resolving unilaterally: whether the spec's own Acceptance Criterion 8 ("all five Assumption Validation Log rows reach a terminal status by spec close") could honestly close while A3 and A5 remained Pending.

**Acceptance-criteria closure state (Appendix C).** AC1 (inert-by-default work-next branch), AC2 (translate-to-angle's fixed immutable angle artefact), AC5 (log-emit's calendar-piece plus dated log entry), AC6 (cross-posting's manual-assist manifest), and AC7 (content phase-review's reporting-only evolution of templates and lessons) were all re-affirmed MET against the shipped, structurally-verified artefacts. AC3 (a real anchor article can be co-authored end-to-end through the draft-de-AI loop) and AC4 (derivatives produced per channel across the three post classes) closed as `MET (machinery only)`: the co-authoring loop and derivative-generation machinery shipped and are structurally verified, but neither was exercised against a real anchor article — no real content piece was driven through the loop during this spec, by design. AC8 was resolved per the human-decision gate's reading, below.

**AVL closure disposition.** A1 (the opt-in co-authoring/pause flag is inert by default), A2 (the marketing cycle briefing is the authoritative reconciliation of the three corpus seams), and A4 (the content phase-review adapts cleanly from `phase-review.md`) reached Confirmed at their respective phase reviews (cg-1-review, cg-2-review, cg-4-review). A3 (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) and A5 (a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator) are terminal as **Deferred-by-design**: both are behavioural assumptions that can only be evidenced by driving a real anchor article plus derivative set through the shipped loop, which this praxis-expansion spec deliberately did not do — it built and structurally verified the machinery and the template catalogue, not a lived content piece. A3 specifically needs a real derivative set carried through the lighter de-AI pass to observe whether it re-enters the slop category the anchor worked to escape; A5 specifically needs a real co-authoring session's stopping condition exercised to observe whether the human's judgement ("both happy") functions as workable acceptance with no auto-evaluator. Their first real-content-piece run — a separate content spec — is the scheduled settling event, per this spec's own "How We'll Learn" ("Driving a real short anchor article through the co-authoring loop settles the reviewer contract, the stopping condition, and the rationale-trail storage") and Review Triggers ("After the first real anchor article is co-authored"). The Acceptance Criterion "all five AVL rows reach a terminal status by spec close" is met by this deferred-by-design terminal disposition, recorded honestly rather than by flipping A3/A5 to Confirmed on structural evidence.

**First-real-piece watch-items carried forward.** Driving a real short anchor article end-to-end through the co-authoring loop is the settling event this spec's own learning plan anticipates for A3, A5, and AC3/AC4's remaining behavioural half. The next content spec (or a dedicated follow-up) should name this as its reality-test: a real anchor drafted through draft-de-AI with the reviewer contract and stopping condition observed firsthand (settling A5), and a real derivative set carried through the lighter de-AI pass to confirm it does not re-enter the slop category the anchor escaped (settling A3) — closing AC3 and AC4 from `MET (machinery only)` to fully MET.
