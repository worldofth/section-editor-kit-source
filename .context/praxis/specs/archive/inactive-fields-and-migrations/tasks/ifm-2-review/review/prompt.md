# Review — ifm-2-review: Phase 2 review

You are conducting a single-phase code review for Phase 2 of the inactive-fields-and-migrations spec. This adapts `templates/review/phase-review.md`. The three-section spine is non-negotiable; phase-specific concerns are layered as appendices after Section 3.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. Section 2 and Section 3 must NOT be subordinated to Section 1 or collapsed into a flat numbered list of "things the report must include". Empty sections still keep their headings — "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Phase-2-specific concerns are layered as **appendices** under `## Phase 2-Specific Analyses` after Section 3, before the final Recommendation. See the appendix section below for the canonical three appendices for this phase.

## Your Task

Review all changes made during Phase 2 of the inactive-fields-and-migrations spec. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorised by severity.

## Context

You are reviewing phase `2` of spec `inactive-fields-and-migrations`. The spec directory is at `.context/praxis/specs/inactive-fields-and-migrations`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. Phase 2 contains two tasks: `ifm-2-1` (InactiveFieldsPanel, the implementation task) and `ifm-2-review` (this review). Note their IDs, statuses, complexity, deviations, and `lessons` fields. ifm-2-1's lessons array is empty in the global index; universal lessons load via the harness.

2. **Progress sessions**: Read `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches Phase 2 tasks (ifm-2-1, ifm-2-review). Read every matching session `.md` file in full — decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-2-1/handoffs/task-creation-result.md` to understand the task author's intentions (template selection, expected deviations, why the static-context files were structured as they were). Compare against actual execution.

4. **Previous review check**: Glob `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous report exists, this is a **re-review** — read the previous report and filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 2.

5. **Git history**: Run `git log --oneline` to identify Phase 2's start and end commits. Phase 1's closing commit is `f2606921 [ifm-1-review]: chore - Close Phase 1 review (M1/M2 fixed, template recs applied)` — Phase 2 starts after that.

6. **Git diff**: Run `git diff <phase-2-start-commit>..HEAD` to see all changes. For re-reviews, scope to remediation commits.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for any lessons the review identifies as relevant to Phase 2's findings — in particular `data-layer-context-flow.md` (weight 5), `handoff-runtime-read.md` (weight 5), `playwright-spec-multi-layer-assertion-shape.md` (weight 4), `bundle-rebuild-precondition-for-typescript-regressions.md` (weight 5), `portal-container-radix.md` (weight 2), and `out-of-scope-validation.md` (weight 5).

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyse all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorisation, input sanitisation, secrets exposure. (Limited scope for Phase 2 — TS/React UI only. Copy-to-clipboard should never expose secrets, but the lostValues payload is user-authored and already in the page.)
- **Type safety**: Violations or potential runtime errors from type mismatches. Particularly check the new context method's signature (`removeSectionLostValue: (path: Path, key: string) => void`) and the data-layer recipe's return shape (`[ValuesRecord, Patch[], Patch[]]`).
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors, race conditions. Particular focus: per-section delete's path-resolution (it walks numeric segments through Section[] like the existing recipes do); the recipe's no-op branches (missing section, missing lostValues, missing key) returning the original values + empty patches; the wrapper-vs-flat hidden-input shape discrimination in the Playwright spec.
- **Pattern consistency**: Adherence to patterns established in the existing codebase. The new `removeSectionLostValueWithPatches` must mirror the structure of existing WithPatches recipes (e.g., `updateFieldWithPatches`, `addSectionWithPatches`). The new context method must mirror `updateField`'s patch-capture + `onMutationRef.current` notification pattern. The InactiveFieldsPanel's delete confirm flow must mirror `RepeaterField`'s AlertDialog pattern.
- **Performance**: Inefficiencies, unnecessary re-renders, O(n²) where O(n) would work. Limited scope here; the panel is small.
- **Test coverage**: Missing tests for the new component, the data-layer recipe, and the context method. The Playwright spec must satisfy the multi-layer assertion shape.
- **Assumption validation log**: ifm-2-1 does not validate any rows in spec.md's Assumption Validation Log directly. The documentation-step Step 3a captures this explicitly. If the assumption log was updated despite no row being validated, that is a finding (over-recording is as much a defect as under-recording).

### Phase 2 Focus Areas

These are the concerns most likely to surface findings for this phase. Audit them deliberately, not just incidentally:

1. **Architectural override execution (project-plan.md vs static context)**. The project plan named `ComponentCard.tsx` and `App.tsx`; the static context `generator/integration-sites.md` redirected to `ComponentBody.tsx` and `TopLevelFields.tsx`. Verify the final diff matches the static context, NOT the project plan. If the generator integrated into ComponentCard or App, that is a Critical finding (the static-context override was ignored or misread).

2. **Per-section delete history-observability**. The new `removeSectionLostValue` context method MUST flow through the existing patch-capture + `onMutationRef.current` notification pattern. Verify by reading the method's implementation: it should call `setValuesInternal((current) => { ... })`, invoke `removeSectionLostValueWithPatches` to capture forward + inverse patches, and call `onMutationRef.current` with the patches. A method that uses `setValues` (plain replace) or `setLostValues` (also a plain replace) for the per-section case is a Critical finding — undo/redo will not observe the deletion. The `data-layer-context-flow` lesson (weight 5) is the canonical rule.

3. **Two-flavours-of-lostValues-mutation discipline**. Top-level delete uses `setLostValues` (plain replace, no patch flow). Per-section delete uses `removeSectionLostValue` (patches through history). Verify both paths are wired correctly in their respective integration sites — `TopLevelFields.tsx` uses `setLostValues`; `ComponentBody.tsx` uses `removeSectionLostValue`. Crossing the wires (e.g., `setLostValues` in `ComponentBody`) is a High finding because it would silently break undo for per-section delete.

4. **Playwright spec multi-layer assertion shape**. The spec at `tests/e2e/specs/inactive-fields.spec.ts` MUST have Layer 1 (UI assertions: entry visible, copy toast, delete confirms) AND Layer 2 (on-disk readback: parse hidden-input value, assert deleted key absent and kept key present). A spec with only Layer 1 is the canonical failure mode the multi-layer lesson exists to catch — High finding.

5. **Hidden-input shape discrimination**. The Layer 2 readback must discriminate between the wrapper shape (`{values, lostValues}` when lostValues is non-empty) and the flat shape (`values` when empty). A spec that assumes one shape without discriminating is a Medium finding (it will pass today but break the day Layer 2's setup happens to drain lostValues to empty).

6. **Bundle rebuild precondition**. The evaluator's Phase 1 must have run `npm run build:free && npm run build:premium` after the last TypeScript edit and before the Playwright dispatch. Verify by checking the evaluator handoff's mechanical-checks output. If the build command was not in the iteration loop's mechanical-checks (or if the bundle file timestamps on `site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` are older than the generator's last `.tsx` edit), the Playwright dispatch ran against a stale bundle and the test's pass verdict is unreliable. Weight-5 lesson; High finding.

7. **Portal-container scoping**. The AlertDialog for delete confirm is a Radix portal. The component renders inside `PortalContainerProvider` (it is inside `AppContent`). The component's unit tests must also wrap in `PortalContainerProvider` or accept the default container, otherwise the dialog's styling will leak. Medium finding if the test harness omits the provider.

8. **Mock referential stability**. Component unit tests for the copy action mock `navigator.clipboard.writeText`. The mock must be module-level (not inline within each test) to avoid referential-instability issues in dependency arrays (`mock-referential-stability` lesson, weight 2). Low/Medium finding if the mocks are inline.

### Task Design Assessment

Read the task-creation-result handoff for ifm-2-1 and compare task author intent against actual outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Did it follow the static context's architectural override? Did it apply the data-layer-context-flow constraint to introduce the new context method, or did it skip it?
2. **Prompt issues**: Were generator struggles (visible in `process-reflection-generator.md`) traceable to ambiguous instructions in the prompts? Cite specifics.
3. **Template catalogue usage**: Was `react-component.md` the right template choice? Was the architectural-decision-context shape the right shape for the integration-sites override?
4. **Validations accuracy**: Were `[type-check, lint, test, browser]` correct and complete? Did the evaluator catch what it should?

Summarise per-task, then identify cross-task patterns. This informs Section 3.

### Process Observations

Read `tasks/ifm-2-1/handoffs/process-reflection-generator.md` and `process-reflection-evaluator.md` (and `process-reflection-documentation.md` once it exists). Aggregate friction points and effective patterns. Use this to inform Section 1's Process Observations subsection and Section 3's Specific Recommendations.

### Template Evolution Analysis

Read `tasks/ifm-2-1/manifest.yaml`. The customisations list explicitly names which templates were adapted and how. Compare against the actual deliverables — were the customisations load-bearing, or did the templates fit without them? Were any customisations redundant?

Look for cross-task patterns (though Phase 2 has only one implementation task, so Phase-spanning patterns are unlikely; cross-spec patterns are more relevant — was the architectural-decision-context "plan-correction" sub-pattern useful enough to codify?).

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, authentication/authorisation bypass. Must be resolved before merging.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors, potential bugs. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimisations, documentation improvements. Nice to have but still actionable.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, etc.

### Re-Review Verification

When a previous review report exists, for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For ifm-2-1, the global tasks index's `lessons` field is empty. Universal lessons load via the harness. Verify by reading the progress session's `### Lessons Applied` narrative and confirming the code evidence matches:

- `data-layer-context-flow` (weight 5) — should be explicitly applied to introduce the new context method. If the progress session does not mention it but the code shows the method was added, the lesson was applied but not narrated — Low finding (record the gap so future audits stay accurate).
- `handoff-runtime-read` (weight 5) — should be applied as a runtime-read discipline for ifm-1-3's API surface. Verify the generator did not regress against the stated predecessor API.
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — should be applied in the spec. Verify the spec has both layers.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — should be applied between source edit and Playwright dispatch.

Where lessons were claimed as applied but the code contradicts them: High finding. Where lessons were prescribed in the harness but the progress session does not mention them despite being load-bearing: Low/Medium finding (audit-trail gap).

### Running Validation

Run validations from `config/commands.json` and record:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && npm run build:free`
- `cd /data/projects/wp-component-editor/ && npm run build:premium`

Optionally re-run the Playwright spec if you suspect the prior dispatch was against a stale bundle:

- `cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/specs/inactive-fields.spec.ts --output test-results/inactive-fields-review`

Capture exit codes and key error lines per check.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. The human will run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-2-review.md` (or `phase-2-re-review.md` if re-reviewing). The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by Phase 2-specific appendices, followed by the final decision.

```markdown
# Code Review: inactive-fields-and-migrations — Phase 2: Inactive fields UI

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file.ts | +50/-20 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests | PASS/FAIL | X/Y passing |
| Build (free) | PASS/FAIL | |
| Build (premium) | PASS/FAIL | |
| Playwright (optional re-run) | PASS/FAIL/SKIP | wall-clock |

## What's Good
[Positive aspects — good patterns used, clean code, thorough tests, elegant solutions]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]

### Medium (M)
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements. These are equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md files for ifm-2-1]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For ifm-2-1:
- What was prescribed (the global tasks index's `lessons` field is empty; universal lessons applied)
- What the generator reported applying (progress session narrative)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:]
- New lessons: e.g., the "two-flavours-of-lostValues-mutation" decision tree (recovery-surface vs in-flow). Confirm whether this is general enough to codify as a new lesson, or whether it is a clarification to `data-layer-context-flow`.
- Weight adjustments: any prescribed lesson that proved load-bearing or unused in this phase
- Summary rewrites
- Deprecation suggestions
- Merge suggestions

Empty section is acceptable as "No new lessons recommended — Phase 2's surface was small enough that no novel patterns surfaced, and the prescribed lessons applied unchanged" — but Section 2 must still appear.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[For ifm-2-1:
- Prompt effectiveness: did the generator produce what the task-creation reasoning intended?
- Prompt issues: were generator struggles traceable to prompt problems?
- Template catalogue usage: did `react-component.md` + architectural-decision-context fit?
- Validations accuracy: was `[type-check, lint, test, browser]` correct and complete?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-2-1 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary |

### Pattern Observations
- **Customisation candidates**: Phase 2 has only one implementation task — cross-task customisation patterns are unlikely here. Cross-spec patterns (architectural-decision-context as plan-correction surface) may apply.
- **Context removal candidates**: Were the two static context files (`integration-sites.md`, `predecessor-output.md`) both load-bearing? Cite evidence from the generator's process reflection.
- **Optional step candidates**: N/A for standard pipeline tasks.
- **Handoff format candidates**: Did the generator-result handoff capture the expected deviations clearly?

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: ifm-2-1 experienced X (cite progress session or handoff)
- **Rationale**: why this change would prevent the observed problem

Empty section is acceptable as "No template catalogue changes recommended" — but Section 3 must still appear.

---

## Phase 2-Specific Analyses

Three appendices specific to Phase 2's deliverables. Layered after Section 3, before the final Recommendation.

### Appendix A: InactiveFieldsPanel Integration Verification

Confirm the panel is mounted at the correct sites, in both render branches of each site.

- `src/components/TopLevelFields.tsx` mounts `<InactiveFieldsPanel entries={lostValues} onDelete={...} />` — Y/N.
- `src/components/ComponentBody.tsx` mounts `<InactiveFieldsPanel entries={section.lostValues ?? {}} onDelete={...} />` — Y/N.
- Both renders are OUTSIDE the Tabs (Content/Options) wrapper, not inside one tab — Y/N. (Verify via `rg -B 5 -A 5 'InactiveFieldsPanel' src/components/TopLevelFields.tsx src/components/ComponentBody.tsx`.)
- Both renders appear in BOTH render branches of each integration site (flat list AND tabs split) — Y/N.
- `src/components/ComponentCard.tsx` does NOT mount the panel — Y/N. (Verify via `rg 'InactiveFieldsPanel' src/components/ComponentCard.tsx` returning zero hits.)
- `src/App.tsx` does NOT mount the panel — Y/N.

Any "N" in this appendix is a Critical finding (the architectural-decision-context override was ignored). Cite the file:line for each verification.

### Appendix B: Per-Section Delete History-Observability Trace

Trace the per-section delete from UI action through to history entry. Each step must be present:

1. **UI action**: `ComponentBody.tsx`'s `handleDelete` calls `removeSectionLostValue(basePath, key)` (not `setLostValues`, not `setValues`) — Y/N.
2. **Context method**: `EditorStateContext.tsx`'s `removeSectionLostValue` uses `setValuesInternal((current) => { ... })` — Y/N. Calls `removeSectionLostValueWithPatches(current, path, key)` to capture patches — Y/N. Calls `onMutationRef.current?.(...)` with the patches when `!isUndoRedoRef.current && patches.length > 0` — Y/N. Uses `lastNotifiedPatchesRef` dedup guard — Y/N.
3. **Data-layer recipe**: `sectionsDataLayer.ts`'s `removeSectionLostValueWithPatches` returns `[ValuesRecord, Patch[], Patch[]]` — Y/N. Uses `produceWithPatches` from immer — Y/N. Returns original values + empty patches for the three no-op cases (missing section, missing lostValues, missing key) — Y/N.
4. **History propagation**: `HistoryProvider`'s registered `onMutationRef` receives the patches and records an entry. Verify by reading `HistoryProvider`'s `onMutationRef.current = (...) => { ... }` and tracing what happens with the patches.
5. **Undo behaviour**: An undo (via `useUndoRedoShortcuts`) applies the inverse patches via `_applyPatchesInternal`. The deleted key reappears in `section.lostValues`. Verify via test (unit test for the context method OR Playwright spec extension).

Any "N" or untraced step is a High finding. The data-layer-context-flow lesson is the canonical rule here; failure to observe at any step breaks undo silently.

### Appendix C: Playwright Spec Multi-Layer Audit

Audit `tests/e2e/specs/inactive-fields.spec.ts` against the multi-layer assertion shape:

- **Layer 1 (UI)**: Entry-visible assertion present — Y/N (`expect(page.getByText('<key>')).toBeVisible()` or similar).
- **Layer 1 (UI)**: Copy-success toast assertion present — Y/N (`expect(page.getByText('Copied to clipboard')).toBeVisible()` or similar).
- **Layer 1 (UI)**: Delete confirm dialog assertion present — Y/N.
- **Layer 1 (UI)**: After-delete entry-absent assertion present — Y/N.
- **Layer 2 (on-disk readback)**: After save + reload, the spec reads the hidden input's `.inputValue()` and `JSON.parse`s it — Y/N.
- **Layer 2 (on-disk readback)**: The parsed payload's shape is discriminated (wrapper `{values, lostValues}` vs flat `values`) — Y/N.
- **Layer 2 (on-disk readback)**: Deleted key is asserted ABSENT from the parsed `lostValues` — Y/N.
- **Layer 2 (on-disk readback)**: Kept key is asserted PRESENT in the parsed `lostValues` — Y/N.
- **Cleanup**: The spec restores any fixture it modified via `git checkout -- <path>` in `afterEach` or `afterAll` — Y/N.
- **Bundle precondition**: The Playwright dispatch was run after `npm run build:free && npm run build:premium` in the most recent iteration loop — Y/N (verify via evaluator handoff and `dist/assets/main-*.js` timestamps).

Any "N" on Layer 1 items: Medium finding. Any "N" on Layer 2 items: High finding (Layer 2 is the regression-net; missing it is the canonical failure mode the lesson exists to catch). Any "N" on cleanup or bundle precondition: High finding.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately
```
