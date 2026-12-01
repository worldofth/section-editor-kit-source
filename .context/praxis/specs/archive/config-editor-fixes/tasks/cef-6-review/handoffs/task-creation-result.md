# Task Creation Result: cef-6-review

## Task Overview

- **ID**: cef-6-review
- **Title**: Phase 6 review — Two-tab field editor UX
- **Phase**: 6 — Two-tab field editor UX
- **Complexity**: 1hr
- **Depends on**: cef-6-1, cef-6-2

cef-6-review is the end-of-phase review for Phase 6, the final implementation phase of the config-editor-fixes spec. Its inputs are the generator and evaluator handoffs from cef-6-1 and cef-6-2, the browser-test screenshots, and the current state of `src/components/fields/FieldRenderer.tsx` plus whichever component(s) landed the Content/Options partition. Its output is a structured review report, a human-decision handoff, an optional review-fix handoff, and a documentation handoff closing out Phase 6 and advancing the spec to `cef-review-full`.

## Template Catalogue Patterns Referenced

- **Review**: `templates/review/phase-review.md`, **adapting**. The template provides the authoritative methodology — context loading, analysis dimensions, task design assessment, severity categories, report structure. Adapted for Phase 6 by naming ten phase-specific focus areas (implicit-grouping discipline, handle accuracy, integration-site placement, lesson alignments for both prescribed lessons, acceptance-criteria two-halves check, adornment nesting UX, fixture isolation in Scenario F, template catalogue assessment, spec closure readiness). The adaptation uses the precedent pattern established in cef-5-review: this file names the phase-specific questions; the template carries the methodology.
- **Human-decision**: `templates/review/human-decision.md`, **adapting**. Three-gate structure preserved (Code findings / Lessons / Templates). Severity calibration tuned to Phase 6's render-layer scope: data-loss and crash risks are genuinely low (no transformer changes), so Critical findings are rare; the primary failure modes are UX regressions and architectural-discipline violations (implicit grouping, premature abstraction). Candidate new lesson proposed under Decision 2: "Implicit grouping beats explicit layout-type fencing".
- **Review-fix**: `templates/review/review-fix.md`, **as-is**. Generic remediation template; no Phase-6-specific adaptation needed. The thin adaptation file names likely remediation scopes (remove special-case branch, fix handle count/spelling, relocate partition, delete utility file, re-run Scenario F with fixture clone, restore any corrupted shipped fixture) but delegates methodology to the template. Lesson and template-catalogue edits handled per the template's standard procedure.
- **Documentation**: `templates/documentation/review.md`, **as-is**. The review variant handles review / human-decision / review-fix handoff inputs natively — validated in cef-5-review. No adaptations needed beyond the thin "use this template and follow it" pointer and phase-specific session notes.

## Validations Rationale

`validations: []` — review tasks have no automated validation. The review step re-runs cef-6-2's mechanical validations (type-check, lint, test, build) as part of the review methodology per the template, but the task's own validations array is empty.

## Prompt Design Choices

The review prompt is optimised around five phase-specific risks:

1. **Implicit-grouping architectural discipline**. The spec's "implicit grouping" is a discipline that is easy to violate quietly — adding a `config.type === 'tabs'` branch "just to be safe" works functionally but undermines the design. The review prompt elevates this to the highest-priority focus area and makes the check concrete: search the partition logic for any layout-type check; no such check is permitted.

2. **Handle-accuracy trap**. The plan text informally mentions "4 common options" but the YAMLs split `showWhen` and use `adornment` singular, making the real count 5. The review prompt names this as a known trap and provides a concrete verification step (`rg '^  handle:' text.yaml`) so the reviewer cross-checks the constant against YAML truth rather than against the plan's informal count.

3. **Integration-site choice**. The plan accepted three outcomes for where the partition lands (ComponentBody only / both / TopLevelFields only). The review prompt requires the reviewer to assess whether the chosen site is the right layer — not inside FieldRenderer (too deep), not in a specific field component (special-case layer), not in App.tsx (too high). This matches the generator prompt's trace-from-App.tsx-downward investigation rule, closing the loop.

4. **Lesson-alignment with concrete evidence**. Both prescribed lessons (portal-container-radix, premature-abstraction) are often applied as "no-op after verification" — a valid application but easy to fake. The review prompt requires concrete evidence: either a named verification step (e.g., "rg for TabsPrimitive.Content in ui/tabs.tsx") or a code path not taken because of the lesson. A handoff that just asserts "applied" without evidence is a finding.

5. **Acceptance-criteria two-halves check**. The spec's acceptance criterion has a positive half (common-options field-types show tabs) and a negative half (tab/tabs/sections show single view). Both must be covered by browser evidence — the negative case is the regression canary for implicit grouping. A test set that only exercises the positive half is a finding.

The human-decision prompt mirrors the review prompt's structure: Decision 1's severity calibration names the specific failure modes Phase 6 might produce (architectural-discipline violations, handle accuracy, integration-site mislocation, premature abstraction, fixture corruption recurrence); Decision 2 names the prescribed lessons explicitly and the candidate new lesson; Decision 3 names the likely outcome ("no catalogue change needed" is most likely). This gives the orchestrator concrete text to present to the human inline and captures the decision context so review-fix (if triggered) has clear scoping.

The review-fix prompt is thin — it points at the authoritative template, names five likely remediation scopes specific to Phase 6, and reminds the sub-agent to honour the scoping captured in the human-decision handoff rather than re-asking.

The documentation prompt follows the cef-5-review precedent: name the context fields the review-variant template expects, give Phase-6-specific session notes, provide a commit-message skeleton.

Context files: none. The review step reads all cef-6-1 and cef-6-2 handoffs via the `handoffs: all` dynamic context, plus progress index entries via `progress: path`, plus the spec and plan via well-known paths. Embedding context copies would duplicate state and risk drift.

## Concerns and Risks

- **Spec closure readiness**: Phase 6 is the final implementation phase. The review must explicitly assess whether the spec is ready to advance to `cef-review-full`. The prompt has a dedicated focus area (§10) for this with a clear binary output ("ready" or "not ready, specify unresolved concerns"). Risk of missing a cross-phase debt from Phase 4 or Phase 5 that didn't surface during those reviews. Mitigation: the phase-review template's "assumption validation log" dimension asks the reviewer to confirm every spec-level assumption status has been updated, which catches stale entries.

- **Phase 5 incident recurrence**: cef-5-2's iteration 3 committed a `content-22.yaml` mutation as part of a round-trip test (per the evaluator template's fixture-isolation section). Phase 6's Scenario F exercises a save round-trip; if the generator or evaluator does not clone or stash before saving, the incident recurs. The evaluator prompt has a clone/stash requirement; the review prompt has §8 explicitly checking for it. Risk is low but non-zero because the check depends on reviewer discipline.

- **Low-weight review**: compared to Phase 5 (which had a spike → implementation handoff with high-value coherence checking), Phase 6 is a two-linear-tasks phase with a well-covered template. The review will likely find minor-to-no issues. A "weakly engaged" review that APPROVEs without deep reading is a risk — the focus areas are structured to force specific evidence rather than summary assertions to mitigate this.

- **Template catalogue unlikely finding**: Phase 6 fits `react-component.md` well. The review prompt states "likely no catalogue change needed" up front, which could invite a shallow assessment. Countered by the prompt's instruction to "state explicitly whether any catalogue change is proposed, or whether react-component.md covered this work without gaps" — requiring a positive statement either way.

- **Lesson proposal judgement**: the candidate "Implicit grouping beats explicit layout-type fencing" lesson is speculative — it depends on whether the generator actually faced and resisted the temptation to add a special-case branch. The review prompt raises it as a candidate but does not require it; Decision 2 explicitly allows REJECT LESSON CHANGES. This keeps the lesson proposal from being a rubber-stamp.
