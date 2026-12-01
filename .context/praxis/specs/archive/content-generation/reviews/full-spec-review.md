# Full-Spec Review: content-generation

## Executive Summary

content-generation set out to expand praxis from within — not to fork a sibling framework — so a human-in-the-loop co-authoring task shape lives inside the one spine and every prose-producing consumer can reuse it. As *machinery plus template catalogue*, the spec is coherent, complete, and clean: the `type` step-field and its co-authoring dialect are byte-consistent across all four touchpoints (schema doc, pipeline YAML, work-next branch, both framework diagrams); the inert-by-default guarantee holds by construction; the reusable co-authoring core (translate-to-angle + the draft-de-AI loop + de-ai-checklist) stays arena-neutral and does not bleed marketing-only concerns; the marketing specialization (derivatives, log-emit, cross-posting) layers cleanly on top and respects the marketing single-writer / emit-only boundary. Every REQUEST_CHANGES remediation from the seven phase reviews landed, and zero coordination notes remain open.

The one load-bearing tension is the closure question this review exists to force open: the spec's own Acceptance Criteria demand that **all five AVL rows reach terminal status by spec close** and that a real anchor be **co-authored end-to-end** with derivatives **produced**, yet **A3 and A5 remain Pending** because no real content piece was ever driven through the loop — by design, since this spec built the machinery and exercising it on a real piece is a separate content spec's work. This is not silent drift and not a contradiction the reviewer may resolve unilaterally; it is a decision for the human-decision gate. Appendix E frames the two honest readings and recommends reading (a) — ship the machinery, record A3/A5 as *deferred-by-design to a first real content-piece run*. One new cross-phase Low finding (process-reflection filename drift in the two late-phase templates) is the only Section-1 finding; the six appendices are clean.

## Changes Overview

This is a markdown/YAML praxis-infrastructure deliverable — there is no runtime code, no browser surface, and no `config/commands.json` gate applies. The verification surface is the seven phase reviews plus Appendices A–F below; the mechanical rows render N/A by design.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML/SKILL prose only — no runtime surface |
| Lint | N/A | `lint:config` covers plugin `configs/`, not praxis templates |
| Tests | N/A | no test surface |
| Build | N/A | no build surface |
| Security / Type safety / Performance | N/A | no executable code, auth, input handling, or perf surface introduced |
| Cross-source schema/dialect parity (`type` field) | PASS | Appendix B.1 — four touchpoints byte-consistent |
| Angle-artefact schema parity | PASS | Appendix B.2 — writer/reader key set agrees |
| Marketing emission-shape parity | PASS | Appendix B.3 — byte-symmetric with live marketing templates/routes |
| Dual-write (phase reviews present) | PASS | Appendix A — 7/7 canonical reviews present |
| Framework + through-line diagram accuracy | PASS | Appendix F — F.1 accurate; F.2 accurate, ready-for-flip |

| File (deliverable) | Change | Assessment |
|------|--------|------------|
| `.frameworks/praxis/references/task-folder-schema.md` | `type` step-field sub-block (`human`/`orchestrator`/`co-authoring`, absent=autonomous) | PASS |
| `.context/praxis/templates/base/co-authoring-pipeline.yaml` | new base pipeline, richer `type:`/`decisions:` dialect | PASS |
| `.frameworks/praxis/routes/work-next/SKILL.md` | E.1/E.2 split, main-thread pause-loop, Rule-4 stopper, role-statement + orchestrator-value + "What You Do NOT Do" fixes | PASS |
| `.frameworks/praxis/diagrams/{task-execution-pipeline,orchestrator-control-flow}.md` | main-thread flagged-step branch | PASS |
| `.context/praxis/templates/generator/translate-to-angle.md` | new — angle-assembly + angle schema + `./content` convention | PASS |
| `.context/praxis/templates/generator/de-ai-checklist.md` | new — standing tell-checklist (0 em-dashes, dogfoods its own rule) | PASS |
| `.context/praxis/templates/generator/draft-de-ai.md` | new — co-authoring loop, read-only reviewer, rationale trail | PASS |
| `.context/praxis/templates/review/content-phase-review.md` | new — three-section spine, reporting-only boundary | PASS |
| `.context/praxis/templates/generator/derivative-generation.md` | new — three post classes, lighter de-AI pass (M1 fix landed) | PASS |
| `.context/praxis/templates/generator/log-emit.md` | new — two coordinated emissions, emit-only boundary | PASS (see L1) |
| `.context/praxis/templates/generator/cross-posting.md` | new — manual-assist manifest (typo fix landed) | PASS (see L1) |
| `.context/praxis/templates/composition-diagram.md` | 6 registrations (5 generators + content-phase-review) | PASS |
| `.context/praxis/diagrams/content-generation/content-piece-flow.md` | through-line, `status: prescriptive` (flip is cg-final's) | PASS — ready-for-flip |

## What's Good

- **The inert-by-default guarantee is genuinely by construction, not by assertion.** E.1 is the prior E content verbatim; the branch gates strictly on `type` presence; the two flat-dialect templates set no `type` and were never edited. The A1 two-leg reality-test (phase-1-review Appendix A) walked both legs against the edited prose and returned MET.
- **Cross-source parity is the spine of the whole spec and it held every time.** The `type`-field / co-authoring dialect is byte-identical across schema doc, YAML, work-next, and both diagrams, with reciprocal canonical-source pins. The angle schema's six H2 keys are what draft-de-ai and derivative-generation read. The log-emit emission mirrors the marketing templates byte-for-byte. This is the `cross-source-schema-parity` discipline (weight 5, the Phase-1 anchor) working as designed across seven phases.
- **The reusable-core / marketing-specialization boundary is drawn cleanly and holds under audit** (Appendix D). The core templates name the specialization only as an opt-in downstream layer; none requires a post-class, a derivative set, or a marketing-cycle read to run. A docs/TRD/design-writeup consumer can reuse translate-to-angle + draft-de-ai as promised.
- **The two structural guarantees the architecture rests on are enforced, not conventional.** The draft-de-AI reviewer is a fresh `Explore` sub-agent with no Edit/Write access ("structurally incapable ... not merely instructed"), and log-emit's emit-only boundary reproduces the marketing single-writer contract verbatim, including the closed-month immutability guard.
- **The two-level `spec-assumption-verification` discipline is embedded in every content template** — each instructs its own future executing agent to re-read the live corpus and let the live file win, so the templates do not freeze a snapshot that drifts.
- **Honest deferral throughout.** Every phase review stated its behavioural acceptance clause as "mechanism established, live run deferred" rather than laundering it into a plain MET, and A3/A5 were correctly kept Pending at every phase rather than flipped on structural evidence. That honesty is what makes Appendix E a clean decision rather than a buried contradiction.

---

## Section 1: Code Findings

All Critical/High/Medium dimensions are clean. Every REQUEST_CHANGES remediation from the seven phase reviews landed (verified in current-state files, not trusted from the review text): A1→Confirmed with populated columns; `translate-to-angle.md` registered in the catalogue; the elided `**Sources:**` paths de-elided; `derivative-generation.md`'s line-38 contradiction rescoped to the marketing-emission surface with the two-surface distinction and the spelling split made explicit; the Phase-7 `pieces's`→`piece's` typo fixed; work-next's L1 (`type: orchestrator` disposition), L2 (line-8 role statement), and L3 ("What You Do NOT Do" co-authoring clause) all landed. One new cross-phase Low finding follows.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Process-reflection filename drifts between early-phase and late-phase content templates (a cross-phase consistency gap with a latent collision risk).** The first three content generator templates each name their process reflection after their **step id** and carry an explicit convention note: `translate-to-angle.md:139` writes `process-reflection-translate-to-angle.md` ("record `agent_step: generator` — this step plays the generator role ... even though its step id is `translate-to-angle`"); `draft-de-ai.md:129` writes `process-reflection-co-author.md`; `derivative-generation.md:116` writes `process-reflection-derivative-generation.md`. The two late-phase templates revert to the generic name and drop the convention note: `log-emit.md:115` and `cross-posting.md:96` both write `handoffs/process-reflection-generator.md`. This is genuine early→late pattern drift, invisible to each phase review in isolation (each reviewed one template) and exactly the kind of cross-phase inconsistency a full-spec pass exists to surface. It is Low, not Medium, because content-phase-review's Context Loading reads `process-reflection-*.md` by glob for non-draft phases (step 3b names `process-reflection-co-author.md` specifically only for the co-authoring loop), so the generic name is still consumed. **Failure scenario:** a future log-emit (or cross-posting) task whose composed pipeline also carries an ordinary `generator` step (e.g. `co-authoring-pipeline.yaml`'s own `generator/general.md` step, which writes `process-reflection-generator.md`) would collide on that one filename — the sibling step-id-naming convention exists precisely to prevent this. **Recommended fix (review-fix, two one-line edits):** rename the log-emit reflection to `process-reflection-log-emit.md` and the cross-posting reflection to `process-reflection-cross-posting.md`, and add the same "record `agent_step: generator` — even though its step id is `log-emit`/`cross-posting`" convention note the three siblings carry. Non-blocking; foldable into any light review-fix pass.

### End-to-End Data Flow Analysis

The primary flow is linear-per-piece: **angle → draft (+ rationale trail) → derivatives → marketing emission**, with the co-authoring flag threading through work-next. Every producer→consumer chain is intact:

- **`type` step-field / co-authoring dialect** — authored once in `task-folder-schema.md` and restated at every touchpoint; parity PASS (Appendix B.1). work-next reads the field and routes `human`/`co-authoring`→E.2 main-thread, absent→E.1 autonomous; `orchestrator` is dispositioned as an audit-route value work-next surfaces rather than dispatches.
- **Angle artefact** — `translate-to-angle.md` writes six fixed H2 sections (reader/audience, altitude call, voice/tone pointers, resolved category noun + term-hazards, per-channel facet map, citations) to `./content/{piece}/angle.md` with `status: immutable`. `draft-de-ai.md:21` reads exactly those six names (asserting them against translate-to-angle's live schema, live-file-wins); `derivative-generation.md:18/26` reads the frozen `## Per-channel facet map` and never re-derives it. Writer↔reader key set agrees (Appendix B.2).
- **Marketing emission** — `log-emit.md` emits a calendar-piece file + a dated open-key log entry, mirroring `calendar-piece.md` / `log.md` byte-for-byte, with post-class INFERRED (from `derivative-of` presence + `race-stage`), never fielded (Appendix B.3).
- **Reviewer context bundle** — `draft-de-ai.md:71` states the bundle is draft + `voice.yaml` + `angle.md` + protect-voice, and "deliberately excludes the change-rationale trail," with the freshness rationale inline. No leak.
- **No orphaned data.** The rationale trail is produced by the loop and read by no downstream marketing phase (correct — `draft-de-ai.md:88` and `derivative-generation.md:96` both state it stays out). Nothing is consumed-but-never-produced.

### Cross-Phase Consistency

The `type` convention is additive and inert-by-default (A1 re-affirmed; Appendix B.1). All six content generator templates share the conversational session-skill conventions (assembly/loop prose, `./content/{piece}/` naming, prose-over-lists, the two-level runtime-reverification instruction, the `## Output format`-folds-process-reflection convention). The content-phase-review carries the three-section spine. The one drift found is L1 (process-reflection filename). The `./content/{piece}/` path is named consistently across translate-to-angle (angle), draft-de-ai (drafts + trail), derivative-generation (`derivatives/`), and cross-posting (local manifest), and is kept distinct from the marketing tree (log-emit's emit target) everywhere.

### Completeness Check

All seven phases' deliverables shipped and are registered where registration matters: the five generator templates and the content-phase-review template each have a `composition-diagram.md` entry on both surfaces; `de-ai-checklist.md` is correctly NOT registered (it is a reference asset the drafter/reviewer read by path, not a create-next-tasks-selectable generator). The behavioural acceptance clauses that require a real piece (AC3 real anchor co-authored; AC4 derivatives produced) shipped as MACHINERY but were not exercised against a real piece — flagged explicitly here and carried into Appendix C, not silently ticked. No planned capability was dropped; no unplanned scope was added beyond the two budget-counted cg-1-2 deviations (both additive, zero existing-behaviour change).

### Component Boundary Analysis

Seams are clean: enablement (schema + dialect + work-next) → reusable core (translate-to-angle → draft-de-ai ← de-ai-checklist) → marketing specialization (derivative-generation → log-emit + cross-posting) → meta (content-phase-review, reporting-only). work-next's E.2 branch matches the `co-authoring-pipeline.yaml` `type: co-authoring` + `decisions:` contract. The draft-de-ai reviewer is read-only by construction. log-emit writes only point-in-time records (five single-writer prohibitions + closed-month guard). content-phase-review's never-edit-the-draft boundary is a load-bearing blockquote. No overlapping responsibilities, no gaps, no stale cross-references.

### Previous Review Integration

All seven phase reviews returned a verdict (Phases 1/2/5 REQUEST_CHANGES; 3/4/6/7 APPROVE). Every REQUEST_CHANGES remediation landed (verified above). Open-coordination-note sweep across the whole spec: **zero live `(open)` notes.** The sole real note (session-002 line 83, the A1 reality-test) was flipped to `(closed: cg-1-review)` by cg-1-review's review-fix; every other grep hit is descriptive/template-guidance prose (documentation prompts explaining the marker convention, task-creation narratives, prior review handoffs, and this review's own prompt). Nothing fell through the cracks. cg-5-review M1 (the `derivative-generation.md` prohibition-vs-schema cross-element contradiction) is confirmed resolved: line 38 now rescopes the prohibition to the marketing tree and explicitly requires the working-file frontmatter recording, with the hyphen/underscore split named as deliberate.

### Spec Fidelity

`meta.deviation_tracking` records `current_count: 2`, `tasks_with_deviations: [cg-1-2]`. Both cg-1-2 deviations are honestly recorded and did not expand scope beyond the additive/inert-by-default guarantee: (1) the pre-existing Mermaid `;`→`,` lexer fix in `task-execution-pipeline.md` under `test-failures-never-out-of-scope`; (2) folding `type: human` into the E.2 main-thread branch alongside `type: co-authoring` — additive, justified because cg-1-1 documents both values in the same field and no authored pipeline sets `type: human`, so zero existing behaviour changed. cg-1-1's and cg-7-1's deviations are correctly `pre_approved: true, budget_counted: false` (planner-anticipated authority sites). Zero silent drift. The one genuine spec↔implementation divergence — the AVL-terminality clause and AC3/AC4's behavioural half — is surfaced under Appendices C and E as the honest closure question, not laundered here.

### Process Observations

Aggregated across all `process-reflection-*.md` (32 files):

- **Systemic friction — the 256 KB `composition-diagram.md` size cap.** Recurred in cg-4-1, cg-5-1, cg-6-1, cg-7-1: an untargeted Read truncates the 1200+-line catalogue. Mitigated well by the pre-cited `rg -n` anchor convention (cg-6-1/cg-7-1 landed both edits as single scoped reads). This is genuine phase-over-phase *improvement*: the friction was diagnosed early and the mitigation became standard by the late phases.
- **Systemic friction — catalogue-registration grep pattern (cg-3-2, L1 in phase-3-review).** The `^### .draft-de-ai` pattern drops the `generator/` path segment and 0-hits; the catalogue's own convention (`^### .generator/<file>`) is correct. Durable prompt-shape issue routed to Section 3.
- **Step-specific pattern.** Generator reflections cluster on read/discovery mechanics (path resolution, large-file reads, soft-wrapped `rg -F`); evaluator reflections cluster on independent re-grep discipline (re-running self-checks rather than trusting the generator). The evaluators consistently ran Phase C/Po deliberately rather than default-skipping — the discipline that makes markdown-only review trustworthy without a runtime gate.
- **Prompt-improvement recommendations (cross-phase evidence, named files):** (1) pre-cite the two `composition-diagram.md` registration anchors in every generator-template task's runtime-read list — `generator/skill-implementation.md` "Large-Catalogue Single-Section Reads" guidance (evidence: cg-4-1/cg-5-1/cg-6-1/cg-7-1). (2) align the catalogue-registration grep to the backtick-aware `generator/` form in `evaluator/prompt-markdown-only.md` (evidence: cg-3-2). (3) add a cross-element self-consistency check to `evaluator/prompt-markdown-only.md` Phase Q (evidence: cg-5-1 M1). All three feed Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Seven lessons were prescribed across the spec's tasks; all verify against the code, with one framing note.

- **`cross-source-schema-parity` (weight 5)** — prescribed cg-1-1/cg-1-2/cg-2-1/cg-6-1; applied and independently re-confirmed at every touchpoint (Appendix B). This spec is its first prose+YAML+diagram (non-code) demonstration and its first praxis-orchestration-flag application; it mapped cleanly onto the existing producer-consumer sub-shape. Effective, no contradiction.
- **`spec-assumption-verification` (weight 3)** — prescribed cg-2-1/cg-5-1/cg-6-1; applied at the harder two-level form (verify at authoring time AND embed a runtime re-verification instruction). The lesson summary already carries the `template-author-embeds-runtime-reverification` sub-pattern — the cg-2-review suggestion was picked up. Effective across four templates.
- **`conversational-skill-validation-discipline` (weight 4)** — prescribed cg-3-2/cg-4-1; applied at the artefact-authoring (structural-realisation) level, correctly, since the deliverables are templates not live runs. The read-only-by-construction and reporting-only boundaries are both encoded as auditable sentences.
- **`two-pass-acceptance-audit` (weight 3)** — prescribed cg-4-1; realised in content-phase-review's own Appendix-A methodology ("independently of the loop's own handoffs").
- **`handoff-runtime-read` (weight 5)** and **`agent-git-discipline` (weight 3)** — prescribed cg-2-1/cg-5-1 (cross-cutting); applied — predecessor deliverables were runtime-read with zero drift, and no subagent ran git ops.
- **`deterministic-dispatch-vs-dynamic-execution` (weight 3)** — prescribed cg-1-1/cg-1-2; applied to good *outcome* (E.1 "deterministic autonomous dispatch" vs E.2 "dynamic main-thread execution"), but on a **stretched reading** of the lesson's literal slash-command-vs-route-file axis. phase-1-review recommended broadening the summary; **that broadening was not carried out** (index line 369 still reads the narrow slash-command framing).

### Suggested Actions

- **Broaden `deterministic-dispatch-vs-dynamic-execution`'s summary (re-raised; no weight change).** The phase-1-review recommendation stands and remains unactioned: generalise the one-liner to "keep the deterministic *dispatch* decision separate from the dynamic *execution* it triggers — whether that boundary is slash-command→route-file or autonomous-subagent→main-thread execution — and render the two as distinct surfaces/paths." Cross-phase evidence: cg-1-1 and cg-1-2 both applied it on the subagent-vs-main-thread axis, which the current summary does not name. This is advisory lesson evolution (not a dropped code remediation), but it is the one Section-2 item this spec leaves genuinely open; a reviewer consulting the current one-liner would not derive the E.1/E.2 separation from it.
- **No new lessons recommended.** The standout patterns (verbatim-preservation for inert-default; two-level runtime-reverification; the read-only-by-construction reviewer) are already covered by `cross-source-schema-parity`, `spec-assumption-verification`, and `conversational-skill-validation-discipline`. Relevant to Appendix E: `spec-trajectory-decisions-in-spec-durable-records` (weight 3) already governs the requirement that the closure disposition be written into `spec.md` in the same session — it corroborates routing the AVL disposition to a `## Closure Disposition` block (cg-final's job), and no new lesson is needed to capture it.
- **No weight adjustments, deprecations, or merges.** Every prescribed lesson fired at its current weight; a single clean spec does not warrant movement.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

Every implementation task carries a `task-creation-result.md`; intent-vs-execution is assessable for all. Prompt effectiveness was uniformly high — each generator produced what its task-creation reasoning intended, on iteration 1 for cg-3-1/cg-3-2/cg-4-1/cg-5-1/cg-6-1/cg-7-1 and a clean two-iterate loop for cg-2-1. The one prompt-traceable defect was cg-5-1's M1 (the prompt specified the field-prohibition and the frontmatter schema as separate required elements without asking the generator to cross-check them) — since fixed. Validations arrays were correctly `[]` throughout (no runtime surface) with verification shifted to the markdown-only evaluator's structural/parity/citation phases, which caught real gaps in cg-2-1 (missing Boundaries, unwritten reflection) and were appropriately independent (re-grep, not trust) in every phase.

**Cross-phase task-design patterns.** Prompt quality was high from Phase 1 and stayed high; the notable *evolution* is the in-task catalogue-registration discipline — cg-2-1 deferred its registration (creating carry-forward debt cleared in Phase 3), after which cg-3-2/cg-5-1/cg-6-1/cg-7-1 all registered inline, retiring the debt pattern. The create-next-tasks review loop consistently surfaced the same two catalogue-mechanics issues (unregistered-template deferral; the registration grep pattern), which is the signal behind the Section-3 recommendations below rather than a per-task defect.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| cg-1-1 | 1 | standard-pipeline | 4 (combine praxis-route-update + skill-implementation; markdown-only eval; deviation.md; runtime-read context) | advisory template didn't fit (schema doc + YAML, not a SKILL.md) — combined + stripped |
| cg-1-2 | 1 | standard-pipeline | 5 (praxis-route-update clean fit; 1 static context; A1 reality-test carve-out; deviation.md) | A1 behavioural check carved out of subagent scope by design |
| cg-2-1 | 2 | standard-pipeline | 4 (skill-implementation→corpus-assembly; markdown-only eval Phase C on; deviation.md; empty context+runtime-read) | schema inline; Boundaries + reflection landed iter-2 |
| cg-3-1 | 3 | standard-pipeline | 5 (markdown-content-authoring; Phase P dropped/C repurposed; NOT registered — reference asset) | none — clean iter-1 |
| cg-3-2 | 3 | standard-pipeline | 6 (skill-implementation COMBINED with create-next-tasks R1–R5 + session-skill; registered inline) | none — clean iter-1 |
| cg-4-1 | 4 | standard-pipeline | 8 (adapt phase-review.md; Section-1 rename; markdown retune; two appendices; inline registration) | adapt (not combine/depart) |
| cg-5-1 | 5 | standard-pipeline | 8 (adapt skill-implementation; frozen-facet-map contract; two-level assumption-verify; deviation.md) | none structural (M1 was an internal-consistency defect, since fixed) |
| cg-6-1 | 6 | evaluator-first | Phase C weighted; A/R/Behavioural-S not run; registered inline | none — clean single-pass |
| cg-7-1 | 7 | skill-implementation (adapted) | context-list substitution (drop repurposing-engine-v1), pre-approved | none structural |

### Cross-Phase Template Usage

**`generator/skill-implementation.md`** (adapted in cg-2-1, cg-3-2, cg-4-1, cg-5-1, cg-6-1, cg-7-1 — six tasks across five phases). Used as the praxis-infrastructure authoring backbone for every content template. Consistently needed the *same* adaptation (retune toward content-corpus assembly / conversational-loop substance; empty `context[]` + annotated runtime-read list). **Well-evolved in practice** (the shape stabilised and the late phases ran friction-free) but the repeated identical retuning is a template-update signal — see Recommendation 1.

**`generator/praxis-route-update.md`** (cg-1-1, cg-1-2 — two tasks, Phase 1). Clean fit for cg-1-2 (route SKILL + diagrams); needed combine-and-strip for cg-1-1 (schema doc + YAML, not a SKILL.md) — see Recommendation 2.

**`review/phase-review.md`** (adapted once into `content-phase-review.md`, cg-4-1). Single adaptation, well-executed; not yet a recurring pattern.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Empty `context[]` + annotated runtime-read list | 6 | cg-2-1, cg-3-2, cg-4-1, cg-5-1, cg-6-1, cg-7-1 | Incorporate as the default shape for content/live-base-adaptation generator tasks (a frozen snapshot drifts) |
| skill-implementation retuned → content-corpus assembly | 6 | as above | Candidate for a labelled content-authoring variant (Rec 1) |
| Pre-cited `composition-diagram.md` registration anchors | 4 | cg-4-1, cg-5-1, cg-6-1, cg-7-1 | Add to skill-implementation's large-catalogue guidance (Rec 3) |
| In-task catalogue registration (not deferred) | 4 | cg-3-2, cg-5-1, cg-6-1, cg-7-1 | Already the de-facto default; preserve as guidance |

### Composition Diagram Accuracy

Selections were correct throughout. The one systematic gap was not a *misselection* but a template-*fit* gap in Phase 1 (praxis-route-update.md assumes a SKILL.md deliverable; cg-1-1's deliverables were a schema doc + a base-pipeline YAML) — Recommendation 2.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template:** `generator/skill-implementation.md` (or a labelled `content-authoring` variant/section).
- **Change:** Fold in the recurring content-authoring adaptation as a documented default: empty `context[]` + annotated runtime-read list, the two-level `spec-assumption-verification` runtime-reverification instruction, and the `## Output format`-folds-process-reflection convention.
- **Evidence:** identical retuning applied in cg-2-1, cg-3-2, cg-4-1, cg-5-1, cg-6-1, cg-7-1 (six tasks / five phases).
- **Rationale:** removes six-times-repeated per-task customisation for a now-stable shape.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template:** new `generator/praxis-reference-or-template-authoring.md` (or a labelled variant of `praxis-route-update.md`).
- **Change:** factor the SKILL.md-agnostic core (Sections-To/NOT-To-TOUCH surgical diff, cross-source parity, cold-read pre-flight) into a variant targeted at authoring/editing a praxis *reference schema doc* or *base-pipeline template YAML*, omitting the SKILL.md frontmatter/trigger-phrase and Mermaid cut-list.
- **Evidence:** cg-1-1 combined praxis-route-update + skill-implementation and stripped two SKILL.md-specific sections (manifest-documented).
- **Rationale:** makes selection unambiguous (SKILL.md → praxis-route-update; schema doc / base template → the new variant).

**Recommendation 3** (priority: low, scope: cross-template)
- **Templates:** `evaluator/prompt-markdown-only.md` (Phase P.4 registration grep + a new Phase-Q cross-element self-consistency check) and `generator/skill-implementation.md` (large-catalogue anchor pre-citation).
- **Change:** (a) align the registration grep to the backtick-aware `^### .generator/<file>` form the catalogue documents (cg-3-2 L1); (b) add a Phase-Q check that reads a template's field/emission *prohibition* against its prescribed *artefact schema* and flags contradictions (cg-5-1 M1); (c) pre-cite the two `composition-diagram.md` registration anchors in generator-template task runtime-read lists (cg-4-1/cg-5-1/cg-6-1/cg-7-1).
- **Rationale:** closes three recurring, cross-phase-evidenced prompt-mechanics gaps at zero risk.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Mechanical sweep (phases 1–7):

```
OK phase-1   OK phase-2   OK phase-3   OK phase-4   OK phase-5   OK phase-6   OK phase-7
```

All seven canonical `reviews/phase-{N}-review.md` files are present; no `phase-*-re-review.md` exists (no phase required a re-review). Phase 999 is this closure phase and has no separate phase review, correctly. **Appendix A: PASS — no MISSING, no orphaned per-task-only handoff to propagate.**

### Appendix B — Content Template & Schema Self-Consistency Audit

Every sub-check re-run independently against the live files.

**B.1 — `type`-field / co-authoring-dialect parity: PASS.** Four touchpoints agree. `task-folder-schema.md` defines `type` (string, optional, default-absent; values `human`/`orchestrator`/`co-authoring`; absent = autonomous, "every step in every pipeline that exists today ... existing flat-dialect pipelines are unaffected"), and names `co-authoring-pipeline.yaml` as its canonical realisation with a reciprocal drift-is-a-finding pin. `co-authoring-pipeline.yaml` realises `type: co-authoring` with the `decisions: {satisfied→documentation, continue→co-author}` loop and reciprocates the pin. `work-next/SKILL.md` E lead routes absent→E.1, `human`/`co-authoring`→E.2, and dispositions `orchestrator` as an audit-route value it surfaces rather than dispatches; E.2 realises present→wait→act→repeat-on-continue→resume-on-satisfied; the Control-Flow "Main-thread pause-loop" subsection confirms the loop does not increment the three-failures counter and is not an out-of-order jump. Both framework diagrams show the added flagged-step branch (Appendix F). Inert-default holds by construction: E.1 is the prior E content verbatim, the two flat-dialect templates set no `type`, and no absent-`type` path reaches E.2.

**B.2 — Angle-artefact schema parity: PASS.** `translate-to-angle.md` prescribes six fixed H2 sections (reader/audience; altitude call; voice/tone pointers; resolved category noun + term-hazards; per-channel facet map; citations), each with a `**Sources:**` line, at `./content/{piece}/angle.md` with `status: immutable`. `draft-de-ai.md:21` reads exactly those six names (asserting them against translate-to-angle's live schema, live-file-wins) and uses the first four as drafting targets. `derivative-generation.md:18/26` reads the frozen `## Per-channel facet map` and the `status: immutable` frontmatter, never re-deriving assignments. Writer's schema = readers' assumptions.

**B.3 — Marketing emission-shape parity (emit-only seam): PASS.** `log-emit.md` Emission 1 lists `title / status (idea|planned|draft|review|scheduled|published|killed) / publish (ISO) / channel / race-stage (reach|act|convert|engage) / pillar / campaign(opt) / derivative-of(opt)` — byte-identical to `calendar-piece.md` lines 1–9. Emission 2 reproduces `log.md`'s `## YYYY-MM-DD` + `- key: text` grammar and the open key set (`published`/`drafted`/`note`/`referral-touch`, "add others as they fit"), coining `probe:` and `engagement:` as open-set extensions, not a schema fork. Post-class is INFERRED (`log-emit.md:80` forbids a `post-class:` key in any spelling; stance carried by `derivative-of` presence + `race-stage`). Emit-only boundary intact: five single-writer prohibitions + the closed-month immutability guard; `engagement:` explicitly reserved for the human. No shape drift; no emit-only breach.

**B.4 — Derivative frontmatter cross-element self-consistency: PASS (cg-5-review M1 resolved).** `derivative-generation.md:38` now rescopes the §5 prohibition to the marketing tree ("you do not emit a `post_class:` or `derivative-of:` field *into the marketing tree* ... You DO record the post-class stance in the derivative working file's OWN frontmatter") and states the two-surface distinction explicitly ("marketing-tree emission is forbidden here; frontmatter recording in the working file is required"), naming the hyphen/underscore split as deliberate. The lines-78–79 frontmatter schema (`post_class:`, `derivative_of:` present only when drive-to-article) no longer contradicts the prohibition. log-emit's two-spellings section reads the underscored working-file field and sets the hyphenated marketing key without normalising — the consuming side agrees.

**B.5 — Content-phase-review spine + non-edit boundary: PASS.** `content-phase-review.md` carries the three-section spine (Section 1 "Content-Production Findings" with the cg-4-review-sanctioned rename, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations), the four pre-spine headers, the C/H/M/L scheme, and the two always-present appendices. The reporting-only / never-edit-the-draft boundary is a load-bearing blockquote (line 18) under a dedicated "Non-Negotiable" section and named again in "Disciplines Applied," not a soft aside.

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

Re-verified against the now-quiescent state (`./content/` confirmed absent by design).

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | inert-by-default work-next + flagged step pauses/loops/resumes; reviewer spawned read-only | work-next E.1/E.2 + Control-Flow; phase-1-review Appendix A (MET) | **MET** |
| AC2 | translate-to-angle → fixed immutable angle artefact in `./content`, cited, three seams reconciled | translate-to-angle.md; Appendix B.2 | **MET** |
| AC3 | a real anchor article CAN be co-authored end-to-end; reviewer cannot edit; rationale trail accretes | draft-de-ai.md prose; no real piece run | **MET (machinery only)** |
| AC4 | derivatives produced per channel across three post classes via lighter de-AI pass | derivative-generation.md; no real piece run | **MET (machinery only)** |
| AC5 | log-emit lands calendar-piece + dated log entry in marketing tree, no accretion | log-emit.md; Appendix B.3 | **MET** |
| AC6 | cross-posting produces a manual-assist what-to-post-where manifest | cross-posting.md; phase-7-review | **MET** |
| AC7 | content phase-review evolves templates/lessons from process-reflection + `./content`, never edits a draft | content-phase-review.md; Appendix B.5 | **MET** |
| AC8 | all five AVL rows reach terminal status by spec close | AVL A1–A5; Appendix E | **DEFERRED-DECISION** |

AC1, AC2, AC5, AC6, AC7 are fully satisfied by shipped, structurally-verified artefacts — no DRIFTED verdict (the closure record contradicts the spec's text nowhere). AC3 and AC4 are **MET (machinery only)**: the capability shipped and is structurally verified, but the clauses are phrased as behavioural outcomes ("*can be* co-authored", "*are produced*") that require a real piece which was not run — stated plainly, the machinery is present and verified; no real piece exercised it. AC8 cannot be marked MET while A3/A5 are Pending, and cannot honestly be marked UNMET without pre-judging the closure question; it is **DEFERRED-DECISION**, pointing to Appendix E. None of `MET (machinery only)` or `DEFERRED-DECISION` is a finding in itself — they are the honest state the human-decision gate resolves, and this review does not launder them into a plain MET.

### Appendix D — Reusable-Core / Marketing-Specialization Boundary Audit

Cross-*project* portability does not apply (project-bound praxis infrastructure authored at this project for this project — the Phase-Po default-skip framing). The spec-promised INTERNAL boundary — the reusable core (translate-to-angle + draft-de-ai loop, plus de-ai-checklist) must not hard-bake marketing-only concerns that would block a docs/TRD/design-writeup consumer — was audited via the prescribed grep. Every hit classifies as a **legitimate reference**, none as a genuine bleed:

- `translate-to-angle.md` — "marketing cycle briefing" as the seam-reconciliation *venue*; "derivative generation executes against [the facet map]" and "derivatives set from ... derivative generation" as **forward pointers** naming downstream layers; the altitude-rule quote's "per-channel derivative angles ... in repurposing-engine" is quoted ratified-corpus text. None is a precondition to run translate-to-angle.
- `draft-de-ai.md` — "**Is not**: derivative generation, log-emit, or cross-posting ... separate, opt-in, and downstream"; "the facet map is Phase 5's concern ... not this loop's"; "This loop does not produce derivatives." Each explicitly names the specialization as an **opt-in downstream layer the core does not require** — the reuse promise stated, not softened.
- `de-ai-checklist.md:3` — "It exists for the draft-de-AI ... loop's drafter and its blank-context reviewer, and for the lighter pass a derivative-generation step runs later." A description of consumers, not a precondition; the developer-audience "outsourced thinking" tell is arena-context, not marketing machinery.

No core template REQUIRES a post-class, a derivative set, or a marketing-cycle read to run. **Appendix D: PASS — the reuse promise holds; a non-marketing prose consumer can reuse the core.**

### Appendix E — Assumption Validation Log Closure Disposition (the central closure question)

Row-by-row disposition (grounding re-affirmed against the phase-review evidence, not boilerplate):

- **A1 (inert-by-default flag) — Confirmed (cg-1-review).** Grounding is specific: the two-leg control-flow reality-test in phase-1-review Appendix A (Leg 1 unflagged pipeline → E.1 verbatim, no pause; Leg 2 `type: co-authoring` → E.2 present/wait/act/loop/resume, excluded from the three-failures counter). Re-affirmed here against the live work-next prose and both flat-dialect templates. Not boilerplate.
- **A2 (cycle briefing authoritative for the three seams) — Confirmed (cg-2-review).** Grounding: phase-2-review Appendix A independently confirmed all three seams flagged/reconciled in `audience-positioning-inputs-v1.md`, with the recorded qualification (downstream market-validation flag + upstream `voice.yaml` `ddp-01` reconciliation debt propagated as runtime re-verification instructions). Re-affirmed against translate-to-angle's live three-seam section. Substantive.
- **A4 (content phase-review adapts cleanly) — Confirmed (cg-4-review).** Grounding: the Appendix-A structural-contract table (7 PASS) + cross-source artefact-parity re-grep. Re-affirmed against the live content-phase-review spine (Appendix B.5). Substantive.
- **A3 (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop)** and **A5 (a human-judgement stopping condition works as acceptance for a step with no auto-evaluator) — both Pending.** Neither can validate without a real anchor piece having been co-authored and turned into a real derivative set, which did not happen during the spec. This is where the Acceptance Criterion "all five AVL rows reach a terminal status by spec close" collides with reality.

**The collision, as two honest readings — decision routed to the human-decision gate, not resolved here.**

- **Reading (a) — ship the machinery; A3/A5 are first-real-piece reality-tests.** The spec's job was to build the reusable content-generation machinery and template catalogue; that shipped and is structurally verified end-to-end (Appendices A–D, F). A3/A5 (and AC3/AC4's behavioural half) are settled only by driving a real anchor + derivative set through the loop, which is properly a separate content spec's work — the first real piece is the reality-test. Under this reading the AVL-terminality clause is satisfied-by-amended-intent: the disposition records A3/A5 as **deferred-by-design to a first real content-piece run**, and closure proceeds with that recorded honestly. The spec's own "How We'll Learn" ("Driving a real short anchor article ... settles the reviewer contract, the stopping condition") and Review Triggers ("After the first real anchor article is co-authored") both anticipate a real anchor as the settling event, which supports this reading.
- **Reading (b) — the spec cannot honestly close as fully-Met until a real piece is driven through.** Taken literally, "all five Assumption Validation Log rows reach a terminal status by spec close" plus AC3/AC4's "can be co-authored" / "are produced" require a real anchor + derivative set to exist before closure. Under this reading closure is premature: the resolution is an added piece-run (a short real anchor co-authored through the loop, its derivatives generated) before `cg-final`, or a REQUEST_CHANGES that defers closure until that run exists.

**Recommendation: reading (a).** The human's authoring-time steer leaned this way — this spec built the machinery; exercising it on a real piece is a separate content spec — and the spec's own learning plan names the real anchor as the settling event, so recording A3/A5 as *deferred-by-design to a first real content-piece run* is the defensible closure. **The reading-(b) path is a decision for the human-decision gate to make, not a finding this review self-issues.** Per `spec-trajectory-decisions-in-spec-durable-records`, whichever reading the gate selects must be transcribed into `spec.md`'s `## Closure Disposition` in the closing session — which is exactly `cg-final`'s job (it carries no such block today; the spec has no `## Closure Disposition` yet). Appendix E does not itself write to `spec.md`.

**Recommended `## Closure Disposition` text under reading (a)** (for `cg-final` to transcribe):

> **AVL closure.** A1, A2, A4 reached Confirmed during the phase reviews (cg-1/2/4-review). A3 (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) and A5 (a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator) are terminal as **Deferred-by-design**: both are behavioural assumptions that can only be evidenced by driving a real anchor article + derivative set through the shipped loop, which this praxis-expansion spec deliberately did not do — it built and structurally verified the machinery and the template catalogue. Their first real-content-piece run (a separate content spec) is the scheduled settling event, per this spec's own "How We'll Learn" and Review Triggers. The Acceptance Criterion "all five AVL rows reach a terminal status by spec close" is met by this deferred-by-design terminal disposition, recorded honestly rather than by flipping A3/A5 to Confirmed on structural evidence.

All A1/A2/A4 groundings are substantive and uncontradicted, so no Section-1 finding routes to review-fix from this appendix.

### Appendix F — Diagram Closure & Drift

- **F.1 — Framework-diagram accuracy: PASS.** `task-execution-pipeline.md` renders the main-thread path as an `alt` rect alongside the Gen/Eval/Doc subagent rects — a `Human` participant with no subagent, the co-authoring `decisions.continue` loop (present/wait/act/repeat) and the `decisions.satisfied` (or one-shot `type: human`) exit, then "Resume the normal pipeline march"; its changelog records the cg-1-2 addition. `orchestrator-control-flow.md` adds `CHECK_TYPE → MAIN_THREAD_EXEC → LOOP_DECISION` hanging off the step_loop, with `type` absent routing unchanged into `LAUNCH_AGENT` and the main-thread path rejoining at `VERIFY_HANDOFF`; classDef membership and changelog updated. Both accurately reflect the shipped work-next branch; neither omits it. No diagram-drift finding.
- **F.2 — content-piece-flow accuracy + closure-status readiness: PASS-ready-for-flip.** The through-line body accurately shows the implemented flow: the Phase-1 flag branch at top (`work-next` → autonomous-dispatch-no-pause vs main-thread-pause-and-loop), the reusable co-authoring core (translate-to-angle → immutable angle → draft/human-rewrite/reviewer/inline loop → anchor complete, with the rationale trail written-but-excluded-from-reviewer), and the opt-in marketing-specialization subgraph (derivatives → log-emit emit-only + cross-posting manifest; marketing tree accretes). It carries `status: prescriptive`; the plan's `## Diagram Impact` schedules the flip to `implemented` at spec close, and `cg-final` carries `content-piece-flow.md` in its `diagrams` array for exactly that. **The flip is cg-final's closure edit — this appendix verifies the diagram is ACCURATE and READY, it does not perform it.** No mermaid re-parse was run because F.1/F.2 surfaced no rendering concern and review-fix touched no diagram.

---

## Recommendation: APPROVE

The spec is coherent and complete **as machinery plus template catalogue** — its actual, shipped deliverable. The `type` step-field and co-authoring dialect are byte-consistent across all four touchpoints, the inert-by-default guarantee holds by construction, the reusable core stays reusable (no marketing bleed), the marketing specialization respects the emit-only boundary, and the end-to-end data flow (angle → draft → derivatives → emission) is intact at every touchpoint. All seven phase reviews are present (Appendix A), all six B-sub-checks and both F-checks pass, every REQUEST_CHANGES remediation landed, and zero coordination notes remain open. The only Section-1 finding is **L1** (process-reflection filename drift in the two late-phase templates), a genuine cross-phase Low with a latent-collision failure scenario — non-blocking, foldable into a light review-fix (rename to `process-reflection-{log-emit,cross-posting}.md` + add the sibling convention note). Section 2 re-raises one unactioned advisory (broaden the `deterministic-dispatch-vs-dynamic-execution` summary); Section 3 forwards three cross-phase-evidenced catalogue recommendations. None of these blocks closure.

APPROVE is correct because the spec's own APPROVE criterion tolerates Low findings, the appendices are clean, and the AVL-terminality question is presented — not pre-decided — for the human-decision gate under **reading (a)**, with A3/A5 recorded as **deferred-by-design to a first real content-piece run**. On that resolution, closure proceeds: `cg-final` advances the spec from `active.yaml` to `completed.yaml`, transcribes the recommended `## Closure Disposition` text (Appendix E) into `spec.md`, and flips `content-piece-flow.md` from `prescriptive` to `implemented`. If the gate instead elects **reading (b)** (drive a real anchor piece before closing), that is the gate's decision to make, not a finding this review self-issues — this review presents it and recommends against it. The L1 fix and the Section 2/3 recommendations may land via an optional light review-fix before or independently of closure.
