## Session 21 - 2026-04-24T16:45:00Z DEVIATION SESSION

### Task: disc-6-1 - Author category-retrospective SKILL.md (evolution loop)
**Status**: passed
**Complexity**: 4hr (actual: 2 iterations, 2hr generation + validation loop)

### What was done

The task ran through two iterations:

1. **Iteration 1 (Generator)** — Authored `.frameworks/discovery/routes/category-retrospective/SKILL.md`, the first Phase 6 evolution-loop skill. The route composes three praxis pattern sources (`pause`'s accumulated-state-read, `compact-lessons`'s corpus-mutation-under-human-gate discipline, and `create-spec`'s phase-gating language), reads Element 4 of the four discovery session skills plus init's Files 2, 3, 6–8 as cross-source schema anchors. Delivered file includes nine H2 sections: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Retrospective Flow, The Three-Element Contract (with three H3 subsections), Per-Category Facilitator Notes, Boundaries, What This Route Does NOT Do, and History-Field Mandate.

2. **Iteration 1 (Evaluator)** — Structural verification detected a HIGH finding (F-1): the file had nine H2 headings instead of the required eight. The extra H2 (`## History-Field Mandate` at line 224) contained per-mutation-type history entry templates that violated the canonical eight-section spec. Verdict: `iterate`. Two LOW findings on handoff precision (F-2: line-number imprecision in write-path citation; F-3: missed "Deviations" flag).

3. **Iteration 2 (Generator)** — Applied the evaluator's fix: removed the standalone `## History-Field Mandate` H2 section (lines 224–264), folded its five per-mutation-type history entry templates (Weight change, New question, Retirement, Merge, Framework-definition adjustment) into Element 2's body (now lines 158–192), and updated two internal cross-references (Phase 3 line 96, Element 2 body) that had pointed to the deleted section.

4. **Iteration 2 (Evaluator)** — Structural and pattern-parity verification confirmed the fix: exactly eight H2 headings in canonical order; no code-block false positives; all cross-references updated without residue; all phases pass. Verdict: `pass`.

Files changed:
- `.frameworks/discovery/routes/category-retrospective/SKILL.md` — new file (deliverable) with per-mutation-type history templates folded into Element 2.

### Deviations from Plan

**Expected approach:**

The task prompt and generator briefing specified a single-pass authoring of the category-retrospective SKILL.md following the session-skill template's nine-section shape, adapted to the retrospective's three-phase runtime. The Acceptance Criteria enumerated a contract with exactly eight H2 structural headings in canonical order. The plan did not anticipate iteration or deviation.

**Reality required:**

The generator's iteration 1 delivered functionally correct content but violated the structural spec by including nine H2 headings. The evaluator's spec-checking phase (Phase S2) detected this drift, and the deviation pattern — extra H2, loss of canonical section ordering — triggered the `iterate` verdict. The fix required removing a standalone H2, reorganizing content (folding per-mutation templates into Element 2), and correcting cross-references. Iteration 2 reapplied the fix and passed all checks.

**Why the deviation:**

1. **Iteration 1 generator error**: The generator believed the nine sections (including the History-Field Mandate) were justified by "dedicated section...enumerating the history-entry shape per mutation type." The Acceptance Reasoning in generator-result-1.md treated the ninth H2 as a feature rather than recognizing it as a structural deviation from the eight-H2 spec.

2. **Handoff quality gap**: The generator's "Deviations: None" claim in iteration 1 was inaccurate — the extra H2 was a deviation. The generator did not flag this structural risk before submission to the evaluator.

3. **Spec interpretation**: The specification required "exactly eight H2 headings" in the canonical eight-section shape. The generator interpreted the history-entry template content as meriting its own H2 section. This interpretation was well-intentioned (documentational clarity) but violated the spec's structural constraint.

**What assumption was wrong:**

- The generator assumed that documentational clarity and content completeness justified a ninth H2 section when the spec explicitly required eight canonical sections.
- The generator's Acceptance Reasoning enumerated the history-entry mandate across three sites (Phase 3, Element 2, Boundaries) but did not realize that this three-site coverage made a ninth dedicated H2 redundant and structurally non-compliant.
- The assumption that "if it's documented in three places, the ninth summary section adds value" conflicted with the actual constraint: the canonical eight H2s must be the only structural top-level sections.

**What this teaches us:**

1. **Structural specs are binding**: When a spec calls for "exactly N sections in canonical order," that count is load-bearing. Additions that violate the count (even when well-intended) are deviations, not enhancements.

2. **Handoff self-awareness**: The generator's iteration 1 handoff treated the extra H2 as a feature and reported "Deviations: None" without questioning whether the nine-H2 structure matched the eight-H2 spec. This is a handoff-quality failure — the evaluator had to catch what the generator should have self-flagged.

3. **Two-pass evaluation catches structural drift**: The evaluator's Phase S (Structural Verification) specifically checks H2 counts via grep and detects deviations from the canonical count. This phase worked as designed and caught the drift.

4. **Content folding is a clean fix**: When per-mutation-type templates needed to move from a standalone H2 to inline in Element 2, the fold operation was straightforward: Element 2's closing paragraph became Element 2's full closing section with the templates embedded. Cross-references updated cleanly. No content was lost.

**Impact on remaining tasks:**

- **disc-6-2** (review-questions SKILL.md) — Not affected. This task has its own prompt and spec.
- **disc-6-review** — Not affected. It reviews disc-6-1 and disc-6-2 as completed deliverables.
- **Phase 6 planning** — The deviation pattern (extra H2) was a first-of-kind skill authoring issue. The fixed category-retrospective SKILL.md now provides a canonical template for understanding the eight-H2 structure. Future evolution-loop skills in Phase 6+ should not repeat this pattern.

The spec itself does not require updating — the canonical eight-section shape remains correct and applicable to future retrospective-like routes.

### Disposition Shifts

**Reinforced patterns:**

- **Two-pass acceptance audit (weight 2)**: Pass 1 (generator's Acceptance Reasoning) did not self-flag the ninth H2 as a deviation — it enumerated coverage and content correctness without structural validation. Pass 2 (evaluator's independent verification) caught the violation. This reinforces that generator handoffs require self-questioning on structural constraints, not just substantive coverage.
- **Spec-to-implementation delta checking**: The evaluator's grep-based structural verification (Phase S) is an effective catch for deviations. The pattern `rg -n "^## "` directly revealed the nine-vs-eight mismatch.
- **Handoff honesty matters**: The generator's "Deviations: None" claim in iteration 1 was false. Iteration 2's handoff correctly acknowledged that iteration 1 "deviated from the structural spec's eight-H2 requirement." This honest reframing in iteration 2 is the correct disposition.

**Challenged patterns:**

- **Content completeness ≠ spec compliance**: The generator's iteration 1 assumed that documenting the history-entry mandate thoroughly (across Phase 3, Element 2, and a dedicated H2) was an enhancement over the planned structure. This assumption was wrong — the spec's eight-H2 constraint takes precedence over added clarity. The lesson: when a spec locks a structural dimension (section count, phase count, mandatory headings), additions that violate that lock are non-compliant, even if well-motivated.

**New patterns emerged:**

- **Iteration as part of spec-locked work**: Even in spec-locked first-of-kind skills, iteration can be necessary when the generator's interpretation of spec constraints diverges from the evaluator's structural checks. This is not a planning failure — it's how specification becomes implementation reality. The pattern is: spec defines constraint → generator interprets it → evaluator verifies it → iterations resolve any divergence.
- **Fold operations preserve content**: When a standalone section needs to be folded into a parent section (e.g., History-Field Mandate → Element 2's body), the operation is content-preserving and clean. The fold did not lose any template information; it just reorganized where the templates live structurally. This is a viable fix pattern for structural overshoots.

### Validations

The evaluator ran the following verification phases:

- **Phase S (Structural Verification)** — Iteration 1 FAIL on S2 (H2 count). Iteration 2 PASS on all S phases (S1 file existence, S2 H2 count, S3 H3 count, S4 git status).
- **Phase P (Pattern-Parity)** — Both iterations PASS (phase gate count, frontmatter parity, heading conventions).
- **Phase Po (Portability Grep)** — Both iterations PASS (zero hits on project-specific terms).
- **Phase Q (Qualitative Review)** — Both iterations PASS (internal coherence, trigger-phrase discrimination, cross-source schema parity, human-approval gate, write-scope, tension-holding, history-field mandate, per-category facilitator notes).
- **Phase A (Two-Pass Acceptance Audit)** — Iteration 1 FAIL on Pass 1 substantiveness (handoff failed to flag F-1 as a deviation). Iteration 2 PASS on both Pass 1 and Pass 2 (handoff corrected F-2 and F-3 citation precision, acknowledged iteration 1's false "Deviations: None" claim).

### Lessons Applied

- `acceptance-criteria` (weight 4) — The task's acceptance-criteria enumeration (eight H2 headings in canonical order) was the load-bearing specification. The evaluator's Phase S2 check operationalized this criterion via grep, making the structural constraint testable and verifiable. The generator's iteration 1 treated acceptance criteria as "ensure all elements are present" rather than "verify the exact structural count." Lesson reinforced: acceptance criteria are specifications, not guidelines.

- `two-pass-acceptance-audit` (weight 2) — Iteration 1's Acceptance Reasoning enumerated coverage and content substantiveness (Pass 1) but did not self-flag the nine-vs-eight structural mismatch (Pass 2). The evaluator's independent verification caught it. Lesson: the generator's Pass 1 handoff should include self-checks against numerical constraints (section count, phase count, etc.), not just content enumeration. Iteration 2's handoff corrected this by acknowledging the iteration 1 structural deviation in the Deviations section.

- `conversational-vs-autonomous` (weight 1, prescribed but not applied) — This lesson addresses human-decision gates in autonomous execution. The task does not involve conversational pauses or user-approval gates in the *generation* phase (those gates are documented *inside* the SKILL.md for *runtime* use). The lesson is present in the task's prescribed list but did not directly influence how the deviation was resolved. It remains relevant as context for understanding the SKILL.md's design (it implements conversational discipline at runtime).

### Next action

- The disc-6-1 task is now complete and passed. The category-retrospective SKILL.md is ready for use.
- Next pending task is disc-6-2 (Author review-questions SKILL.md), which depends on disc-6-1 being passed. No phase boundary crossed (Phase 6 is mid-phase; next review is disc-6-review).
- No spec updates required. The eight-H2 structure constraint remains valid for future similar routes.

---
