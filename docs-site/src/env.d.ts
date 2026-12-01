/// <reference types="astro/client" />

// Declaration-merges with astro/client's `ImportMetaEnv` to type the analytics
// module's build-time env vars (lib/analytics/index.ts reads them via
// `import.meta.env`). PUBLIC_-prefixed because the module is bundled into a
// client script: Astro/Vite only inlines PUBLIC_-prefixed vars into client
// bundles, and any other name reads as `undefined` there. An absent or empty
// PUBLIC_POSTHOG_KEY is the module's inert-by-default guard.
interface ImportMetaEnv {
  readonly PUBLIC_POSTHOG_KEY: string | undefined;
  readonly PUBLIC_POSTHOG_HOST: string | undefined;
}
