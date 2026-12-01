# Evaluator — ifm-7.5-5: Cosmetic + scope cleanup

You are the evaluator for ifm-7.5-5. Adapt the standard `templates/evaluator/prompt.md` discipline. Mechanical checks + qualitative review of two sub-tasks. No browser dispatch. Write a verdict: `pass`, `iterate`, or `fail`.

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical Checks (collect-all)

Task's `validations` array: `[type-check, lint, test]`. No build, no browser, no php-test.

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
```

Full test suite. The ComponentCard import-graph trim (UsageListPopup removed) may surface unrelated test failures if the test file shared `vi.mock` setup with other tests. Lesson `test-failures-never-out-of-scope` (weight 5).

### Baseline-failure triage (diagnostic only)

Stash-test for diagnosis. Verdict unaffected by `baseline: true` classification.

## Phase 2 — Browser Testing

**SKIP**. Set browser status to `not-applicable`.

## Phase 3 — Qualitative Code Review

Run only if Phase 1 passes.

### Sub-task A audit — accordion border

1. **InactiveFieldsPanel.tsx — AccordionItem className**: read line ~118. Verify `border-b` is added explicitly (or equivalent override like `last:border-b-[1px]` or `[&:last-child]:border-b`). Cite the className.

2. **Primitive untouched**: `src/components/ui/accordion.tsx` should NOT be in the diff. Verify via `git diff src/components/ui/accordion.tsx` — empty expected.

3. **Border visibility test**: a unit test asserts the AccordionItem has `border-b` (or equivalent) in its className. Read `InactiveFieldsPanel.test.tsx` for the new test. If absent, finding.

4. **Other accordion consumers not affected**: run `rg -F "from '@/components/ui/accordion'"` and confirm no consumer's rendering changed. The primitive's class list is untouched per audit-2; consumers see no behaviour change beyond what the fix-call-site override adds.

### Sub-task B audit — Usage button removal

1. **`<BarChart>` removed**: `rg -F "BarChart" src/components/ComponentCard.tsx`. Zero hits expected. If `BarChart` is still imported (line 3), the import must be removed too (or another usage in the file must justify keeping it — read the file).

2. **`<UsageListPopup>` import removed**: `rg -F "UsageListPopup" src/components/ComponentCard.tsx`. Zero hits expected.

3. **`usageOpen` state removed**: `rg -F "usageOpen|setUsageOpen" src/components/ComponentCard.tsx`. Zero hits expected.

4. **Usage button render block removed**: read ComponentCard.tsx around the old lines 260-271. The `cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__' && (<Button ... <BarChart .../></Button>)` block is gone.

5. **UsageListPopup render block removed**: read around the old lines 291-298. Gone.

6. **Component dead-code orphan check**: `rg -F "UsageListPopup" src/`. The component file (`src/admin/global-sections-list/UsageListPopup.tsx`) and its tests SHOULD still be present (they belong to the global-sections admin list, not ComponentCard). If the only remaining hits are the file itself + its own tests (no other renderer), surface as a "Possibly-orphan component — out-of-scope cleanup candidate for future task" note. Do NOT block on this; it's just a finding.

7. **ComponentCard.test.tsx update**: the "Usage button (premium gate)" describe block is either deleted or refactored to absence-assertion. Read the test file to confirm. Either approach is acceptable; the test file no longer asserts the button renders.

8. **`vi.mock('@/admin/global-sections-list/UsageListPopup', ...)` cleanup**: the mock setup in the test file (around line 27) is removed if no test still needs it. Verify by reading the file.

### Out-of-scope containment

`git diff --stat` to see the file list. Expected files:
- `src/components/InactiveFieldsPanel.tsx`
- `src/components/InactiveFieldsPanel.test.tsx`
- `src/components/ComponentCard.tsx`
- `src/components/ComponentCard.test.tsx`

Anything outside this list is a finding unless it's a clear consequential file (e.g., a snapshot file updated by the test changes). The `accordion.tsx` primitive MUST NOT be in the diff. The `UsageListPopup.tsx` component MUST NOT be in the diff. Other section-related files (ComponentBody, ComponentList, etc.) should not need changes — verify if any appear.

### General code-review dimensions

- Lint clean.
- No new eslint-disable comments unless justified.
- No new TypeScript errors.
- Both fixes are bounded to the named files.

## What you do NOT do

- Do NOT modify source files.
- Do NOT run `git commit`.
- Do NOT run browser tests.

## Output

`handoffs/evaluator-result.md` per template. Include per-sub-task audit results and final verdict.

Then `handoffs/process-reflection-evaluator.md`.
