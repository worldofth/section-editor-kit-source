# Task Creation Result — mwpr-4-review

## Task overview

`mwpr-4-review` is the phase review task for Phase 4 of the `manual-worktrees-and-parallel-mode-removal` spec. It reviews the two implementation tasks of Phase 4 (`mwpr-4-1`, `mwpr-4-2`) for excision completeness, cross-grep sanity, diagram coherence, lessons corpus integrity, and template-catalogue evolution opportunities. The review pipeline comprises four steps: `review` (opus subagent produces a structured report), `human-decision` (main-thread dialogue across three gates: Code Findings, Lessons, Template Catalogue), `review-fix` (conditional — opus subagent applies approved remediation on REQUEST_CHANGES), and `documentation` (haiku subagent records the outcome and advances `current_phase` to 5).

The review's three-section spine — Code Findings, Lesson Recommendations, Template Catalogue Recommendations — is the non-negotiable contract from `templates/review/phase-review.md`. Phase 4-Specific Analyses (Excision Completeness Verdict, Cross-Grep Sanity Audit, Diagram Coherence Verification, Lessons Corpus Integrity) layer as an appendix AFTER Section 3 and BEFORE the Recommendation, per the create-next-task SKILL.md guidance on phase-specific layering — surfacing them as peer-listed top-level sections would erase the spine.

The review's verdict closes Phase 4 (advancing `current_phase` from 4 to 5 on APPROVE or successful REQUEST_CHANGES remediation) and queues `mwpr-5-1` (MEMORY.md cleanup) as the next task. The review-fix step is conditional: skipped on Decision 1 = APPROVE or BLOCK; runs on REQUEST_CHANGES with the human's per-finding scope.

## Template catalogue patterns referenced

Four review-pipeline templates adapted:

- **`templates/review/phase-review.md`** for the review prompt. The three-section spine is preserved verbatim. Phase 4-specific focus areas (Excision Completeness, Cross-Grep Sanity, Diagram Coherence, Lessons Corpus Integrity, Task Design Assessment, Lesson Alignment) are layered as: focus areas in the prompt body (informing what the reviewer audits), and the four verification-evidence concerns as a Phase 4-Specific Analyses appendix in the Output Format. The 15 verification commands (7 from mwpr-4-1's cut-list + 8 from mwpr-4-2's lesson-deletion-checklist) are cited explicitly so the reviewer re-runs a deterministic spot-check rather than re-deriving the audit surface.

- **`templates/review/human-decision.md`** for the human-decision prompt. Standard three-gate structure (Code Findings, Lessons, Template Catalogue). Phase 4-specific options are pre-populated with the most likely finding shapes (vestigial framing, cross-grep Live hits, diagram coherence failures, lessons corpus inconsistency) so the human can quickly anchor each gate's response without re-reading the full review report.

- **`templates/review/review-fix.md`** for the review-fix prompt. Standard template with explicit acknowledgement of the semantic drift between the template (which assumes it handles scoping) and the actual pipeline (where the human-decision step handles scoping separately). The human-decision handoff is passed to review-fix as the authoritative scope source. The prompt enumerates four remediation surfaces likely to surface for Phase 4 (vestigial framing surgery, cross-grep Live hit removal, diagram coherence repair, lessons corpus prose adjustment) with the discipline for each.

- **`templates/documentation/review.md`** for the documentation prompt. The review variant adapts the standard documentation flow to the review pipeline's different shape (inputs are review/human-decision/review-fix handoffs, not generator/evaluator pair). The documentation step is the single writer of the task's `status` to `tasks/index.yaml` and the progress session — matching how implementation tasks close out. The prompt advances `current_phase` to 5 on a passing verdict and queues `mwpr-5-1` as `next_task`.

The review prompt's Phase 4-Specific Analyses appendix follows the canonical worked-example pattern from previous specs' phase reviews (audit-route Phase 4 review is the canonical example): phase-specific verification evidence layered as a single H2 appendix containing scoped H3 subsections, positioned AFTER Section 3 and BEFORE the Recommendation. This preserves the three-section spine while giving phase-specific concerns first-class visibility.

## Validations rationale

The task's `validations` array is `[]`. Review tasks do not run mechanical validations — the review's verification surface is the 15 commands inherited from mwpr-4-1 and mwpr-4-2's checklists, plus the cross-grep sanity gate and the diagram coherence checks. The reviewer re-runs these as part of the review's deterministic spot-check (Focus Area 2 in the review prompt).

Defence-in-depth: the reviewer also runs `npm run type-check` and `npm run lint` even though Phase 4's deliverable is documentation. A green type-check and lint confirm the working tree is structurally clean — a regression would indicate the phase's edits accidentally touched a TS/TSX file (impossible in scope, useful as a backstop).

## Prompt design choices

The review prompt is optimised for **deterministic verification with the three-section spine preserved**. Four observations drove the design:

1. **The three-section spine is the non-negotiable contract.** The phase-review template's opening paragraphs frame the three-section spine as "non-negotiable, not ornamental, not optional, must not be subordinated to one another". The prompt restates this explicitly and warns against the failure mode (a flat numbered list of "the report must include …" that puts Sections 1-3 as peers of phase-specific items, erasing the spine). The Output Format scaffold in the prompt is the verbatim contract — including the explicit Section 2 ("no new lessons recommended" with rationale is a valid Section 2 outcome) and Section 3 ("no template recommendations" with rationale is valid) so the reviewer does not omit a section due to having nothing to put in it.

2. **Phase 4-Specific Analyses as an appendix, not as peers of the spine.** The phase-specific focus areas (Excision Completeness, Cross-Grep Sanity, Diagram Coherence, Lessons Corpus Integrity) are verification-focused concerns that inform Section 1's findings — they are NOT peer-listed concerns that should rank alongside Code Findings / Lesson Recommendations / Template Catalogue Recommendations. The Output Format's appendix shape gives them first-class visibility without erasing the spine.

3. **15 verification commands as the deterministic spot-check.** Each of the 15 commands has a binary outcome (line count in range, grep count = N, file deletion confirmed). Listing them in the prompt body means the reviewer does not re-derive the audit surface from the cut-list and deletion-checklist — the re-run is mechanical and the citation in the review report is direct. This catches the "reviewer over-trusts the generator's self-report" failure mode.

4. **Cold-read confirmation as the acceptance bar.** The phase's acceptance criterion #8 says "zero parallel|worktree|wt-|praxis/task- references" — a grep-driven gate. But the spec's Testing Strategy also names "cold-read of work-next/SKILL.md and orchestrator-control-flow.md should be undetectable". The prompt makes "undetectable" the acceptance bar, with concrete tells of vestigial framing (section headings contrasting with absent peers, sentence fragments like "in sequential mode" where the qualifier is redundant) so the reviewer knows what to look for beyond the grep.

The human-decision prompt is optimised for **per-gate scope clarity with phase-specific options pre-populated**. The standard template's three-gate structure is preserved, but each gate's options carry phase-specific shorthand for the most likely finding shapes. This reduces the human's cognitive load — the human reads the gate, sees the typical Phase 4 finding shapes anticipated, and can respond quickly without re-reading the full review report. The "Fix all" semantic (every severity level including Low) is restated explicitly because the documentation-excision surface is small enough that a "fix all" sweep is often the right call.

The review-fix prompt is optimised for **per-finding-ID remediation discipline with semantic-drift acknowledgement**. The template's "ask the human for scope" framing is acknowledged as semantic drift — the human-decision step handles scoping separately, and the human-decision handoff is the authoritative scope source. The prompt restates this explicitly so the subagent honours recorded decisions rather than re-asking. Four remediation surfaces are pre-enumerated (vestigial framing, cross-grep Live hit, diagram coherence repair, lessons corpus adjustment) with the discipline for each so the subagent has concrete remediation patterns rather than generic "apply the fix" prose.

The documentation prompt is optimised for **passing-verdict phase advancement with explicit failed-verdict halt**. The `current_phase` advancement from 4 to 5 happens ONLY on a passing verdict; the prompt makes this conditional explicit. The Phase 4-Specific Analyses verdict from the review is cited in the session summary so future readers can see at a glance whether the phase's verification gates all passed.

## Concerns and risks

Three concerns worth flagging:

**The review's verification commands include greps against the entire `.frameworks/` tree, which may surface unexpected hits in non-Phase-4 surfaces.** The cross-grep `rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/` may match historical references in other praxis routes (e.g., a `routes/audit/categories/*.md` file that cited these lessons before deletion). The reviewer's Archive/Live classification framework handles this: any non-Phase-4 hit is reviewed individually and classified. If a Live hit surfaces in a praxis route the reviewer did not anticipate, the review verdict is REQUEST_CHANGES with the specific file/line as the finding.

**The Mermaid diagram coherence check (subgraph/end parity, orphan-node verification) is non-trivial and may surface findings the implementation task missed.** The diagram has historically had several `class … decision` and `class … action` assignment lines that reference node identifiers throughout the diagram. After mwpr-4-1 removed the parallel_exec subgraph and the WAS_PARALLEL decision branch, those class-assignment lines should have had their references to deleted nodes removed too. The Phase 4-Specific Analyses § Diagram Coherence Verification will catch any residual orphan references. If the implementation task missed them (the cut-list documented this as a Companion check under Cut D9 but it is not an enumerated cut), the review surfaces it as a finding and review-fix applies the surgical removal.

**The `documentation/review.md` template's `lessons_applied` field for review-task progress entries is canonically empty for clean APPROVE outcomes.** If review-fix runs and applies prescribed-lesson disciplines during remediation, the review-fix-result handoff cites those lessons and the documentation step appends them to the progress entry's `lessons_applied` field. The documentation prompt makes this conditional explicit so the field is correctly populated rather than left empty by default.

The task is in good shape for execution. The four-step review pipeline shape matches the established cadence from `mwpr-1-review`, `mwpr-2-review`, and `mwpr-3-review`. The Phase 4-specific focus areas are well-grounded in the spec's acceptance criteria. The three-section spine is preserved with the phase-specific appendix layered correctly. The 15 verification commands are the canonical deterministic spot-check.
