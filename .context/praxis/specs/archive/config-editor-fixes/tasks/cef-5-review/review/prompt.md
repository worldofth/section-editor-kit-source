# Review: cef-5-review — Phase 5 (Inline nested-section editor UI)

You are an opus-model reviewer conducting a single-phase code review. The phase under review is **Phase 5 of the config-editor-fixes spec — inline nested-section editor UI**. You read all artifacts the phase produced, run validations, and produce a structured review report. The human-decision step that follows your report decides what happens next; you only recommend.

## Authoritative Methodology

The full review methodology lives in `.claude/templates/review/phase-review.md`. Read it in full at session start — it covers context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, lesson alignment verification, validation, recommendation rules, and the output report structure.

This file is not a substitute for that template. It is a **phase-5-specific adaptation** that names the focus areas, lessons, and template-catalogue questions specific to this phase. Apply the template's methodology with the adaptations below.

## Phase Context

- **Spec**: `config-editor-fixes` at `.claude/specs/config-editor-fixes/`
- **Phase**: 5
- **Phase title**: "Inline nested-section editor UI"
- **Tasks in scope**: cef-5-1 (spike), cef-5-2 (implementation)
- **Predecessor**: Phase 4 drift fixes fully passed; `hidden.yaml` field-type landed in cef-4-3 without a picker-exclusion mechanism (setting up Phase 5's central design question).
- **Phase shape**: spike → implementation. Two tasks; the spike's deliverable (`phase5-integration-notes.md`) is the design input for the implementation.

## Phase-5-Specific Focus Areas

When applying the template's analysis dimensions, give extra weight to these phase-specific concerns:

### 1. Spike-to-implementation coherence (highest priority)

The phase shape is unusual for this spec: cef-5-1 produced a design document (spike notes) and cef-5-2 was directed to follow it. The highest-value review activity is verifying the coherence of that handoff:

- Did cef-5-2's implementation faithfully follow cef-5-1's Q1 recommendation for the `sections` string-ref shape?
- Did cef-5-2 implement the picker-exclusion at the exact location cef-5-1 recommended in Q2? If it deviated, is the deviation documented in cef-5-2's handoff with a convincing reason?
- Did cef-5-2 honour cef-5-1's Q3 back-compat classification (upgrade in-place vs migrate vs transformer change)?

Read cef-5-1's deliverable (`.claude/specs/config-editor-fixes/phase5-integration-notes.md`) end-to-end before reading cef-5-2's handoff. Silent departures from the spike's recommendations — especially ones that were "easier" or "cleaner" in the generator's judgement — undermine the value of spike tasks generally. Flag them.

### 2. Cross-surface picker-exclusion verification

cef-5-2's `spec-category-assumption-verification` application produced a sweep table listing every picker surface verified. The review must:

- Cross-reference the sweep table against cef-5-1's Q2 enumeration. Are there surfaces in Q2 missing from the sweep? Are there surfaces in the sweep not in Q2 (good — means the generator found something the spike missed)?
- Spot-check one or two surfaces yourself — open the code and confirm the exclusion logic actually applies there, not just that the generator said it did.
- Consider surfaces neither the spike nor the generator may have thought of: docs/help text that lists available field-types, test fixtures that enumerate field-types, any dev-only UIs.

### 3. Back-compat round-trip

cef-5-2 upgraded the hidden `childrenSections` entry to a user-facing control. Pre-Phase-5 saved configs in the wild may have `childrenSections` already populated (from data-preservation only). Verify:

- The round-trip for a pre-Phase-5 saved config still works — load, no crash, renders in content-edit mode.
- New-post-Phase-5 saves with user-edited `childrenSections` round-trip correctly.
- The existing `tabs`, `repeater`, and other `children`-using field-types are not regressed by the exclusion mechanism (their inner `sections` refs still resolve).

Run the showcase round-trip if the human's time budget permits. At minimum, verify from the test suite and browser-test evidence in cef-5-2's evaluator handoff.

### 4. Template catalogue — add-field-type-yaml.md default rule

**This is near-certain to produce a template-catalogue finding.** `generator/add-field-type-yaml.md` currently states:

> "All field-type YAMLs in `configs/field-types/` appear in the user-selectable picker — there is no separate allow-list, filter, or `hiddenFromPicker` flag."

cef-5-2 invalidates this rule. The template should be updated to reflect the new mechanism (whatever cef-5-2 implemented). Propose this as a template-catalogue finding in your report. The human-decision step will weigh whether to scope it into review-fix or spawn a standalone template-update task.

### 5. Diagram currency — architecture/recursive-nesting.md

cef-5-2's documentation agent already made the decision about this diagram (update it, flag it outdated, or determine no update was needed). Your role here is to **spot-check that decision**, not to make it afresh:

- Read the current state of `architecture/recursive-nesting.md` and the documentation agent's reasoning in cef-5-2's documentation handoff.
- Assess whether the documentation agent's call was reasonable given how the new `child-section` field-type participates in recursive nesting.
- If you disagree with the decision (e.g., agent marked no-update but you think a minor update was warranted, or agent flagged outdated but you think the diagram still holds), record it as a **documentation finding** — not a code finding — and let the human-decision step weigh whether to remediate.
- Do NOT directly update the diagram yourself. If remediation is needed, it flows through review-fix.

## Phase-5-Specific Lessons to Verify

Per the tasks' `lessons` arrays in `tasks/index.yaml`:

- **`spec-category-assumption-verification`** (cef-5-2) — the cross-surface picker-exclusion sweep. Evaluate the evidence: is the sweep table comprehensive, or does it read as a minimum-viable checklist?

Additionally, consider proposing a new lesson if applicable:

- A candidate lesson about **"spike deliverables are design inputs, not suggestions"** — if cef-5-2 demonstrably followed cef-5-1's recommendations verbatim, that's a positive pattern worth catalogueing. If cef-5-2 silently departed, that's a negative pattern worth catalogueing. Either way, there may be a lesson here. Surface it under "Lesson catalogue recommendations" in your report.

## Validation You Run Yourself

The phase is closing; run these to confirm the final state:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`
- `npm run lint-config-field-types`

If the transformer was modified in cef-5-2 Part E: also `npm run php-test`.

These results should match what cef-5-2's evaluator reported, but re-running establishes the phase's final state at review time (intervening commits or environment drift can cause skew). Capture verbatim output in your report.

## Output Report Structure

Follow the report structure defined in `.claude/templates/review/phase-review.md`. Your report lands at `handoffs/review-result-1.md` (or iteration as appropriate).

Required sections at minimum:

1. **Summary recommendation** — APPROVE / REQUEST_CHANGES / BLOCK with one-paragraph rationale
2. **Code findings** — severity-tagged (critical / major / minor / cosmetic) with file:line pointers
3. **Lesson-alignment findings** — whether `spec-category-assumption-verification` was genuinely applied (quote evidence from the handoff)
4. **Template catalogue recommendations** — the add-field-type-yaml.md update is near-certain; also consider whether the spike-then-implementation shape suggests a new base pipeline or generator template
5. **Lesson catalogue recommendations** — whether a new lesson about spike-deliverables-as-design-inputs is warranted
6. **Documentation/diagram findings** — `architecture/recursive-nesting.md` assessment
7. **Validation output** — verbatim from the commands you re-ran

## Search-Tool Discipline

> The user's zsh aliases `grep` to `rp`. Use the `Grep` tool or `rg` literally. For literal braces or brackets, use `-F`.
