# Process Reflection — ftc-8-1 Generator

## What Went Well

**Schema discovery via lint-config scripts**: Rather than guessing YAML shapes from the prose in `field-type-yaml-recipes.md` (which had stale shapes for several field types), running `node scripts/lint-config.js tests/e2e/fixtures/sections` after each draft pass produced exact, actionable error messages. This converged to a valid fixture faster than any manual cross-referencing approach would have.

**wysiwyg double-encoding detection**: The Blade `{{ json_encode($data) }}` double-encoding issue surfaced clearly in the Layer-3 assertion diff (`&lt;p&gt;` vs `<p>`). Changing to plain text (no HTML tags) for the wysiwyg seed value was the correct minimal fix — no parser changes required.

**Sentinel shape fix was well-scoped**: The `readHiddenInputState` discriminator fix in `migrations-per-page.spec.ts` was surgical (adding one Shape-1 branch before the existing Shape-2 check) and did not require touching `HiddenInput.tsx` or any production code.

## What Was Difficult

**Recipe file vs live schema divergence**: `field-type-yaml-recipes.md` had several inaccuracies:
- `checkbox` was described as "boolean field, NO `options:` array" but the live schema requires `options: { options: [...] }` with multiple-choice entries
- `range` was documented as requiring top-level `min`/`max`/`step` but the live schema wraps these under `options:`
- `children` was documented with a `fields:` block but the live schema uses `sections:` with inline child-section configs

The canonical YAML files and lint output are more reliable than the recipe prose. Future generators should prioritise the live schema introspection path over recipe documentation.

**IFM-M3 assertion was non-obvious**: The assertion `not.toHaveProperty('newHandle')` looked plausible (if no migration ran, why would the key exist?) but `newHandle` being a configured field means it's always reconciled by the React data layer. The fix required understanding the difference between "migration wrote to this key" and "reconciliation initialized this key to empty string".

## Lessons Applied

- `test-failures-never-out-of-scope` (weight 5): fixed 2 pre-existing `migrations-per-page` failures as part of this task rather than deferring
- `cross-source-schema-parity` (weight 5): verified handle byte-for-byte consistency across fixture YAML, Chain 4, and Chain 4.3 before writing handoff
- Blade double-encoding lesson: wysiwyg values must use only HTML-safe content (no `<`, `>`, `&`) when seeded through the REST meta endpoint and read back via the fragments endpoint

## Suggested Follow-ups

None required for this phase. The kitchen-sink-free fixture and spec now exercise all 27 free-tier field types with Layer-0 structural, Layer-2 REST, and Layer-3 fragment readback coverage.
