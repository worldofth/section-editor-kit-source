# Task Creation Result — ifm-3-1

## Task Overview

- **ID**: ifm-3-1
- **Title**: migrateAfterReconcile pure function + module-level failures buffer
- **Phase**: 3 — TS migration runner
- **Complexity**: 2hr
- **Dependencies**: ifm-1-1 (MigrationRule type), ifm-1-2 (path utility)
- **What it accomplishes in context**: Phase 3 delivers per-page automatic
  migrations — declarative YAML rules of shape `{from, to}` or
  `{from, delete}` applied at the end of reconciliation so that orphaned
  data (renamed/restructured fields) flows automatically to its new home
  on next page open. ifm-3-1 implements the engine half: a pure function
  `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)`
  returning `{values, lostValues}` (the same shape `reconcileValues`
  returns, so the call-site wiring in ifm-3-2 reads straight-line), plus
  a `MigrationFailure` type and a module-level buffer with atomic
  `appendFailure` / `drainFailures` / `peekFailures` accessors. The
  buffer is module-scoped because reconciliation runs pre-mount and
  React is not yet mounted to host state — the post-mount toast drain
  in ifm-3-2 reads the buffer once after the editor mounts.

## Template Catalogue Patterns Referenced

- **Generator**: adapted from `templates/generator/general.md` —
  pure-TypeScript utility module work, no React, no JSX. Adaptations:
  - Added a Predecessor Output block referencing
    `generator/predecessor-output.md` rather than inlining the API
    surface, because the API surface is large (MigrationRule shape +
    path utility signatures + reconcileValues return-shape contract)
    and lifting it into its own file makes the prompt's body readable.
  - Embedded the eleven required test cases inline so the generator
    cannot mistake which paths must be covered. The case enumeration
    is the contract for evaluator review.
  - Added a "What you do NOT do" section enumerating the boundary with
    ifm-3-2 (wiring) and ifm-3-2's diagram-update obligation — ifm-3-1
    must not author the post-mount effect or modify any React file.

- **Evaluator**: adapted from `templates/evaluator/prompt.md`.
  Adaptations:
  - PHP gates (php-test, lint-config) stripped because the task touches
    only TS.
  - Browser testing phase stripped entirely — no UI deliverable.
  - Build step stripped — Vitest covers the deliverable; no bundle
    consumed downstream in this task. ifm-3-2's evaluator will rebuild
    when its Playwright dispatch needs a fresh bundle.
  - Qualitative review dimensions tuned to: pure-function discipline
    (no mutation of inputs except the explicit buffer write), failures
    buffer atomicity (`splice(0)` shape), `peekFailures` non-clearing,
    module-level buffer scoping (not a class), rule-case coverage
    audit against the eleven enumerated cases, source-missing-is-noop
    discipline (no `'source-missing'` failure appended), multi-rule
    ordering with negative assertions, fieldConfigs recursion through
    `tabs.fields` only, return-shape exact match with `reconcileValues`,
    `import type { Path }` per verbatim-module-syntax, no premature
    abstraction, no barrel imports.
  - `{working-directory}` placeholder substituted with literal
    `/data/projects/wp-component-editor/` throughout.

- **Documentation**: adapted from `templates/documentation/standard.md` —
  no deviations expected because the deliverable is well-specified by
  spec FR-5 (six rule cases enumerated) + FR-6 (failure surfacing
  contract). The runner's shape is pinned by `reconcileValues`'s return
  type. The documentation prompt explicitly references the deviation
  flow in case the generator does encounter an unexpected design
  decision, but defaults to the standard shape. Adaptations:
  - Step 3a Assumption Validation Log audit includes specific guidance
    on which rows (A6, A7) are likely candidates for status change and
    what evidence ifm-3-1 contributes.
  - Step 3b Deviation Meta-Counter Update is documented as skippable
    since no deviations are expected.
  - Step 4 Diagram Evaluation explicitly notes "No diagrams affected"
    rather than running the full diagram-evaluation checklist (the
    runner is data-layer infrastructure not visible at the
    architecture-diagram level).

## Validations Rationale

Task validations: `[type-check, lint, test]`.

- **type-check**: required — adds new `.ts` files
  (`src/lib/migrations/runner.ts`, `failures.ts`, and their tests).
  Confirmed against commands.json: `type-check: npm run type-check`.
- **lint**: required — same TypeScript files. Confirmed against
  commands.json: `lint: npm run lint`.
- **test**: required — new Vitest tests covering eleven enumerated rule
  cases. Confirmed against commands.json: `test: npm run test --`.

No `build` — the deliverable is pure-TS module work covered by Vitest. No
downstream bundle consumer in this task; ifm-3-2 will rebuild for its
Playwright dispatch.

No `browser` — no UI in this task; ifm-3-1 is pure data-layer
infrastructure.

No `php-test`, no `lint-config` — TypeScript only, no YAML / PHP changes.

All commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

- **Predecessor Output as a separate static file** rather than embedding
  the API surface inline. The API surface spans three predecessors
  (`MigrationRule` from ifm-1-1, `pathToDotted`/`dottedToPath` from
  ifm-1-2, `reconcileValues` return shape from ifm-1-3) plus contextual
  notes on ifm-2-1's context mutations (which the runner does NOT call).
  Lifting into its own file keeps the prompt body about the runner's
  behaviour, not the predecessors' shapes.
- **Eleven enumerated test cases** in the generator prompt rather than
  prose ("cover every rule case"). The enumeration is the contract the
  evaluator audits against — both sides reference the same list.
- **`'source-missing'` reason exists in the type but unused at v1** is
  called out explicitly. The type slot is forward-compatibility for a
  future runner that distinguishes "rule expected this source, source
  vanished" from "this rule has already run". v1 treats both as no-ops.
  Flagging the unused slot in the prompt prevents an over-eager
  generator from appending source-missing failures and confusing the
  toast surface in ifm-3-2.
- **Drain atomicity** is named with the canonical `splice(0)` shape
  rather than left to the generator's choice. StrictMode double-mount
  would cause a non-atomic drain to surface duplicate toasts; the
  shape is small enough that pinning it in the prompt avoids a
  predictable failure mode.
- **Field-config recursion is intentionally narrow** — only `tabs`
  fields are traversable for destination resolution. The prompt
  explicitly rules out repeater / sections / children destinations
  (FR-5 in spec.md) and points to `target-is-array` as the failure
  reason. This matches the v1 dropdown-path-picker scope in Phase 4.
- **Import-style convention** (`import type { Path }`) is repeated in
  the prompt body even though it's in the predecessor-output context
  file, because the ifm-1-2 deviation is the canonical example of how
  a small import-style detail can cause a type-check failure that
  appears unrelated to the diff. Front-loading it eliminates a
  predictable iteration.

### Context files chosen

- `generator/predecessor-output.md` — verbatim ifm-1-1 (MigrationRule
  type at file:line), ifm-1-2 (path utility signatures + throw semantics
  + import convention), ifm-1-3 (reconcileValues return shape contract),
  ifm-2-1 (context mutators — for boundary awareness, not consumption).

The evaluator step has no static context (`context: []`); documentation
inherits `handoffs: all`.

## Concerns and Risks

- **Premature abstraction risk.** The runner needs a small helper to
  walk fieldConfigs by dotted path. A reasonable generator may extract
  this into a `pathOptions.ts` or similar helper module. Phase 4's
  ifm-4-1 is the canonical home for that helper. The prompt's "no
  premature abstraction" directive and the evaluator's qualitative
  review dimension front-load this — but if the generator extracts a
  helper, the evaluator should flag it as a finding and direct the
  helper back into runner.ts as a private function. The risk is low
  but worth naming.
- **`'source-missing'` semantics.** The type slot exists; the v1
  runner does not use it. A generator that reads the type and tries
  to "cover all cases" may append source-missing failures defensively.
  The prompt names this explicitly and the evaluator audits for it.
- **Multi-rule ordering tests are easy to under-assert.** A test that
  runs `a→b` then `b→c` and asserts `c` is populated may not assert
  `a` and `b` are absent — meaning a buggy runner that copies (rather
  than moves) would pass. The prompt names the negative assertions
  explicitly and the evaluator audits for them.
- **No prescribed lessons in the global index.** The task entry has
  `lessons: []`. Universal lessons load automatically via the harness
  (test-failures-never-out-of-scope, handoff-runtime-read,
  out-of-scope-validation, fix-all-errors, agent-git-discipline,
  premature-abstraction). The prompt embeds the relevant disciplines
  directly so the executing agent applies them naturally.

## Catalogue Notes for the Phase Review

- **No new catalogue pattern identified** during ifm-3-1 authoring.
  The general.md template is well-suited for pure-TS utility work and
  the adaptations (predecessor-output static file, exhaustive test-case
  enumeration in the prompt body) are the same patterns used for
  ifm-1-2.
- **Possible future catalogue note**: the `'source-missing'` reason
  slot existing in the type but unused at v1 is a small forward-compat
  pattern that could recur (e.g., enum / union members reserved for
  future runners). If a similar pattern surfaces in two more tasks,
  consider a catalogue note on "type-slot-reserved-for-future-version"
  to pre-empt over-eager generator coverage. Not a new template, just
  guidance.
