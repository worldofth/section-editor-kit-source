import { defineConfig, fontProviders } from 'astro/config';
import starlight from '@astrojs/starlight';
import fieldReferenceIntegration from './src/lib/field-reference/integration.mjs';
import lightboxIntegration from './src/lib/lightbox/integration.mjs';
import siteHeadersIntegration from './src/lib/site-headers/integration.mjs';

// https://astro.build/config
export default defineConfig({
  // Unlocks Starlight's <link rel="canonical">, og:url and the automatic
  // sitemap-index.xml. The docs site has a single host and no per-deploy
  // swap (spec D10 lists no docs SITE_URL env var), so a literal is correct.
  site: 'https://docs.sectioneditorkit.com',
  // Astro Fonts API, same Fontsource wiring as marketing-site/astro.config.mjs
  // (see the comment there for why weights use the variable-range '400 700' form).
  // Emitted per page by src/components/Head.astro.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Bitter',
      cssVariable: '--font-bitter',
      weights: ['400 700'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      weights: ['400 700'],
    },
  ],
  integrations: [
    fieldReferenceIntegration(),
    lightboxIntegration(),
    siteHeadersIntegration(),
    starlight({
      title: 'Section Editor Kit',
      // Page titles read "<page> - Section Editor Kit", the pattern marketing-site uses.
      titleDelimiter: '-',
      // Fills only pages with no description of their own (in practice the 404 page).
      description: 'Documentation for Section Editor Kit (SEK), a config-driven section editor for WordPress.',
      favicon: '/favicon-32x32.png',
      // Starlight's getHead() already emits og:title, og:type, og:locale, og:description,
      // og:site_name, og:url and twitter:card; only the image tags are added here, so
      // none can duplicate a default. Values go in attrs.content (the schema rejects a
      // top-level content key on meta).
      head: [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://docs.sectioneditorkit.com/og/default.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Section Editor Kit' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://docs.sectioneditorkit.com/og/default.png' } },
      ],
      components: {
        Head: './src/components/Head.astro',
        Footer: './src/components/Footer.astro',
      },
      customCss: ['./src/styles/skin.css', './src/styles/lightbox.css'],
      sidebar: [
        {
          label: 'Getting Started',
          items: [
            { label: 'Download', slug: 'getting-started/download' },
            { label: 'Get Pro', slug: 'getting-started/pro', badge: 'Premium' },
            { label: 'Install', slug: 'getting-started/install' },
            { label: 'Install demo sections', slug: 'getting-started/demo-sections' },
            { label: 'Your first section', slug: 'getting-started/your-first-section' },
          ],
        },
        {
          label: 'Core Concepts',
          items: [
            { label: 'Sections & fields', slug: 'core-concepts/sections-and-fields' },
            { label: 'Config as source of truth', slug: 'core-concepts/config-as-source-of-truth' },
            { label: 'Handles & Blade templates', slug: 'core-concepts/handles-and-blade' },
            { label: 'Reconciliation on mount', slug: 'core-concepts/reconciliation' },
            { label: 'Lost values / Inactive Fields', slug: 'core-concepts/lost-values' },
            { label: 'Global sections', slug: 'core-concepts/global-sections', badge: 'Premium' },
          ],
        },
        {
          label: 'Defining Sections · For developers',
          items: [
            { label: 'Config & YAML reference', slug: 'defining-sections/config-and-yaml' },
            { label: 'Field-types reference', slug: 'defining-sections/field-types' },
            { label: 'Blade templating & the render pipeline', slug: 'defining-sections/render-pipeline' },
            { label: 'The sekeditor_render_sections() template tag', slug: 'defining-sections/render-sections-template-tag' },
            { label: 'The .sek.yml theme opt-in', slug: 'defining-sections/sek-yml' },
            {
              label: 'Global sections authoring',
              slug: 'defining-sections/global-sections-authoring',
              badge: 'Premium',
            },
            { label: 'The sek CLI', slug: 'defining-sections/cli' },
            { label: 'Config Editor admin UI', slug: 'defining-sections/config-editor' },
          ],
        },
        {
          label: 'Editing · For content editors',
          items: [
            { label: 'Composing a page from sections', slug: 'editing/composing-pages' },
            { label: 'Editing field values & conditional visibility', slug: 'editing/editing-values' },
            { label: 'Undo/redo, source view, and section clipboard', slug: 'editing/history-and-clipboard' },
            { label: 'Working with lost values', slug: 'editing/lost-values' },
            { label: 'Live preview', slug: 'editing/live-preview' },
          ],
        },
        {
          label: 'Schema Evolution',
          items: [
            { label: "Changing a section's config safely", slug: 'schema-evolution/changing-config-safely' },
            { label: 'Per-section migration rules', slug: 'schema-evolution/migration-rules' },
            { label: 'Reconciliation in depth', slug: 'schema-evolution/reconciliation-in-depth' },
            { label: 'Mass Migration', slug: 'schema-evolution/mass-migration', badge: 'Premium' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Configuration reference', slug: 'reference/configuration' },
            { label: 'Field-types catalogue', slug: 'reference/field-types-catalogue' },
            { label: 'JSON-Schema notes', slug: 'reference/json-schema' },
            { label: '.sek.yml reference', slug: 'reference/sek-yml' },
            { label: 'CLI command reference', slug: 'reference/cli' },
          ],
        },
        {
          label: 'Changelog',
          items: [{ label: 'Changelog', slug: 'changelog' }],
        },
      ],
    }),
  ],
});
