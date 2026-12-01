# Task Creation Result — ifm-7.5-4

## Task overview

ifm-7.5-4 closes MT-2 from the manual-test findings — a bounded UX fix in `src/components/InactiveFieldsPanel.tsx` where the per-row Copy-to-clipboard handler currently runs every value through `JSON.stringify` (line 28-35). For primitive string values (the common case — an inactive field's string value like `'hello'`), the clipboard ends up with `'"hello"'` (with literal double quotes); pasting into a text editor shows the quote marks rather than the intended raw text. The fix branches on the value's runtime type: strings → raw; numbers / booleans / null → `String(value)`; objects / arrays → `JSON.stringify` (preserved). The deliverable is a small change in the component (either a module-level `serialiseForClipboard` helper or an inline discrimination inside `handleCopy`) plus updated unit tests covering each branch. The original failing test at line ~111 (which asserts `JSON.stringify('Old Title Value')`) is updated to match the new contract.

This is the smallest task in Phase 7.5 (30min complexity per the task index). Bounded scope, no cross-task dependencies, no browser test, no PHP changes. The task has no dependencies in the index (`dependencies: []`); tasks run sequentially via `work-next` and execution order is determined by `work-next`'s priority logic.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` rather than `react-component.md`. The change is a single function (`handleCopy`) inside an existing React component plus its unit tests; `react-component.md`'s hook patterns, prop interfaces, render structure, and five-touchpoint field-type checklist do not add value for a bounded handler swap. `general.md`'s lighter discipline (read the existing code, make the change, update tests, run validations) fits cleanly.

The evaluator prompt adapts `templates/evaluator/prompt.md` with Phase 2 (Browser Testing) skipped entirely — `browser` is not in validations. Phase 1 covers type-check / lint / test; Phase 3 (Qualitative Review) is task-tuned with four audits: clipboard discrimination correctness, test coverage per branch, `applyClipboardMock` test discipline (lesson `userEvent-clipboard-polyfill-collision` weight 2), and out-of-scope containment.

The documentation prompt uses `templates/documentation/standard.md` rather than the deviation variant. The task has pre-pinned decisions (the clipboard contract is explicit in the prompt — strings raw, primitives `String(value)`, objects/arrays JSON), no significant runtime-discovery surface.

## Validations rationale

The validations array is `[type-check, lint, test]`, matching what the task index already declared. Per-validation rationale:

- **type-check** (`npm run type-check`): the new branch logic must satisfy the `Field` type (string | number | boolean | null | object | array). TypeScript catches missing branch coverage if the helper's signature is typed as `(value: Field) => string`.
- **lint** (`npm run lint`): ESLint config present; React + TS rules apply.
- **test** (`npm run test --`): unit tests are the primary acceptance signal. The existing `InactiveFieldsPanel.test.tsx` (~135 lines with the existing clipboard mock setup via `applyClipboardMock`) is extended with per-branch coverage.

Excluded:
- **build**: not in validations. A component-internal handler change doesn't affect bundle structure; type-check covers the TS-level concern.
- **browser**: clipboard contract is unit-testable. Lesson `userEvent-clipboard-polyfill-collision` (weight 2) exists because unit tests with the polyfill-handling mock are the right layer for clipboard behaviour. A Playwright test would add docker preflight + bundle rebuild + wall-clock budget for no additional signal.
- **php-test**: no PHP changes.
- **lint-config**: no YAML field-type changes.

## Prompt design choices

The generator prompt is optimised for one thing a generic prompt would not enforce: **the clipboard contract is explicit and pre-pinned**. The branch table (string → raw; number/boolean → `String(value)`; null → `'null'`; undefined → `''`; object/array → JSON) is given verbatim in the prompt. The generator implements; no design decisions left to the agent. This minimises iter-1 → iter-2 cycles where the generator might pick a different shape (e.g., "always raw, including JSON-shaped values cast to string" or "always JSON, with strings unwrapped after").

Two minor decisions are open with low cost:
1. Module-level helper vs inline function inside `handleCopy`. The prompt notes "either is fine; document the choice" — neither is wrong, and the unit test reads the same either way (the test exercises the public component, not the helper directly).
2. Test rename vs split. The existing test at line ~111 ("copy button calls navigator.clipboard.writeText with JSON-serialised value") can be renamed in place (with assertion updated) or split into per-branch tests. Either produces correct coverage.

One context file was chosen:

- **`generator/predecessor-output.md`** — verbatim slice of the current `handleCopy` (the bug shape), the `Field` type framing, the existing `InactiveFieldsPanel.test.tsx` patterns (especially the `applyClipboardMock` helper from lesson `userEvent-clipboard-polyfill-collision`), and the explicit note that `ComponentCard.tsx`'s section-copy action is OUT OF SCOPE (different feature, different clipboard wire format).

A second candidate (`generator/integration-sites.md`) was considered but excluded — there's only one file to touch (plus its sibling test), the change is contained, and the predecessor-output file already names the test file's path and the patterns. Adding a sites file would be overhead.

## Concerns and risks

1. **The existing test at line ~111 might surprise iter-1**. The current assertion `expect(mockClipboardWrite).toHaveBeenCalledWith(JSON.stringify('Old Title Value'))` is correct against the buggy implementation. After the fix, the assertion's expected value is `'Old Title Value'` (no JSON wrap). The generator may forget to update this assertion and Phase 1's `test` gate then fails — iter-2 fixes it. Mitigation: the prompt explicitly names this assertion update in the "What you must deliver" section.

2. **`undefined` value handling is defensive but unlikely**. A `Field` value stored in `lostValues` should never be `undefined` (the reconciler doesn't produce undefined; `lostValues` carries the actual orphaned values). The prompt names `undefined` for completeness and assigns it `''`. If the generator omits the undefined branch (treating it as "shouldn't happen"), the helper might throw a runtime error if it ever does happen — but this is bounded by the type system and unit tests don't exercise undefined either. Either including or omitting the undefined branch is acceptable; the evaluator's audit notes both as valid.

3. **Test-failures-never-out-of-scope discipline applies (lesson weight 5)**. If extending `InactiveFieldsPanel.test.tsx` introduces a regression elsewhere (e.g., a shared mock that breaks an existing test), the generator must fix it in scope. The evaluator's `npm run test --` (full suite, not targeted) catches this.

4. **File-level overlap with ifm-7.5-5**. ifm-7.5-5 also touches `InactiveFieldsPanel.tsx` (for MT-1's accordion border issue at ~line 118; this task's `handleCopy` is at ~line 28-35). The two edits are semantically orthogonal and on non-adjacent lines. Tasks run sequentially via `work-next`, so whichever runs second simply works against the first's committed state — no special coordination required. Documented in predecessor-output.md as a cross-task awareness note.

5. **No deviation budget impact expected**. The prompt's pre-pinned decisions are pre-approved (helper-vs-inline, test-rename-vs-split, undefined-handling). No runtime-discovery is expected — if one occurs, it's a real surprise.

6. **`applyClipboardMock` discipline is binding for new tests**. Each new test that uses `userEvent.setup()` must call `applyClipboardMock()` afterwards (lesson weight 2). The existing test file's pattern is clear; the evaluator audits via grep. If the generator copy-pastes a test template that omits the call, the test will silently fail to mock the clipboard — usually visible as the assertion calling on `mockClipboardWrite` zero times. Iter-1 catches this.

7. **Browser test omitted intentionally**. The lesson-driven rationale is that unit tests are the right layer. If a future regression surfaces that unit tests miss (e.g., a real-browser permissions prompt issue), that's a follow-up — not in scope for this task. The task-creation-result records the choice so the phase reviewer sees the rationale.
