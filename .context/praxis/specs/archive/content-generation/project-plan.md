# Implementation Plan: Content Generation (praxis co-authoring task shape)

**Spec**: `.context/praxis/specs/content-generation/spec.md`
**Created**: 2026-08-03
**Complexity**: ~24hr across 9 tasks / 7 phases

## Approach

We expand praxis from within rather than building a sibling framework. A content piece flows through the unchanged spine (create-spec → create-plan → create-tasks → create-next-tasks → work-next); the single new primitive is an opt-in, per-step co-authoring/pause flag that work-next honours. Flagged steps run main-thread with the human present and loop until satisfied; unflagged steps — every step in every pipeline that exists today — behave exactly as they do now. All deliverables are markdown and YAML: new pipeline dialect, new generator templates, a de-AI checklist reference, a content-specific phase-review template, plus the work-next and schema edits that make the flag real.

We're building on the opt-in in-work-next flag because:
- It preserves the one-flow principle the maker requires — content work lives inside praxis, not beside it.
- The co-authoring loop already exists in `create-next-tasks` R1–R5 (main-thread, spawns a blank-context review sub-agent, loops on a decision gate, exits on approval), so the pattern is adapted rather than invented.
- The flag is additive and inert-by-default, so "never pause" simply becomes "never pause unless the step says to" — no rewrite of work-next's continuation philosophy.
- work-next is meant to run human-decision steps already (the review pipeline is a first-class task type) yet lacks the main-thread execution branch; the enablement work partly completes work-next rather than only extending it.

### Alternatives Considered

- **A separate sibling runner route** (a new main-thread skill beside work-next, the way `audit` and `create-next-tasks` stand alone): rejected because it fragments the framework and defeats the one-flow principle — content work would then live next to praxis rather than through it.
- **A full rework of work-next's "never pause" philosophy**: rejected because the opt-in flag is additive and inert-by-default; unflagged steps are untouched, so a philosophy carve-out is unnecessary.
- **Inventing a new marketing artefact for the log/probe record**: rejected because the marketing review pre-fill only reads the shapes it already owns; log-emit writes into the existing calendar-piece + open-key log grammar.

## Implementation Phases

### Phase 1: Enablement

**Goal**: Make the opt-in co-authoring/pause step primitive real across the schema, the pipeline dialect, and work-next, inert by default so no existing pipeline changes behaviour.
**Complexity**: ~6hr
**Dependencies**: None

**Tasks**:
1. **cg-1-1**: Add the step-type/flag field to the task-folder schema, author `base/co-authoring-pipeline.yaml` in the richer `type:`/`decisions:` dialect, and document the flag semantics (opt-in; default-absent = autonomous).
   - Files: `.frameworks/praxis/references/task-folder-schema.md` (add the step-type field alongside the existing step object fields at lines 33-81); new `.context/praxis/templates/base/co-authoring-pipeline.yaml`.
   - Pattern: Follow the `type:`/`decisions:` dialect in `.context/praxis/templates/base/review-pipeline.yaml` (the `type: human` step at L39-69 and the `decisions:` map) and `.context/praxis/templates/base/audit-pipeline.yaml` (`type: orchestrator`/`type: human` steps). Contrast with the flat `pipeline:` dialect in `standard-pipeline.yaml` which cannot express step types.
   - Validation: `npm run lint:config` where applicable; markdown/YAML review via the evaluator (no runtime suite — deliverables are docs/YAML).
   - Generator template: `generator/praxis-route-update.md` -- edits praxis reference/schema + authors a pipeline YAML in the praxis-infrastructure tree.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- deliverables are markdown/YAML with no runtime surface.
   - Context files:
     - `.frameworks/praxis/references/task-folder-schema.md` -- the schema being extended (step object fields at L33-81)
     - `.context/praxis/templates/base/review-pipeline.yaml` -- the `type:`/`decisions:` dialect + `type: human` main-thread step precedent
     - `.context/praxis/templates/base/audit-pipeline.yaml` -- `type: orchestrator`/`type: human` step-type precedent
     - `.context/praxis/templates/base/standard-pipeline.yaml` -- the flat dialect the new field must not disturb

2. **cg-1-2**: Teach work-next to run a flagged co-authoring/pause step main-thread with a per-turn pause-loop, preserving fire-and-forget for unflagged steps; update the two framework pipeline diagrams to match. Carries the A1 reality-test.
   - Files: `.frameworks/praxis/routes/work-next/SKILL.md` (Step E launch logic ~L89-101; the continuation philosophy ~L277-289; the human-decision stopper mention ~L281); `.frameworks/praxis/diagrams/task-execution-pipeline.md`; `.frameworks/praxis/diagrams/orchestrator-control-flow.md`.
   - Pattern: The canonical main-thread `type: human` execution mechanics live in `.frameworks/praxis/routes/audit/SKILL.md` L198-263 (present surface → wait for typed response → record from transcript, not by re-dispatch). The looping-on-decision shape is `.frameworks/praxis/routes/create-next-tasks/SKILL.md` R1-R5 (L298-372: spawn blank-context Explore review, gate, loop, exit). The one-shot gate + `decisions:` routing is `review-pipeline.yaml` L39-69.
   - Validation: Reality-test in the main thread — an existing standard-pipeline task runs with no pause; a task carrying a flagged step pauses, loops on the human decision, and resumes. (behavioural; no runtime suite)
   - Generator template: `generator/praxis-route-update.md` -- modifies the work-next route SKILL and its diagrams.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverables; the reality-test is the behavioural gate.
   - Context files:
     - `.frameworks/praxis/routes/work-next/SKILL.md` -- the orchestrator being extended (Step E dispatch; continuation philosophy)
     - `.frameworks/praxis/routes/audit/SKILL.md` -- the canonical `type: human` main-thread execution mechanics (L198-263)
     - `.frameworks/praxis/routes/create-next-tasks/SKILL.md` -- the spawn-review-gate-loop pattern (R1-R5)
     - `.context/praxis/templates/review/human-decision.md` -- the human-decision dialogue script and routing
     - `.frameworks/praxis/diagrams/task-execution-pipeline.md` -- diagram to update
     - `.frameworks/praxis/diagrams/orchestrator-control-flow.md` -- diagram to update

**Gotchas**:
- The flag must be genuinely inert by default: default-absent means autonomous, and the reality-test must prove an existing standard pipeline is byte-behaviourally unchanged. This is the load-bearing A1 assumption — do not ship 1-2 without it.
- The task-folder schema has no `type` field today and human-decision steps are recognised by name convention only; the new field must not break that existing convention.
- Two YAML dialects coexist (flat `pipeline:` vs `type:`/`decisions:`); the co-authoring pipeline must use the richer dialect, and work-next must keep reading the flat one unchanged.

### Phase 2: translate-to-angle + `./content`

**Goal**: Author the angle-assembly step, the fixed immutable angle artefact, and the `./content/{piece}/` convention.
**Complexity**: ~4hr
**Dependencies**: Phase 1

**Tasks**:
1. **cg-2-1**: Author the translate-to-angle generator template, the fixed angle-artefact schema, the corpus read-bundle, the seam-reconciliation-via-cycle-briefing rule, and the `./content/{piece}/` layout.
   - Files: new `.context/praxis/templates/generator/translate-to-angle.md`; angle-artefact schema documented in the same template (or a sibling reference); `./content/{piece}/` convention documented.
   - Pattern: The altitude rule is already ratified — cite it from `production-workflow-v1.md` rather than inventing it. Assemble the reader/tone/altitude decision from the corpus bundle (see context files). Resolve the three seams (section-system-vs-editor noun; dev-tier-only cycle scope; "agency"/"page builder" term hazards) by treating the marketing cycle briefing as authoritative.
   - Validation: Cross-source parity — the angle-artefact keys mirror the corpus sources; verify the cited altitude-rule text against `production-workflow-v1.md` at authoring time. (markdown; evaluator review)
   - Generator template: `generator/skill-implementation.md` -- authors a new praxis generator template (markdown prompt content).
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable.
   - Context files:
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- the arbitrated reader/audience definition
     - `.context/discovery/subjects/wp-component-editor/syntheses/audience.md` -- deeper tiers + held-open tensions
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- tone spectra, terminology bank, the em-dash/AI-tell ban
     - `.context/brand/subjects/wp-component-editor/system/prompts/blog-opener.md` -- long-form opener discipline
     - `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/production-workflow-v1.md` -- the ratified altitude rule + translate-to-angle stage definition
     - `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/audience-positioning-inputs-v1.md` -- the cycle-current reader map + register-by-surface rule + the seam flags
     - `.context/praxis/research/content-generation/research-findings.md` -- Section 1 assembles the bundle and names the seams

**Gotchas**:
- No single audience-map artefact exists; the template must assemble from multiple sources. Verify each path at runtime rather than trusting the plan's list.
- The category noun diverges across artefacts (discovery/voice say "section system"; the cycle says "section editor") and "page builder" is a banned term — the angle must not lean on page-builder adjacency.

### Phase 3: draft-de-AI loop

**Goal**: Author the co-authoring heart — the draft-de-AI loop with a read-only critic — and the de-AI tell-checklist it consumes.
**Complexity**: ~5hr
**Dependencies**: Phase 1, Phase 2

**Tasks**:
1. **cg-3-1**: Author the de-AI tell-checklist reference asset (lexicon, discourse, punctuation, burstiness, the outsourced-thinking tell).
   - Files: new `.context/praxis/templates/generator/de-ai-checklist.md` (or a reference asset under the content templates).
   - Pattern: Draw the tell inventory from the research synthesis; keep it a standing reference the reviewer and drafts read.
   - Validation: markdown review; confirm the checklist is self-contained and cites the audience rationale.
   - Generator template: `generator/markdown-content-authoring.md` -- authors a standalone markdown reference document.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable.
   - Context files:
     - `.context/praxis/research/content-generation/research-findings.md` -- Section 3 holds the tell checklist and source caveats
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- the em-dash ban and banned-terms list to align with

2. **cg-3-2**: Author the draft-de-AI co-authoring generator template — the loop, the blank-context read-only `Explore` reviewer contract (curated bundle + protect-voice), human-chooses-the-path, inline highlight-and-ask, the change-rationale trail, bias-to-hand-edit.
   - Files: new `.context/praxis/templates/generator/draft-de-ai.md`.
   - Pattern: The loop shape is `create-next-tasks` R1-R5 (spawn blank-context Explore review → gate → loop). The reviewer is read-only by construction (`Explore` agent) and gets draft + brand voice/tone + angle, and is instructed to protect voice markers, NOT the change-rationale trail. Phase-gating and per-artefact contract patterns come from `generator/session-skill.md` and the discovery/brand runners.
   - Validation: Behavioural — drive a real short anchor draft through the loop; confirm the reviewer cannot edit the draft and the rationale trail accretes. (behavioural; no runtime suite)
   - Generator template: `generator/skill-implementation.md` -- authors a conversational praxis generator template drawing on session-skill patterns.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable; behavioural gate.
   - Context files:
     - `.frameworks/praxis/routes/create-next-tasks/SKILL.md` -- the spawn-review-gate-loop pattern (R1-R5)
     - `.context/praxis/templates/generator/session-skill.md` -- the conversational session-skill structural elements + Four-Element Contract
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` -- concrete phased workshop loop + re-entry routing + artefact-format contract
     - `.frameworks/brand/routes/brand-framework/SKILL.md` -- domain-specific appendix keys + upstream-dependency refusal branch
     - `.context/praxis/research/content-generation/research-findings.md` -- Section 3 (protect-voice, bias-to-hand-edit, homogenization risk)

**Gotchas**:
- The blank-context reviewer is itself an LLM with RLHF priors; its context must instruct it to protect deliberately spiky voice choices rather than "correct" them.
- Delegating a fix back to the AI re-enters the flattening loop for that span — the template must bias to hand-editing credibility-critical passages and re-inspect delegated edits.
- The rationale trail is deliberately excluded from the reviewer bundle; do not leak it in.

### Phase 4: Content phase-review

**Goal**: Author a content-specific phase-review template that evolves content templates/lessons and never edits the draft.
**Complexity**: ~2hr
**Dependencies**: Phase 3

**Tasks**:
1. **cg-4-1**: Author the content-specific phase-review template on the three-section spine, consuming process-reflection + `./content`, reporting-only.
   - Files: new `.context/praxis/templates/review/content-phase-review.md`.
   - Pattern: Base on `review/phase-review.md` — the three-section spine (findings / lesson recs / template recs), process-reflection aggregation, template-evolution analysis. Adapt Section 1 to content-production process findings. The review reports and routes fixes to lessons/templates; it never edits the deliverable (the draft is already reviewed and complete via the co-authoring loop).
   - Validation: markdown review; confirm the non-edit boundary is explicit and the spine matches the base template.
   - Generator template: `generator/skill-implementation.md` -- authors a praxis review template.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable.
   - Context files:
     - `.context/praxis/templates/review/phase-review.md` -- the base three-section spine + process-reflection aggregation + template-evolution analysis
     - `.context/praxis/templates/handoff/process-reflection.md` -- the per-task reflection schema the review consumes
     - `.context/praxis/specs/content-generation/spec.md` -- the non-edit boundary and the ./content artefact set

**Gotchas**:
- Two distinct notions of "review" must not bleed: the in-loop human+critic content review (quality, owned by the human) versus this phase-review (process/templates/lessons). This template is strictly the latter and never touches a draft.

### Phase 5: Derivative generation

**Goal**: Author the derivative-generation template — anchor to facet-differentiated derivatives per channel across the three post classes.
**Complexity**: ~4hr
**Dependencies**: Phase 2, Phase 3

**Tasks**:
1. **cg-5-1**: Author the derivative-generation generator template — facet-differentiated derivatives per channel, three post classes, lighter human-in-loop de-AI pass.
   - Files: new `.context/praxis/templates/generator/derivative-generation.md`.
   - Pattern: Read the per-channel facet/altitude assignments from `repurposing-engine-v1.md` + `pillar-cluster-architecture-v1.md`. Post class is inferred (drive-to-article carries `derivative-of`→anchor; native-value and probe omit it), not fielded. Each derivative goes through the draft-de-AI loop's lighter variant (facet-differentiation + a quick de-AI check, not the full loop).
   - Validation: Behavioural — generate a derivative set from a real anchor across the three classes; confirm no copy-paste reposts. (behavioural)
   - Generator template: `generator/skill-implementation.md` -- authors a praxis generator template.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable; behavioural gate.
   - Context files:
     - `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/repurposing-engine-v1.md` -- per-channel derivative facets/altitudes
     - `.context/praxis/templates/generator/draft-de-ai.md` -- the co-authoring loop the lighter pass derives from (produced in cg-3-2)
     - `.context/praxis/research/content-generation/research-findings.md` -- Section 5 (post-class inference, channel targeting)

**Gotchas**:
- Derivatives must survive a lighter de-AI pass without re-entering slop (A3). Where the line falls per post-class is genuinely uncertain — record the chosen weight per class.

### Phase 6: Log-emit

**Goal**: Author the log-emit template that drops two coordinated records into the marketing tree under a strict emit-only boundary.
**Complexity**: ~2hr
**Dependencies**: Phase 5

**Tasks**:
1. **cg-6-1**: Author the log-emit generator template — calendar-piece + dated open-key log entry into the marketing tree, AI-structured + human engagement read, coined `probe:`/`engagement:`, cycle-tier shape verification, emit-only.
   - Files: new `.context/praxis/templates/generator/log-emit.md`.
   - Pattern: Emit into existing marketing surfaces, not a new artefact. The calendar-piece frontmatter and the open-key log grammar are the shapes marketing's review pre-fill reads. Verify the required shape by cycle tier at execution time (weekly floor / monthly quantitative / quarterly qualitative). Never accrete — do not write reviews, set `completed:`, or mutate cycle/KPI files.
   - Validation: Cross-source parity — the emission mirrors the marketing log/calendar templates; confirm the emit-only boundary. (markdown; evaluator review)
   - Generator template: `generator/skill-implementation.md` -- authors a praxis generator template.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable.
   - Context files:
     - `.context/marketing/templates/log.md` -- the canonical open-key log entry shape
     - `.context/marketing/templates/calendar-piece.md` -- the calendar-piece frontmatter contract
     - `.frameworks/marketing/routes/log/SKILL.md` -- the log route's producer boundary + open-key contract
     - `.frameworks/marketing/routes/review/SKILL.md` -- what the monthly/quarterly review pre-fill consumes (the emit target)
     - `.context/praxis/research/content-generation/research-findings.md` -- Section 5 (emit-only boundary, cycle-tier variation, probe feedback destinations)

**Gotchas**:
- The emit-only boundary is load-bearing in the marketing single-writer architecture; a content task that accretes violates it silently. Post class is inferred, not fielded — do not add a post-class field.

### Phase 7: Cross-posting

**Goal**: Author the manual-assist cross-posting manifest template.
**Complexity**: ~1hr
**Dependencies**: Phase 5

**Tasks**:
1. **cg-7-1**: Author the cross-posting generator template — a what-to-post-where manifest pairing each derivative with its channel placement.
   - Files: new `.context/praxis/templates/generator/cross-posting.md`.
   - Pattern: Manual-assist only — produce the content + placement plan so the human knows what and where to post; not an automated poster. Read the channel lanes from `editorial-calendar-v1.md`.
   - Validation: markdown review; confirm it is a manifest, not an automated publish step.
   - Generator template: `generator/skill-implementation.md` -- authors a praxis generator template.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable.
   - Context files:
     - `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/repurposing-engine-v1.md` -- the per-channel derivative set to place
     - `.context/praxis/templates/generator/derivative-generation.md` -- the derivatives being placed (produced in cg-5-1)

**Gotchas**:
- Scope creep: this must stay manual-assist. Publishing to external platforms is out of scope and out of what praxis produces.

## Diagram Impact

- `.context/praxis/diagrams/content-generation/content-piece-flow.md`: the through-line for the whole spec — Phase 1 realises its flag branch (top of the diagram), Phases 2-7 realise the body; the diagram moves from `prescriptive` to `implemented` as phases land (final `update-status` at spec close).
- `.frameworks/praxis/diagrams/task-execution-pipeline.md`: affected by cg-1-2 -- the pipeline gains a main-thread flagged-step execution path alongside the subagent-dispatch path.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md`: affected by cg-1-2 -- the LAUNCH_AGENT node gains a flagged-step / main-thread branch.

## Lesson Suggestions

- **Phase 1**: `cross-source-schema-parity` -- the step-type flag must stay byte-consistent across the schema doc, the pipeline YAML dialect, the work-next execution branch, and the two framework diagrams; drift between any of them silently breaks the flag. `deterministic-dispatch-vs-dynamic-execution` -- the enablement adds a dynamic main-thread execution mode alongside deterministic dispatch; the split is exactly this lesson's domain.
- **Phase 2**: `spec-assumption-verification` -- the corpus seams (category noun, cycle scope, term hazards) are spec-author assumptions that must be verified against the real corpus before baking into the template. `cross-source-schema-parity` -- the angle-artefact schema mirrors the corpus sources.
- **Phase 3**: `conversational-skill-validation-discipline` -- the draft-de-AI template is a conversational SKILL; its behavioural validation must run main-thread with verbatim recording, not as an autonomous subagent dispatch.
- **Phase 4**: `conversational-skill-validation-discipline` -- the content phase-review is conversational machinery; validate the reporting-only boundary main-thread. `two-pass-acceptance-audit` -- the phase-review consumes handoffs and re-reads deliverables, the two-pass shape this lesson codifies.
- **Phase 5**: `spec-assumption-verification` -- the per-channel facet assignments are corpus-derived assumptions to verify against `repurposing-engine-v1.md`.
- **Phase 6**: `cross-source-schema-parity` -- the emission shape must mirror the marketing log/calendar templates exactly, or the review pre-fill silently misreads it. `spec-assumption-verification` -- the cycle-tier consumption model is an assumption to verify against the marketing review route.
- **Phase 7**: None -- a small single-deliverable manifest template with no matching risk pattern.

Cross-cutting: `agent-git-discipline` (the orchestrator owns all git ops; every dispatch prompt carries the directive) and `test-failures-never-out-of-scope` (any red validation gate is fixed in scope, never passed through) apply to every phase.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (review-pipeline.yaml L39-69, work-next SKILL.md L89-101/L277-289, audit SKILL.md L198-263, create-next-tasks R1-R5 L298-372, task-folder-schema L33-81)
- [x] No placeholders or TODOs in implementation steps (every task names its output files and pattern source)
- [x] Every task has an executable/behavioural validation approach (markdown-only evaluator + named behavioural reality-tests for cg-1-2, cg-3-2, cg-5-1)
- [x] Integration points mapped to specific files (schema, work-next SKILL, the two framework diagrams, the marketing emit targets)
- [x] Gotchas documented with mitigation strategies (per phase)
- [x] External dependencies have versions specified (none — all deliverables are markdown/YAML in the praxis/marketing trees)
- [x] Edge cases listed with test approaches (inert-by-default reality-test A1; reviewer read-only + rationale-trail exclusion; derivative lighter-pass A3)
- [x] Template selections have rationale (each task names generator + evaluator with rationale)
- [x] Context files reference actual codebase paths (all paths verified to exist on disk 2026-08-03)

## Codebase Patterns Identified

- **Pipeline dialects**: two coexisting — flat `pipeline:` (standard/evaluator-first, what work-next reads) and rich `pipeline.steps` with `type:`/`decisions:` (review/audit). The co-authoring pipeline uses the rich dialect. See `.context/praxis/templates/base/`.
- **Main-thread human gate**: the canonical `type: human` execution mechanics are in `.frameworks/praxis/routes/audit/SKILL.md` L198-263 (present → wait → record-from-transcript), not in work-next. work-next currently lacks this branch.
- **Conversational co-authoring loop**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` R1-R5 — spawn blank-context Explore review, gate, loop, exit. The ~90% precedent for the draft-de-AI loop.
- **Session-skill authoring**: `.context/praxis/templates/generator/session-skill.md` + the discovery/brand runners — phase-gating, re-entry routing, artefact = prose body + `---` + YAML appendix, no category-conditional branching.
- **Phase-review reporting-only**: `.context/praxis/templates/review/phase-review.md` — three-section spine, reports and routes fixes to lessons/templates, never edits the deliverable.
- **Marketing single-writer / emit-only**: `.frameworks/marketing/routes/log/SKILL.md` and `review/SKILL.md` — each route writes only its own file; content emits, marketing accretes.

## Deviation Budget

**Expected deviations**: 2-3 across 9 tasks
**Reasoning**: Most tasks are markdown/YAML authoring against strong, verified precedents — low deviation risk. The concentration is Phase 1: cg-1-2 introduces a genuinely new orchestration mode (the main-thread pause-loop) that work-next does not currently implement, so the flag name/semantics and the exact execution-branch shape may need one or two iterations to settle. cg-5-1's per-post-class de-AI weight (A3) is the other likely deviation surface.

## Dependencies & Integration Points

**External dependencies**: None — all deliverables are markdown/YAML within the praxis and marketing trees.

**Integration points**:
- `.frameworks/praxis/references/task-folder-schema.md` L33-81: the new step-type field integrates here.
- `.frameworks/praxis/routes/work-next/SKILL.md` L89-101, L277-289: the flagged-step execution branch integrates into Step E and the continuation logic.
- `.context/praxis/templates/base/`: the new `co-authoring-pipeline.yaml` sits alongside the four existing base pipelines.
- The marketing tree (`.context/marketing/templates/log.md`, `calendar-piece.md`; the `log`/`review` routes): log-emit's output target.
- `./content/{piece}/`: new repo-root home for content artefacts (created by cg-2-1).

## Risk Assessment

**High risk areas**:
- The inert-by-default guarantee (A1). Mitigation: cg-1-2's reality-test proves an existing standard pipeline is behaviourally unchanged before any content phase builds on the flag; this is a review trigger.
- The reviewer re-flattening delegated edits (homogenization). Mitigation: bias-to-hand-edit for credibility-critical passages and re-inspect delegated output; encoded in cg-3-2 and the de-AI checklist.

**Unknown complexity**:
- The exact work-next execution-branch shape and flag semantics — settled empirically in cg-1-2.
- The per-post-class de-AI weight for derivatives (A3) — settled by the first real derivative set in cg-5-1.

## Success Criteria

- [ ] An existing standard-pipeline task runs through work-next with no behavioural change while a flagged step pauses, spawns the read-only reviewer, loops, and resumes (A1)
- [ ] translate-to-angle produces a fixed, immutable angle artefact in `./content/{piece}/` assembled and cited from the corpus with the three seams reconciled via the marketing cycle briefing
- [ ] A real anchor article can be co-authored end-to-end, with the reviewer structurally unable to edit the draft and the rationale trail accreting
- [ ] Derivatives are produced per channel across the three post classes through a lighter de-AI pass (A3)
- [ ] log-emit lands a calendar-piece + dated log entry in the marketing tree in shapes the review pre-fill reads, without accreting
- [ ] Cross-posting produces a manual-assist what-to-post-where manifest
- [ ] The content phase-review evolves templates/lessons from process-reflection + `./content` without editing any draft
- [ ] All five Assumption Validation Log rows reach a terminal status by spec close
- [ ] All validations passing
- [ ] No regression in existing praxis pipelines (the inert-by-default invariant)
