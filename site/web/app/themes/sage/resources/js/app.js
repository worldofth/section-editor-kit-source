import.meta.glob([
  '../images/**',
  '../fonts/**',
]);

/**
 * SEK live-preview lifecycle contract — reference implementation.
 *
 * SEK's preview client (`src/preview/preview.ts`) calls two optional theme
 * hooks around every fragment swap:
 *
 *   window.sekInit(container)    — after new section DOM is live
 *   window.sekDestroy(container) — before outgoing section DOM is removed
 *
 * `container` is ALWAYS a temporary wrapper <div> — never the outer
 * `[data-sek-sections]` container. On insert, the client sets
 * `wrapper.innerHTML = html`, fires the hooks while the wrapper is attached,
 * then unwraps via `wrapper.replaceWith(...wrapper.childNodes)`. On destroy,
 * the outgoing elements are moved (still attached) into a fresh wrapper
 * before the hooks fire. This mirrors htmx's `onLoad(content)` /
 * `beforeCleanupElement(elt)` idiom: treat the container as the scope for a
 * `querySelectorAll` sweep, never query the whole document from inside a
 * hook.
 *
 * Both hooks are optional (the client optional-chains the call) and both
 * CustomEvents (`sek:init` / `sek:destroy`) dispatch UNCONDITIONALLY on the
 * same wrapper, bubbling to `document`. A container can legitimately hold
 * NO element carrying the section's anchor (a text-only fragment) — hooks
 * must query for their own expected roots and no-op gracefully rather than
 * assume an anchored root is present.
 *
 * Idempotency is the theme's obligation: the client may invoke sekInit at
 * least once (e.g. a jQuery `post-load` rider rescanning the document right
 * after `sekInit` already ran on the same fresh DOM). The marker-attribute
 * pattern below (`data-sek-initialized`) is what makes that double-invocation
 * safe.
 */

// Per-widget-root teardown registry. sekDestroy needs this to be exact
// (only the vectors THIS widget instance registered), not a global sweep —
// element-attached listeners already die with their elements when the DOM
// node is removed; this registry exists only for the vectors garbage
// collection cannot reach (window/document listeners, timers, observers).
const widgetCleanup = new WeakMap();

/**
 * Initialise every not-yet-initialised `.js-sek-widget` found inside
 * `container`. Container-scoped query only — never document-wide from
 * inside sekInit, the container itself IS the scope.
 */
function initWidgets(container) {
  const widgets = container.querySelectorAll('.js-sek-widget');

  // Empty result (no matching root inside this container) is not an error —
  // e.g. a text-only fragment, or a container with no widget at all.
  if (widgets.length === 0) return;

  widgets.forEach((el) => {
    // Idempotency-marker pattern (verbatim shape, per the lifecycle
    // prior-art artefact): once marked, this element is never
    // re-initialised, no matter how many times sekInit visits it.
    if (el.dataset.sekInitialized) return;
    el.dataset.sekInitialized = '1';

    const slides = el.querySelectorAll('.ks-widget-slide');
    const prevBtn = el.querySelector('.ks-widget-prev');
    const nextBtn = el.querySelector('.ks-widget-next');
    const readout = el.querySelector('[data-sek-measure]');

    let current = 0;

    function showSlide(index) {
      if (slides.length === 0) return;
      current = ((index % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.style.display = i === current ? '' : 'none';
      });
    }

    function measure() {
      if (!readout) return;
      const width = el.getBoundingClientRect().width;
      readout.textContent = String(Math.round(width));
    }

    // Element-attached listeners: these die with their elements on the next
    // fragment swap, so no explicit teardown is needed for them.
    const onPrev = () => showSlide(current - 1);
    const onNext = () => showSlide(current + 1);
    if (prevBtn) prevBtn.addEventListener('click', onPrev);
    if (nextBtn) nextBtn.addEventListener('click', onNext);

    // Measure the widget's width AT INIT TIME, while it sits wherever the
    // client currently has it attached (the temp wrapper on insert, the
    // live DOM on a post-load rescan). This is the A3 measurement-sanity
    // evidence: read el.getBoundingClientRect().width right here.
    showSlide(0);
    measure();

    // Window-level cleanup vector: sekDestroy exists precisely so this
    // resize listener (a document/window-level vector GC cannot reach via
    // the widget's own removal) gets torn down exactly once, per element.
    const onResize = () => measure();
    window.addEventListener('resize', onResize);

    widgetCleanup.set(el, () => {
      window.removeEventListener('resize', onResize);
    });
  });
}

/**
 * Tear down every ALREADY-initialised `.js-sek-widget` found inside
 * `container`. Same container-scoped query as sekInit; must be a clean
 * no-op for elements that were never initialised (marker absent → skip —
 * there is nothing in the registry to clean up).
 */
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
    // Element-attached (click) listeners need no explicit removal — they
    // die with the element when the client discards the outgoing wrapper.
  });
}

window.sekInit = (container) => {
  initWidgets(container);
};

window.sekDestroy = (container) => {
  destroyWidgets(container);
};

/**
 * Event-idiom demo. The client dispatches `sek:init` UNCONDITIONALLY
 * (regardless of whether window.sekInit is defined) on the same temp
 * wrapper, bubbling to document — this is the same container the function
 * idiom above receives. This listener is a small, honest demonstration
 * that the event path carries the same container; it does not duplicate
 * the widget's real initialisation (that stays exclusively in
 * window.sekInit above).
 */
document.addEventListener('sek:init', (event) => {
  const container = event.detail && event.detail.container;
  if (!container) return;
  container.dataset.sekLastInitEvent = String(Date.now());
});

/**
 * jQuery `post-load` rider — the classic Jetpack-era re-init convention.
 * The client fires `jQuery(document.body).trigger('post-load')` once per
 * batch that mutated the DOM (never for a reorder-only batch), ONLY when
 * jQuery is present. Guard the whole registration with a feature-detect —
 * jQuery is never imported here.
 *
 * This handler re-scans the WHOLE DOCUMENT (the classic post-load
 * contract carries no container payload), so it and window.sekInit WILL
 * both visit the same freshly-inserted widget on every mutating batch. The
 * idempotency marker above is what makes that double-invocation safe.
 */
if (typeof jQuery !== 'undefined') {
  jQuery(document.body).on('post-load', () => {
    initWidgets(document);
  });
}
