# Human Decision Prompt — df2-6-review

This step pauses the pipeline for human review of the Phase 6 review report. The orchestrator presents findings across three sequential decision points. The human responds to all three before the orchestrator proceeds.

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/human-decision.md`. Phase 6-specific tuning of the BLOCK / REQUEST_CHANGES criteria under Decision 1; Phase 6-specific default expectations for Decisions 2 and 3.

---

## Decision 1: Code Findings

The review report at `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md` contains findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also present the four Phase 6-Specific Appendix outcomes:

- **Appendix A (Behavioural-Evidence Reconciliation)**: [summary verdict — quote-source verification OK/finding-N; content-surface artefact-source OK/finding-N; cx-journey re-entry sort OK/finding-N; recording-vs-execution drift OK/finding-N; cross-layer count parity OK/finding-N]
- **Appendix B (AVL Closure Audit)**: [seven rows' audit verdicts — OK / THIN / WRONG per row; spotlight rows with THIN or WRONG verdicts]
- **Appendix C (SKILL-Fix Disposition)**: [N/A if no SKILL fixes applied, OR three sub-audit verdicts if a fix landed]
- **Appendix D (Spec-Level Acceptance Closure)**: [four criteria's MET / UNMET; cross-spec residue check Archive / Live classification]

### Options

**APPROVE** — Phase 6 closure is sound. The validation chain is intact, AVL transitions are grounded, acceptance criteria are MET, any in-scope SKILL fixes are well-contained. The pipeline proceeds past the review-fix step (no remediation needed) and continues to the documentation step.

Use when:
- No critical or high-severity findings exist
- All four appendix verdicts are OK
- The AVL closes cleanly with grounded rationale per advanced row
- All four Phase-6 acceptance criteria are MET in Appendix D

**REQUEST_CHANGES** — Substantive issues need fixing before Phase 6 closes. The pipeline continues to the review-fix step for remediation.

Use when:
- The AVL Validation Method entries are boilerplate or hand-wave (Medium findings throughout Appendix B)
- Refined or Invalidated outcomes lack counterexamples (Medium findings)
- Observation checklist verdicts in validation-evidence.md gesture rather than quote evidence
- The validation-evidence.md is missing a scenario or part of a scenario (the cleanup verification, for example)
- Process observations indicate prompt friction that warrants a prompt update
- A new lesson or template catalogue addition is approved in Decisions 2 or 3 and needs the inline edits

Note: "Fix all" means every severity level — high, medium, and low — plus all approved lesson and template catalogue changes from Decisions 2 and 3.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (df2-6-1 typically) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- An AVL row was advanced to Confirmed without grounded rationale (the spec's contract is polluted — future readers will inherit a wrong status)
- A SKILL fix landed without a paired failure observation in the validation-evidence.md (the audit trail is broken)
- The test-v2-fresh subject was not cleaned up (the subjects/ tree is polluted for downstream reads; df2-review-full would inherit the pollution)
- The validation-evidence.md misquotes source content — a quoted excerpt does not appear in the named source file (the entire validation chain is undermined)
- Recording-vs-execution drift surfaces (Appendix A.4 — the recorded SKILL response substantively diverges from what the SKILL prose would produce)
- Cross-layer count parity is broken (Appendix A.5 — generator and evaluator verdicts conflict)

#### Boundary 3 Escalation Note

If the review surfaced an AVL Invalidation that maps to a spec Review-Triggers architectural concern (A1 Invalidated → "the SKILL design needs revisiting" / A3 Invalidated → "the extraction logic may need to compress further" / A5 Invalidated → "category guidance authoring revisited"), the review-fix prompt's Boundary 3 forbids inline authoring of v3-scale architectural fixes. The escalation routing in such cases is:

- The review-fix step pauses and surfaces the architectural concern to the human with the spec's Review Triggers section as the routing.
- The human's response determines disposition: (a) carry the concern forward to a new v3 spec (created via `/praxis create-spec` after this review closes), (b) record the concern in df2-review-full's recommendations as a residual finding the full-spec review consolidates, or (c) BLOCK on Phase 6 closure and re-scope before continuing.

Choose BLOCK in Decision 1 above if you expect the review-fix to encounter a Boundary 3 escalation; this signals the orchestrator to hold at Phase 6 rather than advance. Choose REQUEST_CHANGES if the escalation should run inline within the review-fix step (the review-fix will pause and dialogue with you when it hits the Boundary 3 surface, then act on your direction). Choose APPROVE only if no AVL Invalidation surfaced (all six Phase-6 rows transitioned to Confirmed or Refined with grounded counterexamples).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1, M2, all Appendix B THIN findings")
- `BLOCK` — with explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations. Phase 6 is novel in shape (the spec's only behavioural-validation task; conversational-vs-autonomous departure) and may surface one or more candidate new lessons.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

Candidate categories Phase 6 may surface:

- **A conversational-skill validation pattern lesson** — main-thread generator runs the SKILLs being tested; recording verbatim responses; cross-checking against source files in evaluator; not re-executing scenarios in evaluator; cleanup of temporary subjects before declaring done
- **A simulating-user-input discipline lesson** — canonical short-affirmative ("yes") for acceptance simulation; decline-all path for the post-completion-subject scenario; stop-at-routing for re-entry probe scenarios; do not improvise user inputs beyond the canonical vocabulary
- **An AVL closure-audit pattern lesson** — Refined/Invalidated outcomes require counterexamples; Confirmed outcomes require specific scenario citation; assumption-validation-log bias-toward-Confirmed is the default-failure-mode

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations surfaced: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations. Phase 6's novel shape (conversational-vs-autonomous departure in generator; Phase Behavioural-S in evaluator; four Phase-6-specific appendices in review) is a worked example that may warrant template catalogue additions.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

Candidate template additions Phase 6 may surface:

- **`generator/conversational-validation.md`** (new template) OR a Conversational-vs-Autonomous Validation section in `generator/general.md` — codifying the main-thread-generator pattern for tasks whose deliverable is conversational-skill validation evidence
- **`evaluator/behavioural-evidence-audit.md`** (new template) OR an extension to `evaluator/prompt-markdown-only.md` — codifying the recording-vs-source cross-checking pattern (Phase Behavioural-S with sub-checks for quote-source, content-surface artefact-source, re-entry sort, recording-vs-execution drift, cross-layer count parity)
- **`templates/review/phase-review.md`** Phase-Specific Adaptation reuse-guidance update — add Phase 6 as a worked example of the four-appendix pattern applied to behavioural-validation phases (rename: Appendix A "Behavioural-Evidence Reconciliation" / Appendix B "AVL Closure Audit" / Appendix C "SKILL-Fix Disposition" / Appendix D "Spec-Level Acceptance Closure")

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template catalogue recommendations surfaced: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline (even if Decision 1 is APPROVE)
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline (even if Decision 1 is APPROVE)

All three decisions feed into a single review-fix step.

### Phase 6 Closure-Phase Note

The spec contains no live-site reproduction work (Phase 6 is conversational SKILL validation, not live-post reproduction). The Closure-Phase Sidebar from the base template (Live-Regression Closure Verification) does NOT apply to df2-6-review. The validation-evidence.md is the closure-time pin; no separate live agent-browser verification is needed.

After Phase 6 closes via APPROVE (clean or post-remediation), the documentation step advances `current_phase` 6 → 999 and `next_task` to `df2-review-full`. The spec then proceeds to the full-spec review and final closure (df2-final).
