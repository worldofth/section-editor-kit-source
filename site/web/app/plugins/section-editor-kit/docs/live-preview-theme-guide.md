# Live Preview: A Guide for Theme Authors

SEK's live preview renders your theme's own Blade templates inside an iframe and keeps them
up to date as an editor makes changes — without ever wrapping your markup in plugin-owned
elements. This guide is for a theme author who already knows Blade and vanilla JavaScript and
wants their section templates and any interactive JavaScript to work correctly inside that
preview. It assumes no knowledge of the plugin's own internals.

There are three things a theme needs to opt into: a marker on each section root, a container
attribute on the sections wrapper, and (only if a section owns interactive JavaScript) two
optional lifecycle hooks. Static, non-interactive sections need only the first two.

## The `{!! $sekAttr !!}` Marker

Every top-level element of a section template must carry the `$sekAttr` variable, printed
unescaped:

```blade
<section class="section_hero"{!! $sekAttr !!}>
  ...
</section>
```

Note the attribute string arrives with its own leading space, so it concatenates directly onto
the tag without you adding one — `class="section_hero"{!! $sekAttr !!}>` renders as
`class="section_hero" data-section-id="…">` in preview, not `class="section_hero"data-section-id="…">`.

`$sekAttr` resolves to one of two things depending on context:

- **In preview context** (the live-preview iframe, full-page or fragment): ` data-section-id="{escaped-id}"`.
- **On a live page**: an empty string, `''`.

This is the whole fidelity guarantee: your live page's rendered HTML is byte-identical to what
your template would output with no plugin involved at all. The plugin never injects a wrapper
element around your markup — the only difference between preview and live output is the
attribute itself, printed exactly where you put it.

### Multi-root templates

A section template is not required to have a single root element. If your template renders more
than one top-level element, place `{!! $sekAttr !!}` on **every** root — all of them carry the
same section id. The preview treats the whole set as one unit: it moves, updates, and removes
all of a section's root elements together, in their authored order.

The in-repo worked example is `kitchen-sink.blade.php`, which has two top-level roots:

```blade
<div class="section_kitchen_sink"{!! $sekAttr !!}>
  ...
</div>
<aside class="ks-widget-root"{!! $sekAttr !!}>
  ...
</aside>
```

Both the `<div>` and the `<aside>` carry the same `data-section-id` in preview. The preview
client mutates them as an ordered pair, never independently.

One limitation this implies: **a top-level text node cannot carry an anchor.** If a section's
top level is literally text (no element to attach `{!! $sekAttr !!}` to), that content is
untracked by the preview's id-based bookkeeping. See Documented Limitations below.

## The `data-sek-sections` Container

The element that wraps all of a page's top-level sections must carry the `data-sek-sections`
attribute:

```blade
<div data-sek-sections>
  @foreach ($sections as $section)
    @include('partials.sek-section', ['section' => $section])
  @endforeach
</div>
```

You do not need to introduce an extra wrapper element for this — place it on an element your
layout already has (a `<main>`, a content `<div>`, whatever already sits directly around your
section list).

## The Lifecycle Contract

If a section's JavaScript needs to run again after the preview swaps that section's markup —
a carousel needs its listeners re-wired, a widget needs to re-measure itself — the preview
client calls two optional hooks around every mutation, and dispatches two matching events
unconditionally:

```js
window.sekInit(container)     // after new section DOM is live
window.sekDestroy(container)  // before outgoing section DOM is removed
```

```js
document.addEventListener('sek:init', (event) => { /* event.detail.container */ })
document.addEventListener('sek:destroy', (event) => { /* event.detail.container */ })
```

Both idioms carry the same `container`. Use whichever fits your codebase; bridging one into the
other costs two lines:

```js
window.sekInit = (container) => myInitFn(container)
// or, if you'd rather listen for the event:
document.addEventListener('sek:init', (event) => myInitFn(event.detail.container))
```

Both `window.sekInit`/`window.sekDestroy` are **optional** — if you don't define them, nothing
happens; there is no error, no warning. The `sek:init`/`sek:destroy` CustomEvents fire
regardless of whether the functions are defined, and they bubble (`bubbles: true`), so you can
listen at `document` level instead of assigning `window` globals.

### What `container` is

`container` is **always a temporary wrapper `<div>`** — never the `[data-sek-sections]`
container itself, and never the section's own root element directly. On insertion, the client
creates a fresh wrapper, sets its `innerHTML` to the new fragment, fires the hooks/events while
that wrapper (and its new children) are attached to the document, then unwraps it — the wrapper
itself is discarded and your section's real root elements end up as direct children of
`[data-sek-sections]`. On removal, the client moves the outgoing elements into a fresh wrapper
(so they stay attached to the document), fires the hooks/events, then discards the wrapper along
with its contents.

The practical implication: **query inside `container`, never the whole document**, in both
hooks — `container.querySelectorAll('.js-my-widget')` — the same pattern htmx's
`onLoad(content)` convention uses. Because `container` is always attached when the hooks fire,
`sekInit` can safely measure layout (`getBoundingClientRect()`, etc.) on anything inside it.

A container can legitimately hold **no** element carrying the section's anchor — a brand-new
section whose fragment happens to be text-only, hitting the top-level-text-node limitation
above. `sekInit`/`sekDestroy` must query for their own expected roots and tolerate an empty
result rather than assume one is present.

### Batch ordering

Sections can update, insert, remove, and reorder in the same pass (one `sek:update` message is
one batch). The client processes a batch in four phases, always in this order:

1. **All destroys** — every outgoing section's `sekDestroy`/`sek:destroy` fires, DOM still
   attached.
2. **All inserts** — new/updated markup lands in the DOM. No hooks fire in this phase.
3. **All inits** — every new/updated section's `sekInit`/`sek:init` fires, then its wrapper is
   unwrapped.
4. **Reorder** — sections are repositioned to match the new order. **No hooks fire here.**
   Reordering never re-initialises a section — the same DOM nodes are simply moved, so
   `sekInit`/`sekDestroy` are never called for a reorder-only batch, and any state your
   JavaScript is holding on a section survives being moved.

So across a mixed batch: every section leaving the page tears down first, then every section
entering (or updating) the page lands and initialises, then everything settles into its final
order.

## Idempotency: Init Is At-Least-Once

The preview client (and, as covered below, a legacy jQuery compatibility rider) may call
`sekInit` on the same DOM more than once. Your theme's obligation is to make `sekInit` safe to
call repeatedly — a marker attribute, checked before doing any work and stamped once work is
done:

```js
if (el.dataset.sekInitialized) return;
el.dataset.sekInitialized = '1';
// ... do the real init work ...
```

The symmetric check on the teardown side is: a never-initialised element is a clean no-op —
there's nothing registered for it to clean up:

```js
if (!el.dataset.sekInitialized) return; // never-initialised: no-op
```

This is the exact shape used in the reference implementation (`app.js`, walked through below).

## The jQuery `post-load` Rider — Legacy Compatibility Only

When `jQuery` is present on the page, the preview client fires the classic WordPress/Jetpack
re-init convention once per batch that mutated the DOM (never for a reorder-only batch):

```js
jQuery(document.body).trigger('post-load')
```

This exists solely as a **feature-detected legacy compatibility path** for jQuery-present
themes that already rely on the Jetpack-style infinite-scroll convention (a document-wide
rescan on `post-load`, with no container payload). If your theme defines `sekInit`, you almost
certainly don't need to listen for `post-load` at all.

**jQuery-absent is the expected, normal case for a modern SEK theme** — this project's own
reference implementation ships with no jQuery dependency at all, and the rider is entirely
inert (zero cost, no error, nothing fires) when `jQuery` is undefined. It is not a gap to fill
in; it is the default path.

What was empirically validated on this project's own reference build is the **idempotency
marker**, not the rider actually firing — the road-test fixture had no jQuery loaded, so
`post-load` never fired live there. Instead, the double-invocation tolerance was proven
directly: calling `sekInit` a second time against an already-initialised widget left the
`data-sek-initialized` marker untouched and produced no duplicate event listener (one click on
a "next" control still advanced exactly one step, not two). That's the guarantee the marker
pattern above buys you — it's what makes the rider safe *if* your theme happens to load jQuery
for other reasons, not evidence that you need the rider.

If your own theme does load jQuery and relies on the `post-load` convention elsewhere, it will
compose correctly with `sekInit` as long as both paths honour the same idempotency marker.

## Cleaning Up: The Teardown Registry

Click listeners you attach directly to a section's own elements need **no explicit teardown at
all** — when the preview discards a section's outgoing DOM, those elements (and their listeners)
are garbage-collected along with them.

`sekDestroy` exists specifically for the vectors garbage collection **cannot** reach: anything
registered against `window` or `document`, or anything with its own lifecycle independent of
the element it's "for" — a `setInterval`/`setTimeout` timer, an `IntersectionObserver` /
`ResizeObserver` / `MutationObserver`, or a `window`/`document`-level event listener. All of
these follow the same shape: register a teardown closure at init time, keyed by the element the
vector belongs to; look it up, invoke it, and delete the entry at destroy time.

The reference implementation demonstrates this pattern for exactly one vector — a `window`
`resize` listener — via a module-level `WeakMap`:

```js
const widgetCleanup = new WeakMap();

// at init time, per widget:
const onResize = () => measure();
window.addEventListener('resize', onResize);
widgetCleanup.set(el, () => {
  window.removeEventListener('resize', onResize);
});

// at destroy time, per widget:
const cleanup = widgetCleanup.get(el);
if (cleanup) {
  cleanup();
  widgetCleanup.delete(el);
}
```

**Generalise this, don't just copy the resize case.** The exact same `Map`/`WeakMap`-of-
teardown-closures shape applies whether the vector is:

- a `setInterval`/`setTimeout` timer,
- an `IntersectionObserver`, `ResizeObserver`, or `MutationObserver` you created for the widget,
- or any other `window`- or `document`-level listener your widget attached.

In every case: register the teardown closure when you create the vector (at `sekInit` time),
and look it up / invoke it / delete it at `sekDestroy` time, scoped to the exact element(s)
inside the `container` you're tearing down — never a global sweep of every widget on the page.

## Reference Implementation Walkthrough

The Sage theme's `resources/js/app.js` (built by the theme's own Vite pipeline, not the
plugin's) is a complete, working example. It backs a small three-slide widget rendered by
`kitchen-sink.blade.php`'s second root (the `<aside class="ks-widget-root">` above).

Both hooks funnel through a pair of container-scoped helpers:

```js
function initWidgets(container) {
  const widgets = container.querySelectorAll('.js-sek-widget');

  // Empty result (no matching root inside this container) is not an error —
  // e.g. a text-only fragment, or a container with no widget at all.
  if (widgets.length === 0) return;

  widgets.forEach((el) => {
    if (el.dataset.sekInitialized) return;
    el.dataset.sekInitialized = '1';
    // ... wire up prev/next buttons, measure width, register the resize
    // cleanup vector (widgetCleanup.set(el, ...)) ...
  });
}

function destroyWidgets(container) {
  const widgets = container.querySelectorAll('.js-sek-widget');
  if (widgets.length === 0) return;

  widgets.forEach((el) => {
    if (!el.dataset.sekInitialized) return; // never-initialised: no-op
    const cleanup = widgetCleanup.get(el);
    if (cleanup) {
      cleanup();
      widgetCleanup.delete(el);
    }
  });
}

window.sekInit = (container) => { initWidgets(container); };
window.sekDestroy = (container) => { destroyWidgets(container); };
```

Note the shape this demonstrates:

- **Container-scoped query only** — `container.querySelectorAll('.js-sek-widget')`, never a
  document-wide query from inside a hook. This is the htmx `onLoad(content)` idiom: the
  container you're handed *is* the scope for your sweep.
- **The empty-container no-op** — `if (widgets.length === 0) return;` — both hooks tolerate a
  container that holds none of their expected roots (the text-only-fragment case named above).
- **The marker flow** — check-before-init, stamp-on-init, check-on-destroy, exactly as shown in
  the Idempotency section.
- **The registry** — the `widgetCleanup` `WeakMap`, demonstrated for the widget's `resize`
  listener.

The event idiom is also demonstrated, as a small, honest illustration that it carries the same
`container` the function idiom receives — it does not duplicate the real init work, which stays
exclusively in `window.sekInit`:

```js
document.addEventListener('sek:init', (event) => {
  const container = event.detail && event.detail.container;
  if (!container) return;
  container.dataset.sekLastInitEvent = String(Date.now());
});
```

And the jQuery rider, feature-detected and guarded exactly as described above:

```js
if (typeof jQuery !== 'undefined') {
  jQuery(document.body).on('post-load', () => {
    initWidgets(document);
  });
}
```

## Themes With No Integration Needed

If your theme is already built on a framework with its own DOM-observation-based component
lifecycle — Alpine.js or Stimulus, for example — you likely need **no SEK integration at all**.
Both frameworks auto-initialise components via a `MutationObserver` that watches the live
document: when the preview swaps a section's DOM in, their own observer picks up the new nodes
and initialises them automatically, and tears them down automatically when nodes are removed.
There is no `sekInit`/`sekDestroy` wiring to write.

The one caveat that survives regardless of framework: WordPress **Interactivity API** blocks do
not have a public rehydration API, so they cannot be made to survive a fragment swap by any
means — this is a WordPress-level limitation, not something SEK's contract can route around.

## Unmarked Templates: The Fallback

If a section template's rendered output doesn't actually contain its `data-section-id` marker
(most commonly: the template hasn't been migrated to place `{!! $sekAttr !!}` on its root yet),
the preview surface degrades gracefully rather than breaking, and it behaves differently
depending on which render path is involved:

- **Fragment updates** (the normal per-edit preview refresh): the unmarked template's fragment
  is wrapped in a legacy `<div data-section-id="…">` wrapper so the section keeps updating
  correctly, **and** a console warning is logged in the preview iframe naming the template and
  the fix, e.g.:

  > `[SEK Preview] Section template "blocks.cta-1" does not emit its data-section-id anchor — add {!! $sekAttr !!} to its top-level element. Falling back to a legacy wrapper div (preview fidelity degraded for this section).`

  The section keeps working; fidelity degrades only for that one section (its preview DOM no
  longer matches live DOM exactly, because of the added wrapper).

- **Full-page preview loads**: this path is **warn-only by design** — the same warning message
  is injected into the page (naming the template and the fix), but the section renders
  **unwrapped**, with no anchor and no wrapper. This means an unmarked section's fragment
  updates won't be individually addressable on that page until it's migrated, but the initial
  full-page render itself is not silently corrupted with wrapper divs.

- **Live pages**: this detection never runs, and nothing is ever emitted — a live page's output
  is completely unaffected by whether a template is marked or not (unmarked templates just
  don't get the preview fidelity guarantee).

This is a deliberate two-channel design, not a single uniform "always wrap" behaviour — treat
the console warning as the signal to add `{!! $sekAttr !!}` to the named template's top-level
element(s).

## Documented Limitations

A few behaviours are accepted, documented tradeoffs rather than bugs to work around:

- **Interactive widget state resets on every fragment swap of its own section.** If a section's
  fields change, causing that section's fragment to be re-rendered, any client-side state your
  widget was holding (current slide, open/closed state, etc.) is gone — the widget re-initialises
  from scratch. State on *other* sections is untouched.
- **Embedded iframes reload when a section is reordered.** Reordering doesn't re-init your own
  `sekInit`/`sekDestroy` (node identity is preserved), but a nested `<iframe>` element is
  browser-level state that a DOM move can still cause to reload, depending on the browser.
- **Top-level text nodes in multi-root templates cannot carry anchors.** A section's marker
  can only be printed on an element; template output that resolves to plain text at the top
  level (no wrapping element) has no way to carry `{!! $sekAttr !!}`, so it can't be tracked or
  targeted individually by the preview's mutation logic.
- **WordPress Interactivity-API blocks do not survive swaps.** There is no public rehydration
  API for the Interactivity API, so such blocks cannot be re-initialised after a fragment swap
  by any theme-side mechanism.
- **Cleanup otherwise relies on garbage collection.** Element-attached listeners die with their
  elements automatically; `sekDestroy` exists only for the vectors GC cannot reach (see
  Cleaning Up above) — anything else you register outside that pattern is your own
  responsibility to track.

## Upgrade Note: Live Pages No Longer Emit Preview Markup

If you're upgrading from an earlier version of this plugin: **live page output no longer
contains `data-section-id` attributes or any plugin-emitted wrapper `<div>`.** Previously, every
section's live output was wrapped in a plugin-owned element carrying `data-section-id`; that
wrapper is gone entirely, on both preview and live output — live output is now byte-identical to
what your template produces with no plugin involvement, and preview output differs only by the
anchor attributes described above (plus the injected preview scripts).

This is the whole point of the fidelity repair described at the top of this guide, but it is a
real, visible behaviour change for any existing site: if any of your site's CSS selectors,
JavaScript, or third-party tooling was keyed on the presence of a `data-section-id` attribute or
a plugin wrapper `<div>` in live markup, that code must be updated — those hooks are gone, and
sibling-selector CSS (`.section-a + .section-b { ... }`) that previously skipped over the
wrapper now sees your templates' real, adjacent root elements instead.
