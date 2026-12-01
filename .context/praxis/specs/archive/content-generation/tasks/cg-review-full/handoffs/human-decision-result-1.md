# Human Decision — cg-review-full (Full-spec review)

Recorded from the main-thread human-decision gate. review-fix MUST honour this
scoping verbatim and never re-ask.

## Decision 1: Code Findings — REQUEST_CHANGES (scoped to L1 only)

**Verdict: REQUEST_CHANGES — fix L1 only.**

- Scope: address **L1** and nothing else. No Critical/High/Medium findings exist.
- **L1 — process-reflection filename drift.** In `.context/praxis/templates/generator/log-emit.md` and `.context/praxis/templates/generator/cross-posting.md`, the process-reflection is written to the generic `handoffs/process-reflection-generator.md`, diverging from the three sibling content templates that name theirs after the step id and carry a convention note. Fix:
  1. `log-emit.md` — rename the reflection filename to `handoffs/process-reflection-log-emit.md` and add the sibling convention note ("record `agent_step: generator` — this step plays the generator role even though its step id is `log-emit`").
  2. `cross-posting.md` — rename the reflection filename to `handoffs/process-reflection-cross-posting.md` and add the equivalent convention note (step id `cross-posting`).
- Two one-line renames + the convention note per file. No other Section-1 change authorised.

### Closure question (Appendix E) — RESOLVED as reading (a)

The AVL-terminality / A3 / A5 closure question is resolved as **reading (a): deferred-by-design**.

- A1, A2, A4 — Confirmed during the phase reviews (cg-1/2/4-review).
- A3 (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) and A5 (a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator) are terminal as **Deferred-by-design**: they can only be evidenced by driving a real anchor article + derivative set through the shipped loop, which this praxis-expansion spec deliberately did not do (it built and structurally verified the machinery + template catalogue). The first real-content-piece run is the scheduled settling event, per the spec's own "How We'll Learn" and Review Triggers.

This is the single most consequential fact `cg-final` inherits: cg-final must transcribe the Appendix-E recommended `## Closure Disposition` text into `spec.md` verbatim, move the spec from `active.yaml` to `completed.yaml`, and flip `content-piece-flow.md` from `prescriptive` to `implemented`. AC8 is met by this deferred-by-design terminal disposition — NOT by flipping A3/A5 to Confirmed on structural evidence.

## Decision 2: Lessons — Approve

- **Approve:** Broaden `deterministic-dispatch-vs-dynamic-execution`'s summary (re-raised from phase-1-review). Generalise the one-liner to "keep the deterministic *dispatch* decision separate from the dynamic *execution* it triggers — whether that boundary is slash-command→route-file or autonomous-subagent→main-thread execution — and render the two as distinct surfaces/paths." No weight change. Apply the index summary edit inline in review-fix.
- No new lessons; no weight adjustments/deprecations/merges.

## Decision 3: Template Catalogue — Approve all three

- **T1: Approve.** Fold the recurring content-authoring adaptation into `generator/skill-implementation.md` (or a labelled `content-authoring` variant/section) as a documented default: empty `context[]` + annotated runtime-read list, the two-level `spec-assumption-verification` runtime-reverification instruction, and the `## Output format`-folds-process-reflection convention.
- **T2: Approve.** Add a new `generator/praxis-reference-or-template-authoring.md` variant (SKILL.md-agnostic core: Sections-To/NOT-To-TOUCH surgical diff, cross-source parity, cold-read pre-flight; omitting SKILL.md frontmatter/trigger-phrase and Mermaid cut-list). Register it in the composition-diagram catalogue.
- **T3: Approve.** (a) Align the `evaluator/prompt-markdown-only.md` registration grep to the backtick-aware `^### .generator/<file>` form; (b) add a Phase-Q cross-element self-consistency check (reads a template's field/emission prohibition against its prescribed artefact schema and flags contradictions); (c) pre-cite the two `composition-diagram.md` registration anchors in `generator/skill-implementation.md`'s large-catalogue guidance.

## Routing

- Decision 1 REQUEST_CHANGES → review-fix (scoped to L1 only, verbatim).
- Decision 2 Approve → review-fix applies the lesson-index summary edit.
- Decision 3 Approve (T1/T2/T3) → review-fix applies the template-catalogue updates.
- After review-fix + documentation, the next task is `cg-final`.
