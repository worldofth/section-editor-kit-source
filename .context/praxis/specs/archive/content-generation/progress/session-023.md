# Session 023 — cg-review-full Documentation

**Task**: Full-spec review documentation (Phase 999 closure)  
**Timestamp**: 2026-08-04T15:00:00Z  
**Status**: Passed

## Summary

The full-spec review of the content-generation machinery spec returned an **APPROVE** verdict on the reusable co-authoring foundation, template catalogue, and the seven phase implementations. The `type` step-field and co-authoring dialect are byte-consistent across all four touchpoints (schema doc, pipeline YAML, work-next, framework diagrams); the inert-by-default guarantee holds by construction; the reusable core stays reusable with no marketing bleed; and the end-to-end data flow is intact. The review identified one Low finding (process-reflection filename drift in two late-phase templates) which review-fix resolved. The one substantive decision — the closure of assumptions A3 and A5 — was routed to the human-decision gate, which resolved it as **reading (a): A3 and A5 are deferred-by-design to a first real content-piece run**, with that disposition recorded honestly rather than flipped on structural evidence. The spec is now clean and ready for closure.

## Review Findings and Disposition

**Severity summary**: The review identified zero Critical, High, or Medium findings. One Low finding was identified and fixed via review-fix.

**L1 — Process-reflection filename drift**: The two late-phase content generator templates (log-emit.md and cross-posting.md) wrote their process-reflection to the generic `handoffs/process-reflection-generator.md`, diverging from the three sibling content templates (translate-to-angle, draft-de-ai, derivative-generation) which write to step-id-specific filenames with an explicit convention note. This is a genuine cross-phase consistency gap with a latent collision risk — a future log-emit task whose composed pipeline also carries an ordinary `generator` step would collide on the generic filename. **Status: Fixed by review-fix.** Both templates now write to step-id-specific filenames (`process-reflection-log-emit.md` and `process-reflection-cross-posting.md`) with the sibling convention note added to each, eliminating the collision risk.

## Human Decisions

**Decision 1 (Code findings)**: REQUEST_CHANGES scoped to L1 only. The human approved fixing L1 and no other code changes, since no Critical/High/Medium findings existed.

**Decision 2 (Lessons)**: Approve. The human approved re-raising and broadening the `deterministic-dispatch-vs-dynamic-execution` lesson summary (weight 3, unchanged) to "Keep the deterministic *dispatch* decision separate from the dynamic *execution* it triggers — whether that boundary is slash-command→route-file or autonomous-subagent→main-thread execution — and render the two as distinct surfaces/paths." This broadening reflects the cg-1-1 and cg-1-2 phase-1-review recommendation that was not actioned at the time. No new lessons were recommended; no weight adjustments, deprecations, or merges were required.

**Decision 3 (Template catalogue)**: Approve all three recommendations:
- **T1**: Fold the recurring content-authoring adaptation into `generator/skill-implementation.md` as a documented default (empty `context[]` + annotated runtime-read list, two-level `spec-assumption-verification` runtime-reverification, and `## Output format`-folds-process-reflection with step-id-named reflection files).
- **T2**: Author a new `generator/praxis-reference-or-template-authoring.md` template for SKILL.md-agnostic reference-doc or base-template authoring.
- **T3**: Apply three cross-template improvements to the evaluator and skill-implementation templates: align registration grep to backtick-aware form, add Phase-Q cross-element self-consistency check, and pre-cite `composition-diagram.md` registration anchors in large-catalogue guidance. (Note: T3(b) and T3(c) were verified as already-present from cg-5-review; only T3(a) was freshly reinforced.)

## Remediation Applied (Review-Fix)

Review-fix executed under three closure-phase boundaries (never flip A3/A5; never manufacture a content-piece deliverable; escalate reading-b if chosen). The boundaries were all respected:

**L1 Finding**: Two one-line renames in `.context/praxis/templates/generator/log-emit.md` and `cross-posting.md`, each adding the sibling convention note ("record `agent_step: generator` — this step plays the generator role even though its step id is {log-emit|cross-posting}`"). No other Section-1 changes authorised.

**Lesson Update**: `lessons/index.yaml` entry for `deterministic-dispatch-vs-dynamic-execution` broadened to the human-supplied generalisation. Weight and `total_lessons` unchanged.

**Template Catalogue Updates**:
- **T1**: New "Content-Authoring Adaptation (Default Shape for Content-Template / Live-Base-Adaptation Generator Tasks)" subsection folded into `generator/skill-implementation.md`.
- **T2**: New `generator/praxis-reference-or-template-authoring.md` authored with surgical-edit core (sections-to/not-to-touch, cold-read pre-flight, cross-source parity, per-identifier `rg -F` self-check) and registered on both catalogue surfaces.
- **T3**: Phase-P cross-reference added to `evaluator/prompt-markdown-only.md` pointing to the backtick-aware convention (T3(a)); T3(b) and (c) verified as pre-existing.

Review-fix carried no runtime validations (markdown/YAML praxis infrastructure, N/A by design). All changes verified via re-grep against canonical sources and passed.

## Appendices and Closure Question

**Appendix A (Dual-Write Retroactive Sweep)**: All seven canonical phase-review files present (phases 1–7, no re-reviews needed). Phase 999 is this closure phase and has no separate phase review. PASS.

**Appendix B (Content Template & Schema Self-Consistency Audit)**: 
- B.1 `type`-field parity: Four touchpoints byte-consistent (task-folder-schema.md, co-authoring-pipeline.yaml, work-next E.1/E.2, framework diagrams). PASS.
- B.2 Angle-artefact schema parity: Writer schema (translate-to-angle.md six H2 sections) matches reader assumptions (draft-de-ai.md, derivative-generation.md). PASS.
- B.3 Marketing emission-shape parity: log-emit emission byte-symmetric with calendar-piece.md and log.md grammar, emit-only boundary intact. PASS.
- B.4 Derivative frontmatter cross-element consistency: cg-5-review M1 resolution confirmed — prohibition rescoped to marketing tree, frontmatter recording required in working file, two-surface distinction explicit. PASS.
- B.5 Content-phase-review spine and non-edit boundary: Three-section spine present, reporting-only boundary a load-bearing blockquote. PASS.

**Appendix C (Acceptance-Criteria Closure)**: Re-affirmed against the live code. AC1 (inert-by-default), AC2 (angle immutable), AC5 (log-emit emission), AC6 (cross-posting manifest), AC7 (phase-review reporting-only) fully MET by shipped artefacts. AC3 and AC4 (co-authoring + derivatives produced) are **MET (machinery only)** — the capability shipped and is structurally verified, but the clauses demand a real piece which was not run by design. AC8 (all five AVL rows terminal) is **DEFERRED-DECISION**, pointing to Appendix E closure question. None of these represents a contradiction the review resolved unilaterally; AC8 is the honest state routed to the human-decision gate.

**Appendix D (Reusable-Core / Marketing-Specialization Boundary)**: Verified no core template requires a post-class, derivative set, or marketing-cycle read to run. Forward pointers to downstream layers are explicit, named as opt-in. PASS — the reuse promise holds.

**Appendix E (AVL Closure Disposition — The Central Closure Question)**:

A1 and A2 reached **Confirmed** during phase reviews (cg-1-review, cg-2-review grounded in live corpus reconciliation). A4 reached **Confirmed** during cg-4-review (structural-contract table + cross-source parity).

A3 (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) and A5 (a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator) are both **Pending**, with no real anchor piece having been driven through the loop during this spec. This is the spec's own stipulation: this machinery-building spec deliberately did not run a real piece; exercising it is a separate content spec's work.

The collision: the Acceptance Criterion "all five AVL rows reach terminal status by spec close" and AC3/AC4's behavioural phrasing demand a real piece, yet A3/A5 cannot be evidenced without one, and none was run by design.

**The human-decision gate resolved this as reading (a): A3 and A5 are terminal as Deferred-by-Design.** They can only be evidenced by a real anchor + derivative set, which the first real-content-piece run will exercise. The spec's own "How We'll Learn" and Review Triggers both anticipate the real anchor as the settling event. Recording A3/A5 as deferred-by-design is the honest resolution — not flipping them to Confirmed on structural evidence.

**Appendix F (Diagram Closure & Drift)**:
- **F.1 (Framework diagrams)**: task-execution-pipeline.md renders the main-thread path with the co-authoring decision loop; orchestrator-control-flow.md adds the type-check → main-thread-exec → loop-decision branch. Both accurate and complete. PASS.
- **F.2 (Content-piece-flow)**: The through-line body accurately shows the implemented flow (work-next dispatch branch, reusable co-authoring core, opt-in marketing specialization). The diagram carries `status: prescriptive`; per the project plan, the flip to `implemented` is deferred to cg-final's closure edits. The diagram is **ACCURATE and READY for the status flip** — no updates needed in this step; the flip is cg-final's job.

## Assumption Validation Log Status

Per the prompt's Step 4a directive, the AVL section is present in spec.md (lines 39–50). A1, A2, A4 remain Confirmed with substantive groundings recorded. **A3 and A5 remain Pending** — not silently lost but explicitly recorded as the deliberate deferral-by-design closure disposition under reading (a). The disposition is prose for cg-final to write into a new `## Closure Disposition` section in spec.md; this session does not edit the AVL table nor flip the rows.

## Process Observations

The full-spec review aggregated insights from 32 process-reflection files (one per task). Systemic patterns detected across phases:

1. **Composition-diagram catalogue size friction** (recurring in cg-4-1, cg-5-1, cg-6-1, cg-7-1): Untargeted reads truncate the 1200+-line catalogue. Mitigated by pre-cited `rg -n` anchors; the pattern improved phase-over-phase as the convention became standard.

2. **Catalogue-registration grep pattern** (cg-3-2): The early `^### .draft-de-ai` pattern dropped the `generator/` segment. The catalogue's own convention (`^### .generator/<file>`) is correct; T3(a) reinforces this in the evaluator template.

3. **Generator vs evaluator cluster pattern**: Generators cluster on read/discovery mechanics; evaluators cluster on independent re-grep discipline and Phase C/Po deliberate runs rather than default-skipping.

4. **Template evolution**: The in-task catalogue-registration discipline advanced from deferred (cg-2-1) to inline (cg-3-2 onward), retiring carry-forward debt. The skill-implementation.md template stabilised by cg-5-1 and ran friction-free in later phases, validating the T1 recommendation.

## Follow-On Tasks

None. cg-final is the sole remaining task, responsible for:
1. Transcribing the Appendix-E `## Closure Disposition` text (reading (a), A3/A5 deferred-by-design) into spec.md verbatim.
2. Moving the spec from `active.yaml` to `completed.yaml`.
3. Flipping `content-piece-flow.md` from `status: prescriptive` to `implemented`.

## Lessons Applied

None directly applied during documentation (review-fix applied the lesson-summary edit). No new lessons are recommended; no weight adjustments needed.

## Next Task and Index Fields

**current_phase**: Confirmed at 999 (already advanced by cg-7-review documentation; no Phase 8 exists).  
**next_task**: Set to `cg-final` (the sole remaining pending task, now unblocked by cg-review-full's passage).

## Validation

Markdown/YAML praxis infrastructure — no runtime validation gate. Review-fix validated changes via re-grep against canonical sources; all changes verified present and consistent. Composition-diagram catalogue integrity verified: new T2 subsection and Template Reference entry present and matching.

## Commit Message

```
[cg-review-full]: chore - Full-spec review passed (clean), session-023
```

The content-generation full-spec review closure is complete. The machinery + template catalogue spec ships clean with all seven phase implementations verified end-to-end. The sole L1 finding (filename drift) is fixed. The closure question (A3/A5 terminality) is resolved as deferred-by-design to a first real content-piece run. Diagrams are accurate and ready for cg-final's status flip. The orchestrator will commit the documentation artifacts and advance to cg-final.
