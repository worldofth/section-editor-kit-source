# Process Reflection — Evaluator — ifm-7.5-4

## What went smoothly

- Mechanical checks were all green on first run. No baseline triage was needed.
- The `serialiseForClipboard` implementation is clean and the branch logic is exactly correct. The generator's ESLint deviation (not exporting the helper) was well-reasoned and documented.
- The `applyClipboardMock` ordering discipline was applied correctly in all tests — no instances of `userEvent.setup()` without an immediately following `applyClipboardMock()` in the clipboard path.
- Out-of-scope audit was clean. The working-tree diff contained only the two expected source files.

## What triggered the `iterate`

A single finding: the evaluator prompt's test coverage audit explicitly lists six branches including `number` and `boolean`, but neither has a test. The generator correctly identified these as dead code paths (they are not in the `Field` union type) but implemented them in the helper "for forward safety." When dead-code branches are implemented in the helper, the prompt's coverage mandate still applies — the branches exist in the code and the prompt asks that they each have a test.

The fix is minimal: two tests using the same `as unknown as Field` cast pattern already present in the object-branch test.

## What the generator could do to avoid this pattern

When implementing defensive branches that are typed-out of range (e.g. `number | boolean` not in `Field`), either:

1. Include the tests at the time of writing (even if cast-only), recognising that the evaluator prompt will check each implemented branch, or
2. Remove the branches entirely if they can never be reached by the type — "forward safety" is a weaker justification when the prompt explicitly audits test coverage per branch.

The generator chose option 2's reasoning (dead code) but option 1's implementation (the branches exist). The evaluator's job is to apply the prompt's stated requirements, not to accept a type-analysis justification for skipping what the prompt lists as required.

## Discipline notes

- Stash-test pattern was not needed (all checks passed).
- Browser testing was correctly skipped (`browser` not in validations).
- Verdict `iterate` with `next_step: generator` is appropriate — the finding is real but small and clearly actionable.
