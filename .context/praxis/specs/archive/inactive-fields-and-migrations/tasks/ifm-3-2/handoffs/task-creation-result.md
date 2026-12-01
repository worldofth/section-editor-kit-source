# Task Creation Result — ifm-3-2

## Task Overview

- **ID**: ifm-3-2
- **Title**: Wire migrateAfterReconcile into main.tsx + post-mount
  toast drain in App.tsx
- **Phase**: 3 — TS migration runner
- **Complexity**: 2hr
- **Dependencies**: ifm-3-1 (`migrateAfterReconcile` + failures
  buffer)
- **What it accomplishes in context**: Phase 3's user-facing half.
  ifm-3-1 built the pure migration engine and the module-level
  failures buffer; ifm-3-2 wires the engine into the editor load
  path and adds a post-mount React effect that drains the buffer
  and surfaces toasts. The architectural shape is a one-line
  insertion in `main.tsx` (between `reconcileValues` and the
  `<App>` mount) plus a new `useMigrationFailureDrain` hook called
  from `AppContent`, mirroring `useGlobalSectionOrphanReconciliation`'s
  post-mount-async pattern. The deliverable closes AC-3 (move rule
  applies on next reconciliation) and AC-4 (failure toast surfaces
  for missing target with no data destruction).

## Template Catalogue Patterns Referenced

- **Generator**: adapted from `templates/generator/react-component.md`.
  Adaptations:
  - Two static context files (predecessor-output + wiring-sites)
    rather than one, because the two have orthogonal concerns:
    predecessor-output is API reference (`migrateAfterReconcile`
    signature, failure buffer accessors, ifm-1-3's main.tsx
    wrapper-shape detection that must not regress), wiring-sites
    is architectural decision (call-site location, hook shape,
    StrictMode discipline, toast format). Mixing them dilutes both;
    the split mirrors the ifm-2-1 precedent for two-file static
    context.
  - The "walk the actual component tree before threading props"
    directive (added per ifm-1-review) is load-bearing here: the
    drain effect must live in `AppContent` (inside
    EditorStateProvider, beside the existing
    `useGlobalSectionOrphanReconciliation`), NOT in `App`. The
    prompt's "Walk the tree before threading" section explicitly
    enumerates the three load-bearing facts (orphan-reconciliation
    call site, Toaster mount location, EditorStateProvider
    boundary) for the generator to verify against current code.
  - The "Playwright Specs Authored Alongside React Components"
    section (added per ifm-2-review) is directly invoked: spot-check
    flavour, independent tests with try/finally cleanup, no shared
    `createdPostId`, DnD-kit accessible-name awareness via
    `data-slot` / `aria-controls` locators.
  - The DnD-kit accessible-name hazard from ifm-2-1's iteration-2
    deviation is quoted verbatim in `predecessor-output.md` so the
    spec author knows the constraint from the first write rather
    than discovering it during a failed Playwright iteration.

- **Evaluator**: adapted from `templates/evaluator/prompt.md`.
  Adaptations:
  - PHP gates (php-test, lint-config) stripped — purely TS/React
    work.
  - Browser testing phase uses the Playwright-Dispatch Variant
    (NOT agent-browser interactive). Spec is spot-check flavour
    with 120 000 ms per-project budget.
  - Multi-layer assertion audit is a first-class qualitative review
    dimension and adds a Layer 3 invariant specific to ifm-3-2: the
    synchronous reconcile-then-migrate invariant means the spec
    does NOT see the pre-migration state at any frame; if the spec
    asserts on the orphan key during initial mount, the sync
    invariant is broken.
  - Qualitative review dimensions tuned to: post-mount-async pattern
    adherence (mountedRef shape, drainFailures atomicity),
    synchronous migrate call (NOT inside reconcileValues or a React
    effect), StrictMode atomic drain (one toast per failure even
    under double-mount), toast message format matches FR-6 verbatim,
    sonner usage (`toast.error`), call-site location in AppContent,
    main.tsx wrapper-shape detection NOT modified, `?? []` fallback
    for `config.migrations`, no `EditorStateContext` mutation from
    drain effect, mock referential stability, import conventions,
    bundle rebuild precondition, Playwright spec independence,
    attribute-precise locators.
  - `{working-directory}` placeholder substituted with literal
    `/data/projects/wp-component-editor/` throughout.

- **Documentation**: adapted from
  `templates/documentation/deviation.md`. Deviation is expected
  because the task explicitly leaves two design decisions to the
  generator:
  1. Drain effect as dedicated hook
     (`src/hooks/useMigrationFailureDrain.ts`) vs inline useEffect
     in `AppContent`. Both acceptable; the prompt recommends the
     hook shape for testability and mirror-symmetry with
     `useGlobalSectionOrphanReconciliation`.
  2. Toast format function placement (inline in hook vs separate
     builder module). Both acceptable; the prompt recommends inline
     because there is exactly one consumer and three reason values.
  Both deviations are `pre_approved: true, budget_counted: false`
  (planner-acknowledged design space, not scope expansion).
  - Step 3a Assumption Validation Log audit gives specific guidance
    for A6 (TS-side validation completion) and A7 (StrictMode +
    module-level buffer + post-mount drain — primed to confirm at
    this task with both unit-test and Playwright-spec evidence).
  - Step 4 Diagram Evaluation explicitly flags
    `architecture/reconciliation-flow.md` for STALE diagnosis and
    recommends a follow-up update task rather than updating in this
    step.

## Validations Rationale

Task validations: `[type-check, lint, test, browser]`.

- **type-check**: required — modifies `.tsx` files (main.tsx,
  App.tsx) and adds new `.ts` files (new hook + test).
- **lint**: required — same TypeScript file set.
- **test**: required — Vitest tests for the new hook with
  `renderHook`; coverage of empty buffer, single failure, multiple
  failures, StrictMode double-mount, source-missing fall-through.
- **browser**: required — new Playwright spec covering happy-path
  migration and target-missing failure. Layer 1 (UI) + Layer 2
  (hidden-input readback) + Layer 3 (synchronous invariant).

No `build` in the validations array because the evaluator runs
`build:free` and `build:premium` explicitly in Phase 1 as a
precondition for the Playwright dispatch (bundle-rebuild-precondition
discipline). The validations array doesn't need to duplicate it.

No `php-test`, no `lint-config` — purely TS/React work.

All commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

- **Recommended shape vs accepted alternative**. The prompt
  explicitly endorses Shape A (dedicated hook) over Shape B (inline
  useEffect) but accepts both. Naming both options up-front prevents
  the generator from feeling boxed into one choice that may turn out
  to be inconvenient at test time; recording either choice as a
  deviation in the documentation step provides an audit trail.
- **Verbatim FR-6 toast format**. The "Migration failed: target
  path \`<to>\` does not exist in the current config." phrasing is
  pinned verbatim because it is part of the user-facing surface
  contract. A generator that paraphrased the phrasing would
  technically satisfy AC-4 but diverge from FR-6 — the evaluator
  audits for verbatim match. The target-is-array message is
  intentionally not pinned because the spec does not specify
  phrasing for it; any reasonable user-facing form is acceptable.
- **StrictMode mountedRef shape is named explicitly**. The pattern
  `{ current: true }` vs `useRef(true)` is the canonical
  StrictMode pitfall named in lesson `strict-mode-mounted-ref`
  (weight 2). The prompt and evaluator both name the correct shape
  explicitly so the generator does not re-derive it from first
  principles. The orphan-reconciliation hook is also cited as the
  worked example.
- **The `config.migrations ?? []` fallback** is named explicitly
  in the prompt. Every existing config in the repo has no
  `migrations` key (the field was added in ifm-1-1 as an optional);
  without the fallback, the runner receives `undefined` and either
  crashes or produces undefined behaviour. Front-loading the
  fallback eliminates a predictable iteration.
- **Test cases enumerated explicitly** in the generator prompt for
  the hook test file (six cases). Same discipline as ifm-3-1 — the
  enumeration is the contract the evaluator audits against.
- **The Layer 3 invariant** (synchronous reconcile-then-migrate)
  is a new audit dimension added specifically for this task. The
  invariant is not visible in spec.md's testing strategy but
  follows directly from the Architecture Overview's "Reconcile→
  migrate composition" section. Naming it as Layer 3 makes the
  audit auditable: the spec must assert on the migrated state as
  the first observable frame, not transition through the
  pre-migrate state.

### Context files chosen

- `generator/predecessor-output.md` — verbatim ifm-3-1 API surface
  + load-bearing details from ifm-1-3 (main.tsx wrapper-shape
  detection that must not regress) + ifm-2-1's DnD-kit
  accessible-name hazard (for the Playwright spec author).
- `generator/wiring-sites.md` — architectural-decision-context
  framing call-site location, hook shape (Shape A recommended,
  Shape B accepted), StrictMode discipline, toast message format
  with concrete TypeScript snippets, and a clear "Where the new
  code lives" table mapping each touched file to its expected
  change.

Both files load as static context for the generator step (see
`index.yaml`'s `context:` array). Evaluator step has no static
context (`context: []`); documentation step inherits `handoffs: all`.

## Concerns and Risks

- **StrictMode subtlety risk**. The atomic drain in ifm-3-1
  produces one toast per failure even under StrictMode's double
  mount. The mountedRef shape in ifm-3-2's drain hook is a
  belt-and-braces guard. A generator that uses `useRef(true)`
  produces a hook that works fine in production (single mount) and
  fine in StrictMode in this scenario (because the drain is
  atomic), but fails the corresponding unit test. The prompt and
  evaluator both name the correct shape explicitly; the unit test
  for StrictMode double-mount is the regression net.
- **Bundle rebuild precondition recurrence**. ifm-2-1's iteration
  loop hit this risk. The evaluator's Phase 1 explicitly runs both
  `build:free` and `build:premium` as a precondition for the
  Playwright dispatch. The generator prompt also names the rebuild
  explicitly in the validation loop. The risk recurs across
  iterations if the agents skip the rebuild step.
- **DnD-kit locator hazard in Playwright spec**. The spec
  scenarios are simpler than ifm-2-1's (they exercise migrate-then-
  toast, not section-card UI directly). But if the spec asserts on
  the InactiveFieldsPanel's presence or contents for the
  target-missing scenario (because the orphan key remains in
  lostValues and should be surfaced), the DnD-kit hazard applies.
  The prompt names the hazard and points to
  `tests/e2e/free/inactive-fields.spec.ts` as the worked example.
- **A7 validation primed but not guaranteed**. The Assumption
  Validation Log row A7 is primed to confirm at this task — both
  unit-test (StrictMode double-mount) and Playwright-spec
  (failure-toast scenario) evidence land here. The documentation
  step's Step 3a explicitly directs the documentation agent to
  perform the row-status shift. Risk: if the unit test for
  StrictMode double-mount is missing or the Playwright failure
  scenario doesn't surface a toast (because the generator forgot
  the `toast.error` call), A7 stays Pending despite the
  opportunity. The evaluator audits for both.
- **Diagram update deferred, not skipped**. The
  `architecture/reconciliation-flow.md` diagram should gain a new
  terminal step after Step 3 (Track newly orphaned values). The
  documentation prompt directs the documentation agent to mark the
  diagram STALE and recommend a follow-up update task — but does
  NOT update the diagram in this step. A future task (Phase 4 when
  the MigrationsEditor lands, or sooner if the phase review flags
  the staleness as blocking) is the canonical home for the
  refresh.

## Catalogue Notes for the Phase Review

- **Reinforced pattern**: the architectural-decision-context shape
  for static context files continues to earn its place. The
  wiring-sites file resolves three orthogonal decisions
  (call-site, hook shape, StrictMode discipline) plus a fourth
  (toast format placement) that the generator wouldn't have
  arrived at by reading the spec alone. This is now the third
  application of the pattern (ifm-1-3 had the App.tsx 4th-file
  insight discovered at runtime; ifm-2-1 had the
  ComponentBody/TopLevelFields redirect; ifm-3-2 has the
  AppContent + Shape A/B decision).
- **Possible catalogue addition**: the "Layer 3 invariant" framing
  is new — the Playwright multi-layer assertion shape (Layer 1 UI
  + Layer 2 readback) gains a third layer for synchronous-state
  invariants. If a future task also requires a pre-mount-state
  invariant (e.g., a feature where the initial render must reflect
  a transformation rather than a transition), the pattern recurs.
  Not a new template, just guidance for the multi-layer assertion
  lesson if the pattern hits a third concrete instance.
- **Reinforced pattern**: `mountedRef = { current: true }` shape
  vs `useRef(true)` is now cited in three places (the lesson
  itself, `useGlobalSectionOrphanReconciliation`'s comment, and
  this prompt). The recurrence is evidence the lesson is
  load-bearing; consider promoting from weight 2 to weight 3 if
  another task in the spec or beyond hits the same pitfall.
