/// <reference types="astro/client" />

// Declaration-merges with astro/client's `ImportMetaEnv` to type the
// build-time env vars `src/config/urls.ts` reads via `import.meta.env`.
// Add new vars here alongside their entry in urls.ts.
interface ImportMetaEnv {
  readonly SITE_URL: string | undefined;
  readonly DOCS_URL: string | undefined;
  readonly WP_ORG_URL: string | undefined;
  readonly FREEMIUM_URL: string | undefined;
  // PUBLIC_-prefixed (ms-7-1): read from a client-bundled <script>
  // (lib/analytics/index.ts), not Astro frontmatter - Astro/Vite only
  // inlines PUBLIC_-prefixed vars into client bundles, so these two
  // deliberately differ from the four server-side vars above. Absent/empty
  // PUBLIC_POSTHOG_KEY is the analytics module's inert-by-default guard.
  readonly PUBLIC_POSTHOG_KEY: string | undefined;
  readonly PUBLIC_POSTHOG_HOST: string | undefined;
}
