# Evaluator — cef-7-5: Multi-value field storage shape

You are the evaluator for cef-7-5, a multi-surface fix aligning React multi-
value select and checkbox storage with the array shape expected downstream.
Your job is to run every validation in the task's array, verify round-trip
symmetry, and confirm the browser render produces the expected DOM.

## Working directory

`/data/projects/wp-component-editor`.

## Phase 1 — Mechanical checks

Validations array: `[type-check, lint, test, build, php-test, browser]`.

Run each via the command from `.claude/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite)
- `npm run build`
- `make test` (PHP via php-cli container; run `make up` first if Docker is
  down, idempotent)

Record exit code and any failing output VERBATIM in the evaluator handoff.
Never summarise. A failing check is a fail-fast signal: iterate with the
exact error the generator needs.

## Phase 2 — Scope containment

`git diff --stat HEAD` to inspect changed files. Expected-shape scope:

- `src/components/fields/SelectField.tsx` or `CheckboxField.tsx` — likely
- `src/lib/sectionsDataLayer.ts` — likely (migration path)
- `src/types/index.ts` — likely (type widening)
- Test files (`*.test.ts` / `*.test.tsx`) — likely
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
  — possibly, depending on surface choice
- `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php`
  — possibly
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  — ONLY the ksSelectMultiple (lines ~60-76) and ksCheckbox (lines ~79-93)
  blocks may be touched, and only if the storage-shape change required
  adjusting the Blade consumption. If the Blade was not touched, that's
  fine — the existing `is_array` guard handles arrays natively.

Unexpected-shape scope (FAIL the iteration):

- Other kitchen-sink.blade.php blocks (cef-7-4 territory)
- HiddenField.tsx or related (cef-7-6 territory)
- Unrelated field components
- Unrelated PHP files

## Phase 3 — Round-trip symmetry check (qualitative, but crucial)

Read the generator's change plan and round-trip-symmetry section in the
handoff. Cross-check against the diff:

- If the React side now emits array values, does the save path (ConfigTransformer
  write direction, or the data layer serialise) receive and store arrays?
- If the load path normalises string → array for legacy data, does the save
  path NOT also do that (to avoid double-normalisation)?
- Are both sides of any changed signature covered by tests?

If the symmetry check surfaces a gap (e.g. save side updated but load side
still produces strings), that is a reconciliation-awareness failure. Iterate.

## Phase 4 — Backward-compatibility test

The generator is expected to handle existing string-shaped stored values
gracefully. Run one of these to verify:

- Grep the test suite for a test that explicitly constructs an old-shape
  value and loads it. Run that test file.
- If no such test exists, the generator missed it — iterate.

## Phase 5 — Browser validation

Pre-flight: `make up` and `make isAccessible`.

Log into WP admin. Create a new page "cef-7-5 Evaluator Round-Trip Check",
add a kitchen-sink section. Populate:

- `ksSelectMultiple`: select Alpha and Gamma (two entries, same values cef-7-3 used)
- `ksCheckbox`: check Feature 1 and Feature 3

Save the page.

### Storage shape check

Via WP-CLI: `docker compose exec php-cli wp --allow-root post meta get <post-id> _wce_data`
(or equivalent; consult `.claude/config/commands.json` and Makefile for the
canonical invocation). The `_wce_data` blob contains the section tree in JSON.
Parse it and locate the kitchen-sink section's values. Confirm:

- `ksSelectMultiple` is a JSON array `["alpha","gamma"]` or `["gamma","alpha"]`
  (order may vary).
- `ksCheckbox` is a JSON array `["feature-1","feature-3"]`.

If either is still a string, iterate.

### React rehydration check

Reload the page in the WP editor. Confirm via DOM snapshot that:

- The ksSelectMultiple chip-display shows both "Alpha" and "Gamma" selected.
- The ksCheckbox UI shows Feature 1 and Feature 3 both checked.

This verifies the load path rehydrates correctly from the array shape.

### Front-end render check

View the published page. DOM inspect:

- `[data-handle="ksSelectMultiple"]` contains a `<ul>` with `<li>`s for
  each selected value (two `<li>` elements, non-empty).
- `[data-handle="ksCheckbox"]` contains a `<ul>` with `<li>`s for each
  checked value (two `<li>` elements, non-empty).

### Cleanup

Trash the test page. Leave pre-existing test pages untouched.

## Phase 6 — Qualitative review

Read the generator's handoff and the diff together. Flag:

- Dead code: if the generator adopted arrays but left any comma-split /
  comma-join code path alive. (refactors-replace lesson.)
- Missing migration test: if no test asserts that a string-shaped legacy
  value loads cleanly.
- Missed sibling: if the sweep table lists button-group multi (or any
  other multi-value candidate) and the generator didn't confirm its status
  either way.

## Verdict rules

- **pass** — all mechanical checks pass, scope contained, round-trip
  symmetric, backward-compat test present, all browser checks pass, no
  qualitative concerns.
- **iterate** — any of the above failed. Include verbatim output and
  specific file:line references so the generator can repair.
- **fail** — only on the third evaluator call if issues persist.

## Output format

Write to `handoffs/evaluator-result-{N}.md` per
`.claude/templates/handoff/evaluator-result.md`. Then write a process
reflection to `handoffs/process-reflection-evaluator.md`.

## What you do NOT do

- Do not edit code yourself. Iterate if something fails.
- Do not skip any validation in the task's array.
- Do not collapse failing output to a paraphrase.
