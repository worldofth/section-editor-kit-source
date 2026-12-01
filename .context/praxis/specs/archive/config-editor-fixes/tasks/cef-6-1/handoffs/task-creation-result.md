# Task Creation Result: cef-6-1

## Task Overview

- **ID**: cef-6-1
- **Title**: Define COMMON_OPTION_HANDLES constant in FieldRenderer
- **Phase**: 6 — Two-tab field editor UX
- **Complexity**: 15min
- **Depends on**: cef-5-review

cef-6-1 is the first of two implementation tasks in Phase 6. Its deliverable is a single exported constant in `src/components/fields/FieldRenderer.tsx` that enumerates the five handles every common-options field-type YAML declares. It is the single source of truth cef-6-2 will consume to partition a field's editor into Content / Options tabs. No consumer wiring, no tests, no field-type YAML edits — those are scoped out to cef-6-2 and intentionally left alone here.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md`, **adapting**. The task is a small TypeScript constant addition — not component work (no JSX, no hooks, no test file), not a refactor (no removal), not a new field-type YAML. `general.md`'s surgical-edit and boundary guidance is the right fit. Adapted by prepending explicit "Read These First" direction to the field-type YAMLs so the generator uses exact handle names, adding a Boundaries section that explicitly fences out consumer wiring and YAML edits, and including a Validation Expectations section sized to the two mechanical checks.
- **Evaluator**: `templates/evaluator/prompt.md`, **adapting**. Stripped test/build/browser/php-test sections (not in validations array), stripped the form-rendering round-trip rules (no render), kept the ESLint unused-directive guidance, and tuned the qualitative review to five specific dimensions appropriate to a one-constant export: handle accuracy (cross-check against `text.yaml`), placement (co-location with registries), shape (`as const` tuple, not a `Set` or helper), scope containment (`git status` must show exactly one modified file), and no incidental refactoring.
- **Documentation**: `templates/documentation/standard.md`, **as-is**. No deviation expected for a 15-minute constant addition. No diagrams. Standard flow (progress session → progress index → tasks index → commit message → process reflection) applies unchanged.

## Validations Rationale

`validations: [type-check, lint]`.

- `type-check` included — TypeScript source change, and `as const` tuple typing must be exercised
- `lint` included — ESLint covers import/export conventions and formatting drift
- `test` excluded — no runtime branch logic introduced; typing and lint cover the surface area
- `build` excluded — no bundle-shape change; no chunk-splitting or feature-flag impact
- `browser` excluded — no render path touched
- `php-test` excluded — TypeScript task, no PHP change

Commands confirmed against `.claude/config/commands.json`: `type-check` → `npm run type-check`, `lint` → `npm run lint`. Both present.

## Prompt Design Choices

The generator prompt is optimised around a single risk: the plan text informally says "4 common options" but the field-type YAMLs split `showWhen` into two handles (`showWhenField` + `showWhenValue`) and spell `adornment` in the singular. A generator that follows the plan text verbatim will produce a subtly wrong constant (4 handles instead of 5, or plural `adornments`). The prompt resolves this by:

1. Opening with "Read These First (Runtime)" pointing at `text.yaml` and `post-object.yaml` as the canonical references
2. Stating the critical rule explicitly: "verify every handle against the YAML files before writing it... the YAML wins"
3. Showing the exact five-string literal inline so the generator has a target to match against
4. Asking the generator's handoff to confirm in its Deviations section whether the 5-handle count matched the plan's informal "4" wording — this surfaces the discrepancy for the evaluator and review

Boundaries are explicitly fenced: no consumer wiring (cef-6-2's job), no YAML edits, no tests, no runtime validation helper, no wrapper function. This resists the same `premature-abstraction` risk that Phase 6 has prescribed for cef-6-2 (the lesson is not in cef-6-1's `lessons` array, but the same discipline applies implicitly to a small-constant task).

The evaluator prompt mirrors the generator's discipline: it pre-names the five handles the constant must contain, instructs the evaluator to `rg` them out of `text.yaml`, and flags placement / shape / scope containment as first-class gates. Browser, test, build, and PHP-specific sections are stripped so the evaluator does not emit spurious "not applicable" noise.

Context files: none. Every reference the generator needs is a live file in the repo that will be read at runtime. Embedding copies would duplicate state and risk drift.

## Concerns and Risks

- **Discrepancy between plan and YAML**: The plan text says "4 common options" but the YAML truth is 5 handles. The generator prompt resolves this by naming the five handles inline and flagging the discrepancy back in the handoff. Low risk of a wrong constant going through if the generator follows the prompt; medium risk if it skims the prompt and copies the plan's "4".
- **Single-place consumer**: The constant will be imported by cef-6-2 in one file. The `premature-abstraction` principle says a one-liner used in one place does not merit a helper. This task takes that path: it exports the tuple, nothing else. If future phases surface a second consumer, that is the point at which a `isCommonOption(handle)` helper becomes justified — not before.
- **No predecessor to check**: Phase 5 did not touch `FieldRenderer.tsx`. The prompt's "Current File State" section is a one-paragraph note instead of a full Predecessor Output block; this is intentional for a first-task-of-phase with no file-overlap dependencies.
- **Thin validation coverage**: Only type-check + lint run. This is appropriate for a five-string-literal addition — a test would either be trivially `expect(COMMON_OPTION_HANDLES).toEqual(['showWhenField', ...])` (which does not add confidence beyond `as const`) or would belong in cef-6-2's partition-logic tests. If the evaluator's qualitative review catches a handle-spelling error, the iteration pays for itself; if it does not, the next iteration's cef-6-2 browser test would expose a wrong handle by showing an empty Options tab.
