# Review: Phase 7 — Fix Dropdown Open-Fetch Behaviour

You are the reviewer for Phase 7 of the `field-type-coverage-audit` spec. Phase 7 has one substantive task (`ftc-7-1`) that removed the `search.trim().length > 0` length-gate from `usePostSearch` and `useUserSearch`, inverted four existing tests, added two new loading-state tests, and verified the fix via agent-browser on the premium docker site. Your job is to produce a structured review report assessing whether the phase landed cleanly.

Working directory for all commands: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by Appendix A and the final Recommendation:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not optional. A review that emits only Section 1 (or only Section 1 + a footer with template thoughts inline) is a format violation that must be redone. The pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) and the in-section sub-headers (Prescribed vs Applied Analysis, Suggested Actions, Task Design Assessment, Manifest Summary, Pattern Observations, Specific Recommendations) follow the master `templates/review/phase-review.md` structure verbatim. Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), NOT a continuous `F-1, F-2, F-3...` scheme.

## Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify Phase 7's tasks: `ftc-7-1` (substantive) and `ftc-7-review` (this review). Note `ftc-7-1`'s status, complexity, deviations, and `lessons` array.

2. **Progress sessions**: Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter for entries with `task_id: ftc-7-1`. Read every matching session `.md` file.

3. **Task-creation handoff**: Read `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/task-creation-result.md` — the author's intent for the task's prompt design.

4. **Phase task handoffs**: For ftc-7-1, read every iteration of the generator-result, evaluator-result, and documentation-result handoffs under `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/`. Also read both `process-reflection-generator.md` and `process-reflection-evaluator.md` if present.

5. **Spec context**: Read `.context/praxis/specs/field-type-coverage-audit/spec.md` (Acceptance Criterion #8 is what Phase 7 closes; the Assumption Validation Log rows A1 + A2 are what Phase 7 should have resolved). Read `.context/praxis/specs/field-type-coverage-audit/project-plan.md` Phase 7 section (lines 315–360 at task-creation time) for the planned scope.

6. **Git history**: Run `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find the commits for Phase 7. Identify the commit corresponding to ftc-7-1.

7. **Git diff**: Run `cd /data/projects/wp-component-editor/ && git diff <ftc-7-1-commit>~1..<ftc-7-1-commit>` to see all changes. Cross-reference against the generator-result handoff's "Files changed" claim. If the commit list cannot be cleanly partitioned (e.g., ftc-7-1's commit is interleaved with unrelated work), use `cd /data/projects/wp-component-editor/ && git log --follow -p src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts -1` for the substantive scope.

8. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for the four prescribed lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `mock-referential-stability`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `live-user-reproductions-belong-to-agent-browser-not-playwright`).

9. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Analysis Dimensions

Walk every dimension. The dimensions inform Sections 1–3 and Appendix A.

- **Security**: irrelevant for this phase — no new endpoints, no input sanitisation surface touched
- **Type safety**: the hook edits should preserve the inferred type of TanStack Query's `enabled` config (boolean | undefined). Confirm via the type-check result
- **Logic correctness**: confirm the prop-driven `enabled` flag is preserved (the `enabled: enabled` shape, not `enabled: true`). A regression here would silently disable explicit-disable callers
- **Pattern consistency**: the post-fix shape should match `useTermSearch.ts:48` (the reference pattern). Confirm via direct Read
- **Performance**: opening a dropdown without typing now fires a network request immediately. TanStack Query's default deduplication handles rapid open/close. Confirm this hasn't introduced a re-render loop in the SearchCombobox callers
- **Test coverage**: the four inverted tests + two new loading-state tests are the regression-net. The inversions must be assertion-direction flips (from `not.toHaveBeenCalled` to `toHaveBeenCalledTimes(1)`), not just renames. The new loading-state tests must use the controlled-promise pattern, not just `await waitFor` against fake timers
- **Assumption Validation Log**: A1 + A2 were scoped to Phase 7. Confirm spec.md's Assumption Validation Log shows both rows updated (Status: `Confirmed` or `Refined`, Validated When: `Phase 7 (ftc-7-1)`). An unchanged `Pending` row is a Medium finding per the master phase-review template's Assumption Validation Log dimension

## Task Design Assessment

Read ftc-7-1's `handoffs/task-creation-result.md` and compare against the actual execution outcome. For ftc-7-1:

1. **Prompt effectiveness**: did the generator produce what the task-author's reasoning intended? The author's Test Inversion Contract section was explicit about the four exact line ranges and the invert-not-delete boundary — did the generator follow it? Where did it deviate?
2. **Prompt issues**: were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from `process-reflection-generator.md`
3. **Template catalogue usage**: was `react-component.md`'s "non-JSX edge cases" applicability the right selection? Or did the strip-and-keep pattern create gaps the generator had to fill?
4. **Validations accuracy**: was `[type-check, lint, test, build, browser]` correct? Did any check catch issues, or were any unnecessary?

## Process Observations

Read every `process-reflection-*.md` file in ftc-7-1's `handoffs/` directory. Aggregate the patterns:

- **Common friction points**: tool-call retries, agent-browser session errors, Bash command failures
- **Effective patterns**: things that consistently went well
- **Prompt improvement recommendations**: specific edits to ftc-7-1's prompts that would have prevented the friction. Cite which reflection supports each recommendation

## Template Evolution Analysis

For ftc-7-1, read `manifest.yaml`. The task used `templates/generator/react-component.md`, `templates/evaluator/prompt.md`, and `templates/documentation/standard.md`. Check:

- The five `customisations` entries in the manifest — did each customisation cover the gap it claimed to cover, or did the generator have to fill additional gaps the manifest didn't anticipate?
- Recurring patterns: if the test-inversion-contract pattern is load-bearing for future bug-fix tasks that touch existing tests, propose it as an addition to `templates/generator/react-component.md`'s "non-JSX edge cases" section or as a new template `templates/generator/bug-fix-with-test-inversion.md`
- If the Bundle Freshness Check inside the evaluator's browser phase is reusable for future hook-fix tasks, propose codifying it as a named subsection of `templates/evaluator/prompt.md`'s "Pre-Dispatch Environmental Checks" block

## Lesson Alignment Verification

For ftc-7-1's `lessons` array (`[bundle-rebuild-precondition-for-typescript-regressions, mock-referential-stability, discovery-first-scope-expansion-vs-phase-boundary-deferral, live-user-reproductions-belong-to-agent-browser-not-playwright]`), perform the three-step audit:

1. **What was prescribed**: the four lesson IDs above
2. **What was self-reported**: the progress session's `lessons_applied` field and the generator handoff's "Lessons applied" section
3. **What the code evidence shows**: walk the git diff and confirm
   - `bundle-rebuild-precondition-for-typescript-regressions`: the generator handoff should report running `npm run build:free && npm run build:premium` before agent-browser scenarios. Cross-check the evaluator's Bundle Freshness Check result
   - `mock-referential-stability`: the test files should preserve module-level Response constants. Confirm via Read
   - `discovery-first-scope-expansion-vs-phase-boundary-deferral`: if A1 surfaced a SearchCombobox gap, the fix should be in-scope as a Deviation with `pre_approved: true, budget_counted: false`. If A1 was already satisfied (expected), the lesson's application is a no-op — that's fine, just note it
   - `live-user-reproductions-belong-to-agent-browser-not-playwright`: no Playwright spec should appear in the diff. Confirm via `git status` (no `tests/e2e/` paths)

Flag discrepancies. Note where lessons were effective.

## Running Validation

Run the validation commands from `.context/praxis/config/commands.json` and record results in the Validation Results table:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

If any fails, capture the output verbatim and flag as a finding (Critical or High depending on whether the failure was already present in the ftc-7-1 evaluator's outputs or is fresh).

## Phase 7-Specific Analyses (Appendix A, after Section 3)

Layer these six subsections AFTER Section 3 and BEFORE the final Recommendation. They are appendices, not peers of the three spine sections.

### Appendix A.1 — Hook-Edit Verification

Run direct Read of `src/hooks/usePostSearch.ts` and `src/hooks/useUserSearch.ts`. Confirm:

- The `enabled:` config-property no longer contains `&& search.trim().length > 0`
- The `enabled:` config-property still respects the prop-driven flag (shape: `enabled,` or `enabled: enabled`)
- The inline comment describes the new behaviour (references "first page" or similar — the WP REST behaviour, not the pre-fix typeahead-requires-intent phrasing)
- `src/hooks/useTermSearch.ts` was NOT modified (it's the reference pattern, not a fix target)

If any condition fails, surface as a High finding.

### Appendix A.2 — Test Inversion Verification (Canonical Critical-Eligible Dimension)

This is the highest-severity audit for Phase 7. A silent deletion of the four "empty-search gate" tests would compile, lint, test, build, and browser-pass while quietly evaporating the unit-level regression-net for the fix.

```bash
cd /data/projects/wp-component-editor/ && rg -n "empty-search gate|empty-search disabled|does not call apiFetch when search is empty|does not call apiFetch when search is whitespace" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected: zero hits. Any hit means the old assertion strings survived.

```bash
cd /data/projects/wp-component-editor/ && rg -n "exposes loading=true during in-flight empty-search fetch|calls apiFetch with search=" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected: at least three hits per file (the two inverted tests + the new loading-state test, paraphrased as the generator chose).

```bash
cd /data/projects/wp-component-editor/ && rg -n "does not call apiFetch when enabled is false" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected: two hits (one per file). The `enabled: false` test MUST be preserved unchanged.

If the second grep returns fewer than three hits per file OR if the generator chose entirely different test names, Read the test bodies directly and confirm:

- A test calls the hook with `search: ''` and asserts `mockApiFetch).toHaveBeenCalledTimes(1)` with the URL search param empty
- A test calls the hook with `search: '   '` (whitespace) and asserts the same
- A new test asserts `result.current.loading` is `true` while a controlled-promise mock keeps the fetch in flight

If any of the three conditions fails:
- Silent deletion (the assertion direction was not flipped) → Critical finding
- The `enabled: false` test missing → Critical finding (load-bearing test deleted)
- Loading-state test missing → High finding
- Loading-state test exists but doesn't use the controlled-promise pattern (uses fake timers instead) → Medium finding

### Appendix A.3 — Bundle Freshness at Browser-Verification Time

Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5), TS source edits are semantically inert in the browser unless the bundle is rebuilt. Cross-check the evaluator handoff for the Bundle Freshness Check outcome. If the evaluator's check passed but the generator's handoff doesn't mention the rebuild, that's a process-reflection finding (the generator forgot but the evaluator caught and re-ran the build). If the evaluator's check failed, that's a Critical finding — the agent-browser verification was producing false signal.

Independently verify the current state:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js
cd /data/projects/wp-component-editor/ && stat -c "%y %n" src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts
```

Dist timestamps should be newer than source timestamps.

### Appendix A.4 — SearchCombobox Untouched (Assumption A1 Resolution)

Cross-check the diff for `src/components/ui/search-combobox.tsx`:

```bash
cd /data/projects/wp-component-editor/ && git log --oneline -5 -- src/components/ui/search-combobox.tsx
```

If the file appears in ftc-7-1's commit, cross-reference the Deviations array. A SearchCombobox edit landing without an explanatory Deviation is a High finding (scope violation). A SearchCombobox edit with a Deviation citing A1 gap discovery is acceptable — verify the Deviation is `pre_approved: true, budget_counted: false`.

Read the current state of `src/components/ui/search-combobox.tsx:130` and confirm `loading` is part of the `showDropdown` OR-chain. Read lines 191-195 and confirm the `<Loader2 .../>` spinner is rendered when `loading` is true. Confirm spec.md's A1 row is now `Confirmed` (or `Refined` if SearchCombobox edits landed).

### Appendix A.5 — Caller Components Untouched (Assumption A2 Resolution)

Cross-check the diff for `src/components/fields/PostObjectField.tsx`, `UserField.tsx`, and `LinkField.tsx`:

```bash
cd /data/projects/wp-component-editor/ && git log --oneline -5 -- src/components/fields/PostObjectField.tsx src/components/fields/UserField.tsx src/components/fields/LinkField.tsx
```

If any appear in ftc-7-1's commit, cross-reference the Deviations array. A caller-component edit landing without a Deviation citing A2 gap discovery is a High finding (scope violation). Read the current state of each caller's hook invocation and confirm none pass `enabled: false` expecting the length-gate to be the only enablement signal. Confirm spec.md's A2 row is now `Confirmed`.

### Appendix A.6 — Acceptance Criterion #8 Closure (agent-browser half)

AC #8 reads: "Opening a post-object, user, or link dropdown without typing triggers a fetch and shows a loading state followed by a result list (verified via agent-browser on the premium Docker site AND via the Phase 9 spot-check)."

The agent-browser half is Phase 7's responsibility. The Phase 9 half is ftc-9-1's deliverable.

Cross-check:

- The generator handoff lists three agent-browser scenarios with screenshot paths under `tasks/ftc-7-1/handoffs/screenshots/`
- The evaluator handoff confirms the three scenarios pass independently
- Screenshots exist on disk:

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/
```

Expected: at least six screenshots (three loading + three results, plus optional evaluator-side `eval-` prefixed counterparts).

If any condition fails, surface as a High finding (AC #8 agent-browser half not fully closed).

## Severity Categories

- **Critical (C)**: silent test deletion (A.2), `enabled: false` test removal (A.2), validation gates failing
- **High (H)**: hook-edit scope drift (A.1), missing loading-state tests (A.2), bundle freshness failure (A.3), unexplained SearchCombobox/caller edits (A.4 / A.5), AC #8 closure incomplete (A.6)
- **Medium (M)**: A-row not updated in spec.md, test-inversion direction flipped but assertion shape suboptimal, lesson application discrepancy
- **Low (L)**: comment wording, naming choices, screenshot file naming

Number sequentially within severity: C1, C2, H1, H2, M1, M2, L1, L2.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: issues need fixing before the phase closes; review-fix runs
- **BLOCK**: critical issues must be resolved immediately; the most relevant task (ftc-7-1) is marked failed and human intervention required

The canonical BLOCK condition for Phase 7 is an A.2 silent-deletion finding. The canonical REQUEST_CHANGES conditions are H-severity findings from A.1, A.3, A.4, A.5, or A.6. APPROVE when only L-severity findings (or none) surface and Section 2 / Section 3 contain recommendations that don't block the phase closure.

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7-review.md`. If a previous report exists (re-review pass), save to `phase-7-re-review.md` instead.

Follow the master `templates/review/phase-review.md` Output Format scaffold verbatim — three pre-spine headers (Summary, Changes Overview, Validation Results, What's Good), the three-section spine (Section 1: Code Findings with severity-categorised findings + Process Observations subsection; Section 2: Lesson Recommendations with Prescribed vs Applied Analysis + Suggested Actions sub-headers; Section 3: Template Catalogue Recommendations with Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations sub-headers), the Phase 7-Specific Analyses appendix with the six A.* subsections, and the final Recommendation block with rationale.

After writing the report, write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/process-reflection-review.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while loading context and producing the report. Do not describe the findings — those belong in the review report.
