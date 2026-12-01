# Task Creation Result — cef-7-6

## Task overview

cef-7-6 is the HEADLINE test of Phase 7. cef-4-3 established the hidden
field type with a config-side `value:` property; cef-7-2 authored a
kitchen-sink fixture that uses it (`sectionId` field with
`value: kitchen-sink-section-id`); cef-7-3 verified the round-trip and
found the stored value is `""`, not the config value. The value never
propagates from YAML config to stored section values.

cef-7-6 closes this gap by adding an explicit `hidden` branch in both
`createEmptyValues` (save-side, new-section seeding) and `reconcileFields`
(load-side, legacy-data migration) in `src/lib/sectionsDataLayer.ts`.
Both sides must change together per the `reconciliation-awareness`
lesson.

This task's success unblocks Phase 7's core claim: the config editor
delivers end-to-end fidelity for every field type including hidden.

## Template catalogue patterns referenced

Generator prompt adapts `generator/react-component.md`. The advisory
template points to react-component because HiddenField is a React component
and the prescribed lessons include `mutation-context-wiring`. In practice
the substantive edits are in the data layer (sectionsDataLayer.ts), not
JSX — the react-component template's hook/prop patterns are less directly
relevant than its general component-reading discipline. The prompt
adapts by focusing the generator on the data-layer insertion points with
concrete file:line pointers, while the template's component-awareness
section is preserved in case the investigation reveals any missing React
state-sync issue (it shouldn't — HiddenField reads stored state via the
standard `value` prop; fix the upstream state and the component works).

Evaluator prompt adapts `evaluator/prompt.md`. Full TypeScript suite is
required because data-layer tests must catch regressions. Browser phase
is the headline verification: WP-CLI stored-meta inspection + DOM
verification on the rendered page. The migration scenario (pre-existing
empty stored value → migrates on load) is non-negotiable because the
`reconciliation-awareness` lesson's canonical failure is an asymmetric
save/load fix.

Documentation prompt uses `documentation/standard.md`. The fix has a
clear, well-bounded insertion point with no design latitude — the
approach is prescribed in the surface-notes. No deviation expected.

## Validations rationale

`validations: [type-check, lint, test, build, browser]`.

- `type-check` — data layer's hidden branch must typecheck against the
  `value?: string` type cef-7-2 added.
- `lint` — standard TS lint.
- `test` — data-layer tests are the primary coverage; new tests added.
- `build` — plugin bundle must compile.
- `browser` — stored shape (WP-CLI) + rendered DOM verification.
- `php-test` — NOT included. This task touches zero PHP. PHP side already
  round-trips the hidden field value correctly (cef-4-3 established
  ConfigTransformer handling); the React side was the gap.

All validations confirmed in `.claude/config/commands.json`.

## Prompt design choices

The generator prompt is optimised for **symmetric fix + migration path +
call-site sweep**. Three substantive risks:

1. **Asymmetric fix**. Generator fixes createEmptyValues but misses
   reconcileFields, or vice versa. Result: the value appears at section
   creation but vanishes on the next page load (or doesn't appear until
   after a load-migrate cycle, leaving fresh sections broken). Mitigation:
   prompt explicitly names BOTH insertion points. Evaluator Phase 3
   verifies both changed.

2. **Missing migration path**. The reconcileFields fix must handle
   pre-existing empty stored values, not just undefined values. Without
   migration logic, pages saved before this fix load with `""` and stay
   broken. Mitigation: surface-notes spells out the exact distinction
   between "undefined stored value" and "empty-string stored value";
   evaluator Phase 6 Scenario B explicitly tests migration.

3. **Bypassed call site**. `createEmptyValues` is called from multiple
   section-add paths. If any path constructs a section manually (e.g.
   via a legacy code route), the fix is silently incomplete. Mitigation:
   prompt requires a `rg "createEmptyValues\("` sweep with a per-call-
   site note in the handoff. Evaluator Phase 4 cross-checks.

Two static context files:

- `generator/findings-extract.md` — verbatim F-4 description, root cause,
  and scope fence.
- `generator/surface-notes.md` — concrete insertion points with proposed
  code snippets, rationale for the asymmetric reconcile logic, and
  pointers to the test file. Line numbers included as hints but the
  prompt explicitly instructs re-reading at runtime per `handoff-
  runtime-read`.

## Concerns and risks

- **Line-number drift**. Surface-notes cites lines ~391, ~426, ~196, ~314
  in sectionsDataLayer.ts. If cef-7-5 (running in parallel) lands changes
  to the same file first, these shift. Mitigation: prompt explicitly
  says re-read before editing; file identification by function name
  (`createEmptyValues`, `reconcileFields`) is stable.
- **cef-7-5 conflict on sectionsDataLayer.ts**. If cef-7-5 adds a
  `select`/`checkbox` branch to createEmptyValues for array defaults,
  cef-7-6 also needs to add a `hidden` branch. Two parallel tasks
  editing the same file risk merge conflicts. Mitigation: both fixes
  add discrete branches in the same switch-equivalent block; they should
  merge cleanly. Orchestrator handles rebase sequence. If a conflict
  arises, the second-merged task's evaluator will catch any break via
  the full test suite.
- **HiddenField.tsx scope creep**. The generator may see HiddenField.tsx
  and feel compelled to "also fix it". Prompt explicitly says do NOT
  modify it. Evaluator Phase 2 scope containment catches any accidental
  edit.
- **Migration logic over-triggers**. The reconcile-side migration resolves
  "stored empty string" → "config value". If a user intentionally set a
  hidden field to `""` via some flow, the migration would overwrite their
  intent. But hidden fields have no UI; users can't set them to empty
  string intentionally. Risk is acceptable.
- **Dev DB has pre-fix data**. The cef-7-3 browser session saved a page
  with `sectionId: ""`. That page is trashed but the trash retains data.
  Scenario B in the evaluator exercises migration; pass validates the
  reconcile symmetry.
- **Cold-start via ConfigProvider caching**. ConfigProvider's useMemo
  caches the resolved section configs. If the generator changes the
  config shape upstream (they shouldn't — the types are fine), a stale
  memo could serve the old shape. Not a real risk for cef-7-6 but worth
  noting that reconcile runs pre-mount, so no memo interaction.
