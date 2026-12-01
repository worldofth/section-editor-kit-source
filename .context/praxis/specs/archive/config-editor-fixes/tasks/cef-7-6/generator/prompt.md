# Generator — cef-7-6: Hidden field value propagation (HEADLINE)

You are a generator closing the headline test of Phase 7. cef-4-3
established the hidden field type with a config-side `value:` property.
cef-7-2 authored a kitchen-sink fixture using it. cef-7-3 verified that
**the value never reaches stored state** — a new section's `sectionId`
stores `""` instead of `"kitchen-sink-section-id"`, the DOM
`[data-section-id]` attribute on the rendered page is empty, and the whole
point of cef-7 goes unfulfilled.

Your job: make the value propagate from YAML config to stored values on
section creation (save-side), and handle pre-existing stored empties on
load (load-side). Two insertion points, one file, clear contract.

## Task overview

- **Finding**: F-4 (sectionId fail-save). Full detail in
  `generator/findings-extract.md`.
- **Insertion points**: two fall-through branches in
  `src/lib/sectionsDataLayer.ts` — `createEmptyValues` at ~line 426 and
  `reconcileFields` at ~line 314. Concrete line numbers and proposed
  code in `generator/surface-notes.md`.
- **Validations**: type-check, lint, test, build, browser.

## Predecessor output

cef-7-2 added `value?: string` to the hidden-field branch of the
SectionConfigField union in `src/types/index.ts`. The type contract for
this fix is already in place — no type changes expected.

cef-7-4 (Blade fixture fixes) and cef-7-5 (multi-value storage shape) run
in parallel with cef-7-6. They touch different surfaces; coordination is
handled by the orchestrator.

Read the findings-extract and surface-notes before writing code. Do not
assume line numbers are current — re-read the file.

## How to work

### Step 1 — Confirm the insertion points

Open `src/lib/sectionsDataLayer.ts` and locate:

1. `createEmptyValues` — the fall-through branch defaulting to `''`
2. `reconcileFields` — the fall-through branch defaulting to `currentValue ?? ''`

Both should be present, both handle the `hidden` type implicitly via the
fall-through. Confirm by searching the file for `'hidden'` — it should NOT
appear as an explicit branch anywhere today.

### Step 2 — Apply the fix to both sides

Add an explicit `hidden` branch in each function, per the pattern in
`surface-notes.md`:

- createEmptyValues: `values[field.handle] = field.value ?? ''` — the
  config value seeds new sections.
- reconcileFields: preserve stored value if truthy; otherwise use config
  value. This handles both new sections (stored value undefined) AND
  pre-fix sections (stored value `""`).

Do not modify HiddenField.tsx. Do not modify the types. Do not change any
other field type's branch.

### Step 3 — Grep every createEmptyValues call site

Per `mutation-context-wiring` lesson: if any section-add code path
bypasses createEmptyValues, the fix is silently incomplete. Run:

```
rg "createEmptyValues\(" --type ts
```

Confirm every call passes the field configs for the newly-created section.
If any call site constructs section values manually, document it and
extend the fix there.

### Step 4 — Write tests

In `src/lib/sectionsDataLayer.test.ts` add the test cases listed at the
bottom of `surface-notes.md`:

- createEmptyValues: hidden field with `value:` → stored value matches.
- createEmptyValues: hidden field without `value:` → `''` (backward compat).
- reconcileFields: no stored value → uses config value.
- reconcileFields: pre-existing empty stored value → migrates to config
  value.
- reconcileFields: populated stored value → preserved.

### Step 5 — Local verification

- `npm run type-check`
- `npm run lint`
- `npm run test -- src/lib/sectionsDataLayer.test.ts`  (your new tests)
- `npm run test --`  (full suite — catches regressions)
- `npm run build`

All must pass. No partial hand-off.

### Step 6 — Scope check

`git diff --stat HEAD` should show two files modified:

- `src/lib/sectionsDataLayer.ts`
- `src/lib/sectionsDataLayer.test.ts`

Nothing else. If the type file or HiddenField.tsx shows in the diff,
revert those changes — they are not in scope for this task.

## Lessons in play

- **reconciliation-awareness** — the save-side and load-side changes must
  be symmetric. A save-only fix that seeds the value but a load-side that
  doesn't preserve it will silently revert on the next page load. Both
  insertion points in the same commit.
- **mutation-context-wiring** — grep every createEmptyValues call site.
  Every section-add path must reach the updated function.

Read each at `.claude/lessons/{id}.md`.

## Output format

Write to `handoffs/generator-result-{N}.md` per
`.claude/templates/handoff/generator-result.md`. Include:

- **Summary**: two-sentence description of what changed.
- **Files changed**: sectionsDataLayer.ts + sectionsDataLayer.test.ts.
  If anything else, justify.
- **createEmptyValues change**: old code → new code snippet.
- **reconcileFields change**: old code → new code snippet, including the
  migration logic for pre-existing empty values.
- **Call-site sweep**: list of `createEmptyValues` call sites with a
  one-line per-site note confirming each reaches the updated function.
- **Tests added**: list test names and what each asserts.
- **Acceptance evidence prep**: DOM selector the evaluator should check
  (`[data-section-id]` on the kitchen-sink outer div AND
  `[data-handle="sectionId"]` inner value).
- **Deviations**: expected none. Record any departures.

After the implementation work, write `handoffs/process-reflection-generator.md`
per `.claude/templates/handoff/process-reflection.md`.
