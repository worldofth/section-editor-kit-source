# Generator — cef-7-5: Multi-value field storage shape

You are a generator closing a multi-surface bug: React multi-value select
and checkbox fields store values as comma-separated strings while every
downstream consumer expects arrays. The stored data in WordPress is
`"gamma,alpha"` / `"feature-1,feature-3"` rather than `["gamma","alpha"]` /
`["feature-1","feature-3"]`, and the kitchen-sink Blade's array-guarded
iteration pattern correctly detects this as "not an array" and renders
EMPTY.

## Task overview

- **Findings to close**: F-2 (ksSelectMultiple + ksCheckbox) — both share
  root cause.
- **Scope is multi-surface** (React + Data layer + possibly PHP). Generator
  chooses the fix surface after investigating the code. Document the choice
  with reasoning in the handoff.
- **Validations**: type-check, lint, test, build, php-test, browser. This
  is a full-stack change; every check matters.

Full failure detail is in `generator/findings-extract.md`. Surface map and
decision framework are in `generator/surface-map.md`. Read both before
writing code.

## Predecessor output

cef-7-3 surfaced F-2. cef-7-4 fixes a different bug class in the same
test fixture (`kitchen-sink.blade.php`) — cef-7-4 and cef-7-5 can run
concurrently. cef-7-4 does NOT touch the ksSelectMultiple or ksCheckbox
Blade blocks; those are in your scope.

No relevant predecessor deviations. cef-7-2 (fixture authoring) added a
`value?: string` to the hidden field union in `src/types/index.ts`; your
type-check work on select/checkbox is orthogonal.

## How to work

### Step 1 — Investigate the surface

Read the files listed in `generator/surface-map.md`. At minimum:

- `src/components/fields/SelectField.tsx` (storage origin)
- `src/components/fields/CheckboxField.tsx` (storage origin)
- `src/lib/sectionsDataLayer.ts` (createEmptyValues, reconcileValues)
- `src/types/index.ts` (select / checkbox SectionConfigField types)
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
  (select + checkbox branches both directions)
- `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php`
  (existing round-trip tests)

Decide your fix surface. The surface map argues for "React stores arrays,
PHP handles arrays natively" as the default — but only if investigation
supports it. If you find a blocker (e.g. another consumer elsewhere relies
on strings), document it and pick a different path.

### Step 2 — Design the fix

Before writing code, sketch the change set:

- **Files you'll touch** (list them with planned edits).
- **Type changes** (what types widen from `string` to `string[]`, or what
  union members are added).
- **Data-layer migration strategy** — how `reconcileValues` handles existing
  string-shaped stored values. Migration on load is the `reconciliation-
  awareness` lesson's canonical pattern.
- **Round-trip symmetry** — what you change on the save side; what you
  change on the load side; how you confirm they match. The lesson exists
  because one-sided shape changes silently corrupt data.
- **Test changes** — which existing tests will assert on specific shapes
  and need updating; any new tests covering the migration path.

Include this sketch in your handoff as a "change plan" section.

### Step 3 — Implement

Make the changes. Follow the `refactors-replace` principle where relevant:
if you change the storage shape, remove the old-shape code path completely
(do not keep both alive "just in case"). Exception: the reconcile-on-load
migration path can tolerate the old shape, since pre-existing saved data
may still be in it.

### Step 4 — Local verification

- `npm run type-check`
- `npm run lint`
- `npm run test --` (scope: the affected test files first, then full suite)
- `npm run build`
- `make test` (PHP tests via php-cli container; requires `make up` succeeded)

All must pass. Do not hand off a partial state. If a pre-existing failing
test surfaces, apply `fix-all-errors` — understand it, fix it if related,
or clearly document why it's orthogonal.

### Step 5 — Data migration verification

If you introduced a migration path on load, add a test that covers:

- Old string-shaped stored value loads into array-shaped React state
- The next save produces the new array shape
- Round-trip from old → load (migrate) → save → load (no migration needed)
  → save — all consistent

The data layer tests in `src/lib/sectionsDataLayer.test.ts` are a natural
home for this.

### Step 6 — Browser sanity (self-check)

Do NOT run the evaluator's full browser scenario yourself. Your change will
be verified in the browser by the evaluator. But before handing off:

- `make up` and `make isAccessible`
- A quick WP-CLI check: if you can, add a kitchen-sink section to a test
  page, populate ksSelectMultiple / ksCheckbox with two values, save, and
  `wp --allow-root post meta get <id> _wce_data` — confirm the stored
  shape is array JSON.

This is optional verification, not mandatory. If you skip it, the evaluator
will catch any issue.

## Lessons in play

- **reconciliation-awareness** — multi-value field shape changes are
  symmetric load/save. Ensure ConfigTransformer's both directions move
  together.
- **fix-all-errors** — if you encounter tests asserting on the old shape,
  update them; if you encounter other multi-value fields with the same
  issue (button-group multi variant?), fix them too in the same change
  set.
- **compound-field-storage** — the lesson's pattern (store real objects
  transparent to the data layer) maps directly to arrays here: make the
  data layer handle arrays naturally without special-casing.
- **refactors-replace** — if the storage-shape change constitutes a
  refactor, remove the old code path (comma-string emission) rather than
  keeping both.

Read all four at `.claude/lessons/{id}.md`.

## Output format

Write to `handoffs/generator-result-{N}.md`. Follow
`.claude/templates/handoff/generator-result.md`. At minimum include:

- **Summary**: what surface you fixed and why.
- **Change plan** (from Step 2): the pre-implementation sketch.
- **Sweep table**: every multi-value field type that might share the bug
  class (select multi, checkbox, button-group multi variant, etc.), with
  a decision + reason column.
- **Files changed** with a one-line description per file.
- **Round-trip symmetry check**: save path changed? load path changed?
  both? how you verified.
- **Migration strategy**: a one-paragraph description of the load-side
  migration for pre-existing string-shaped data.
- **Test changes**: list test files modified, what assertions changed,
  what new tests were added.
- **Deviations**: since this task's documentation is the deviation variant,
  record any significant departure from the surface-map's recommended
  default (approach 1). If you picked approach 1, state so — the evaluator
  will cross-check.

After completing all implementation work, write a brief process reflection
to `handoffs/process-reflection-generator.md` per
`.claude/templates/handoff/process-reflection.md`.
