# Phase 7 Review — inactive-fields-and-migrations

You are reviewing Phase 7 ("Per-change interactive surface (premium)") of the `inactive-fields-and-migrations` spec. The spec directory is `.context/praxis/specs/inactive-fields-and-migrations/`.

This prompt adapts `.context/praxis/templates/review/phase-review.md` for Phase 7. Read the source template FIRST — it embeds the review methodology, the three-section spine discipline (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations), and the analysis dimensions you must apply. This prompt does NOT re-author those — it names the Phase 7-specific focus areas and the four appendices to layer AFTER Section 3.

## The Three-Section Spine — Non-Negotiable

Section 1 (Code Findings), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations) MUST appear in your output report in that order with their canonical headings. Each is equally prominent — do not subordinate any to the others. Phase 7-specific concerns layer as APPENDICES under a `## Phase 7-Specific Analyses` header that follows Section 3 and precedes the final `## Recommendation`. They are NOT a fourth top-level section competing with the spine. See `templates/review/phase-review.md` "The Three-Section Spine — Non-Negotiable" and "Phase-Specific Adaptation" sections for the canonical framing.

If Section 2 has no recommendations, the section still appears with "No new lessons recommended" + rationale. Same for Section 3. Empty subsections keep their headings.

## Context Loading Procedure

Follow the procedure in `templates/review/phase-review.md`. Phase 7-specific anchors:

1. **Task index**: Read `tasks/index.yaml`. Phase 7 tasks: `ifm-7-1`, `ifm-7-2`, `ifm-7-review` (self). Note `lessons` arrays, `deviations` arrays, `requires_human_review` for each, and `meta.deviation_tracking` state.

2. **Progress sessions**: Read `progress/index.yaml` and filter for `task_id` in `[ifm-7-1, ifm-7-2]`. Read every matching session `.md` file.

3. **Task-creation handoffs**: Read `tasks/ifm-7-1/handoffs/task-creation-result.md` and `tasks/ifm-7-2/handoffs/task-creation-result.md`. These capture the task-author's intent — compare against actual execution.

4. **Previous review check**: Glob for `reviews/phase-7-review.md` and `reviews/phase-7-re-review.md`. If a previous report exists, this is a re-review — scope the diff to remediation commits only.

5. **Git history**: `git log --oneline` for Phase 7's commits. Identify the phase's start (the commit that landed ifm-6-review's closure) and end (the last commit before the review dispatch).

6. **Git diff**: `git diff <phase-start>..HEAD` for the full Phase 7 changeset. For re-reviews, scope to review-fix commits.

7. **Lessons**: Read `lessons/index.yaml`; read detail files for any lesson cited in Phase 7 tasks' `lessons` arrays. The Phase 7 prescribed set is:
   - ifm-7-1: `playwright-spec-multi-layer-assertion-shape`, `regression-net-layer-2-surfaces-real-production-bugs`, `bundle-rebuild-precondition-for-typescript-regressions`
   - ifm-7-2: `bundle-rebuild-precondition-for-typescript-regressions`

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Phase 7 implementation tasks' folder content** — for each implementation task (ifm-7-1 + ifm-7-2):
   - `tasks/<task-id>/index.yaml`, `tasks/<task-id>/manifest.yaml` (template-evolution analysis)
   - `tasks/<task-id>/generator/prompt.md` + static context files (task-design assessment)
   - `tasks/<task-id>/evaluator/prompt.md` (validation-correctness assessment)
   - `tasks/<task-id>/documentation/prompt.md` (documentation-format assessment)
   - `tasks/<task-id>/handoffs/generator-result-*.md`, `evaluator-result-*.md`, `documentation-result-*.md` (execution outcomes)
   - `tasks/<task-id>/handoffs/process-reflection-*.md` (process observations)

10. **Spec.md Assumption Validation Log** (Phase 7 closes A5 — the documentation step for ifm-7-2 may have already updated it; verify against your independent assessment).

## Phase 7 Focus Areas

The standard review-template dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log, task design assessment, process observations, template evolution analysis, lesson alignment verification, validation results) all apply. Additional Phase 7-specific concerns to surface within the existing dimensions:

### Section 1 — Code Findings emphasis

These are pure code-quality concerns; appendix-shaped verifications (refactors-replace cleanup, portal-container threading, multi-layer assertion discipline, A5 closure) live in their own appendix sections below — findings from those appendices feed BACK into Section 1 as numbered findings (C/H/M/L), but the verification procedures are NOT duplicated here.

- **Server-side proposedValues mutation discipline**: ifm-7-2's `RestController::buildPendingChange` extension computes `proposedValues` by applying the rule's transform without writing. The computation must operate on a deep COPY of the section's values; mutation that leaks back into the source `_wce_data` is silent data corruption — Critical finding. Look for explicit copy invariants in the diff; absence is suspicious even if not provably broken.

- **Iframe rendering security**: ifm-7-2's dialog renders fragment HTML in an iframe (via srcdoc / document.write / blob URL — generator's choice). The fragment HTML comes from a trusted endpoint (auth: nonce + edit_post cap), so XSS risk is low. But defense-in-depth: confirm the iframe's `sandbox` attribute is set OR the rendering path is appropriately isolated. Missing sandbox + srcdoc with arbitrary HTML is a Medium finding for future-proofing.

- **Best-effort manually-edit type detection**: ifm-7-1's affordance picks an input shape by `typeof currentValue`. Five branches (string, number, boolean, object/array, null/other). Confirm all five are exercised by unit tests; confirm the textarea-JSON fallback for object/array correctly parses on submit and refuses to call the apply endpoint on parse failure. Missing branch coverage is a Medium finding.

- **PendingChange interface mirroring**: if ifm-7-2 extended PendingChange server-side but the React-side TypeScript interface in MassMigrationPage.tsx was NOT updated to add `sectionId`, `templatePath`, `proposedValues`, type-check would fail at the dialog's prop site. Verify both sides are aligned. A divergence (server emits fields the TS interface omits) is a Medium finding even if type-check happens to pass via `unknown` narrowing.

### Section 2 — Lesson Recommendations focus

Phase 7's combined evidence may surface candidate lessons. Strong candidates:

- **`iframe-in-dialog-rendering-strategy`**: if ifm-7-2's iframe rendering choice (srcdoc vs document.write vs blob URL) produced documented tradeoffs the codebase will encounter again (other previews, embed surfaces). Weight 1-2.
- **`pre-pinned-server-side-resolution-for-cross-boundary-fields`**: if ifm-7-2's pre-pinning decision (extending PendingChange server-side rather than computing client-side) proved load-bearing for keeping the React component pure. Generalises to future tasks where data flows across the PHP / React boundary. Weight 2-3.
- **`fragment-endpoint-error-shape-ux`**: the fragment endpoint returns HTTP 200 always, with styled red error divs for missing templates. The dialog's "Preview unavailable" banner discipline (don't appear broken; surface the error message clearly) is reusable. Weight 1-2.
- **Existing lesson weight adjustments**: if Phase 7 reinforced an existing lesson's value or surfaced a gap. Examples: `playwright-spec-multi-layer-assertion-shape` (weight 4) may warrant a Phase 7 reinforcement entry given the contract-shift refresh sub-clause was exercised again; `portal-container-radix` (weight 2) may warrant promotion to weight 3 if Phase 7 surfaced its importance for a new Radix consumer.

If no candidates surface, Section 2 outputs "No new lessons recommended" with rationale — but the section header still appears.

### Section 3 — Template Catalogue Recommendations focus

Phase 7's task-creation may surface template candidates:

- **`generator/iframe-in-dialog.md`**: a generator template for similar dialog-with-iframe tasks (preview surfaces in other admin contexts, embed dialogs, etc.). Justified if ifm-7-2's prompt re-derived the iframe rendering strategy framework without a precedent.
- **`generator/cross-boundary-pre-pin.md`**: a generator template (or composition-diagram entry) for tasks where data flows across the PHP / React boundary, codifying when to pre-pin server-side vs client-side resolution. Justified if the pre-pinning decision in ifm-7-2's prompt is reusable.
- **Modifications to `react-component.md`**: any Phase 7 friction with the existing react-component template (e.g., the "wrapper-component bridging" section didn't apply but "primitive availability check" did — surface the differentiation).
- **Modifications to `evaluator/prompt.md`**: any Phase 7 friction with the existing evaluator template (e.g., the portal-container audit became a first-class qualitative check — codify in the template).

If no candidates surface, Section 3 outputs "No template catalogue recommendations" with rationale — but the section header still appears.

## Phase 7-Specific Analyses (Appendices)

These appendices follow Section 3 and precede the final Recommendation. They are NOT a fourth top-level section. They layer phase-specific verifications that the spine alone does not surface.

### Appendix A — Assumption A5 Closure Verdict

Phase 7 was scoped to validate spec.md's Assumption A5: "Per-change 'manually edit' action is genuinely useful UX." This is the load-bearing closure check for Phase 7.

Walk the combined evidence:

- **ifm-7-1's Manually Edit affordance**: did it land cleanly? Does the Playwright test exercise a meaningful value override (not just a happy-path trivial string)? Does the type detection (string / number / boolean / object / fallback) feel natural in code review? Is the textarea-JSON fallback for object shapes usable?
- **ifm-7-2's Preview popup**: does it integrate cleanly with the four-action row? Does the iframe rendering provide visual feedback the operator can act on? Does the error-fragment branch fail gracefully?
- **Combined coherence**: do the four actions form a usable per-change UX, or do they feel mismatched (different success indicator styles, different error states, different keyboard / focus behaviours)?

Independent reviewer verdict on A5:

- **Confirmed**: implementation lands cleanly, tests exercise meaningful paths, the affordance is "genuinely useful UX" — i.e., a real operator could use it without friction.
- **Refined**: implementation lands, but with documented caveats. State the caveat (e.g., "object/array shapes via textarea-JSON are technically usable but awkward; in practice operators may prefer to manually edit in the post editor for complex shapes"). Refines the assumption with a more specific framing.
- **Invalidated**: implementation lands but testing or code review surfaced that the affordance adds no real value (e.g., every meaningful use case duplicates Accept-then-edit-in-post). Recommend cutting per spec.md's Review Triggers ("Real usage reveals the per-change 'manually edit' action is never used; cut it").
- **Pending**: implementation is correct but A5's question is about real-world usage that hasn't been observed yet. Acceptable verdict if the documentation step for ifm-7-2 also left it Pending.

Cite the documentation step's decision (ifm-7-2 may have updated A5 in spec.md). Validate against your independent assessment. If they disagree, surface as a finding under Section 1 (Medium severity) — the audit trail needs to reconcile.

Verdict shape:
```
A5 verdict: <Confirmed | Refined | Invalidated | Pending>
Documentation step decision: <Confirmed | Refined | Invalidated | Pending | Not Updated>
Reconciliation: <agree | disagree — recommend changing spec.md from X to Y>
Evidence: <list the load-bearing observations from ifm-7-1 + ifm-7-2 that drove your verdict>
```

### Appendix B — Per-Row Action Coherence Audit

The four per-row actions (Accept, Delete Value, Manually Edit, Preview) span ifm-7-1 (the first three) and ifm-7-2 (Preview). They must form a coherent surface — i.e., a row's four buttons behave like peers, not like a heterogeneous mix of features bolted onto the same cell. "Coherence" here means: shared UI affordances, shared state-machine semantics, shared error channels, and shared accessibility patterns across all four actions.

Walk these five dimensions:

- **Visual consistency** — Do all four buttons share button styling (size, spacing, hover state, disabled state)? Do success indicators (Applied / Deleted / Edited) share a visual language (color, weight, icon usage, position relative to the action that triggered them)? Does the Preview interaction visually announce itself as a peer to the other three (button in the same column, same group spacing) rather than a separate floating surface bolted on (e.g., a link-styled "preview" with different vertical alignment)?

- **State-machine coordination** — When one action is in `submitting` / `applying` state for a row, do the other three buttons on that row disable, or do they remain interactive? If they remain interactive, what is the expected behaviour for racing actions (e.g., click Preview while Accept is mid-flight; click Delete while Manually Edit's inline editor is open)? The expected coherent shape is: per-row state has one active action at a time; siblings disable during in-flight; on resolution all four return to their post-action state (idle for unresolved, success-indicator for resolved). Cross-action state bugs (Preview after Edit shows pre-edit state; Edit while Preview is open silently no-ops; Accept after Delete shows ghost row) are Medium findings.

- **Error channel consistency** — Do action errors (apply failure, fragment endpoint failure, JSON parse failure on manually-edit submit, dialog close-while-loading) surface in a consistent UI element? The canonical shape is `.wce-mass-migration__action-error` (registered in ifm-7-1's CSS class registry). Errors splayed across inconsistent classes / placements (one action's error renders inline next to the button; another renders in a top banner; the dialog's error shows only in a console.error) are Medium findings.

- **Keyboard / focus management** — Does Tab cycle through the four buttons in a meaningful order (typically left-to-right matching visual order)? Does the Manually Edit inline editor capture focus on open and return focus to the Edit button on submit / cancel? Does the Preview dialog return focus to the Preview button on close (Radix Dialog handles this by default; verify it isn't overridden)? Is the manually-edit Submit reachable by Enter, Cancel by Escape? Broken focus management is a Medium finding (accessibility regression).

- **Bulk vs per-row alignment** — The "Apply All" button (still in MassMigrationPage.tsx after ifm-7-1's refactor) operates across all changes. Does Apply All disable individual buttons while running? The expected coherent shape is: Apply All disables ALL per-row actions across all rows for its duration (because per-row Accept while bulk apply is mid-flight is racy and undefined); upon completion all rows that succeeded show their Applied indicator. Misalignment (Apply All disables only the Accept button; or Apply All leaves all rows interactive) is a Low-to-Medium finding depending on whether it produces actual race conditions or just UX inconsistency.

For each dimension surface findings as numbered Section 1 entries (Low for cosmetic, Medium for functional impact). Cross-link from the appendix to the Section 1 finding ID (e.g., "Appendix B — Visual consistency: see M3 in Section 1").

Mismatched styling without functional impact is Low; broken state-machine coordination or focus management is Medium; cross-action state bugs that produce stale data display are High.

### Appendix C — Multi-Layer Assertion Discipline Verification

Per lesson `playwright-spec-multi-layer-assertion-shape` (weight 4) with the contract-shift refresh sub-clause (the canonical anti-pattern is `if (count > 0)` fallthrough).

Re-Read `tests/e2e/premium/mass-migration-admin.spec.ts` post-Phase-7. Verify:

- **Test 4 refresh** (ifm-7-1's responsibility): does the refreshed Test 4 have an unconditional Layer 1 + Layer 2 pair, with fixture setup/teardown via `try/finally`? Is there ANY conditional that gates on a fixture-derived count?
- **Delete Value test** (ifm-7-1): same multi-layer shape. Layer 2 includes both preview re-fetch AND `wp post meta get` against the affected post.
- **Manually Edit test** (ifm-7-1): same shape. Layer 2 includes `wp post meta get` to confirm the value_override reached the post meta.
- **Preview placeholder test** (ifm-7-1): asserts the button renders but does NOT fire a REST call (the placeholder contract).
- **Preview happy-path test** (ifm-7-2): Layer 1 (dialog opens + iframe content) + Layer 2 (`page.request.post` against the fragment endpoint asserting response shape).
- **Preview error-fragment test** (ifm-7-2, optional): if present, asserts the "Preview unavailable" banner + the iframe contains the styled error div. If absent, was the absence documented as a deviation?

Sweep:
```bash
rg -n 'if \(\w+Count > 0\)' tests/e2e/premium/mass-migration-admin.spec.ts
rg -n 'await applyBtns.first\(\).click' tests/e2e/premium/mass-migration-admin.spec.ts  # legacy pattern from pre-7-1
```

Zero hits expected. Surviving fallthroughs are Medium findings (per the lesson's sub-clause).

### Appendix D — Cross-Task Contract-Shift Cleanup Verification

Per lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2).

ifm-7-1 was responsible for cleaning up ifm-6-2's single-Apply scaffold during the four-action row refactor. Verify:

```bash
rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx
```

Zero hits expected (relocated to `MassMigrationPendingChangeList.tsx`).

```bash
rg -n "'Apply'" src/admin/mass-migration/MassMigrationPage.tsx
```

Zero hits expected in the page file. Hits in `MassMigrationPendingChangeList.tsx` are acceptable (Accept's button label may be "Apply" — generator's choice per ifm-7-1's prompt).

If ifm-7-1's generator chose to retain ANY single-Apply scaffolding (e.g., as a fallback path, as an environment-gated feature flag), that's a deviation that should have been declared. Cross-reference with the deviation entries in `tasks/ifm-7-1/`.

Surviving scaffold without declared rationale = Medium finding.

## Re-Review Verification (Conditional)

If `reviews/phase-7-review.md` already exists, this is a re-review. Apply the re-review verification per the template:

For each previous finding, classify as:
- RESOLVED: fix confirmed in remediation diff
- PARTIALLY_RESOLVED: attempted but incomplete
- UNRESOLVED: not addressed
- REGRESSED: fix introduced new problems

Also check whether remediation introduced new issues not present in the original review.

## Lesson Alignment Verification

For each Phase 7 task with a non-empty `lessons` field, perform the three-step verification:

1. **What was prescribed**: from `tasks/index.yaml`.
2. **What was self-reported**: from the matching progress session's `lessons_applied` field.
3. **What the code evidence shows**: from the git diff.

Flag discrepancies. Note where lessons were effective.

Phase 7 also includes lessons applied even when not prescribed:
- `refactors-replace` (weight 3) and `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) for ifm-7-1's cross-task contract-shift cleanup.
- `portal-container-radix` (weight 2) for ifm-7-2's Radix Dialog.
- `wp-cross-plugin-hook-contract` (weight 3) for ifm-7-2's cross-plugin call (premium consuming free's fragment endpoint).

Verify these are cited in the progress sessions per the deviation-template's audit-trail discipline.

## Running Validation

Run the validation commands from `config/commands.json` and record results:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
cd /data/projects/wp-component-editor/ && make test
```

Record pass/fail in the Validation Results table. A failing gate at review time is itself a Critical finding (the implementation tasks shouldn't have closed with red validations per lesson `test-failures-never-out-of-scope` weight 5).

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later. A5 has a defensible verdict.
- **REQUEST_CHANGES**: Issues need fixing before merging. Walk back to the user with specific findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.

## Output Format

Save the report to `reviews/phase-7-review.md` (or `reviews/phase-7-re-review.md` if re-review). The report has the three-section spine prominently, followed by the four appendices, followed by the Recommendation.

Use the canonical structure from `templates/review/phase-review.md` Output Format section. The appendix shape mirrors the Phase 4-Specific Analyses worked example from the manual-worktrees-and-parallel-mode-removal precedent (four appendices appended after Section 3).

```markdown
# Code Review: inactive-fields-and-migrations - Phase 7: Per-change interactive surface

## Summary
[High-level overview]

## Re-Review Status
[Only for re-reviews]

## Changes Overview
| File | Changes | Assessment |

## Validation Results
| Check | Status | Notes |

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
### High (H)
### Medium (M)
### Low (L)

### Process Observations
#### Common Friction Points
#### Effective Patterns
#### Prompt Improvement Recommendations

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
### Suggested Actions

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
### Manifest Summary
### Pattern Observations
### Specific Recommendations

---

## Phase 7-Specific Analyses

### Appendix A — Assumption A5 Closure Verdict
### Appendix B — Per-Row Action Coherence Audit
### Appendix C — Multi-Layer Assertion Discipline Verification
### Appendix D — Cross-Task Contract-Shift Cleanup Verification

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]
```

Section 2 and Section 3 MUST appear even if empty ("No new lessons recommended" / "No template catalogue recommendations" with rationale).
