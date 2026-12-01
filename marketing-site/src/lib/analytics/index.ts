// DRIFT-GUARD-BEGIN
// Byte-identical copy of docs-site/src/lib/analytics/index.ts (this file in marketing-site/src/lib/analytics/index.ts),
// apart from this block. Edit both copies together, then re-run the cmp in the gl-4-3 handoff.
// This module's own comments describe the marketing mount (components/Analytics.astro, data attributes); the docs site mounts it from docs-site/src/components/Head.astro with constants from docs-site/src/config/plugin.ts.
// DRIFT-GUARD-END
// Analytics module (ms-7-1): a thin, framework-free entry that is INERT
// without a PostHog key. This is the module's one contract everything else
// hangs off: with no `PUBLIC_POSTHOG_KEY`, `initAnalytics` returns
// immediately - no script injection, no network, no global touched beyond
// the env read itself.
//
// This is an implementation entry point (the "single entry" the task brief
// asks for), not a re-export barrel - it is exempt from the project's
// no-barrel-files convention, which targets index.ts files that merely
// re-export other modules.
//
// Called once from `components/Analytics.astro`'s client `<script>`, which
// itself is rendered once from `layouts/BaseLayout.astro` so every page
// inherits it.
import { bootstrapPostHog } from './posthog-snippet';
import type { PostHogClient, PostHogConfig } from './types';

export interface InitAnalyticsOptions {
  /** Host (e.g. `github.com`) of the plugin download door, resolved
   * SERVER-SIDE by `Analytics.astro`'s frontmatter via
   * `new URL(pluginDownloadUrl).host` and passed down through a data
   * attribute. This module deliberately does NOT
   * `import { pluginDownloadUrl } from '../config/urls'` itself - see
   * Analytics.astro's header comment for why a client-bundled import of that
   * module could freeze at the placeholder host. */
  pluginHost: string;
  /** Where the plugin is distributed from (`PLUGIN_SOURCE`: `github` or
   * `wporg`), sent as the `source` property of `outbound_plugin_click`. */
  pluginSource: string;
}

/** PostHog Cloud's EU region ingestion host - the default this site's
 * Privacy Notice promises ("runs PostHog in its EU region"). */
const DEFAULT_POSTHOG_HOST = 'https://eu.i.posthog.com';

/** The first-party ZIP download path (StarterKitHero.astro / ConvertBand.astro,
 * both out of scope to edit - detected here by href pattern instead). */
const DOWNLOAD_HREF_PREFIX = '/downloads/';

/** PostHog's own conventional page-view event name, so manually-fired
 * pageviews still populate PostHog's built-in web-analytics/insights
 * surfaces the way automatic `capture_pageview` would have. */
const EVENT_PAGE_VIEW = '$pageview';
const EVENT_KIT_DOWNLOAD = 'kit_download';
const EVENT_OUTBOUND_PLUGIN_CLICK = 'outbound_plugin_click';

export function initAnalytics({ pluginHost, pluginSource }: InitAnalyticsOptions): void {
  const key = import.meta.env.PUBLIC_POSTHOG_KEY;
  // Inert-by-default guard: absent/empty key short-circuits before anything
  // else runs. Do not move any line above this one.
  if (!key) return;

  const host = import.meta.env.PUBLIC_POSTHOG_HOST || DEFAULT_POSTHOG_HOST;

  // Cookieless config -> Privacy Notice reconciliation (see the handoff's
  // full table): every field below maps to a specific claim in
  // `pages/privacy.astro`'s "Analytics, without cookies" section.
  const config: PostHogConfig = {
    api_host: host,
    cookieless_mode: 'always',
    persistence: 'memory',
    person_profiles: 'never',
    autocapture: false,
    disable_session_recording: true,
    capture_pageview: false,
    before_send: (event) => {
      if (event) {
        event.properties = { ...event.properties, $geoip_disable: true };
      }
      return event;
    },
  };

  bootstrapPostHog();
  const stub = window.posthog as PostHogClient | undefined;
  if (!stub) return;

  // init() + the initial pageview both go through the STUB reference
  // deliberately: both happen synchronously, before the real array.js
  // library has had a chance to load (it is injected async by init() itself)
  // and both get correctly replayed once the real library takes over -
  // exactly PostHog's own documented synchronous-call pattern.
  stub.init(key, config);

  // 1. Page view - once per page load. Manual (not autocapture's
  // `capture_pageview`), queued safely through the stub exactly like init().
  stub.capture(EVENT_PAGE_VIEW);

  // 2 + 3. Starter-kit download + outbound plugin click - one delegated
  // listener on `document`, detecting both by the clicked anchor's href,
  // so the six consumer components (StarterKitHero, ConvertBand,
  // CompareMatrix, compare/starter-kit/terms pages) need zero edits.
  //
  // Deliberately NOT closing over `stub` here: once the real array.js
  // library finishes loading (asynchronously, any time after this function
  // returns), it replaces `window.posthog` with a new, real client object
  // rather than mutating the stub in place - confirmed live in the browser
  // (`window.posthog.constructor.name` changes from the stub's plain
  // object/array shape to the real minified class once array.js loads). A
  // click handler closing over the stub reference capture()'d at init time
  // would keep queueing onto the now-abandoned stub object forever, and
  // those events would never reach the real client. Re-reading
  // `window.posthog` inside the listener, on every click, is what keeps this
  // correct whether the click lands before or (almost always, in practice)
  // after the swap.
  document.addEventListener('click', (clickEvent) => {
    const posthog = window.posthog;
    if (!posthog) return;

    const target = clickEvent.target;
    if (!(target instanceof Element)) return;

    const anchor = target.closest('a[href]');
    if (!anchor) return;

    const rawHref = anchor.getAttribute('href') ?? '';
    if (rawHref.startsWith(DOWNLOAD_HREF_PREFIX)) {
      posthog.capture(EVENT_KIT_DOWNLOAD);
      return;
    }

    try {
      // `anchor.href` (the DOM property, not the raw attribute) is always
      // browser-resolved to an absolute URL, so this never needs a base.
      const resolved = new URL((anchor as HTMLAnchorElement).href);
      // In the `github` state `pluginHost` is `github.com`, so any github.com
      // link fires this event, not only the plugin download (accepted, gl-4-1).
      if (resolved.host === pluginHost) {
        posthog.capture(EVENT_OUTBOUND_PLUGIN_CLICK, { source: pluginSource });
      }
    } catch {
      // Not a parseable absolute URL (e.g. `mailto:`, `tel:`, empty href) -
      // not an outbound plugin link either way.
    }
  });
}
