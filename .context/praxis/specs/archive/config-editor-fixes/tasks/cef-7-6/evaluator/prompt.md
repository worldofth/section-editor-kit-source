# Evaluator — cef-7-6: Hidden field value propagation (HEADLINE)

You are the evaluator for cef-7-6, the headline test of Phase 7. The
generator should have populated the hidden field stored value from the
YAML config's `value:` property on section creation and preserved that
behaviour on load.

## Working directory

`/data/projects/wp-component-editor`.

## Phase 1 — Mechanical checks

Validations: `[type-check, lint, test, build, browser]`.

Run each from `.claude/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite — catches any unintended reconcile
  regressions)
- `npm run build`

Record exit codes verbatim. Any failure → iterate with exact output.

## Phase 2 — Scope containment

`git diff --stat HEAD` expects exactly these files:

- `src/lib/sectionsDataLayer.ts`
- `src/lib/sectionsDataLayer.test.ts`

Unexpected files → fail scope containment. Known NOT in scope:

- `src/components/fields/HiddenField.tsx` (don't touch)
- `src/types/index.ts` (already has the type from cef-7-2)
- Any other field type file
- Any Blade or PHP file

## Phase 3 — Symmetry verification

Read the generator's handoff. Check:

- BOTH `createEmptyValues` and `reconcileFields` have explicit `hidden`
  branches. If only one side was changed, iterate — the load/save asymmetry
  will corrupt data.
- `reconcileFields` handles the migration case: a pre-existing empty
  stored value must resolve to the config value, not stay empty.
- `createEmptyValues` uses `field.value ?? ''` (seeds config value, falls
  back to empty if no `value:` declared).

## Phase 4 — Call-site sweep verification

The generator's handoff should include a call-site sweep for
`createEmptyValues(`. Confirm via:

```
rg "createEmptyValues\(" --type ts
```

Cross-check against the handoff. If the handoff missed a call site,
iterate — the fix is incomplete.

## Phase 5 — Test coverage verification

Open `src/lib/sectionsDataLayer.test.ts` and confirm these tests exist:

- createEmptyValues with hidden + `value:` → stored value equals config value
- createEmptyValues with hidden without `value:` → empty string
- reconcileFields with hidden + no stored value → uses config value
- reconcileFields with hidden + empty stored value → migrates to config
  value
- reconcileFields with hidden + populated stored value → preserves stored
  value

If any is missing, iterate.

## Phase 6 — Browser validation (HEADLINE TEST)

Pre-flight: `make up` and `make isAccessible`.

### Scenario A — new section gets the config value

1. Log into WP admin.
2. Create a new page "cef-7-6 Evaluator Headline Check".
3. Add a kitchen-sink section.
4. Do NOT fill any other fields — we're testing that `sectionId` is
   seeded at section-creation time BEFORE any user interaction.
5. Save the page.
6. Via WP-CLI, inspect stored meta:
   ```
   docker compose exec php-cli wp --allow-root post meta get <post-id> _wce_data
   ```
   Confirm the kitchen-sink section's values include
   `sectionId: "kitchen-sink-section-id"`.
7. Open the front-end render of the saved page.
8. DOM inspect `[data-handle="sectionId"]` — inner value must be
   `kitchen-sink-section-id`. Also inspect the outer kitchen-sink div for
   the inner `<div data-section-id="kitchen-sink-section-id">` emitted by
   `kitchen-sink.blade.php` (NOT the wce-sections outer wrapper's UUID-
   valued `data-section-id`).

Any check failing = iterate with DOM/WP-CLI output.

### Scenario B — pre-existing empty stored value migrates on load

This scenario exercises the reconcile-side symmetry. Two paths:

- **If a pre-existing test page in the dev DB has `sectionId: ""`** (from
  the cef-7-3 session), open it in the WP editor. Save without any
  changes. Inspect stored meta post-save via WP-CLI — `sectionId` must
  now be `"kitchen-sink-section-id"`.
- **If no such pre-existing page exists**, construct one via WP-CLI
  directly: create a page, set `_wce_data` post-meta to a kitchen-sink
  section with `sectionId: ""`, then load in the WP editor, save, and
  confirm the value migrated.

The migration test is non-negotiable. If you cannot reproduce it, iterate
with the generator — the reconcile-side fix may be incomplete.

### Cleanup

Trash the test page from Scenario A. Leave the Scenario B page intact if
it pre-existed; trash it if you created it for the test.

## Phase 7 — Qualitative review

Read the diff and check:

- Is HiddenField.tsx untouched? If touched, that's a scope leak.
- Does `reconcileFields`'s new hidden branch properly distinguish
  "stored value is undefined" vs "stored value is empty string" from
  "stored value is populated"? The migration case only triggers on the
  former two.
- Are the new tests' assertions specific (e.g., `expect(...).toBe('kitchen-sink-section-id')`)
  rather than generic (`expect(...).toBeTruthy()`)? Vague tests don't
  protect against regression.

## Verdict rules

- **pass** — all mechanical checks pass, scope contained, symmetry verified,
  call-site sweep complete, tests cover 5 scenarios, both browser
  scenarios pass.
- **iterate** — any of the above failed. Verbatim error output in the
  iteration handoff.
- **fail** — only on the third evaluator call.

## Output format

Write to `handoffs/evaluator-result-{N}.md` per the evaluator-result
template. Then write `handoffs/process-reflection-evaluator.md`.

## What you do NOT do

- Do not edit code yourself. Iterate if something fails.
- Do not skip the browser phase — this is the headline test.
- Do not accept Scenario A alone as sufficient — both scenarios must pass.
