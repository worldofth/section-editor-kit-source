# Session 20 — 2026-04-24T16:15:00Z

## Task: disc-5-review — Phase 5 review
**Status**: passed
**Complexity**: 1hr
**Review type**: phase-review
**Phase number**: 5

## Summary

Phase 5 review completed with REQUEST_CHANGES verdict. The review identified two MEDIUM and two LOW findings in the Phase 5 deliverables, all addressing documentation accuracy and template-catalogue refinements rather than defects in the four authored SKILL.md files themselves. All findings were approved for remediation by human decision, the review-fix wave applied all fixes cleanly with zero schema drift across the four sibling category skills, and the phase is now clean with `current_phase` advancing to 6.

## What the Review Found

The Phase 5 review covered four tasks: disc-5-1 (discovery-positioning SKILL.md), disc-5-2 (discovery-audience SKILL.md), disc-5-3 (discovery-messaging SKILL.md), and disc-5-4 (routes.md update). The core assessment verified cross-source schema parity across the four sibling SKILL.md files (discovering-identity from Phase 4 plus the three new Phase 5 siblings), stale-reference discipline, per-framework facilitator-note substantiveness, trigger-phrase discrimination, and routes.md status and description alignment.

**Code Findings:**

- **M1 (MEDIUM)**: `.frameworks/discovery/routes.md` Workshop-section parenthetical framework lists understated the frameworks each category skill actually scopes. Lines 25, 27, 29 named fewer frameworks than the corresponding SKILL.md frontmatter declared. This affected positioning (two of three frameworks named), audience (vague "and related"), and messaging (vague "and related"). Not a routing impact (trigger phrases were correct) but a prose-description accuracy issue relevant for Phase 6 category-retrospective reading routes.md to enumerate frameworks.

- **M2 (MEDIUM)**: The prescribed appendix-key parity grep pattern in disc-5-* evaluator prompts used a YAML-block anchor `^\s*(key):` that does not match the prose-bullet format actually present in SKILL.md files (`` - `key` — description``). This produced silent empty grep output, indistinguishable from successful parity confirmation. Three Phase 5 evaluators independently adapted the pattern; the three-layered defence held but the template pattern risk remained.

- **L1 (LOW)**: Evaluator prompts specified "nine H2 headings" when the canonical count is eight. All three evaluators cross-checked against discovery-identity and resolved the discrepancy; no false finding landed but it added reasoning overhead per task.

- **L2 (LOW)**: Stale-reference grep patterns collided structurally with required cross-recruitment mandates — framework names legitimately appearing in cross-recruitment sentences were flagged as potential leaks. The guardrail caught disc-5-3 iteration 1's genuine Philosophy-section line-18 bleed but produced noise for legitimate references in disc-5-2 and disc-5-3.

**Priority 1 checks all passed:** Cross-source schema parity held across all four siblings — all five appendix keys identical, entry shapes verbatim-consistent, enum values matched, re-entry-markers shape identical, skip-log shape identical, multi-framework one-file-per-framework rule consistent, zero underscore-form drift.

**Lesson Recommendations:**

- Promote `cross-source-schema-parity` from weight 2 to weight 3 — Phase 5 is the second validation round. The lesson was applied implicitly across three sibling-replication tasks (disc-5-1 positioning, disc-5-2 audience, disc-5-3 messaging); the canonical-source pin sentence in each new sibling's Element 4 is the code evidence. The three-layered defence (prompt directive + static canonical context + evaluator grep) held end-to-end with zero schema drift.

**Template Catalogue Recommendations:**

Five recommendations flagged:
1. Replace `^\s*(key):` YAML-block pattern with prose-bullet unanchored pattern in evaluator prompts.
2. Update "nine H2 headings" to "eight H2 headings" with enumeration.
3. Narrow stale-reference grep (approach b) to only sibling-category framework ids that should not appear.
4. Add note to `generator/session-skill.md` that third-and-later siblings may skip pattern-source reads (`create-spec`, `pause`).
5. Add parenthetical framework-list alignment check to routes.md-update evaluator.

## Human Decision

The human approved all code findings for remediation (M1, M2, L1, L2), approved the lesson weight promotion for `cross-source-schema-parity`, and approved all five template-catalogue recommendations. Instruction: apply all code fixes and all template-catalogue changes, use consolidation where fixes overlap (e.g., M2/T-rec-1, L1/T-rec-2, L2/T-rec-3 are the same underlying grep pattern changes).

## Remediation Applied

The review-fix wave addressed all findings in scope. All fixes landed cleanly without requiring rework or re-review.

**Code Findings Fixed:**

- **M1**: `.frameworks/discovery/routes.md` lines 25, 27, 29 updated to enumerate all three frameworks per category, paralleling the existing discovery-identity pattern. Line 25 (positioning): "(April Dunford positioning, three-word brief, jobs-to-be-done)". Line 27 (audience): "(ideal client, empathy map, customer-experience journey)". Line 29 (messaging): "(StoryBrand, value proposition, three-word brief voice)".

- **M2/T-rec-1**: Replaced `^\s*(key):` YAML-block anchor with prose-bullet unanchored pattern `` `(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)` `` in disc-5-1, disc-5-2, disc-5-3 evaluator prompts (Phase Q, multiple grep invocations each). Also updated `disc-5-review/review/prompt.md` Priority 1 check. Added guardrail sentence: "Silent empty output is a pattern mismatch, not parity confirmation."

- **L1/T-rec-2**: Updated Phase S step in disc-5-1, disc-5-2, disc-5-3 evaluator prompts from "nine H2 headings" to "exactly eight H2 headings in the canonical order" and enumerated them: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / The Four-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do.

- **L2/T-rec-3**: Narrowed stale-reference grep per approach (b). disc-5-1 (positioning): removed `identity` bareword from pattern. disc-5-2 (audience): narrowed to `ikigai|dharma|golden-circle|archetypes`, added explanatory prose exempting positioning frameworks from the zero-hits expectation. disc-5-3 (messaging): narrowed same way, exempting both positioning and audience frameworks.

**Lesson Changes:**

- **L-rec-1**: Promoted `cross-source-schema-parity` from weight 2 to weight 3 in `.context/praxis/lessons/index.yaml`. Updated the lesson detail file's Validation paragraph to document Phase 5 as the second round of validating evidence, naming the three sibling-replication tasks and noting the three-layered defence held across all three with zero schema drift. Candidate for weight 4 after Phase 6 is noted as forward-looking claim.

**Template Catalogue Changes:**

- **T-rec-4**: Added paragraph to `.context/praxis/templates/generator/session-skill.md` noting that third-and-later sibling tasks may optionally skip the praxis pattern-source reads (`create-spec`, `pause`) because the canonical first-authored sibling absorbs them. Cited Phase 5 validation evidence (disc-5-2 and disc-5-3 skipped without loss).

- **T-rec-5**: Added new Phase Q sub-step (step 4) to `.context/praxis/specs/discovery-framework/tasks/disc-5-4/evaluator/prompt.md` checking parenthetical framework-list alignment against SKILL.md frontmatter. Renumbered subsequent steps.

- **Composition-diagram sync**: Updated `.context/praxis/templates/composition-diagram.md` session-skill entry to mirror the T-rec-4 note about optional pattern-source reads for later siblings.

**Validation Post-Fix:**

- Prose-bullet appendix-key parity grep returns five keys once per file, identical across all four siblings: `lenses-touched`, `questions-deployed`, `re-entry-markers`, `session-retrospective-notes`, `skipped-frameworks`. PASS.
- Underscore-form divergent-key grep returns zero hits. PASS.
- Portability grep returns zero hits against `.frameworks/discovery/routes/` (legitimate framework-source citations outside Phase 5 scope). PASS.

**Files Modified:**

1. `.frameworks/discovery/routes.md` — three parenthetical framework-list updates (lines 25, 27, 29).
2. `.context/praxis/lessons/index.yaml` — weight bump for `cross-source-schema-parity`.
3. `.context/praxis/lessons/cross-source-schema-parity.md` — Validation paragraph rewritten.
4. `.context/praxis/specs/discovery-framework/tasks/disc-5-1/evaluator/prompt.md` — Phase S H2 count, Phase Q prose-bullet grep, Phase Q narrowed stale-reference grep.
5. `.context/praxis/specs/discovery-framework/tasks/disc-5-2/evaluator/prompt.md` — same three changes scoped to audience.
6. `.context/praxis/specs/discovery-framework/tasks/disc-5-3/evaluator/prompt.md` — same three changes scoped to messaging.
7. `.context/praxis/specs/discovery-framework/tasks/disc-5-4/evaluator/prompt.md` — new parenthetical framework-list alignment check, scope claim updated.
8. `.context/praxis/specs/discovery-framework/tasks/disc-5-review/review/prompt.md` — Priority 1 prose-bullet grep replacement.
9. `.context/praxis/templates/generator/session-skill.md` — third-and-later-sibling optional-pattern-source-read note.
10. `.context/praxis/templates/composition-diagram.md` — sync with session-skill.md update.

**Not Modified:**

The three Phase 5 SKILL.md files (discovery-positioning, discovery-audience, discovery-messaging) and discovery-identity remain canonical — no code finding was filed against them. The remediation touched only documentation accuracy and template-catalogue patterns.

## Lessons Applied

The review-fix step cited the following lesson as applied during remediation:

- `cross-source-schema-parity` — The three-layered defence pattern (prompt directive + static canonical context + evaluator grep) was reinforced across the three sibling-replication tasks. The review's promotion of this lesson from weight 2 to weight 3 reflects the strength of validation evidence.

## Phase Boundary

This is the last task in Phase 5. With this task passing:

- `current_phase` advances to 6
- `next_task` advances to disc-6-1 (Author category-retrospective SKILL.md — the evolution loop)

Phase 5's replication-debt risk has been contained via the three-layered defence; Phase 6 will read the four SKILL.md files knowing their schemas are verbatim-consistent.

## Validations

**Code testing**: N/A — Phase 5 is markdown-only; no tests configured.
**Type-check**: N/A — markdown-only.
**Lint**: N/A — markdown-only.
**Build**: N/A — markdown-only.

Post-fix grep validation (per Priority 1 checks): All pass.

## Decisions Made

**Review Verdict to REQUEST_CHANGES:** The four M/L findings were real (appendix-key grep pattern mismatch validated by three independent evaluator workarounds; H2 count spec drift persisted across three evaluators; stale-reference-vs-cross-recruitment tension was documented in each process-reflection). None blocked the phase — they were all template-catalogue refinements or documentation accuracy. Recommending remediation was the right call to prevent the same friction points recurring in Phase 6 (category-retrospective will inherit the same evaluator prompt patterns and the same stale-reference guardrail).

**Lesson Weight Promotion:** The implicit application of `cross-source-schema-parity` across three sibling tasks with zero schema drift earned promotion from weight 2 to weight 3. Phase 5 is strong enough evidence to formalise the lesson as a primary discipline; Phase 6 validation will be the third round of evidence and a candidate for further promotion.

**Approach (b) for Stale-Reference Grep:** Narrowing the pattern to only sibling-category framework ids (rather than documenting an exemption list per category) reduces noise more aggressively and keeps the guardrail focused on the failure mode it was designed to catch — accidental copy-paste of canonical sibling content.

## Issues Encountered and Fixed

None. The review-fix wave addressed all findings cleanly. The code (three SKILL.md files, routes.md) required zero remediation — all findings were in prose descriptions and evaluator prompts. The Validation post-fix greps passed without issue.

## Learnings

**Pattern strength:** The three-layered defence against replication-debt (prompt directive naming canonical source + static context files quoting the canonical sibling verbatim + evaluator confirmatory grep) is validated across three independent mechanical-substitution tasks with zero schema drift.

**Template-catalogue coupling:** The disc-5-* evaluator prompts serve dual roles: they are task-specific guidance documents and they are the record of prescriptions for future sibling-replication tasks (Phase 6 category-retrospective will inherit the same shapes and patterns). Fixes to those prompts function as both code remediation and template-catalogue updates simultaneously.

**Signal-to-noise in guardrails:** The stale-reference-vs-cross-recruitment tension is real but manageable when the evaluator prompt explicitly names the exemption list. Narrowing the pattern is preferable to documenting exceptions when the set of exemptions is predictable (sibling-category framework ids).

## Next Action

Phase 5 is now complete. The spec is ready to advance to Phase 6: Author category-retrospective SKILL.md (evolution loop). The four sibling SKILL.md files provide the stable schema foundation; disc-6-1 will read the four schemas to plan the retrospective evolution loop.
