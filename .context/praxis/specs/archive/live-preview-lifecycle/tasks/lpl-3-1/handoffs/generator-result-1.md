# Generator Result — lpl-3-1: Rewrite preview.ts as set-based mutations with the lifecycle contract

## What was implemented

Rewrote `src/preview/preview.ts`'s DOM-mutation core from the single-element-per-id `outerHTML`-swap
model to a set-based model where a section is the ORDERED SET of `[data-sek-sections]`-container
DIRECT CHILDREN carrying its id. Every insertion and removal now runs through the public theme-JS
lifecycle contract (`window.sekInit`/`window.sekDestroy`, bubbling `sek:init`/`sek:destroy`
CustomEvents, temporary in-place wrapper containers, batch ordering, and a jQuery `post-load` rider
per batch). The old `outerHTML` swap, the `firstElementChild` single-fragment parse, and the
unconditional `querySelectorAll('[data-section-id]')` untracked-removal sweep are deleted, not kept
alongside the new model (`refactors-replace`).

### Shipped lifecycle semantics

- **Hook signatures**: `window.sekInit?.(container: HTMLElement)` and
  `window.sekDestroy?.(container: HTMLElement)` — both optional; absence is a silent no-op (no
  logging, no error). Mirrored unconditionally by `new CustomEvent('sek:init'|'sek:destroy', {
  detail: { container }, bubbles: true })` dispatched on the same `container` argument.
- **The `container` argument on each side is the TEMP WRAPPER, never the outer `[data-sek-sections]`
  container.** Insert side: a fresh `<div>` is inserted into `[data-sek-sections]` at the target
  position, `wrapper.innerHTML = html` is set, then `sekInit`/`sek:init` fire on that wrapper while
  it (and its new children) are attached; the wrapper is then unwrapped via
  `wrapper.replaceWith(...wrapper.childNodes)`. Destroy side (symmetric): a fresh `<div>` is
  inserted immediately before the outgoing group's first element, the outgoing elements are MOVED
  into it (still attached to the document), `sekDestroy`/`sek:destroy` fire on that wrapper, then
  either the wrapper is removed immediately (plain removal) or kept attached one beat longer as a
  position placeholder (update path — see below) before being discarded.
- **Batch ordering** (one `sek:update` message = one batch, four phases): Phase 1 fires ALL destroy
  hooks — both a plain removal's outgoing set AND an update's outgoing set — while their DOM is
  still attached; a plain removal's wrapper is torn down immediately in this phase, an update's
  wrapper is kept attached as a **position placeholder**. Phase 2 performs ALL insertions: an
  update's new content is inserted immediately before its own still-attached placeholder (which is
  then discarded), and a brand-new insert's content is positioned via a live sibling search over
  `allSectionIds`; no hooks fire in this phase. Phase 3 fires ALL init hooks (for both updates' new
  content and brand-new inserts) and unwraps each wrapper. Phase 4 reorders element groups to match
  `allSectionIds` (no hooks — reorder never re-inits). The jQuery `post-load` rider fires once, after
  Phase 4, only if Phase 1–3 performed at least one destroy/insert/update (a reorder-only batch fires
  nothing).
- **Tracked-id seeding rule**: a `Set<string>` closed over inside `initPreview()`. Seeded once, at
  `initPreview()` call time, from the `[data-sek-sections]` container's direct-child anchor ids (the
  server-rendered top-level sections present at that moment — covers "user's first action is
  deleting a section"). Grown on every `sek:update` with every id in `msg.allSectionIds` and every
  key of `data.fragments`. Never shrunk within a page lifetime. Removal candidates are computed as
  `trackedIds − allSectionIds`; an id that was never seeded and never arrived in any message (e.g. a
  third-party script's anchor added to the container after `initPreview()` ran) is never a
  removal candidate, and a nested (non-direct-child) anchor is structurally unreachable by every
  `:scope > [data-section-id="…"]` query regardless of tracking.
- **Empty-container tolerance (Phase-4 obligation, added lpl-3-review L3)**: `sekInit(container)`
  may be called with a container that holds NO element carrying the section id. This happens for a
  brand-new section whose fragment is text-only (the accepted top-level-text-node limitation): the
  insert-side wrapper is populated via `innerHTML` and `sekInit`/`sek:init` fire on it regardless,
  before `replaceWith(...childNodes)` unwraps whatever is present. The reference `sekInit` in
  `app.js` (lpl-4-1) MUST tolerate this — query for its expected roots and no-op gracefully when the
  container yields none, rather than assuming the container always holds an anchored section root.
- **Both-shapes disposition**: normal marked-template fragments and FR5's legacy fallback-wrapped
  fragments parse identically from the client's perspective — both are "whatever elements are direct
  children of the temp wrapper after `innerHTML` is set, carrying the id via `data-section-id`." No
  client-side shape discrimination was added or is needed; the fallback-fragment describe block in
  the test rewrite exercises insert/update/remove against the legacy single-wrapper shape using the
  exact same code paths as the normal multi-root case.
- **`post-load` firing rule**: `typeof (window as SekWindow).jQuery !== 'undefined'` feature-detection
  (never imported); `window.jQuery(document.body).trigger('post-load')` fires exactly once per batch
  that performed at least one destroy, insert, or update — never for a reorder-only batch, never when
  jQuery is absent (silent no-op, no error).
- **`warnings` consumption** (FR5's fragments channel going live): after parsing the response, each
  entry in `data.warnings` (optional, only present when non-empty) is logged via
  `console.warn('[SEK Preview] ' + warning.message)` — the server-authored message already names the
  template and the fix.
- **`executeScroll`** now scopes to the `[data-sek-sections]` container and targets the group's FIRST
  element via `queryOwnSet(container, sectionId)[0]`; the scroll queue/pending mechanics are
  unchanged.

## Files changed

- `/data/projects/wp-component-editor/src/preview/preview.ts` — full rewrite of the mutation core.
  New module-level helpers: `queryOwnSet` (direct-child `:scope`-scoped id query), `fireLifecycle`
  (hook-call + CustomEvent dispatch), `beginDestroy` (destroy-side wrapper mechanics, returns the
  still-attached wrapper), `insertFragment` (insert-side wrapper insertion + `innerHTML`, hook/unwrap
  deferred to the batch's init phase), `findInsertionAnchor` (brand-new-insert sibling search),
  `reorderSections` (group-preserving reorder, tracked-and-present ids only). `executeScroll`
  rewritten to be container-scoped and group-first-element-targeting. `SekWindow` interface extended
  with optional `sekInit`/`sekDestroy`/`jQuery` members. `handleUpdate` rewritten to the four-phase
  batch algorithm described above; a local `trackedIds` Set added to the `initPreview()` closure,
  seeded from the container's direct children at call time. All abort/fetch scaffolding, status
  messaging, scroll queue/pending mechanics, message/click handlers, and the idempotent-cleanup
  re-entry mechanism are unchanged.
- `/data/projects/wp-component-editor/src/preview/preview.test.ts` — full rewrite (Write, not
  incremental Edit, given the scale of the change). Kept unchanged: `initPreview`, `origin
  validation`, `type prefix filtering`, `navigation prevention` describe blocks (verbatim). Rewrote
  `sek:update handling` (kept the four status/fetch tests verbatim; replaced the two DOM-shape tests
  with a container-scoped update test and an `allSectionIds`-absent no-insert test) and `section
  topology management` (all 7 tests ported to container-scoped, `:scope`-aware assertions; same
  behavioural coverage as before). Reworked all 6 `sek:scroll handling` tests to require a
  `[data-sek-sections]` container (the new model's `executeScroll` needs one). Added six new describe
  blocks per Deliverable 3's named acceptance points: `multi-root sections` (update/remove/reorder/
  scroll against a 2–3-root group), `lifecycle contract` (attached-state assertions for both hooks,
  hook-argument-is-the-wrapper-not-the-outer-container, batch-ordering across a mixed
  update+remove+insert message, CustomEvent bubbling + `detail.container`, hooks-absent silent
  no-op), `tracked-id removal scoping` (a late-added container-child anchor and a nested nested
  anchor both survive a removal-heavy batch), `fallback-fragment handling` (insert/update/remove of a
  legacy single-wrapper-shaped fragment), `post-load rider` (stubbed-jQuery fires once per mutating
  batch, no-stub doesn't throw, reorder-only doesn't fire), `warnings consumption` (one
  `console.warn` per entry with the `[SEK Preview]` prefix; absent key warns nothing), and `reorder
  identity preservation` (same DOM-node identity, no destroy/init/post-load on a reorder-only batch).
  Helper functions: `createSectionElements` (multi-root-capable; `createSectionElement` now delegates
  to it for the single-root case) and `directSectionChildren` (`:scope`-scoped ordered read for
  assertions). `afterEach` gained `vi.unstubAllGlobals()` alongside the existing
  `vi.restoreAllMocks()` so `sekInit`/`sekDestroy`/`jQuery` stubs never leak across tests.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
  — `POPUP_HTML_HAPPY` fixture's anchor moved from a plugin-owned wrapper `<div data-section-id>`
  onto the template's own root element (`<section class="section_hero" data-section-id="section-abc">`),
  matching the post-inversion popup output; the delete-rule inline fixture (the
  `'shows pathFrom-removed banner for delete-rule changes'` test) received the same root-anchor
  treatment. `POPUP_HTML_ERROR` and the srcdoc `data-section-id="section-abc"` presence assertion
  were left unchanged — the error shape already anchors directly on the `sek-preview-error` div per
  the lpl-2-1 handoff, and the assertion holds regardless of the surrounding element's tag name. No
  production-code change to `MassMigrationPreviewDialog.tsx` — it still gates on the
  `sek-preview-error` substring, untouched by Phase 3.

## Sweep Table

Not required — `fix-all-errors` is not among this task's prescribed lessons and no bundled findings
were carried forward. The acceptance-gate self-checks below (prescribed by this task's brief) serve
the equivalent auditability role for the sweep expectations this task does carry.

## Deviations

None. All four mutation paths, the lifecycle contract's hook/event/wrapper/batch-ordering mechanics,
the tracked-id seeding/growth rule, the `warnings` consumption, and the test/fixture rewrites match
the brief as written. Two points worth naming explicitly even though neither is a deviation from the
brief's text:

1. **Position-capture mechanism for the update path** — the brief's Deliverable 2 offers "e.g., the
   group's first element's `nextElementSibling` after the group, or its index among container
   children" as example capture strategies. I used neither literally; instead the destroy-side
   wrapper itself is kept attached as a live position placeholder until the replacement content is
   inserted immediately before it (then the placeholder is discarded). This was a deliberate choice
   over a captured `Node` reference: with multiple sections destroyed/updated in the same batch, a
   captured *sibling* reference can go stale if that sibling is itself destroyed later in the same
   phase (its own removal detaches the referenced node before the update path tries to
   `insertBefore` against it). The placeholder-wrapper approach sidesteps this by construction — each
   update's placeholder is a dedicated node nothing else in the batch ever touches. This is a
   mechanism-level interpretation of an "e.g." example, not a departure from any pinned requirement;
   flagging so the evaluator can confirm the reading.
2. **Bare-selector sweep regex and the destroy-side query construction** — `queryOwnSet` builds
   `':scope > [data-section-id="' + CSS.escape(id) + '"]'`, i.e. every query is id-specific and
   `:scope`-scoped as required; no genuine use of a bare `[data-section-id]` selector exists anywhere
   in the file (confirmed by self-check #2 below), so there is no sweep-expectation exception to
   document.

## Coordination notes

None. This task's implementation does not touch a sibling task's deliverable, does not depend on a
sibling task's in-flight output beyond the already-landed and already-reviewed lpl-2-1/lpl-2-2
server contract, and surfaces no cross-task prerequisite. `window.sekInit`/`window.sekDestroy` remain
intentionally undefined in this diff — no reference implementation was added anywhere, including
`site/web/app/themes/sage/resources/js/app.js`, which this task never touched (verified via `git
status`, below). lpl-4-1 (the theme reference implementation) and lpl-5-1 (the theme-author
documentation) are both expected to runtime-read this handoff per `handoff-runtime-read` rather than
being coordinated with in this task.

## Acceptance-gate self-checks

1. **Old-model removal sweeps**:
   - `rg -Fn 'outerHTML' src/preview/; echo "SWEEP_DONE exit=$?"` → 0 hits, `SWEEP_DONE exit=1`.
   - `rg -Fn 'firstElementChild' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"` → 0 hits,
     `SWEEP_DONE exit=1`.
2. **Untracked-sweep removal**: `rg -n 'querySelectorAll\(.\[data-section-id\].\)' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
   → 0 hits, `SWEEP_DONE exit=1`. Every remaining `querySelectorAll` call in the file carries an
   `="…"` id filter and a `:scope > ` prefix.
3. **Hook-site audit**: `rg -n 'sekInit|sekDestroy|sek:init|sek:destroy|post-load' src/preview/preview.ts`
   → all five identifiers present (`win.sekInit?.()`, `win.sekDestroy?.()`,
   `CustomEvent('sek:init', …)`, `CustomEvent('sek:destroy', …)`,
   `win.jQuery(document.body).trigger('post-load')`), plus the `SekWindow` interface's
   `sekInit?`/`sekDestroy?` member declarations.
4. **Contract stability**: `rg -Fn 'include_envelope' src/ site/ tests/; echo "SWEEP_DONE exit=$?"` →
   0 hits, `SWEEP_DONE exit=1` (the one pre-existing prose-comment hit lpl-2-1 flagged as a Deviation
   was resolved in the Phase 2 review per `progress/session-005.md`/`session-006.md`; this task
   re-confirms the tree-wide sweep is clean). `rg -n 'sek-preview-error' src/` → lists the same
   `MassMigrationPreviewDialog.tsx` consumer sites (production gate + comment) plus the test file's
   fixture/assertion sites, unchanged in count and location — the dialog consumer is untouched by
   this task.
5. **Targeted validation** (all green):
   - `npm run type-check` → clean, zero errors.
   - `npm run lint` → clean, zero errors/warnings.
   - `npm run test -- src/preview/preview.test.ts src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
     → 62/62 passed (53 in `preview.test.ts`, 9 in `MassMigrationPreviewDialog.test.tsx`).
   - The full Vitest suite, both builds, `make test`, the browser phase, and the Playwright re-run
     were intentionally NOT run here — evaluator scope per the brief.
6. **Surface containment**: `git status --porcelain` shows exactly:
   - `M src/preview/preview.ts`
   - `M src/preview/preview.test.ts`
   - `M src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
   - plus this task's bookkeeping artefacts under
     `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/`.
   No PHP, Blade, theme, `usePreview`, or `types.ts` file appears — confirmed no containment failure.

## Lessons applied

- **`refactors-replace`** (weight 4): the `outerHTML` swap, the `firstElementChild` single-fragment
  parse, and the unconditional untracked-removal sweep are deleted outright in this diff — the
  set-based model is not layered alongside them behind a flag or a fallback branch. Confirmed via
  self-checks #1–#2 above (zero residual hits for either removed identifier or the bare-selector
  removal shape).
- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5): the named
  intentional exception applies here, not the general rule — this task deliberately does NOT deepen
  addressing below top-level sections. `trackedIds`, `queryOwnSet`, and every mutation path operate
  exclusively on the `[data-sek-sections]` container's direct children; no code path walks into a
  section's nested markup (structurally enforced by `:scope > ` scoping, not just by convention). The
  spec's Architecture Overview names this boundary explicitly ("Recursive descent contract note");
  this task rides it rather than mirroring `reconcileFields`' deeper descent.
- **`handoff-runtime-read`** (weight 5): Step 0 was executed first, before reading any source file —
  both `lpl-2-1/handoffs/generator-result-1.md` and `lpl-2-2/handoffs/generator-result-1.md` were
  read in full and treated as authoritative over the task brief's quoted line numbers and payload
  shapes. The fragments payload shape (`{ fragments, warnings? }`), the fallback-wrapper byte shape,
  and the warnings-entry shape used throughout the implementation and the test fixtures were sourced
  from lpl-2-1's handoff, not re-derived from the brief's prose. lpl-2-2's handoff confirmed all
  eight in-repo templates are single-root today, which set expectations for what the multi-root test
  coverage would (not) find in any live fixture — it's exercised purely via hand-authored test HTML.
- **`string-rename-breaks-value-asserting-e2e-specs`** (weight 3): this task changes no user-facing
  string values by design — the rewrite is DOM-structure- and lifecycle-focused, not string-content-
  focused. One DOM-reaching string DID change: the `MassMigrationPreviewDialog.test.tsx` popup
  fixtures' anchor moved from a `<div data-section-id="…">` wrapper onto a `<section
  class="section_hero" data-section-id="…">` root (Deliverable 4). This is a fixture-shape change
  inside a unit test, not a production string change, and no e2e spec asserts on this dialog's
  exact HTML shape by value (the blast-radius doc's E2E section lists no such coupling). Naming this
  explicitly per the lesson's requirement rather than silently asserting "no strings changed" — the
  evaluator's substring sweep should still run against this real input.
- **`playwright-concurrent-dispatch-shared-docker-race`** (weight 2): informational only — no
  Playwright was dispatched by this task. Noting for the evaluator: the four value-asserting fragment
  e2e specs named in the spec's Testing Strategy section must be re-run sequentially, not
  concurrently, against the shared Docker containers.
