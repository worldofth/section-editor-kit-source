# Predecessor Output — the contract as shipped (distilled at task creation, 2026-07-17)

This briefing distills the Phase 3/4 handoffs and the Phase 4 review's documentation
obligations. It exists so you do not have to re-mine four long handoff files — but the
handoffs and the live code win over this summary on any conflict, and your Step-0 runtime
reads re-confirm everything here. Sources: `tasks/lpl-3-1/handoffs/generator-result-1.md`
("Shipped lifecycle semantics" subsection), `tasks/lpl-4-1/handoffs/generator-result-1.md`
(as-built reference implementation + "Phase 5 guide obligations"),
`tasks/lpl-4-review/handoffs/human-decision-result-1.md` (Decision 1 human context), and
`spec.md`'s AVL.

## Shipped lifecycle API surface (lpl-3-1, authoritative)

- **Hook signatures**: `window.sekInit?.(container: HTMLElement)` and
  `window.sekDestroy?.(container: HTMLElement)`. Both OPTIONAL; absence is a silent no-op
  (no logging, no error).
- **CustomEvents**: `new CustomEvent('sek:init' | 'sek:destroy', { detail: { container },
  bubbles: true })`, dispatched UNCONDITIONALLY (regardless of whether the hooks are
  defined) on the same `container`, bubbling to `document`. Detail payload is
  `{ container }`.
- **The `container` argument is ALWAYS a temporary wrapper `<div>`, never the outer
  `[data-sek-sections]` container.** Insert side: fresh `<div>` inserted into
  `[data-sek-sections]` at the target position → `wrapper.innerHTML = html` →
  `sekInit`/`sek:init` fire while attached → unwrap via
  `wrapper.replaceWith(...wrapper.childNodes)`. Destroy side (symmetric): fresh `<div>`
  inserted before the outgoing group's first element → outgoing elements MOVED into it
  (still attached) → `sekDestroy`/`sek:destroy` fire → wrapper removed.
- **Batch ordering** (one `sek:update` message = one batch, four phases): Phase 1 = ALL
  destroy hooks (attached DOM). Phase 2 = ALL insertions (no hooks). Phase 3 = ALL init
  hooks + unwraps. Phase 4 = reorder to match `allSectionIds` — NO hooks; **reorder never
  re-inits** and preserves DOM node identity. A reorder-only batch fires nothing at all.
- **jQuery `post-load` rider**: `typeof jQuery !== 'undefined'` feature-detect (jQuery is
  never imported); `jQuery(document.body).trigger('post-load')` fires exactly ONCE per
  batch that performed at least one destroy/insert/update — never for reorder-only batches,
  and it is a silent no-op when jQuery is absent.
- **Idempotency-marker attribute**: `data-sek-initialized` (dataset key `sekInitialized`),
  value `'1'`. Init is at-least-once; idempotency is the theme's obligation via the marker.
- **Empty-container tolerance (Phase 3 review obligation L3)**: `sekInit(container)` may
  receive a container with NO element carrying the section id (a text-only fragment —
  top-level text nodes cannot carry anchors). Theme hooks must query for their own roots
  and no-op gracefully when the container yields none.
- **Multi-root sections**: a section is the ordered SET of top-level elements carrying its
  `data-section-id`; the author places `{!! $sekAttr !!}` on EACH root (all carry the same
  id) and the set moves/updates/removes as one unit. In-repo worked example:
  `kitchen-sink.blade.php` is the repo's first multi-root section (second root added by
  lpl-4-1: `<aside class="ks-widget-root"{!! $sekAttr !!}>`). Validated across all four
  mutation paths (AVL A1 Confirmed).

## `$sekAttr` marker and fallback, as shipped (lpl-2-1 contract + lpl-4-1 verification)

- `$sekAttr` is a string view variable: `' data-section-id="{escaped-id}"'` (leading space
  included, so templates write `<section class="…"{!! $sekAttr !!}>`) in preview context,
  `''` on live pages. Live output is byte-identical to raw template output (AVL A2: zero
  `data-section-id` occurrences on live pages, curl-verified).
- The `data-sek-sections` container attribute remains required — documented as "place it on
  an element your layout already has".
- **FR5 fallback is a DUAL-CHANNEL contract as shipped** (lpl-4-1 deviation 2 corrected the
  brief's single-channel reading — do not document a uniform wrap):
  - **Fragments path** (`PreviewController::renderFragments`): an unmarked template's
    fragment is wrapped in the legacy `<div data-section-id="…">` AND a `warnings[]` entry
    is emitted; the client logs each via `console.warn('[SEK Preview] ' + warning.message)`.
    The warning names the template and the fix (`{!! $sekAttr !!}` on the top-level
    element). The section keeps working; fidelity degrades only for the offending section.
  - **Full-page path**: warn-only BY DESIGN — a `console.warn` naming the template and fix
    is injected, but the section renders unwrapped (no anchor, no wrapper). Live pages
    never run detection and never emit anything.

## Reference implementation, as built (lpl-4-1 — the guide's worked example)

Lives in `site/web/app/themes/sage/resources/js/app.js` (built by the Sage theme's OWN Vite
pipeline, not the plugin's). Demonstrates a 3-slide measuring carousel. Keep the
root-vs-widget distinction straight when documenting the multi-root example: the
kitchen-sink SECOND ROOT — the element carrying the marker — is
`<aside class="ks-widget-root"{!! $sekAttr !!}>`; the widget element `app.js` queries is a
CHILD `<div class="js-sek-widget">` inside that root. Exact shape:

- `window.sekInit = (container) => initWidgets(container)`;
  `window.sekDestroy = (container) => destroyWidgets(container)`.
- Both query ONLY `container.querySelectorAll('.js-sek-widget')` (container-scoped; htmx's
  `onLoad(content)` model) and `if (widgets.length === 0) return;` (the L3 tolerance).
- Idempotency: `if (el.dataset.sekInitialized) return; el.dataset.sekInitialized = '1';`
  (destroy side: `if (!el.dataset.sekInitialized) return;`).
- Cleanup registry: module-level `const widgetCleanup = new WeakMap()`, keyed widget root →
  teardown closure. Demonstrated vector: `window.addEventListener('resize', onResize)` →
  `widgetCleanup.set(el, () => window.removeEventListener('resize', onResize))`;
  `destroyWidgets` looks up, invokes, deletes. Element-attached click listeners need no
  teardown (they die with their elements — GC handles them).
- `sek:init` event-idiom demo: `document.addEventListener('sek:init', ...)` reads
  `event.detail.container` and stamps `container.dataset.sekLastInitEvent` — shows the
  event path carries the same container without duplicating init.
- Rider: `if (typeof jQuery !== 'undefined') { jQuery(document.body).on('post-load', () =>
  initWidgets(document)); }` — a document-wide rescan made safe by the marker.

Road-test outcomes the guide can cite: A3 measurement sanity (at-init readout 442 ==
settled `getBoundingClientRect().width` 442 == parent content width — zero drift;
block-flow measurements usable at init time), A1 multi-root set behaviour, A6 marker-held
double-invocation, A7 dual-channel fallback with byte-identical restore.

## Phase 4 review documentation obligations (binding on the guide)

- **L1 — post-load rider framing.** The guide MUST present the `post-load` rider as
  feature-detected LEGACY COMPATIBILITY only — a defensive path for jQuery-present legacy
  themes (Jetpack-style infinite scroll emits a jQuery `post-load` event), zero-cost when
  jQuery is absent, which is the expected normal case (this project uses plain JavaScript
  only). It must state that the idempotency MARKER — not the rider firing — is what was
  empirically validated (jQuery was absent on the road-test fixture; A6 was proven via a
  direct redundant `sekInit` call: marker held, one click → one slide advance). Do NOT
  over-claim live rider coverage, and do NOT frame jQuery-absence as a gap.
- **L2 — generalise the cleanup registry.** The reference implementation shows only the
  window-resize vector. The guide must make explicit that timers (`setInterval`),
  observers (`IntersectionObserver`, `ResizeObserver`, `MutationObserver`), and document-
  or window-level listeners all follow the same `widgetCleanup.set(el, () => …)` /
  destroy-time lookup pattern, so authors generalise rather than copy only the resize case.
- **A2 release-note callout (scheduled for this task by the AVL A2 row).** Live pages no
  longer emit `data-section-id` attributes or plugin wrapper divs. In-repo consumers were
  swept clean in Phase 2; out-of-repo consumers are unknowable by design — the guide (and/or
  README section) must carry an explicit behaviour-change/upgrade note for any site or tool
  keyed on those attributes. Source the wording from spec.md's AVL A2 row, not from Phase 4
  handoffs (Phase 4 recorded no A2 text).

## Rename-sweep table for the diagram refresh (verified against shipped code 2026-07-17)

Both preview diagrams were last content-edited BEFORE the SEK brand rename and still carry
pre-rename identifiers. Every occurrence must move to the shipped form (verify each at
runtime; this table is the authoring-time inventory):

| Stale form (in diagrams today) | Shipped form (verify in code) |
|---|---|
| `wce:update` / `wce:status` / `wce:scroll` | `sek:update` / `sek:status` / `sek:scroll` (`src/preview/preview.ts`) |
| `wce:` prefix filtering narrative | `sek:` prefix |
| `/wce-preview/{id}/full` / `/fragments` | `/sek-preview/{id}/full` / `/fragments` (`PreviewController.php` REWRITE_PATTERN) |
| `partials.wce-sections` / `wce-sections.blade.php` | `partials.sek-sections` / `sek-sections.blade.php` |
| `wce()->getSections(postId)` helper narrative | doubly stale: the current data accessor is `SectionRenderer::getData(int $postId)`, and the partials never call it directly — sections arrive via the `$section` include variable threaded from upstream. Verify the refreshed narrative against `sek-sections.blade.php` / `sek-section.blade.php` at runtime. Note: `getSections` carries no `wce` token, so the residue grep must include it explicitly |
| "each section wrapped in div[data-section-id=uuid]" | wrapper emission REMOVED — templates self-mark via `{!! $sekAttr !!}`, gated on `SectionRenderer::isPreviewContext()` |
| `element.outerHTML = fragment` swap loop | set-based mutation: tracked-id removal, destroy → insert (temp wrapper) → init batches, reorder without re-init, lifecycle hooks/events |
