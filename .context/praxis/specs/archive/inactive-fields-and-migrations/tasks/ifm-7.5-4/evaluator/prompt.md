# Evaluator — ifm-7.5-4: Clipboard primitive fix

You are the evaluator for ifm-7.5-4. Adapt the standard `templates/evaluator/prompt.md` discipline. Mechanical checks + qualitative review. No browser dispatch. Write a verdict: `pass`, `iterate`, or `fail`.

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical Checks (collect-all)

Task's `validations` array: `[type-check, lint, test]`. No build, no browser, no php-test.

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
```

The full `npm run test --` is preferred over a targeted `-- src/components/InactiveFieldsPanel.test.tsx` to confirm no regression elsewhere (lesson `test-failures-never-out-of-scope` weight 5).

### Baseline-failure triage (diagnostic only)

Stash-test pattern for diagnosis. Verdict is still `iterate`/`fail` on mechanical failure regardless of `baseline: true` classification.

## Phase 2 — Browser Testing

**SKIP**. `browser` not in validations. Set browser status to `not-applicable`.

## Phase 3 — Qualitative Code Review

Run only if Phase 1 passes.

### The clipboard discrimination audit

Read the updated `handleCopy` (or the new `serialiseForClipboard` helper). Verify each branch:

1. **`typeof value === 'string'`** → returns `value` directly (no JSON wrapping).
2. **`typeof value === 'number' || typeof value === 'boolean'`** → returns `String(value)`.
3. **`value === null`** → returns `'null'` (literal 4-character string).
4. **`value === undefined`** → handled gracefully (the prompt says "shouldn't happen for stored Field values" but defensive code is OK; returning `''` is acceptable).
5. **Default (objects, arrays)** → `JSON.stringify(value)`.

Verify the branch order — strings checked before object/array (otherwise `typeof string === 'object'` was never true anyway, but the ordering is clearer with primitives first). Any missing branch or wrong return is a finding.

### Test coverage audit

Read `InactiveFieldsPanel.test.tsx`. Verify a test exists for each branch:
- String value → asserts clipboard call with raw string (no quotes).
- Number value → asserts `String(value)`.
- Boolean value → asserts `String(value)`.
- Null value → asserts `'null'`.
- Object value → asserts `JSON.stringify(value)`.
- Array value → asserts `JSON.stringify(value)`.

The original failing test (line ~111 asserting `JSON.stringify('Old Title Value')`) MUST be updated — either deleted/replaced or its assertion changed to the raw string. If the original still asserts the wrapped form, that's a finding.

### Test discipline audit

Verify each clipboard-exercising test calls `applyClipboardMock()` AFTER `userEvent.setup()` (lesson `userEvent-clipboard-polyfill-collision` weight 2). Grep:

```bash
rg -n "applyClipboardMock|userEvent.setup" src/components/InactiveFieldsPanel.test.tsx
```

Each `userEvent.setup()` call should be followed by `applyClipboardMock()` in the same test body. If a new test sets up userEvent but skips `applyClipboardMock`, that test will flake — finding.

### Out-of-scope audit

Read the diff. Verify the change is bounded:
- Only `InactiveFieldsPanel.tsx` and `InactiveFieldsPanel.test.tsx` touched (or a new helper extracted to a shared location, but that would be unusual scope expansion).
- `ComponentCard.tsx` not touched (different copy action).
- `clipboardApi.ts` not touched (different feature).
- Out-of-scope edits are findings (lesson `out-of-scope-validation` weight 5).

### General code-review dimensions

- The helper (if extracted) has a clear name (`serialiseForClipboard`, `valueToClipboardString`, etc.).
- The helper's TypeScript signature is `(value: Field) => string`.
- No new lint warnings introduced.
- Toast call sites unchanged.

## What you do NOT do

- Do NOT modify source files.
- Do NOT run `git commit`.
- Do NOT run browser tests.

## Output

`handoffs/evaluator-result.md` per the template. Include per-check status, audit results, verdict.

Then `handoffs/process-reflection-evaluator.md`.
