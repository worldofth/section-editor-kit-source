/**
 * SEK live-preview lifecycle contract — optional theme hooks.
 *
 * SEK's preview client (src/preview/preview.ts) calls two optional theme
 * hooks around every fragment swap: `window.sekInit(container)` after new
 * section DOM is live, and `window.sekDestroy(container)` before outgoing
 * section DOM is removed. `container` is always a temporary wrapper <div>,
 * never the outer `[data-sek-sections]` container — hooks must query for
 * their own expected roots inside it, scoped, never document-wide.
 *
 * Neither hook is defined here: none of the Starterkit Classic blocks
 * currently register client-side interactive widgets. Both hooks are
 * optional (the client optional-chains the call), so
 * omitting them is a correct no-op. If a future block needs client JS, add
 * `window.sekInit`/`window.sekDestroy` here following the
 * idempotency-marker pattern (`data-sek-initialized`) documented on the
 * Sage dev/test theme's app.js.
 *
 * Committed as-is (shipped assets) — this file needs no build step; it is
 * enqueued directly by functions.php's wp_enqueue_script() call.
 */
