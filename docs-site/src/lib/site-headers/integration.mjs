// DRIFT GUARD: this file exists byte-identical at
// marketing-site/src/lib/site-headers/integration.mjs and at
// docs-site/src/lib/site-headers/integration.mjs. Edit one, `cp` it over the other,
// prove the pair with `cmp`, and commit in both repos. Nothing in it may be
// site-specific.
//
// Thin Astro integration for the quiet-launch switch (spec D3). All logic lives
// in the pure module (headers.mjs); this only reads dist/_headers, applies it
// and writes the result back, in the shape of the field-reference integration.
//
// Hooks `astro:build:done`, confirmed against the installed astro source
// (node_modules/astro/dist/types/public/integrations.d.ts):
//   'astro:build:done': (options: { pages, dir: URL, assets, logger }) => ...
// It must run AFTER Astro's public/ -> dist/ copy, because the file it edits is
// dist/_headers, the copy of public/_headers. That is the opposite of the kit
// ZIP hook in marketing-site/astro.config.mjs, which needs `astro:build:start`
// so its output lands in public/ BEFORE the copy.
//
// Only the exact string `true` enables it: SITE_NOINDEX=true. Unset, empty,
// `1` or `TRUE` all leave dist/_headers as copied.
import { readFileSync, writeFileSync } from 'node:fs';
import { withNoindex } from './headers.mjs';

export default function siteHeadersIntegration() {
  return {
    name: 'sek-site-headers',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const target = new URL('_headers', dir);
        let text;
        try {
          text = readFileSync(target, 'utf8');
        } catch (error) {
          throw new Error(
            `sek-site-headers: dist/_headers is missing. It is copied from the committed public/_headers, so its absence is a defect (${error.message})`,
          );
        }
        const enabled = process.env.SITE_NOINDEX === 'true';
        writeFileSync(target, withNoindex(text, enabled));
        logger.info(
          enabled
            ? 'noindex header applied to dist/_headers (SITE_NOINDEX=true)'
            : 'noindex header not applied (SITE_NOINDEX is not "true")',
        );
      },
    },
  };
}
