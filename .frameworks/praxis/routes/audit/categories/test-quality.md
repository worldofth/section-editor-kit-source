---
id: test-quality
title: Test Quality
applicability: scope: "**/*.test.{ts,tsx}"
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Test files that pass the test runner without providing meaningful signal about the production code's correctness. Three primary shapes:

**Assertion-free or structurally-only tests** — tests that call `expect(result).toBeDefined()`, `expect(result).not.toBeNull()`, or `expect(result).toBeInstanceOf(SomeClass)` as their only assertions. These confirm the function returned something but not whether it returned the correct thing. A refactor that silently changes the returned shape still passes.

**Mock-of-mock chains** — tests where the inner mock obscures the contract being tested. When a mock returns a mock that itself returns a mock, the test exercises the test infrastructure rather than the production contract. A production-code change that breaks the actual integration leaves all mock-of-mock tests green.

**Happy-path-only coverage** — test files that exercise only the success path without testing null inputs, empty collections, error states, or boundary values. The coverage number may be high, but the test suite is blind to any failure mode outside the happy path.

## Deterministic pre-filter

Partial — enumerate all test files as the candidate set:

```bash
rg --files -g '**/*.test.{ts,tsx}' .
```

This is a scope filter, not a finding filter — every test file in the output enters the candidate set. The finder then reads each file and applies quality judgement per file. The command does not identify which files have quality issues; it narrows the universe of files the finder must read.

## Exemplar findings

- GOOD: `src/components/FieldEditor.test.tsx:34` — the only assertion in the `renders correctly` test is `expect(container).not.toBeNull()`. The test confirms the component mounted but not that any expected element is present; a render that produces an empty div passes.
- GOOD: `src/data/reconciler.test.ts:88` — `reconcileFields` is tested only with a valid, fully-populated input; no test covers `null`, `[]`, or a fields array with missing required keys. The error path in the production function has zero test coverage.
- BAD: Flagging a test that uses `expect(result).toBeDefined()` as part of a multi-assertion block — if the same test also asserts on specific properties, the structural assertion is a warm-up, not the only coverage.
- BAD: Flagging a test file that explicitly scopes itself to happy-path cases and documents that scope (e.g., a `describe('happy path')` block with a comment explaining that edge cases are in a separate integration-test file).

## Prompt fragment

For each test file in the candidate set, read the file and evaluate quality:

1. Scan all `it()`/`test()` blocks. Count assertions per block. Flag blocks with zero meaningful assertions or only structural assertions (`toBeDefined`, `not.toBeNull`, `toBeInstanceOf` without a specific class check).
2. Trace mock chains. If a mock's return value is itself a mock object with mocked methods, and those mocked methods are the only thing the test exercises, flag as mock-of-mock.
3. Review `describe()` groupings for gap coverage: is there a block for error inputs, null values, or edge cases? If the file has zero blocks covering failure paths and the production code has explicit error branches, flag as happy-path-only.
4. Output one finding per test block or per file (for file-level coverage gaps), citing file:line and the quality classification.

Do NOT suggest rewrites — audit only. Do NOT flag every test in the candidate set; only tests that fail the quality threshold above.

## Do NOT flag

- Don't flag tests that lack assertions if they are explicit smoke tests where the no-throw is the intended assertion — a smoke test that calls a function and verifies it does not throw is a valid test shape when the intent is documented.
- Don't flag mock-of-mock chains if the inner mock is for a side-effect boundary (e.g., a mock of `console.error` to assert a warning is emitted) — side-effect boundary mocks serve a different purpose than contract-testing mocks.
- Don't flag happy-path-only coverage in spec files that explicitly document their scope as happy-path (e.g., a `describe('success path')` block with a sibling `describe` referencing a separate error-path file).
- Don't flag test helper files that do not contain `it()`/`test()` calls — helpers are infrastructure, not test cases.
- Don't flag snapshot tests as assertion-free — snapshot assertions are structural but intentional; flag them only when the snapshot is an empty or trivially small structure.

## Lesson references

(none — test-quality is a read-checkable structural category scoped to test files; it detects tests that provide no meaningful production-correctness signal rather than applying a single-discipline lesson. No existing lesson directly codifies test-assertion quality requirements for this project.)
