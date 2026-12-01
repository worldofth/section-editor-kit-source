// DRIFT-GUARD-BEGIN
// Byte-identical copy of docs-site/src/lib/analytics/types.ts (this file in marketing-site/src/lib/analytics/types.ts),
// apart from this block. Edit both copies together, then re-run the cmp in the gl-4-3 handoff.
// This module's own comments describe the marketing mount (components/Analytics.astro, data attributes); the docs site mounts it from docs-site/src/components/Head.astro with constants from docs-site/src/config/plugin.ts.
// DRIFT-GUARD-END
// Shared types for the analytics module (ms-7-1). Isolated from
// posthog-snippet.ts (the vendored, untyped bootstrap) so every first-party
// file in this directory stays fully type-checked; only the vendored file
// opts out of checking, and only its public boundary (the shape described
// here) is trusted by callers.

/**
 * The subset of PostHog's init() config this module sets explicitly. Every
 * field here is a deliberate privacy-posture decision (see index.ts's
 * inline comments for the Privacy Notice reconciliation) rather than an
 * exhaustive mirror of posthog-js's full config surface.
 */
export interface PostHogConfig {
  api_host: string;
  /** `'always'` runs fully cookieless with no consent gate - matches this
   * site's "no cookies, no banner" posture. (`'on_reject'`/`'on_accept'`
   * gate behind a consent banner this site deliberately does not have.) */
  cookieless_mode: 'always';
  /** Belt-and-braces: blocks any cookie/localStorage write even if
   * cookieless_mode's internal behavior ever changes. */
  persistence: 'memory';
  /** No identity profile is ever built from these anonymous events. */
  person_profiles: 'never';
  autocapture: false;
  disable_session_recording: true;
  /** We fire `$pageview` explicitly once on load instead (see index.ts). */
  capture_pageview: false;
  /** Strips GeoIP-derived location properties from every captured event.
   * Defense-in-depth only - full IP non-retention is a PostHog PROJECT
   * dashboard setting (Settings > Project > General), not a client init
   * option; see the handoff's reconciliation table. */
  before_send: (event: PostHogCaptureResult | null) => PostHogCaptureResult | null;
}

export interface PostHogCaptureResult {
  properties?: Record<string, unknown>;
  [key: string]: unknown;
}

/** The minimal surface this module calls on the real/stub PostHog client. */
export interface PostHogClient {
  init: (token: string, config: PostHogConfig) => void;
  capture: (event: string, properties?: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    posthog?: PostHogClient;
  }
}
