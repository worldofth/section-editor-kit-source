# Task Creation Result: cef-4-2

## Task Overview

- **ID**: cef-4-2
- **Title**: Fix childrenMultiple storage-key mismatch (DL-2)
- **Phase**: 4
- **Complexity**: 30min
- **What it accomplishes**: Renames the transformer's internal storage key from `childrenMultiple` to `multiple` so it matches the handle declared in `children.yaml`. Restores `featureList.multiple: true` round-trip fidelity.

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` (adapting)

Customisations:

- Inlined the DL-2 finding verbatim — short enough that no separate `findings-extract.md` was needed
- Embedded `reconciliation-awareness` via the children.yaml binding-handle reminder and explicit "browser round-trip catches what unit tests cannot" framing
- Added cross-cutting grep instruction (per general.md's discipline) — the generator must grep for every `childrenMultiple` reference and decide for each
- Added Predecessor Output instruction to read cef-4-1's generator-result handoff at runtime (cef-4-1 modified the same `case 'children'` branches; line numbers may have shifted)
- Explicit out-of-scope list naming sibling findings (DL-1/DL-4 already done by cef-4-1, DL-3/SD-1/SD-2b future tasks)

### Evaluator: `templates/evaluator/php-evaluator.md` (adapting)

Customisations:

- Validations are `[php-test, browser]` — no TypeScript checks. The php-evaluator template already strips them by default.
- Pre-filled PHP/WordPress qualitative review dimensions retained from the template (namespaces, sanitisation, capability checks, DB access)
- Browser scenario tuned to verify `featureList.multiple: true` is restored after the round-trip
- Added explicit grep-back check in qualitative review: confirm zero remaining `childrenMultiple` references in plugin or `src/`
- Added DL-1/DL-4/SD-2a regression-check list — these MUST stay fixed (cef-4-1 fixed them); the evaluator flags any reappearance as a hard failure
- Added DL-3/SD-1/SD-2b expected-drift list so the evaluator does not flag those as task failures

### Documentation: `templates/documentation/standard.md` (as-is)

Standard variant. Doc agent will switch to deviation autonomously if generator reports significant deviation.

## Validations Rationale

`[php-test, browser]`

- `php-test`: ConfigTransformer.php change needs PHPUnit coverage
- `browser`: round-trip is the load-bearing verification — unit tests can pass even with the bug intact (the React side never receives the value, but the PHP side reads what it writes)

No TypeScript checks because the change is pure PHP — no `src/` files touched.

All commands confirmed in `.claude/config/commands.json`.

## Prompt Design Choices

The prompt is short by design — the fix is mechanical (a single key rename in two sites). Key choices:

- **DL-2 inlined verbatim** instead of an extracted context file. The finding is two paragraphs; a separate file would add indirection without benefit.
- **Cross-cutting grep enforced** rather than implied. The general.md template's discipline is invoked explicitly because the rename has cross-cutting potential (PHP, possibly React, possibly tests).
- **Predecessor Output points at cef-4-1's runtime handoff**, not at hardcoded line numbers. cef-4-1 modified the same `case 'children'` branches; the generator must read the post-cef-4-1 state.
- **Reconciliation-awareness lesson framing**: the bug is a textbook reconciliation-awareness case (silent data loss because storage key mismatched form handle). The prompt names it explicitly so the generator's verification mindset is browser-first.

## Concerns and Risks

- **cef-4-1 line-number drift**: the prompt instructs the generator to re-read the current state. If cef-4-1's diff was large (e.g., it restructured `case 'children'` significantly), the generator may need to spend a few minutes orienting. Acceptable risk — the alternative is hardcoding numbers that may be stale.
- **No React-side findings expected**: the bug is PHP-only because the React side already binds to `multiple`. If the cross-cutting grep finds React-side references to `childrenMultiple`, those are bugs that will be unmasked by the rename. The generator handles them in the same commit.
- **No diagram impact**: `diagrams: []`. The change is internal to a step the architecture diagrams already show generically.

## Predecessor Deviations

cef-4-1 outcome unknown at authoring time (cef-4-2 is being authored alongside cef-4-1, before cef-4-1 has executed). The prompt instructs the generator to read cef-4-1's generator-result handoff at runtime to discover any drift in line numbers, helper names, or function structure.
