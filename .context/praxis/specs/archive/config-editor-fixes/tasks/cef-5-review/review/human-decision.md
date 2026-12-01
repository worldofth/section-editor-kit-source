# Human Decision: cef-5-review — Phase 5 (Inline nested-section editor UI)

This step pauses the pipeline for the human. The orchestrator runs in the main conversation thread, presents the review report's findings inline, and walks through three sequential decision points. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-5-review.md` (or `phase-5-re-review.md` on re-review) before presenting. The structure follows the standard three-section format from `.claude/templates/review/phase-review.md`.

---

## Decision 1: Code Findings

Present the review's Code Findings section inline, grouped by severity.

For Phase 5, "code findings" include the new `child-section.yaml`, the `children.yaml` upgrade, the picker-exclusion implementation (PHP or React depending on cef-5-1's choice), the `ChildSectionField` React component, the FIELD_COMPONENTS registry update, and optionally a transformer `child-section` case. Severity calibration:

- **Critical** — security issue, data-loss risk introduced by the upgrade of `childrenSections` from hidden to user-facing, crash, a regression that breaks Phase 4's drift fixes or the `hidden.yaml` field-type
- **High** — the picker exclusion fails on a surface (users can pick `child-section` somewhere), type-safety violation in `ChildSectionField`, the `childrenSections` round-trip breaks for pre-Phase-5 saved data
- **Medium** — the implementation departed from cef-5-1's recommendation without adequate justification, pattern inconsistency with existing field-type components, sweep-table holes that did not cause a failure but reduce confidence, missing edge case in recursive-nesting
- **Low** — style preferences, minor optimisations, documentation improvements

Present:

- **Critical** — [list verbatim, or "None"]
- **High** — [list verbatim, or "None"]
- **Medium** — [list verbatim, or "None"]
- **Low** — [list verbatim, or "None"]

### Options

**APPROVE** — Both Phase 5 tasks accepted as-is. Phase 5 passes.

Use when:
- No critical or high findings exist
- cef-5-2 faithfully implemented cef-5-1's recommendations (or deviated with sound reasons)
- Cross-surface picker exclusion holds in evidence
- The `childrenSections` round-trip works for both pre-Phase-5 and new data

**REQUEST_CHANGES** — Issues need fixing. Review-fix runs to remediate.

Use when:
- A picker surface was missed (users can pick `child-section` somewhere in the UI)
- The implementation silently departed from the spike's recommendation and the departure introduces a design concern
- The `childrenSections` upgrade broke pre-Phase-5 round-trip
- The ChildSectionField component was implemented without following the FIELD_COMPONENTS registry pattern (e.g., added a switch/case branch instead)

Note: "Fix all" means every severity. Cross-surface exclusion holes are particularly worth fixing — they are silent user-facing bugs.

**BLOCK** — Critical issue forces a stop. cef-5-2 (or, rarely, cef-5-1) is marked `failed`.

Use when:
- cef-5-1's spike recommendation proves architecturally infeasible and a different approach is needed (rare but possible)
- cef-5-2 introduced a security issue or data-loss risk in the `childrenSections` upgrade
- A Phase 5 change regressed a Phase 4 fix (e.g., broke `hidden.yaml`'s invisibility contract)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optional rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and M2; skip L1")
- `BLOCK` — with explanation

---

## Decision 2: Lessons

Present the review's Lesson Alignment Findings + Lesson Catalogue Recommendations.

For Phase 5, the prescribed lesson to verify is `spec-category-assumption-verification` (cef-5-2's cross-surface picker-exclusion sweep). The review should have assessed whether cef-5-2's sweep table was comprehensive or minimum-viable.

Candidate new lesson: **"Spike deliverables are design inputs, not suggestions"** — whether cef-5-2 faithfully followed cef-5-1 or silently departed is signal either way. If the review recommends a new lesson or a weight change, present the proposed change.

### Options

**APPROVE LESSON CHANGES** — All lesson catalogue changes the review recommended are accepted.

**APPROVE SOME** — Cherry-pick: "accept the new `spike-deliverables-as-design-inputs` lesson; skip the weight change on `spec-category-assumption-verification`."

**REJECT LESSON CHANGES** — No catalogue changes made. The prescribed lesson's evidence is accepted as-is even if thin.

### Response Format (Decision 2)

Reply with one of:
- `APPROVE LESSON CHANGES` — optional rationale
- `APPROVE SOME: [list]` — specify which changes
- `REJECT LESSON CHANGES` — with rationale

---

## Decision 3: Template Catalogue

Present the review's Template Catalogue Recommendations.

**Highly likely finding**: `generator/add-field-type-yaml.md` needs an update. That template currently states "all YAMLs in `configs/field-types/` appear in the picker — there is no allow-list, filter, or `hiddenFromPicker` flag." cef-5-2 invalidates this. The template should reflect the new exclusion mechanism.

Also consider:
- Whether the phase's spike → implementation shape suggests a new base pipeline template (`templates/base/spike-then-implement.yaml`) or a generator template variant.
- Whether any existing template needs a note about coordinating with spike deliverables.

### Options

**APPROVE ALL TEMPLATE CHANGES** — All recommended catalogue changes are accepted. Review-fix applies them (if scoped into REQUEST_CHANGES) or the human spawns a standalone template-update task.

**APPROVE SOME** — Cherry-pick.

**DEFER** — Template updates are important but not blocking Phase 5. Capture them as separate work, not as review-fix scope.

**REJECT** — No template catalogue changes.

### Response Format (Decision 3)

Reply with one of:
- `APPROVE ALL TEMPLATE CHANGES` — review-fix scope confirmed
- `APPROVE SOME: [list]` — specify
- `DEFER` — with note about where to capture the deferred work
- `REJECT` — with rationale

---

## Orchestrator Flow After All Three Decisions

- If Decision 1 is APPROVE and Decisions 2 and 3 are REJECT/DEFER (no review-fix scope): skip the review-fix step; proceed directly to documentation.
- If Decision 1 is APPROVE but Decisions 2 or 3 have approved changes: run review-fix scoped to just the lesson/template changes.
- If Decision 1 is REQUEST_CHANGES: run review-fix with the approved scope from all three decisions.
- If Decision 1 is BLOCK: mark the relevant task as `failed` and do NOT run review-fix. Documentation still runs to record the BLOCK.

The orchestrator writes the combined decisions to `handoffs/human-decision-result-1.md` (or iteration as appropriate), which the review-fix step reads.
