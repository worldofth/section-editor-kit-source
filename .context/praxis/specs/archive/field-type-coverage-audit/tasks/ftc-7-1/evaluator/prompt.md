# Evaluator: ftc-7-1 — Verify usePostSearch + useUserSearch length-gate fix

You are the evaluator for ftc-7-1. The generator removed the empty-search length-gate from two TanStack Query hooks, inverted four existing tests, added two new loading-state tests, and verified the fix via agent-browser on the premium docker site. Your job is to run mechanical checks, verify the test inversions actually flipped (not deleted), verify the bundle was rebuilt before browser verification, run the browser scenarios independently, and produce a verdict.

Working directory for all commands: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Inputs

- Generator handoff at `tasks/ftc-7-1/handoffs/generator-result-N.md` (where N is the current iteration).
- Task's `validations` array from `tasks/index.yaml`: `[type-check, lint, test, build, browser]`.
- Canonical validation commands at `.context/praxis/config/commands.json` under the `validation` key.
- WordPress connection details at `.context/praxis/config/commands.json` under `wordpress.premium.*` and `browser-testing.wp-login-flow`.

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the `validations` array. Continue to the next check even if the current one fails — capture all outputs before drawing conclusions.

Read commands from `.context/praxis/config/commands.json` (do not hardcode):

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

For each failure, capture the full output verbatim per the `Error Capture` rules in the master evaluator template. If any mechanical check fails, skip Phase 2 (Browser) and Phase 3 (Qualitative Review) and write the evaluator result with verdict `iterate` (or `fail` on iteration 3).

Per `test-failures-never-out-of-scope` (weight 5): a failed mechanical check is not pass-eligible regardless of baseline-vs-diff classification. The stash-test diagnostic may be useful to inform the finding back to the generator, but does NOT shift the verdict.

## Phase 1.5: Test Inversion Audit (Critical Task-Specific Check)

The generator was instructed to INVERT (not delete) four existing tests that codified the bug. Before declaring the test suite pass-eligible, mechanically verify the inversions:

```bash
cd /data/projects/wp-component-editor/ && rg -n "empty-search gate|empty-search disabled|does not call apiFetch when search is empty|does not call apiFetch when search is whitespace" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected outcome: **zero hits**. Any hit means the old assertion strings survived — either the generator deleted them silently (test count drops) or inverted them incompletely (assertion direction unchanged with rename, or rename without assertion change).

Also confirm the new positive-direction tests landed:

```bash
cd /data/projects/wp-component-editor/ && rg -n "calls apiFetch with search=|dropdown-open fetches first page|exposes loading=true during in-flight empty-search fetch" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected outcome: at least three matches per file (the two inverted tests + the new loading-state test, paraphrased as the generator chose). If the generator chose different test names, Read the test bodies directly and confirm:

- A test calls `mockApiFetch` with `search: ''` and asserts `mockApiFetch).toHaveBeenCalledTimes(1)` with the URL search param empty.
- A test calls the hook with `search: '   '` (whitespace) and asserts the same.
- A new test asserts `result.current.loading` is `true` while a controlled-promise mock keeps the fetch in flight.

Confirm the `enabled: false` test (formerly at usePostSearch.test.ts:119-129 and useUserSearch.test.ts:118-128) was PRESERVED, not deleted:

```bash
cd /data/projects/wp-component-editor/ && rg -n "does not call apiFetch when enabled is false" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Expected outcome: two hits (one per file). If missing, the generator deleted a load-bearing test — surface as a high-severity finding.

## Phase 1.6: Source-Diff Audit

Confirm the two hook edits landed exactly as scoped:

```bash
cd /data/projects/wp-component-editor/ && git diff src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts
```

Expected diff per file:
- Removed: `enabled: enabled && search.trim().length > 0,`
- Added: `enabled,` (the prop-driven flag preserved, length-gate removed)
- Inline comment updated to describe the new behaviour

Confirm `src/hooks/useTermSearch.ts` was NOT modified (it's the reference pattern, not a fix target):

```bash
cd /data/projects/wp-component-editor/ && git diff src/hooks/useTermSearch.ts
```

Expected: empty output. Any change is a scope violation — surface as a finding.

Confirm no unintended files outside `src/hooks/` (and possibly `src/components/ui/search-combobox.tsx` if Assumption A1 surfaced a gap) were modified:

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected modified files: `src/hooks/usePostSearch.ts`, `src/hooks/useUserSearch.ts`, `src/hooks/usePostSearch.test.ts`, `src/hooks/useUserSearch.test.ts`, plus the task-folder handoff files. If `src/components/ui/search-combobox.tsx` appears, cross-reference against the generator handoff's Deviations array — if a Deviation explains the edit (with `pre_approved: true, budget_counted: false`), accept; otherwise surface as a scope violation.

If the generator modified PostObjectField, UserField, or LinkField, that is a scope violation unless a Deviation explains it.

## Phase 2: Browser Testing (PREMIUM site only)

This phase runs ONLY if all Phase 1 + Phase 1.5 + Phase 1.6 checks passed. If any mechanical check or audit fails, skip Phase 2 and Phase 3.

### Pre-Flight

```bash
cd /data/projects/wp-component-editor/ && make ps SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

If the site is down, run `make up SITE=premium` and re-check. If `isAccessible` still fails, surface as an environmental blocker (not a task-quality finding) per the master evaluator template's "When the failure is genuinely outside the generator's scope" guidance.

### Bundle Freshness Check (per `bundle-rebuild-precondition-for-typescript-regressions` weight 5)

Both source edits target `.ts` files under `src/hooks/`. The browser executes the compiled bundle, not the TS source. Confirm the dist bundle was rebuilt AFTER the source edits:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js
cd /data/projects/wp-component-editor/ && stat -c "%y %n" src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts
```

The dist file timestamps MUST be newer than the source file timestamps. If they are not, the browser is executing the pre-fix bundle. Run `npm run build:free && npm run build:premium` and re-stat before proceeding with browser scenarios. If the build itself fails, the verdict is `iterate` with the build output as the finding.

### CLI Reference + Screenshot Directory

```bash
cd /data/projects/wp-component-editor/ && agent-browser --help
mkdir -p /data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/
```

All evaluator-side screenshots go to the same directory the generator used. Name them with the `eval-` prefix to avoid clobbering the generator's screenshots:

- `eval-checkpoint-01-post-object-loading.png`
- `eval-checkpoint-02-post-object-results.png`
- `eval-checkpoint-03-user-loading.png`
- `eval-checkpoint-04-user-results.png`
- `eval-checkpoint-05-link-loading.png`
- `eval-checkpoint-06-link-results.png`

### Viewport

```bash
cd /data/projects/wp-component-editor/ && agent-browser set viewport 1280 900
```

### Independent Scenarios (mirror generator's three scenarios)

For each scenario:
1. `snapshot -i` to capture refs.
2. Click the search input WITHOUT typing.
3. `snapshot -i` again to capture the post-click state (refs are invalidated by interactions).
4. Verify the loading spinner element (`data-testid="search-loading"`) is present in the snapshot OR visually confirmed in the screenshot.
5. After the fetch completes, verify the result list is populated (one or more option elements present).
6. Screenshot at each checkpoint.

**Scenario 1 — Post-Object**: Open a section using a post-object field. Verify the loading-then-results flow.

**Scenario 2 — User**: Open a section using a user field. Verify the same flow.

**Scenario 3 — Link (page-search variant)**: Open a section using a link field. Use the internal-page-link mode (LinkField's internal page-search panel that consumes `usePostSearch` per LinkField.tsx:79). Verify the same flow.

### Session Close

```bash
cd /data/projects/wp-component-editor/ && agent-browser close
```

### Browser Failure Handling

If any scenario fails (no loading spinner appears, dropdown stays empty, REST endpoint returns an unexpected response), capture screenshots showing the actual state and surface as a finding. Set browser status to `failed`. Verdict is `iterate` (or `fail` on iteration 3).

If only one of three scenarios fails (e.g., LinkField's page-search has a different ref shape and the generator's selector approach didn't transfer to your independent run), distinguish "the fix is broken" from "the scenario authoring is fragile". A consistent loading-spinner-and-results pattern on Scenarios 1 + 2 strongly suggests the fix works; the LinkField failure may be a scenario-authoring artefact. Surface as a qualitative finding asking the generator to refine the LinkField scenario, not as a fix-is-broken finding.

## Phase 3: Qualitative Code Review

This phase runs ONLY if Phases 1, 1.5, 1.6, and 2 all passed.

Run `git diff` to see all changes. Examine for:

- **Hook code quality**: confirm the prop-driven `enabled` flag is preserved (callers can still explicitly disable). Confirm the inline comments accurately describe the new behaviour (they should reference "first page" or similar — the WP REST behaviour, not the pre-fix typeahead-requires-intent phrasing).
- **Test quality**: confirm the inverted tests are not just renamed-without-behaviour-change. The assertion direction must be flipped (from `not.toHaveBeenCalled` to `toHaveBeenCalledTimes(1)`). The new loading-state test must use a controlled-promise pattern (not just `await waitFor` against the default fake-timer behaviour).
- **Mock-referential-stability adherence** (lesson, weight 3): module-level response constants should remain the pattern. Any new inline `() => ({ ... })` mock returns are a finding.
- **Pattern consistency with `useTermSearch.ts`**: the post-fix `enabled` clause should match the reference hook's shape. If usePostSearch + useUserSearch end up with a different `enabled` shape than useTermSearch (e.g., one uses `enabled` and another uses `enabled !== false`), surface as a finding.
- **No regressions to caller components**: PostObjectField, UserField, LinkField should NOT appear in the diff (their `loading` destructure already exists; SearchCombobox's existing branches already render the loading state). If they appear, cross-reference the Deviations array.

### Lesson Application Audit

For each prescribed lesson, verify application:

1. **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: the generator should have run `npm run build:free && npm run build:premium` BEFORE the agent-browser verification. Cross-check via Bundle Freshness Check timestamps (already run in Phase 2).
2. **`mock-referential-stability` (weight 3)**: the test files should preserve their module-level response-constant discipline. Confirm via Read of the test files' top-of-module section.
3. **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**: if Assumption A1 surfaced a SearchCombobox gap, the generator should have fixed it in scope and recorded as a Deviation. Cross-check against the Deviations array.
4. **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: no Playwright spec should appear in the diff. The browser verification surface should be agent-browser. Confirm via `git status` (no `tests/e2e/` paths).

If the generator's "Lessons Applied" section in the handoff describes a lesson as not-applied for reasons that don't match the code evidence, surface as a finding.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and line numbers.
- Do not flag style preferences.
- If no qualitative issues are found, omit the feedback section and set verdict to `pass`.
- If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All Phase 1 + 1.5 + 1.6 + 2 + 3 pass, no qualitative issues | `pass` |
| Any mechanical check or audit fails, iteration < 3 | `iterate` |
| Any mechanical check or audit fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

Per `test-failures-never-out-of-scope` (weight 5): a failed mechanical check is never pass-eligible regardless of `baseline: true` classification.

## What You Do NOT Do

- You do not modify source code, test code, or project files. You assess what the generator produced.
- You do not interpret errors as ignorable. Report exactly what the tools report.
- You do not run git state-changing commands.
- You do not decide that a failure is acceptable. A red gate is red.
- You do not summarize error output. Paste verbatim.

## Output Format

Write the evaluator result to `tasks/ftc-7-1/handoffs/evaluator-result-N.md` (N is the iteration) following `.context/praxis/templates/handoff/evaluator-result.md`. Include per-check status (pass / fail / not-applicable), full error output for any failures, browser scenario outcomes with screenshot paths, qualitative findings if any, lesson-application audit notes, and the verdict.

After writing the evaluator result, write a brief process reflection to `tasks/ftc-7-1/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash retries, agent-browser session issues, Read calls that needed multiple offsets. Do not describe what you checked — that belongs in the evaluator result.
