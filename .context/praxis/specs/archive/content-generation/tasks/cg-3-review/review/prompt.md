# Review — Phase 3: draft-de-AI loop

You are reviewing phase `3` of spec `content-generation`. The spec directory is `.context/praxis/specs/content-generation`. Phase 3 has two implementation tasks: `cg-3-1` (the de-AI tell-checklist reference asset at `.context/praxis/templates/generator/de-ai-checklist.md`) and `cg-3-2` (the draft-de-AI co-authoring loop template at `.context/praxis/templates/generator/draft-de-ai.md`, plus its `composition-diagram.md` catalogue registration).

## Methodology and output format — read the base template first

Read `.context/praxis/templates/review/phase-review.md` in full and follow it as the source of truth for the review methodology and the report's output format. Adapt from the canonical template, NOT by pattern-matching the Phase 2 review — phase-review subagents inherit format drift when they pattern-match a predecessor; verify the shape against the base template. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each with its prescribed sub-headers, followed by the final `## Recommendation`.
- The **four pre-spine headers** — `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- The severity-prefix finding scheme (`C1`, `H1`, `M1`, `L1`).
- The context-loading procedure (task index, progress sessions, task-creation handoffs, previous-review check, git history and diff, lessons, config, and the open coordination-note sweep).

Do not re-author the report shape here — the base template owns it. This prompt only adds Phase 3's specific focus, retunes the validation step for a markdown/YAML phase, and specifies the two phase-specific appendices. Save the report to `.context/praxis/specs/content-generation/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report exists).

## This is a markdown/YAML phase — retune the validation step

Phase 3's deliverables are praxis-template content; both tasks' `validations` arrays are `[]` and there is no runtime suite. Where the base template's "Running Validation" step runs type-check / lint / test / build, substitute a **markdown-review** pass and record it in the `## Validation Results` table with those rows marked `N/A (markdown/YAML deliverable — no runtime surface)`. The real validation substance lives in Appendix A (structural contracts) and in the Section 1 findings. Do not report a red or missing runtime gate as a finding — there is no gate to run; the absence is by design and is recorded in each task manifest.

Still run the base template's git-history and git-diff steps to scope what changed, and still run the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/content-generation/progress .context/praxis/specs/content-generation/tasks`) and disposition every open note to closure.

## Phase 3 focus areas (layer onto Section 1)

Assess both deliverables against what the spec and plan require of the draft-de-AI loop. Route code-level findings into Section 1 at the appropriate severity; route lesson observations to Section 2 and template-catalogue observations to Section 3.

- **de-ai-checklist completeness and honesty (cg-3-1).** The checklist carries the five tell categories (punctuation / lexicon / discourse / structural-burstiness-and-specificity / register) plus a prominent developer-specific "outsourced thinking" tell, is self-contained (usable standalone by the loop and reviewer), traces its tells to `research-findings.md` Section 3, reconciles its punctuation/lexicon sections with `voice.yaml`'s em-dash rule and banned-terms list, and carries the honest source caveats (heuristics vs the peer-reviewed anchor). A checklist that invents tells, contradicts voice.yaml, or presents heuristics as hard statistics is a finding.
- **Read-only-by-construction reviewer (cg-3-2) — High if wrong.** The draft-de-ai loop's blank-context reviewer must be a fresh `Explore` sub-agent, read-only by *construction* — a structural guarantee, not a mere "the reviewer should not edit" instruction. The whole "review never edits the draft" property rests on this. A template that frames read-only as convention rather than structure is a High finding.
- **Reviewer bundle correctness (cg-3-2).** The bundle is draft + brand voice/tone + fixed angle + protect-voice instruction, and it EXCLUDES the change-rationale trail (freshness). A template that leaks the rationale trail into the reviewer bundle, or that omits the protect-voice instruction, is a finding.
- **Loop shape and stopping condition (cg-3-2).** The loop mirrors the create-next-tasks R1–R5 shape (draft → critique → human-chooses-the-path → loop-on-`continue` → exit-on-`satisfied`), offers both the heavy blank-context reviewer and the lighter inline highlight-and-ask, biases toward hand-editing credibility-critical passages, re-inspects AI-delegated edits, and stops on the human's judgement (not an auto-verdict). Confirm the loop/advance semantics match the committed `co-authoring-pipeline.yaml` `co-author` step `decisions: {satisfied → documentation, continue → co-author}`.
- **Angle immutability (cg-3-2).** The loop reads the fixed `angle.md` but never edits it; a needed angle change starts a new piece. Confirm the template states this and that the angle-section shape it cites matches `translate-to-angle.md`'s live definition.
- **Lesson alignment.** cg-3-1 prescribes no lessons; cg-3-2 prescribes `conversational-skill-validation-discipline`. Perform the base template's three-step lesson-alignment verification for cg-3-2: what was prescribed, what the progress session reports, and what the deliverable evidence shows. The load-bearing check is whether the template ENCODES the three disciplines (main-thread execution; read-only Explore reviewer; verbatim protect-voice bundle excluding the rationale trail) as auditable statements — the artefact-authoring-level application the lesson records for bcf-5-2 / bcf-6-1, since the behavioural validation is a downstream trigger, not this phase.
- **Catalogue registration (Section 3).** cg-3-2 was scoped to register `draft-de-ai.md` in `.context/praxis/templates/composition-diagram.md` INLINE (not deferred to review-fix). Confirm the registration landed: a backtick-wrapped H3 subsection (verify with `rg -c '^### .generator/draft-de-ai' .context/praxis/templates/composition-diagram.md`, expect ≥1 — the H3 wraps the full `generator/` path segment, per the catalogue's "Grep verification (backtick-aware)" convention) with the per-subsection shape and selection guidance, AND a matching `## Template Reference` list entry. If it is missing or malformed (H3 without the list entry, or vice versa), raise a Section 3 recommendation for review-fix to land it. Separately confirm that `de-ai-checklist.md` is correctly NOT registered (it is a reference asset consumed at runtime, not a composable generator template create-next-tasks selects — its absence from the catalogue is by design, per cg-3-1's manifest; do not raise a finding for it). Note as a Section 1 observation whether cg-2-1's `translate-to-angle.md` catalogue registration (deferred at Phase 2) has since landed; if it is still missing, that is carry-forward debt worth surfacing.

## Phase 3-Specific Analyses (appendices — after Section 3, before `## Recommendation`)

Emit these under a single `## Phase 3-Specific Analyses` header, following the base template's appendix pattern (appendices operationalise phase-specific verification without competing with the spine). Both appendices are mandatory for this phase; keep their names canonical so the retrospective reads cleanly.

### Appendix A — draft-de-AI Loop Structural Contracts

Independently re-verify the load-bearing structural guarantees against the deliverables; do not trust the task evaluators' recorded passes. Present a table (Contract | Present? | Evidence — file + sentence | Verdict) covering:

1. **Reviewer read-only by construction** — the reviewer is a fresh `Explore` agent that structurally cannot edit the draft. Quote the sentence. A convention-only framing ("should not edit") fails this contract.
2. **Rationale trail excluded from the reviewer bundle** — the bundle carries draft + voice + angle + protect-voice and explicitly excludes the change-rationale trail, with the freshness rationale stated.
3. **Protect-voice instruction** — the reviewer protects deliberately spiky voice markers and critiques against angle + checklist rather than smoothing prose.
4. **Human-chooses-the-path + bias-to-hand-edit** — per-point hand-edit-vs-delegate choice, biased to hand-editing for credibility-critical passages, with re-inspection of AI-delegated edits.
5. **Angle immutability respected** — the loop reads but never edits `angle.md`; the cited angle-section shape matches `translate-to-angle.md`.
6. **Human-judgement stopping condition** — the loop stops on the human's satisfaction, matching the `co-authoring-pipeline.yaml` `decisions` map, with no auto-evaluator.
7. **de-ai-checklist referenced, not inlined** — the loop references the checklist by path; the checklist itself (cg-3-1) is self-contained and usable standalone.

A failed contract routes to a Section 1 finding at the severity the base template's rubric assigns (a broken read-only guarantee or a leaked rationale trail is High; a missing re-inspection note is Medium/Low).

### Appendix B — Spec-Level Acceptance Closure

Walk the spec's Acceptance Criteria block and assess MET / PARTIAL / UNMET for the criterion this phase is scoped to establish: "A real anchor article can be co-authored end-to-end through the draft-de-AI loop, with the reviewer structurally unable to edit the draft and the rationale trail accreting alongside." Because this phase authors the *template and its checklist* rather than driving a live piece, state the closure precisely — Phase 3 establishes the mechanism (the loop template + the reviewer's structural read-only guarantee + the rationale-trail convention); a real anchor article co-authored end-to-end is the spec's SECOND review trigger and a later activity.

Then address the Assumption Validation Log. A5 ("a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator") is the row this phase bears on; record explicitly that it remains **Pending** — A5 is validated by driving a real anchor draft through the loop (the spec's second review trigger), not by authoring the template. Do NOT recommend advancing A5 on the strength of template authoring alone — recommending a premature Confirmed is itself a finding. For completeness, confirm A3 ("facet-differentiated derivatives survive a lighter de-AI pass") also stays **Pending** — it is a Phase-5 derivative instrument, not a row this phase bears on, and this phase produces no evidence toward it either way. Include a cross-spec residue check if any Phase-1 or Phase-2 concept was expected to be superseded.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale.
