# Task Creation Result: cef-4-4

## Task Overview

- **ID**: cef-4-4
- **Title**: Stabilise select.options key ordering (SD-1)
- **Phase**: 4
- **Complexity**: 30min
- **What it accomplishes**: Reorders the append sequence in `buildTypeOptionsForConfig` `case 'select'` so `options` appears before `display`/`searchable`/`multiple` in the serialised YAML output, matching the canonical authoring order in showcase.yaml.

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` (adapting)

Customisations:

- Inlined SD-1 verbatim — short enough that no separate findings extract is needed
- Pre-decided fix shape: reorder appends so `options` precedes `display`/`searchable`/`multiple`. Source-fixture convention is the reference.
- Predecessor Output instruction to read all three prior cef-4 task handoffs at runtime — three predecessors all touched ConfigTransformer.php (cef-4-1 children, cef-4-2 childrenMultiple rename, cef-4-3 possibly added `case 'hidden'`)
- Added regression-check instruction: confirm no other case in `buildTypeOptionsForConfig` depends on the old order
- Cross-cutting grep for `buildTypeOptionsForConfig` and `stripIds` to find any sibling site that might need the same treatment

### Evaluator: `templates/evaluator/php-evaluator.md` (adapting)

Customisations:

- Validations are `[php-test, browser]` — php-evaluator handles by default
- Pre-filled PHP/WordPress qualitative review dimensions retained
- Browser scenario tuned to verify `fontSize` select.options ordering (options before display)
- Added Sibling Select Regression Check — other selects in showcase.yaml that previously round-tripped cleanly must continue to do so after the case-wide reorder
- Expected-drift list updated: DL-1/DL-2/DL-3/DL-4/SD-2a should already be fixed (regressions are hard failures); SD-1 must be fixed by this task; SD-2b/cosmetic still expected

### Documentation: `templates/documentation/standard.md` (as-is)

Standard variant. Doc agent will switch to deviation autonomously if generator deviated significantly (e.g., extended the fix to sibling cases).

## Validations Rationale

`[php-test, browser]`

- `php-test`: `case 'select'` change needs PHPUnit coverage; the case is exercised by any select-bearing fixture
- `browser`: round-trip is the only reliable way to verify the YAML output ordering matches the source-fixture convention

No TypeScript checks because the change is pure PHP.

## Prompt Design Choices

The prompt is short by design — the fix is mechanical. Key choices:

- **SD-1 inlined verbatim** instead of a separate context file. The finding is one paragraph plus a transformer location; no benefit to indirection.
- **Predecessor handoffs read at runtime** for cef-4-1, cef-4-2, cef-4-3 because all three modified `ConfigTransformer.php`.
- **Regression check enforced** for sibling cases — the prompt asks the generator to scan and document decisions, not to fix everything aggressively.
- **No prescribed lessons** — `lessons: []` per the index. The generator may apply `fix-all-errors` discipline if sweeping siblings, and the doc prompt accommodates that disclosure.

## Concerns and Risks

- **Sibling-case sweep risk**: if the generator extends the fix to other cases (`multi-select`, `radio`, `checkbox`) where the source convention is the same, that is good. If those cases use a different source convention, the sweep would create new drift. The evaluator's Sibling Select Regression Check catches this.
- **PHP test brittleness**: existing tests may assert on the old key order. The generator must update those assertions in the same commit.
- **Cosmetic vs structural classification**: SD-1 is cosmetic in YAML semantics but has authoring significance. The fix value is reducing audit noise on every future round-trip, not data correctness. The browser test verifies the ordering matches the source — that is sufficient verification.

## Predecessor Deviations

Three predecessor outcomes unknown at authoring time. The prompt instructs the generator to read all three handoffs at runtime to discover any drift in line numbers, helper names, or transformer structure. cef-4-3 is the most likely to have shifted line numbers if it added a `case 'hidden'`.
