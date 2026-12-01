// Astro integration wiring the docs image lightbox onto every rendered
// page, with zero per-MDX-page authoring.
//
// Mechanism (verified against installed source, NOT prose docs or model
// memory, see verify-framework-specifics-against-installed-source):
// `astro:config:setup` receives an `injectScript(stage, content)` hook
// (docs-site/node_modules/astro/dist/types/public/integrations.d.ts:305,324:
// `InjectedScriptStage = 'before-hydration' | 'head-inline' | 'page' |
// 'page-ssr'`). The `page`-stage content is bundled as a client ES module
// and referenced from EVERY page via `<script type="module"
// src="/@id/astro:scripts/page.js">` (confirmed in
// node_modules/astro/dist/vite-plugin-app/environment.js:135 for dev/SSR
// and node_modules/astro/dist/core/build/{static-build.js,
// plugins/plugin-manifest.js} for the static build). This is Astro core's
// own mechanism for shipping a site-wide client script, not a Starlight
// API. It requires no Starlight `components:` override.
//
// Rejected alternative: overriding Starlight's `MarkdownContent` component
// (docs-site/node_modules/@astrojs/starlight/dist/components/
// MarkdownContent.astro, confirmed present as an overridable slot per
// dist/schemas/components.js / dist/utils/user-config.d.ts). That
// component only wraps ALL rendered markdown in one
// `<div class="sl-markdown-content">`, it has no per-image slot, so
// overriding it would still require this same client-side `img`
// click-delegation script to reach individual images. injectScript is the
// more direct fit for an every-image behaviour and avoids adding a
// override + custom wrapper component just to load a script.
//
// Mirrors this repo's existing build-time-hook precedent
// (docs-site/src/lib/field-reference/integration.mjs, `sek-field-reference`).
import { readFileSync } from 'node:fs';

const CLIENT_SCRIPT_PATH = new URL('./lightbox.client.js', import.meta.url);

export default function lightboxIntegration() {
  return {
    name: 'sek-docs-lightbox',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        const content = readFileSync(CLIENT_SCRIPT_PATH, 'utf-8');
        injectScript('page', content);
      },
    },
  };
}
