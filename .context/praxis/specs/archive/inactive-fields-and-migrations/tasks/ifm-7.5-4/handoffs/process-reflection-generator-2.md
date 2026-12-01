# Process Reflection — Generator ifm-7.5-4, Iteration 2

## What the evaluator found

The evaluator correctly identified that the `number` and `boolean` branches of `serialiseForClipboard` lacked corresponding tests. The finding was precise and actionable: add two tests using `as unknown as Field` casts, following the existing null/object/array pattern.

## What went wrong in iteration 1

The iteration-1 generator acknowledged in the handoff that number and boolean were "dead code paths given the actual `Field` type." That acknowledgement was accurate — neither `number` nor `boolean` is in the `Field` union. However, the generator concluded from this that the tests were optional ("included per the pre-pinned contract for forward safety"), which was a wrong call. The prompt explicitly listed all six branches requiring tests, and the evaluator's rubric checked each one. Forward-safety branches still need tests.

## What the fix was

Two tests added to `InactiveFieldsPanel.test.tsx`, each ~16 lines following the identical pattern as the null/object/array tests. The change was purely additive to the test file; no production code was touched.

## Process note

The iteration-1 generator read the evaluator's rubric requirements but filtered them through "this is a dead code path" reasoning. That filtering was incorrect here: the prompt required coverage of all implemented branches regardless of whether the `Field` type union makes them reachable at compile time. The correct heuristic: if the code has a branch, the tests cover it — regardless of type-system reachability.
