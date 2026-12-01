# Evaluator Result: lpl-3-1 (iteration 2)

## Status

```yaml
status:
  type-check: passed
  lint: passed
  test: passed
  build:free: passed
  build:premium: passed
  php-test: passed
  browser: passed
  overall: passed
verdict: pass
iteration: 2
```

## Iteration Context

This is the second evaluator pass. Iteration 1 (`evaluator-result-1.md`) returned `iterate`: every
mechanical check and every browser checkpoint passed except live drag-reorder, which fired 2
destroy + 2 init hook calls instead of zero. Root cause was isolated entirely outside `preview.ts`
(iter-1's surface), in `src/hooks/usePreview.ts`'s index-based dirty-tracking. The human approved an
iteration-2 surface amendment authorizing `usePreview.ts` + `usePreview.test.ts` for an id-keyed
dirty-tracking fix. This evaluation covers the amended five-file surface: `src/preview/preview.ts`,
`src/preview/preview.test.ts`, `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`,
`src/hooks/usePreview.ts`, `src/hooks/usePreview.test.ts`.

**Note on Phase 3 scope**: iteration 1 skipped Phase 3 (qualitative code review) because Phase 2
failed. This iteration is therefore the *first* full Phase 3 pass for this task — it covers both the
iter-1 files (`preview.ts`, `preview.test.ts`, `MassMigrationPreviewDialog.test.tsx`) and the new
iter-2 files (`usePreview.ts`, `usePreview.test.ts`), not just the iter-2 delta.

## Phase 1 — Mechanical checks (all green)

| Check | Command | Exit | Notes |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test` | 0 | 131 test files, 2076 tests passed (up from 2073 in iter-1: +3 net-new `usePreview.test.ts` tests), 21.55s |
| build:free | `npm run build:free` | 0 | `preview-DEXbx2ST.js` emitted (same hash as iter-1 — expected, `preview.ts` itself is unmodified this iteration) |
| build:premium | `npm run build:premium` | 0 | `preview-DEXbx2ST.js` emitted, same hash |
| php-test | `make test` (preceded by `make up SITE=free`, `make up SITE=premium`, `make isAccessible`, all idempotent/green) | 0 | Free-plugin suite: 476 tests, 1438 assertions, OK (1 skipped). Premium-plugin suite: 261 tests, 1369 assertions, OK. Identical counts to iter-1. |

**Surface containment**: `git status --porcelain` / `git diff --stat` show exactly the five named
source/test files plus this task's own bookkeeping (`evaluator/prompt.md`, `generator/prompt.md`,
`handoffs/index.yaml`, `handoffs/*.md`, `handoffs/screenshots/`). No PHP, Blade, theme,
`types.ts`, `PreviewPanel.tsx`, or `tests/e2e/` entry — confirmed via
`git diff --stat -- src/preview/types.ts src/components/PreviewPanel.tsx tests/e2e/` (all empty).

**Bundle freshness** (checked after Phase 1's builds ran):

```
2026-07-16 19:37:33.848938649 +0100 site/web/app/plugins/section-editor-kit/dist/assets/preview-DEXbx2ST.js
2026-07-16 19:37:49.122290795 +0100 site/web/app/plugins/section-editor-kit-pro/dist/assets/preview-DEXbx2ST.js
2026-07-16 18:42:20.027386555 +0100 src/preview/preview.ts
2026-07-16 19:29:25.413716096 +0100 src/hooks/usePreview.ts
```

Both `preview-DEXbx2ST.js` dist files postdate both `preview.ts` and `usePreview.ts`. Same chunk
hash as iteration 1 is expected — `preview.ts` (the file that compiles into the `preview-*` Rollup
entry) is byte-identical to iter-1; `usePreview.ts` bundles into the `main-*` chunk, which did move
(new hashes `main-_ysAOREg.js` free / `main-Bpft1Zr3.js` premium vs iter-1's build) but is not the
discriminator this check tracks.

No errors to report for Phase 1 — no `errors[]` entries needed.

## Phase 2 — Browser phase (premium site)

**Docker pre-check**: `make ps SITE=premium` → all 4 containers up. `make isAccessible SITE=premium`
→ HTTP 200.

**Fixture**: page ID 5 ("SEK Section Editor Test Page"), same fixture as iteration 1 — 4 top-level
sections: Hero (`f0ccc40e-...`), Call to Action (`279c393a-...`), Feature Layout
(`28b5e36b-...`), Field Showcase (`7864283e-...`, pre-existing unrelated content issue, unchanged
from iter-1 — not a regression).

### Checkpoints

```yaml
browser_checkpoints:
  - description: "Login and navigate to editor; confirm two-column layout + preview iframe load"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-01-editor-loaded.png"
    detail: >
      iframe present. contentDocument.readyState === 'complete', body has 13 children,
      [data-sek-sections] present. Load verified via performance.getEntriesByType('resource')
      showing POST to https://sek.dev.tom-hopkins.com/sek-preview/5/full.

  - description: "Anchor placement + zero fallback warnings"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-01-editor-loaded.png"
    detail: >
      Direct children of [data-sek-sections]: <header data-section-id> (Hero), <section
      data-section-id> (CTA), <section data-section-id> (Feature Layout), <div data-section-id>
      (Field Showcase, pre-existing render-error fixture) — anchors on template roots, no plugin
      wrapper divs. Console searched for "[SEK Preview]" fallback-warning prefix — zero matches.

  - description: "Lifecycle instrumentation + text-field edit: destroy-before-init, DOM updated in place, fragments POST shape"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-02-inplace-update.png"
    detail: >
      Edited Hero's Heading field to "SEK Lifecycle Test Heading Iter2". __sekLog recorded, in
      order: destroy(childElementCount=1, attached=true) -> evt:destroy(hasContainer=true) ->
      init(childElementCount=1, attached=true) -> evt:init(hasContainer=true). Edited section's DOM
      updated in place; <header> root retained data-section-id anchor. Captured fragments POST
      (https://sek.dev.tom-hopkins.com/sek-preview/5/fragments, status 200): response body
      `{"fragments":{"f0ccc40e-...":"<header class=\"section_header5...\"
      data-section-id=\"f0ccc40e-...\">..."}}` — no `warnings` key, fragment root carries the
      anchor.

  - description: "Add a section via the picker modal: init fires once, no destroy"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-03-section-added.png"
    detail: >
      Used "Add a section" -> "Call to Action" picker. __sekLog: exactly one
      init(childElementCount=1, attached=true), zero destroy. Preview iframe grew to 5 direct
      children with the new id (a173316d-...) present, appended at the end.

  - description: "Delete the added section: destroy fires while attached"
    status: passed
    screenshot: "(covered by checkpoint-03 sequence; no dedicated screenshot taken for this sub-step)"
    detail: >
      Removed the newly-added Call to Action (confirm-remove flow). __sekLog: exactly one
      destroy(childElementCount=1, attached=true), zero init. Preview iframe returned to the
      original 4 ids.

  - description: "Drag-reorder two sections (iteration-2 critical re-check): DOM order matches editor AND __sekLog gains NO entries"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-04-reorder-fixed.png"
    detail: >
      Dragged Call to Action's grip handle down past Feature Layout (manual mouse
      move/down/move.../up sequence targeting the .cursor-grab grip icon — dnd-kit's
      aria-roledescription=sortable header itself did not register a drag via the CSS-selector-based
      `agent-browser drag` command, so a coordinate-based mouse drag on the grip icon was used
      instead; see process reflection). Sidebar order became Hero, Feature Layout, CTA, Field
      Showcase. __sekLog: EMPTY ARRAY — zero entries. Preview iframe direct-child order:
      [f0ccc40e (Hero), 28b5e36b (Feature Layout), 279c393a (CTA), 7864283e (Field Showcase)] —
      matches the sidebar exactly. Captured fetch to /sek-preview/5/fragments: request body
      `{"sections":[]}`, response `{"fragments":[]}` — definitive confirmation that the id-keyed
      dirty-tracking fix produces an empty `sections` array for a pure reorder, so preview.ts's
      already-tested reorder-only code path (no destroy/init/post-load) is what ran. This is the
      exact failure iteration 1 reported, now closed.
      All content changes (heading text, section order) were restored to the original fixture state
      before finishing — verified via `wp post meta get 5 _sek_data`, byte-comparable to the
      pre-test state.
```

### Scenario B — Playwright re-run (A9 evidence)

- Project name confirmed: `spot-check-premium` (`rg -F "name:" playwright.config.ts`).
- Changed-value substring sweep: this iteration's diff (`usePreview.ts` + `usePreview.test.ts`) is
  purely logic — comparison/selection code and test mock construction, no DOM-reaching string
  literal changes. Read the full `git diff -- src/hooks/usePreview.ts` to confirm: no changes to any
  message field name, no changes to any rendered string value. Sweep input is empty for this
  iteration's diff (iter-1's diff already had its one DOM-reaching change — the popup-fixture anchor
  shape — and iter-1's evaluator already swept and cleared that; iter-1's files are unmodified this
  iteration).
- Dispatch (single process, sequential):
  `npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview`
  → **2 passed** (`setup-premium` authenticate + the spot-check spec), **9.5s** wall-clock, exit 0.
  **Unedited** — no spec changes were needed, consistent with the `sek:*` postMessage contract
  being unchanged by this diff.

## Errors

None — no failed checks this iteration.

## Phase 3 — Qualitative code review

Full pass (first Phase 3 pass for this task; iter-1 skipped it since Phase 2 failed).

**Surface containment**: confirmed above — exactly the five named files plus task bookkeeping.

**Old-model removal sweeps** (all clean):
- `rg -Fn 'outerHTML' src/preview/` → 0 hits, `SWEEP_DONE exit=1`.
- `rg -Fn 'firstElementChild' src/preview/preview.ts` → 0 hits, `SWEEP_DONE exit=1`.
- `rg -n 'querySelectorAll\(.\[data-section-id\].\)' src/preview/preview.ts` → 0 hits,
  `SWEEP_DONE exit=1`.

**Tracked-id semantics** (read `preview.ts` directly, not just the handoff): `trackedIds` is seeded
from `initialContainer`'s direct children (`preview.ts:185-192`), grown from `allSectionIds` plus
`Object.keys(data.fragments)` on every update (`:250-253`), and the removal set is
`trackedIds \ allSectionIds` (`:261-266`) — removal only ever targets tracked-and-absent ids.
`queryOwnSet` (`:43-47`) is `:scope > [data-section-id="..."]`-scoped and `CSS.escape`s the id. No
unconditional descendant sweep or unscoped removal found.

**Lifecycle correctness** (FR7, code-read): insert side is wrapper → innerHTML (`insertFragment`,
`:98-103`) → init → unwrap (`wrapper.replaceWith(...wrapper.childNodes)`, `:329`); destroy side
(`beginDestroy`, `:81-90`) moves outgoing elements into an attached wrapper before firing;
`fireLifecycle` (`:63-72`) dispatches `{ detail: { container }, bubbles: true }` unconditionally,
regardless of whether `window.sekInit`/`sekDestroy` are defined (optional-chained call, unconditional
dispatch); batch ordering is Phase 1 all-destroys (`:286-303`) → Phase 2 all-insert/replace
(`:310-324`) → Phase 3 all-inits (`:327-330`) → Phase 4 reorder (`:333-335`, no lifecycle); `post-load`
fires once per batch where `mutated` is true, behind `typeof win.jQuery !== 'undefined'`
(`:339-344`), and `jQuery` is a feature-detected optional property on `SekWindow`, never imported.
Reorder-only batches (empty `fragments`) never set `mutated`, so no lifecycle and no `post-load` —
confirmed both by the unit test (`reorder identity preservation`, `preview.test.ts:1335-1375`) and
the live browser re-check above.

**Both-shapes handling**: `insertFragment` sets `wrapper.innerHTML = html` unconditionally and the
unwrap step (`wrapper.replaceWith(...wrapper.childNodes)`) works identically whether the fragment is
a single root or multiple roots — no shape-detection or re-derivation logic exists client-side.
Covered by `multi-root sections` (`:706-822`) and `fallback-fragment handling` (`:1077-1175`)
describe blocks.

**`warnings` consumption**: `for (const warning of data.warnings ?? [])` (`preview.ts:243-245`) —
each entry `console.warn`ed with `[SEK Preview]` prefix, absent key silently produces an empty loop.
Tested directly (`warnings consumption`, `:1265-1333`).

**Contract survival**: `git diff --stat -- src/preview/types.ts` empty (zero-diff, confirmed).
`rg -n 'sek-preview-error' src/` shows only the pre-existing, untouched consumer sites
(`MassMigrationPreviewDialog.tsx`'s `hasErrorFragment` check + its test fixtures) — never renamed or
special-cased away. `rg -Fn 'include_envelope' src/ site/ tests/` → 0 hits, `SWEEP_DONE exit=1`.

**Test quality**: lifecycle-order tests (`preview.test.ts:824-990`) capture attachment state
(`document.contains(c)`) INSIDE the `sekDestroy`/`sekInit` stub callbacks at fire time, not via any
post-hoc layout measurement — jsdom-safe. Multi-root cases cover all four mutation paths (update,
remove, reorder, scroll — `:706-822`). The untracked-anchor survival case
(`tracked-id removal scoping`, `:1031-1075`) exercises both placements in one test: a late-added
direct child (`lateUntracked`) AND an anchor nested inside `sec-1`'s own returned fragment markup
(`nested-untracked`) — both survive the removal pass. Reorder test
(`reorder identity preservation`, `:1335-1375`) asserts node identity via `toBe(el3)` /
`toBe(el1)` / `toBe(el2)`, not just id-string equality. The four kept describe blocks (`initPreview`
`:63-135`, `origin validation` `:137-174`, `type prefix filtering` `:176-221`, `navigation
prevention` `:1618+`) are generic message/init/click-handling assertions with no dependency on the
old outerHTML-replacement model — genuinely unrewritten, not adapted-in-place.

For `usePreview.test.ts`: the seven pre-existing tests the generator's handoff describes as
"updated" now construct genuinely distinct or genuinely content-identical `values` objects per
assertion rather than relying on the old mock's index-flag alone (spot-checked
`debounces updates and sends after delay` `:116-156`, `includes only dirty sections in the message`
`:189-219`, `only sends dirty sections from the affected field...` `:477-516` — all construct
fresh/unchanged references deliberately matching the scenario under test). The three new tests in
`id-keyed dirty tracking (reorder vs content change)` (`:714-799`) directly hit the amendment's three
named acceptance points: reorder-only → `sections: []`; mixed reorder+edit → only the changed
section sent; unchanged-content-but-flagged-dirty → excluded via the `JSON.stringify` fallback path
(freshly-constructed object, same content, different reference — exercises the fallback rather than
the `===` fast path as claimed).

**Dialog fixtures mirror production**: `POPUP_HTML_HAPPY`
(`MassMigrationPreviewDialog.test.tsx:66`) carries the anchor on `<section class="section_hero"
data-section-id="section-abc">` — the template's own root, no wrapper div. The `:230` fixture (delete-
rule banner test, comment block starts at `:227`) uses the same pattern:
`<section class="section_hero" data-section-id="section-def">Section content</section>`.
`POPUP_HTML_ERROR` (`:67`) keeps the anchor on the error div with the `sek-preview-error` class
intact, unchanged from before this diff. No fixture still pins the old wrapper-div shape.

**Reload-reseed and equality-check deviations** (generator's handoff, "Deviations" section):
verified both against source. `PreviewPanel.tsx`'s `reload()` uses a ref that tracks the current
`values` (`rg -n reload src/components/PreviewPanel.tsx` shows "Ref tracks current values so
reload() always sends fresh data" at the callback-registration site), matching the same `values`
`sendUpdate`'s closure holds at the point it triggers `reload()` — the reseed
(`usePreview.ts:168`) is diffing against the same snapshot the reload actually POSTs, not a stale
one. `sectionValuesEqual`'s `===`-then-`JSON.stringify` fallback (`usePreview.ts:72-75`) is a
reasonable, narrowly-scoped choice — no existing deep-equal dependency in the repo, and the fallback
is exercised by a dedicated test rather than left uncovered.

No qualitative issues found. Both new deviations named in the generator's handoff are judged
in-scope and correctly reasoned, not scope creep — the reload-reseed closes a correctness gap the
fix itself would otherwise introduce, and the equality-check shape is defensible engineering
judgment on an amendment that didn't literally pin reference-vs-content equality.

## A9 Disposition Facts

- Playwright spec `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`: **passed**,
  **unedited**, 2/2 tests, 9.5s wall-clock, project `spot-check-premium`.
- Lifecycle instrumentation log excerpts: see Checkpoints section above. Edit / add / delete all
  clean (destroy-before-init on edit; single init on add; single destroy on delete). Reorder (the
  iteration-2 critical re-check): `__sekLog` empty array, fragments POST body `{"sections":[]}`,
  response `{"fragments":[]}` — zero lifecycle activity, DOM order updated correctly. This closes
  iteration 1's sole reported finding.

## Verdict

```yaml
verdict: pass
iteration: 2
```

All mechanical checks green, all browser checkpoints (including the iteration-2 critical
drag-reorder re-check) passed, the Playwright spot-check passed unedited, and the full Phase 3
qualitative review (first pass for this task, covering both the iter-1 and iter-2 file surfaces)
found no issues.
