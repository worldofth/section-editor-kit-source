// SEK docs image lightbox: click-to-enlarge popup for docs screenshots.
//
// This file is injected verbatim as an Astro `page`-stage script (see
// ./integration.mjs) so it ships on every rendered docs page with zero
// per-MDX-page authoring. It is plain, dependency-free JS: no bundler
// imports, no external assets, no framework runtime.
//
// Scope: only images inside Starlight's markdown-content wrapper
// (`.sl-markdown-content`, the fixed div rendered by @astrojs/starlight's
// MarkdownContent.astro component in this installed version, verified
// under docs-site/node_modules/@astrojs/starlight/dist/components/
// MarkdownContent.astro) are targeted, so chrome images (logo, badges,
// sidebar icons) are never intercepted.
//
// Behaviour: click a docs image -> enlarged popup opens. Click anywhere in
// the popup (backdrop or the enlarged image itself) or press Escape ->
// popup closes and focus returns to the image that opened it. This is a
// deliberate simplification (not a distinct "close button" affordance):
// a minimal lightbox, not a gallery/carousel per the task's scope.
(function () {
  var CONTENT_SELECTOR = '.sl-markdown-content img';

  var overlay = null;
  var overlayImage = null;
  var lastTrigger = null;

  function ensureOverlay() {
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.className = 'sek-lightbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Enlarged image preview');
    overlay.tabIndex = -1;

    overlayImage = document.createElement('img');
    overlayImage.className = 'sek-lightbox-overlay__image';
    overlay.appendChild(overlayImage);

    // Any click inside the overlay (backdrop or the image) dismisses it.
    overlay.addEventListener('click', close);

    document.body.appendChild(overlay);
    return overlay;
  }

  function open(img) {
    ensureOverlay();
    lastTrigger = img;
    overlayImage.src = img.currentSrc || img.src;
    overlayImage.alt = img.alt || '';
    overlay.classList.add('is-open');
    document.body.classList.add('sek-lightbox-open');
    overlay.focus({ preventScroll: true });
    document.addEventListener('keydown', onKeydown);
  }

  function close() {
    if (!overlay || !overlay.classList.contains('is-open')) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('sek-lightbox-open');
    document.removeEventListener('keydown', onKeydown);

    if (lastTrigger) {
      var trigger = lastTrigger;
      var hadTabIndex = trigger.hasAttribute('tabindex');
      // <img> isn't focusable by default; a temporary tabindex="-1" makes
      // it programmatically focusable without adding it to tab order, so
      // focus can return to the element that opened the popup. Removing
      // the attribute synchronously right after .focus() un-focuses the
      // element again in some engines (observed in Chromium via CDP), so
      // the cleanup is deferred to the trigger's own next `blur`: by then
      // focus has genuinely moved elsewhere and removing the attribute is
      // safe. Only clean up an attribute this script itself added.
      if (!hadTabIndex) {
        trigger.setAttribute('tabindex', '-1');
        trigger.addEventListener(
          'blur',
          function () {
            trigger.removeAttribute('tabindex');
          },
          { once: true }
        );
      }
      trigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  function onKeydown(event) {
    if (event.key === 'Escape') close();
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;
    var img = target.closest(CONTENT_SELECTOR);
    if (img) open(img);
  });
})();
