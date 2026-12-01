# Task Creation Result: audit-4-review

## Task Overview

- **ID**: audit-4-review
- **Title**: Phase 4 review (finder wave + verifier pass)
- **Phase**: 4 (Finder Wave + Verifier Pass)
- **What it accomplishes**: Holistic review of Phase 4 against the audit-route spec, the praxis review-template three-section spine, and six phase-specific dimensions. Surfaces findings for human decision across three gates (Code Findings, Lessons, Template Catalogue). On APPROVE or REQUEST_CHANGES + clean review-fix, advances `current_phase` from 4 to 5 and sets `next_task: audit-5-1`.

## Template Catalogue Patterns Referenced

- **Review prompt**: `templates/review/phase-review.md` (base, adapted). Mirrors audit-3-review's structure with phase-specific substitutions. **Three-section spine preserved verbatim** (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations). **Phase 4-Specific Analyses appendix** between Section 3 and the Recommendation follows the audit-1-review / audit-2-review / audit-3-review precedent.
- **Human-decision script**: `templates/review/human-decision.md` (base, adapted). Three sequential decision gates preserved verbatim; phase-specific framing in introductory prose only.
- **Review-fix prompt**: `templates/review/review-fix.md` (base, near-verbatim adoption). Inline-path-default discipline; complexity-assessment thresholds (inline / task-creation / sub-phase) preserved.
- **Documentation prompt**: `templates/documentation/review.md` (base, adapted). Task identity injection: `review_type: phase-review`, `phase_number: 4`. Step 3a confirms three A-rows (A1, A2, A10) — multi-row extension of audit-3-review's single-row pattern.

## Validations Rationale

- `[]` — review tasks have no validations. The review's analytical work is the validation.

## Prompt Design Choices

**Review prompt** optimised for:
- **Three-section spine non-negotiability.** The Output Format section preserves the headings (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) verbatim. Phase 4-specific dimensions are layered as an appendix after Section 3, NOT as flat numbered list items mixed with the sections. This prevents the failure mode Phase 3 review's S3 catalogue note describes: flat numbered lists erase the spine even when the same content is technically requested.
- **Six dimensions (one fewer than Phase 3's seven).** Phase 4 has two implementation tasks instead of three; Dimensions 1+2 cover the two procedures; Dimension 3 covers cross-source parity; Dimension 4 covers handoff-runtime-read; Dimension 5 covers the reality-test (with 5a–5e sub-dimensions); Dimension 6 is forward-looking (assumption-validation feedback). The reduction from seven mirrors the task-count reduction.
- **Reality-test verification depth.** Dimension 5 has five sub-dimensions (handoff pair counts, schema compliance, A-verdict grounding, spec row Edit consistency, in-scope fix targeting). This depth matches Phase 3 review's reality-test verification rigour but with the three-row update extension.
- **Forward-looking Dimension 6.** Phase 4 is the first phase to validate three assumptions simultaneously. Dimension 6 invites the reviewer to surface forward-looking refinements — spec assumption text refinements, new assumptions, demotions — that feed Section 2 or Section 3 rather than Section 1.

**Human-decision script** optimised for:
- **Verbatim three-gate structure** from the base template.
- **Phase-specific scenario framing in introductory prose only.** The three decision sections themselves use the template's exact wording (APPROVE / REQUEST_CHANGES / BLOCK for Decision 1; Approve / Modify / Skip per recommendation for Decisions 2 and 3).
- **Pre-populated likely candidates** in Decisions 2 and 3 to give the human a starting expectation when the report arrives. The script clarifies these are likely candidates from the project memory + project-plan inference, NOT the actual content of the report (which the reviewer authors).

**Review-fix prompt** optimised for:
- **Inline-path default.** Phase 4's surface is small (2 SKILL sessions + reality-test artefacts + spec rows). The likely-fix-shapes list enumerates ~12 common fix targets so the review-fix agent can quickly orient.
- **Reality-test-specific fix shape**: contradicted-status leak in verifier output. The verifier-template contract states contradicted findings are dropped (not flagged); if the reality-test produced verifier files containing `verifier_status: contradicted` in their findings lists, the cleanup is a discipline-violation correction.
- **Three-row Edit handling** for A1/A2/A10 if review-fix needs to correct documentation-step drift.

**Documentation prompt** uses the review template's structure with three-row Step 3a confirmation. On `passed`, advances `current_phase` to 5 and sets `next_task: audit-5-1`. The commit message body cites A1/A2/A10 status confirmation explicitly.

**Context files**: none (review-pipeline shape doesn't take static context per the audit-3-review precedent; everything review needs is fetched at runtime from handoffs + spec + plan + lessons + commands).

## Concerns and Risks

- **Three-section spine flattening risk.** The base template's Output Format prescribes the spine; the phase-prompt's Phase 4-Specific Focus Areas section is positioned as layered focus, NOT a replacement for the spine. The Output Format section in the phase prompt explicitly directs the reviewer to preserve the section headings and append the appendix between Section 3 and the Recommendation. Phase 3 review's S2-style flattening pattern is the failure mode to avoid.
- **Reality-test verification depth.** Dimension 5 is heavier than Phase 3 review's Dimension 7 because Phase 4 introduces verifier output schema compliance (contradicted-drop discipline) as a new failure mode. If the reality-test's verifier files contain `verifier_status: contradicted` entries, that is a High Code Finding (the discipline is the central design choice of the verifier role).
- **Three-row A-update consistency.** audit-4-2's documentation Edits three rows independently. If documentation drift occurred (one row updated, two left Pending), Dimension 5d catches it. The review-fix can correct via three targeted Edits.
- **Forward-looking Dimension 6 risk.** Dimension 6 is novel for Phase 4 (Phase 3 had no equivalent because A5 was a single row). The reviewer must distinguish forward-looking refinements (Section 2 or Section 3 candidates) from immediate code fixes (Section 1). The dimension prose names this distinction.
- **`templates/review/phase-review.md` Phase N-Specific Analyses appendix not codified in base template.** Phase 1/2/3/4 reviews all use the pattern but it's not in the base template's Output Format. Dimension 3 of Phase 4 review's Section 3 may surface this as a template catalogue recommendation (codify the appendix pattern). Until codified, each phase review re-derives the pattern.
- **Documentation-step's handoff-runtime-read application not formally prescribed.** audit-4-review's documentation prompt doesn't formally prescribe handoff-runtime-read in `prescribed_lessons`, matching audit-3-review's pattern. The documentation step still reads the human-decision + review-fix handoffs at runtime; the lesson is implicit in the review-pipeline shape.
